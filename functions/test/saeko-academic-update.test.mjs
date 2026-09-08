import assert from "node:assert/strict";
import {afterEach, beforeEach, describe, it, mock} from "node:test";
import {getFirestore} from "firebase-admin/firestore";
import handlers from "../lib/index.js";

const db = getFirestore();
const auth = {uid: "admin-test", token: {admin: true}};
const email = "tup9999@tecplayacar.edu.mx";
let stored;
let writes;
let chunkSizes;
const row = (overrides = {}) => ({email, applicantType: "STUDENT", name: "Nombre del CSV",
  studentId: "TUP9999", career: "Nueva licenciatura", currentTerm: "Quinto",
  academicStatus: "ACTIVE", ...overrides});
const run = (rows = [row()], user = auth) =>
  handlers.importInstitutionalProfiles.run({auth: user, data: {rows}});

describe("Saeko updates only student academic fields", () => {
  beforeEach(() => {
    stored = new Map([[email, {name: "Nombre protegido", studentId: "TUP0001",
      applicantType: "STUDENT", source: "ADMIN", hasLegacyCredential: true,
      legacyCredentialNumber: "000123", career: "Anterior", currentTerm: "Primero",
      academicStatus: "ACTIVE", active: true}]]);
    writes = [];
    chunkSizes = [];
    mock.method(db, "runTransaction", async (callback) => {
      const pending = [];
      const result = await callback({
        getAll: async (...refs) => {
          assert.equal(pending.length, 0, "All reads precede writes");
          chunkSizes.push(refs.length);
          return refs.map((ref) => ({exists: stored.has(ref.id),
            data: () => stored.get(ref.id)}));
        },
        update: (ref, data) => pending.push({ref, data, operation: "update"}),
        set: (ref, data) => pending.push({ref, data, operation: "set"}),
      });
      for (const entry of pending) {
        writes.push({path: entry.ref.path, data: entry.data, operation: entry.operation});
        stored.set(entry.ref.id, {...stored.get(entry.ref.id), ...entry.data});
      }
      return result;
    });
    mock.method(db, "batch", () => ({
      set: (ref, data) => writes.push({path: ref.path, data}), commit: async () => [],
    }));
  });
  afterEach(() => mock.restoreAll());

  it("preserves identity and legacy metadata for all academic statuses", async () => {
    for (const academicStatus of ["ACTIVE", "WITHDRAWN", "GRADUATED", "SUSPENDED"]) {
      writes = [];
      await run([row({academicStatus})]);
      assert.deepEqual(Object.keys(writes[0].data).sort(),
        ["academicStatus", "active", "career", "currentTerm", "importedAt", "updatedAt"].sort());
      const profile = stored.get(email);
      assert.equal(profile.name, "Nombre protegido");
      assert.equal(profile.studentId, "TUP0001");
      assert.equal(profile.source, "ADMIN");
      assert.equal(profile.legacyCredentialNumber, "000123");
      assert.equal(profile.hasLegacyCredential, true);
      assert.equal(profile.career, "Nueva licenciatura");
      assert.equal(profile.currentTerm, "Quinto");
      assert.equal(profile.academicStatus, academicStatus);
      assert.equal(profile.active, academicStatus === "ACTIVE");
      assert.equal(writes.length, 2);
      assert.ok(writes[1].path.startsWith("audit_logs/"));
      assert.equal(writes[1].data.after.studentUpdateScope, "ACADEMIC_ONLY");
    }
  });

  it("initializes students completely and preserves identity on later imports", async () => {
    stored.clear();
    await run();
    assert.equal(stored.get(email).name, "Nombre del CSV");
    assert.equal(stored.get(email).studentId, "TUP9999");
    assert.equal(stored.get(email).source, "SAEKO");
    await run([row({name: "Nombre posterior", career: "Otra licenciatura"})]);
    assert.equal(stored.get(email).name, "Nombre del CSV");
    assert.equal(stored.get(email).career, "Otra licenciatura");
  });

  it("protects legacy student profiles and rejects type changes in either direction", async () => {
    delete stored.get(email).applicantType;
    await run();
    assert.equal(stored.get(email).name, "Nombre protegido");
    await assert.rejects(run([row({applicantType: "TEACHER"})]), {code: "failed-precondition"});
    stored.get(email).applicantType = "STAFF";
    await assert.rejects(run(), {code: "failed-precondition"});
  });

  it("leaves the existing teacher import behavior unchanged", async () => {
    const teacherEmail = "tup-d99@tecplayacar.edu.mx";
    stored.set(teacherEmail, {applicantType: "TEACHER", name: "Antes"});
    await run([row({email: teacherEmail, applicantType: "TEACHER", name: "Después"})]);
    assert.equal(stored.get(teacherEmail).name, "Después");
    assert.equal(stored.get(teacherEmail).career, "Docente");
  });

  it("requires admin, validates statuses and files before writing", async () => {
    await assert.rejects(run([], null), {code: "unauthenticated"});
    await assert.rejects(run([], {uid: "student", token: {}}), {code: "permission-denied"});
    await assert.rejects(run([]), {code: "invalid-argument"});
    await assert.rejects(run([row({academicStatus: "INACTIVE"})]), {code: "invalid-argument"});
    await assert.rejects(run(Array.from({length: 3001}, () => row())),
      {code: "invalid-argument"});
    assert.equal(writes.length, 0);
  });

  it("chunks bulk imports without writing requests, batches or mail", async () => {
    const rows = Array.from({length: 451}, (_, index) => row({
      email: `tup${1000 + index}@tecplayacar.edu.mx`, studentId: `TUP${1000 + index}`,
    }));
    const result = await run(rows);
    assert.deepEqual(chunkSizes, [450, 1]);
    assert.equal(result.imported, 451);
    assert.ok(writes.every((entry) => /^(institutional_profiles|audit_logs)\//.test(entry.path)));
  });
});
