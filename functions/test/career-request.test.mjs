import assert from "node:assert/strict";
import {afterEach, beforeEach, describe, it, mock} from "node:test";
import {getFirestore} from "firebase-admin/firestore";
import handlers from "../lib/index.js";

const {createCredentialRequest, submitCredentialCorrection, importInstitutionalProfiles} = handlers;
const db = getFirestore();
const uid = "career-test-user";
const auth = {uid, token: {email: "tup9999@tecplayacar.edu.mx", email_verified: true}};
const oldCareer = "Programa importado de Saeko";
const newCareer = "Lic. en Derecho";
const photo = {
  type: "photo", name: "photo.jpg", contentType: "image/jpeg",
  storagePath: `credential-requests/${uid}/test/photo-test.jpg`,
  url: "https://firebasestorage.googleapis.com/test-photo",
};
let profile;
let before;
let writes;

describe("career selection and correction through callable handlers", () => {
  beforeEach(() => {
    profile = {
      email: auth.token.email, applicantType: "STUDENT", academicStatus: "ACTIVE",
      studentId: "TUP9999", name: "Estudiante de prueba",
      career: oldCareer, currentTerm: "Segundo cuatrimestre", hasLegacyCredential: true,
    };
    before = {
      ...profile, uid, status: "REJECTED", requestType: "REPLACEMENT",
      documents: [photo], photoUrl: photo.url, timeline: [],
    };
    writes = [];
    mock.method(Object.getPrototypeOf(db.doc("institutional_profiles/test")), "get",
      async () => ({exists: true, data: () => profile}));
    mock.method(db, "runTransaction", async (callback) => callback({
      get: async () => ({exists: true, data: () => before, docs: []}),
      getAll: async (...refs) => refs.map(() => ({exists: true, data: () => profile})),
      set: (ref, data) => writes.push({path: ref.path, data}),
      update: (ref, data) => writes.push({path: ref.path, data}),
    }));
  });

  afterEach(() => mock.restoreAll());

  const create = (overrides = {}) => createCredentialRequest.run({auth, data: {
    requestType: "REPLACEMENT", career: newCareer, photo,
    phone: "9991234567", evidence: {
      ...photo, type: "evidence",
      storagePath: `credential-requests/${uid}/test/evidence-test.jpg`,
    }, ...overrides,
  }});

  it("stores the selected career on replacements without rewriting Saeko", async () => {
    await create();
    const request = writes.find((w) => w.path.startsWith("credential_requests/")).data;
    assert.equal(request.career, newCareer);
    assert.equal(request.studentId, profile.studentId);
    assert.equal(request.cycle, profile.currentTerm);
    assert.equal(profile.career, oldCareer);
    assert.ok(!writes.some((w) => w.path.startsWith("institutional_profiles/")));
  });

  it("allows the selected career on a first request with a Saeko profile", async () => {
    profile.hasLegacyCredential = false;
    await create({requestType: "FIRST_TIME"});
    assert.equal(writes[0].data.career, newCareer);
  });

  it("keeps academic-status, legacy and replacement-evidence restrictions", async () => {
    await assert.rejects(create({requestType: "FIRST_TIME"}), {code: "already-exists"});
    await assert.rejects(create({evidence: undefined}), {code: "invalid-argument"});
    for (const academicStatus of ["WITHDRAWN", "GRADUATED", "SUSPENDED"]) {
      profile.academicStatus = academicStatus;
      await assert.rejects(create(), {code: "failed-precondition"});
    }
    assert.equal(writes.length, 0);
  });

  it("validates career instead of silently falling back to the imported value", async () => {
    for (const career of ["", "  ", null, 42, "a".repeat(161)]) {
      await assert.rejects(create({career}), {code: "invalid-argument"});
    }
  });

  it("accepts career-only corrections, preserving photo and rejected status", async () => {
    await submitCredentialCorrection.run({auth, data: {requestId: "r1", career: newCareer}});
    assert.equal(writes[0].data.career, newCareer);
    assert.equal(writes[0].data.studentFollowUpPending, true);
    assert.equal(writes[0].data.status, undefined);
    assert.equal(writes[0].data.photoUrl, undefined);
    assert.deepEqual(writes[0].data.documents, [photo]);
    const audit = writes.find((w) => w.path.startsWith("audit_logs/")).data;
    assert.equal(audit.before.career, oldCareer);
    assert.equal(audit.after.career, newCareer);
    assert.ok(!writes.some((w) => w.path.startsWith("institutional_profiles/")));
  });

  it("accepts corrected career and photo together", async () => {
    const corrected = {...photo, url: "https://firebasestorage.googleapis.com/corrected"};
    await submitCredentialCorrection.run({auth,
      data: {requestId: "r1", career: newCareer, photo: corrected}});
    assert.equal(writes[0].data.career, newCareer);
    assert.equal(writes[0].data.photoUrl, corrected.url);
  });

  it("rejects another owner's or non-rejected credential correction", async () => {
    await assert.rejects(submitCredentialCorrection.run({
      auth: {...auth, uid: "another-user"}, data: {requestId: "r1", career: newCareer},
    }), {code: "permission-denied"});
    for (const status of ["SUBMITTED", "UNDER_REVIEW", "APPROVED_FOR_PRINT",
      "PRINTED", "READY_FOR_PICKUP", "DELIVERED"]) {
      before.status = status;
      await assert.rejects(submitCredentialCorrection.run({
        auth, data: {requestId: "r1", career: newCareer},
      }), {code: "failed-precondition"});
    }
    assert.equal(writes.length, 0);
  });

  it("rejects invalid, unchanged-only and non-student career corrections", async () => {
    for (const career of ["", "  ", null, 42, "a".repeat(161), oldCareer]) {
      await assert.rejects(submitCredentialCorrection.run({
        auth, data: {requestId: "r1", career},
      }), {code: "invalid-argument"});
    }
    for (const applicantType of ["TEACHER", "STAFF"]) {
      before.applicantType = applicantType;
      await assert.rejects(submitCredentialCorrection.run({
        auth, data: {requestId: "r1", career: newCareer},
      }), {code: "invalid-argument"});
    }
  });

  it("preserves photo-only corrections and legacy students without applicantType", async () => {
    before.applicantType = undefined;
    await submitCredentialCorrection.run({auth, data: {requestId: "r1", photo}});
    assert.equal(writes[0].data.career, undefined);
    assert.equal(writes[0].data.photoUrl, photo.url);
  });

  it("Saeko import updates profiles without writing credential snapshots or mail", async () => {
    const batch = {
      set: (ref, data) => writes.push({path: ref.path, data}),
      commit: async () => [],
    };
    mock.method(db, "batch", () => batch);
    await importInstitutionalProfiles.run({
      auth: {...auth, token: {...auth.token, admin: true}},
      data: {rows: [profile]},
    });
    assert.ok(writes.some((w) => w.path.startsWith("institutional_profiles/")));
    assert.ok(writes.every((w) =>
      /^(institutional_profiles|audit_logs)\//.test(w.path)));
  });
});
