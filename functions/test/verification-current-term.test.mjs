import assert from "node:assert/strict";
import {afterEach, beforeEach, describe, it, mock} from "node:test";
import {getFirestore} from "firebase-admin/firestore";
import handlers from "../lib/index.js";

const db = getFirestore();
const token = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
let credential;
let profile;
let empty;

describe("QR current academic data with preserved credential identity", () => {
  beforeEach(() => {
    credential = {email: "tup9999@tecplayacar.edu.mx", applicantType: "STUDENT",
      cycle: "Primer cuatrimestre", career: "Carrera de la credencial", status: "DELIVERED",
      qrToken: token, name: "Estudiante de prueba"};
    profile = {academicStatus: "ACTIVE", currentTerm: "Cuarto cuatrimestre",
      career: "Carrera importada", name: "Nombre diferente en Saeko"};
    empty = false;
    const query = db.collection("credential_requests").where("qrToken", "==", token);
    mock.method(Object.getPrototypeOf(query),
      "get", async () => ({empty, docs: [{data: () => credential}]}));
    mock.method(Object.getPrototypeOf(db.doc("institutional_profiles/test")), "get",
      async () => ({exists: !!profile, data: () => profile}));
    for (const operation of ["set", "update", "delete"]) {
      mock.method(Object.getPrototypeOf(db.doc("institutional_profiles/test")), operation,
        () => assert.fail("Verification must not write data"));
    }
  });
  afterEach(() => mock.restoreAll());
  const verify = () => handlers.verifyCredential.run({data: {token}});

  it("uses current academic data without changing the credential identity", async () => {
    const original = structuredClone(credential);
    const result = await verify();
    assert.equal(result.cycle, "Cuarto cuatrimestre");
    assert.equal(result.cycleSource, "PROFILE");
    assert.equal(result.career, profile.career);
    assert.equal(result.careerSource, "PROFILE");
    assert.equal(result.name, original.name);
    assert.equal(result.academicStatus, "ACTIVE");
    assert.equal(result.valid, true);
    assert.deepEqual(credential, original);
  });

  it("reflects profile updates when scanning the same QR again", async () => {
    await verify();
    profile.currentTerm = "  Quinto cuatrimestre  ";
    profile.career = "  Nueva licenciatura  ";
    const result = await verify();
    assert.equal(result.cycle, "Quinto cuatrimestre");
    assert.equal(result.career, "Nueva licenciatura");
    assert.equal(credential.qrToken, token);
  });

  it("falls back when the profile or its current term is missing or invalid", async () => {
    for (const value of [undefined, null, "", "   ", 4]) {
      profile.currentTerm = value;
      const result = await verify();
      assert.equal(result.cycle, credential.cycle);
      assert.equal(result.cycleSource, "CREDENTIAL");
    }
    profile = null;
    assert.equal((await verify()).cycle, credential.cycle);
  });

  it("supports legacy students without applicantType", async () => {
    delete credential.applicantType;
    credential.source = "LEGACY_IMPORT";
    assert.equal((await verify()).cycle, profile.currentTerm);
    assert.equal((await verify()).career, profile.career);
  });

  it("falls back field by field when current career is absent or invalid", async () => {
    for (const career of [undefined, null, "", "  ", 42]) {
      profile.career = career;
      const result = await verify();
      assert.equal(result.career, credential.career);
      assert.equal(result.careerSource, "CREDENTIAL");
      assert.equal(result.cycleSource, "PROFILE");
    }
    profile = null;
    const result = await verify();
    assert.equal(result.career, credential.career);
    assert.equal(result.academicStatus, null);
  });

  it("does not expose a student term for teachers or staff", async () => {
    for (const type of ["TEACHER", "STAFF"]) {
      credential.applicantType = type;
      const result = await verify();
      assert.equal(result.cycle, "");
      assert.equal(result.cycleSource, undefined);
      assert.equal(result.career, type === "TEACHER" ? "Docente" : credential.career);
      assert.equal(result.careerSource, undefined);
      assert.equal(result.academicStatus, undefined);
    }
  });

  it("preserves academic status and credential validity checks", async () => {
    for (const status of ["WITHDRAWN", "GRADUATED", "SUSPENDED"]) {
      profile.academicStatus = status;
      const result = await verify();
      assert.equal(result.valid, false);
      assert.equal(result.academicStatus, status);
    }
    profile.academicStatus = "ACTIVE";
    credential.status = "REJECTED";
    assert.equal((await verify()).valid, false);
  });

  it("preserves invalid and unknown token responses", async () => {
    await assert.rejects(handlers.verifyCredential.run({data: {token: "bad"}}),
      {code: "invalid-argument"});
    empty = true;
    const result = await verify();
    assert.equal(result.valid, false);
    assert.equal(result.cycle, undefined);
  });
});
