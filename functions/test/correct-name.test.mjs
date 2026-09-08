import assert from "node:assert/strict";
import {afterEach, beforeEach, describe, it, mock} from "node:test";
import {getFirestore} from "firebase-admin/firestore";
import handlers from "../lib/index.js";

const db = getFirestore();
const auth = {uid: "admin-test", token: {admin: true}};
let before;
let writes;
let exists;

describe("Administrative credential name correction", () => {
  beforeEach(() => {
    before = {name: "Nombre anterior", applicantType: "STUDENT", status: "DELIVERED",
      qrToken: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee", printBatchId: "active-batch",
      credentialNumber: "000001", email: "tup9999@tecplayacar.edu.mx", cycle: "Primero"};
    exists = true;
    writes = [];
    mock.method(db, "runTransaction", async (callback) => callback({
      get: async () => ({exists, data: () => before}),
      update: (ref, data) => writes.push({path: ref.path, data}),
      set: (ref, data) => writes.push({path: ref.path, data}),
    }));
  });
  afterEach(() => mock.restoreAll());
  const correct = (data = {}, user = auth) => handlers.correctCredentialName.run({auth: user,
    data: {requestId: "r1", name: "Nombre correcto", expectedName: "Nombre anterior",
      reason: "Corrección conforme a documento escolar", ...data}});

  it("requires admin authentication, including role claims", async () => {
    await assert.rejects(correct({}, null), {code: "unauthenticated"});
    await assert.rejects(correct({}, {uid: "student", token: {}}), {code: "permission-denied"});
    assert.equal(writes.length, 0);
    for (const role of ["admin", "ADMIN"]) {
      assert.equal((await correct({}, {uid: "admin-test", token: {role}})).ok, true);
    }
  });

  it("validates name, reason and concurrent edits without writes", async () => {
    await assert.rejects(handlers.correctCredentialName.run({auth, data: null}),
      {code: "invalid-argument"});
    for (const name of [null, 123, "", "   ", "x".repeat(121), before.name]) {
      await assert.rejects(correct({name}), {code: "invalid-argument"});
    }
    for (const reason of [null, "", "  ", "x".repeat(501)]) {
      await assert.rejects(correct({reason}), {code: "invalid-argument"});
    }
    await assert.rejects(correct({expectedName: "Otro nombre"}), {code: "failed-precondition"});
    assert.equal(writes.length, 0);
  });

  it("rejects missing records and non-student requests", async () => {
    exists = false;
    await assert.rejects(correct(), {code: "not-found"});
    exists = true;
    for (const applicantType of ["TEACHER", "STAFF"]) {
      before.applicantType = applicantType;
      await assert.rejects(correct(), {code: "failed-precondition"});
    }
    assert.equal(writes.length, 0);
  });

  it("preserves all statuses, batch links and QR while recording a scoped audit", async () => {
    for (const status of ["SUBMITTED", "UNDER_REVIEW", "REJECTED", "APPROVED_FOR_PRINT",
      "PRINTED", "READY_FOR_PICKUP", "DELIVERED"]) {
      before.status = status;
      writes = [];
      const original = structuredClone(before);
      const result = await correct();
      assert.deepEqual(before, original);
      assert.deepEqual(Object.keys(writes[0].data).sort(),
        ["name", "nameCorrectedAfterPrint", "nameCorrectedAt", "updatedAt"].sort());
      assert.equal(result.nameCorrectedAfterPrint,
        ["PRINTED", "READY_FOR_PICKUP", "DELIVERED"].includes(status));
      assert.equal(writes[0].path, "credential_requests/r1");
      assert.equal(writes.length, 2);
      const audit = writes[1];
      assert.ok(audit.path.startsWith("audit_logs/"));
      assert.equal(audit.data.actorUid, auth.uid);
      assert.equal(audit.data.action, "credential_request.name_corrected");
      assert.equal(audit.data.before.name, original.name);
      assert.equal(audit.data.after.name, result.name);
      assert.ok(audit.data.after.reason);
      assert.ok(audit.data.timestamp);
    }
  });

  it("supports legacy students and keeps the same QR showing the corrected name", async () => {
    delete before.applicantType;
    before.source = "LEGACY_IMPORT";
    await correct();
    Object.assign(before, writes[0].data);
    const query = db.collection("credential_requests").where("qrToken", "==", before.qrToken);
    mock.method(Object.getPrototypeOf(query), "get",
      async () => ({empty: false, docs: [{data: () => before}]}));
    mock.method(Object.getPrototypeOf(db.doc("institutional_profiles/test")), "get",
      async () => ({exists: true,
        data: () => ({academicStatus: "ACTIVE", name: "Nombre en Saeko"})}));
    const result = await handlers.verifyCredential.run({data: {token: before.qrToken}});
    assert.equal(result.name, "Nombre correcto");
    assert.equal(result.valid, true);
  });
});
