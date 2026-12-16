import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {it} from "node:test";
import {runInNewContext} from "node:vm";
import target from "../lib/firebase-target.js";

const {adminOptions} = target;
// Independent contract. Never derive the expected destinations from the selector.
const projectId = "demo-credenciales-tup";
const storageBucket = "demo-credenciales-tup.appspot.com";
const config = {projectId, storageBucket, databaseURL: "http://127.0.0.1:9000"};
const lab = {
  GCLOUD_PROJECT: projectId,
  FUNCTIONS_EMULATOR: "true",
  FIREBASE_CONFIG: JSON.stringify(config),
  FIREBASE_EMULATOR_HUB: "127.0.0.1:4400",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  FIREBASE_STORAGE_EMULATOR_HOST: "127.0.0.1:9199",
  STORAGE_EMULATOR_HOST: "http://127.0.0.1:9199",
  LAB_FUNCTIONS_HOST: "127.0.0.1:5001",
};

// Load the actual compiled entry point with a closed set of module doubles.
// No Admin SDK, credentials, application handlers or external transports.
const entry = readFileSync(new URL("../lib/index.js", import.meta.url), "utf8");
function boot(env, calls) {
  const modules = new Map([
    ["./firebase-target", target],
    ["firebase-admin/app", {initializeApp: (...args) => calls.push(["init", ...args])}],
    ["firebase-functions/v2", {
      setGlobalOptions: (opts) => calls.push(["global", structuredClone(opts)]),
    }],
    ["firebase-admin/firestore", {getFirestore: (...args) => {
      calls.push(["firestore", ...args]);
      return {collection: () => ({})};
    }}],
    ["firebase-admin/auth", {getAuth: (...args) => calls.push(["auth", ...args])}],
    ["firebase-admin/storage", {getStorage: (...args) => {
      calls.push(["storage", ...args]);
      return {bucket: (...params) => calls.push(["bucket", ...params])};
    }}],
    ["firebase-functions/v2/https", {onCall: () => undefined}],
    ["crypto", {}], ["qrcode", {}], ["./print-batch-policy", {}],
  ]);
  runInNewContext(entry, {
    process: {env: Object.freeze({...env})},
    exports: {},
    require(name) {
      assert.ok(modules.has(name), "Unexpected module: " + name);
      return modules.get(name);
    },
  });
}

function accepted(env, expected) {
  assert.deepEqual(adminOptions(env), expected);
  const calls = [];
  boot(env, calls);
  assert.deepEqual(calls, [
    ["init", expected], ["global", {region: "us-central1"}],
    ["firestore"], ["auth"], ["storage"], ["bucket"],
  ]);
}

function rejected(env) {
  // Exercise the selector directly before checking the real initialization order.
  assert.throws(() => adminOptions(env));
  const calls = [];
  assert.throws(() => boot(env, calls));
  assert.deepEqual(calls, []);
}

it("uses the demo project and bucket during discovery and execution", () => {
  accepted(lab, {projectId, storageBucket});
  accepted({...lab, GOOGLE_CLOUD_PROJECT: projectId,
    FIREBASE_FIRESTORE_EMULATOR_ADDRESS: lab.FIRESTORE_EMULATOR_HOST},
  {projectId, storageBucket});
});

it("preserves ordinary Admin defaults and region without emulator settings", () => {
  const ordinary = {storageBucket: "credencial-tup.firebasestorage.app"};
  accepted({}, ordinary);
  accepted({
    GCLOUD_PROJECT: "ordinary-fixture",
    GOOGLE_CLOUD_PROJECT: "ordinary-fixture",
    FIREBASE_CONFIG: JSON.stringify({projectId: "ordinary-fixture"}),
  }, ordinary);
});

for (const key of Object.keys(lab)) {
  it("rejects missing " + key, () => {
    const partial = {...lab};
    delete partial[key];
    rejected(partial);
  });
  it("rejects conflicting " + key, () => {
    rejected({...lab, [key]: "other.invalid:1234"});
  });
}

for (const key of Object.keys(config)) {
  it("rejects absent or conflicting FIREBASE_CONFIG." + key, () => {
    const partial = {...config};
    delete partial[key];
    rejected({...lab, FIREBASE_CONFIG: JSON.stringify(partial)});
    rejected({...lab, FIREBASE_CONFIG: JSON.stringify({...config, [key]: "other.invalid"})});
  });
}

it("rejects malformed, empty and non-object Firebase configurations", () => {
  for (const value of ["{", "", "null", "[]", "{}"]) {
    rejected({...lab, FIREBASE_CONFIG: value});
  }
});

it("never treats partial emulation as an ordinary deployment", () => {
  for (const [key, value] of Object.entries(lab)) rejected({[key]: value});
  rejected({GOOGLE_CLOUD_PROJECT: projectId});
  rejected({...lab, GCLOUD_PROJECT: "demo-another"});
  rejected({...lab, GOOGLE_CLOUD_PROJECT: "another-project"});
  rejected({...lab, FIREBASE_FIRESTORE_EMULATOR_ADDRESS: "127.0.0.1:8081"});
});

it("rejects synthetic credentials, overrides and proxies in the lab", () => {
  for (const key of [
    "GOOGLE_APPLICATION_CREDENTIALS", "GOOGLE_APPLICATION_CREDENTIALS_JSON",
    "FIREBASE_TOKEN", "GOOGLE_OAUTH_ACCESS_TOKEN", "CLOUDSDK_AUTH_ACCESS_TOKEN",
    "GOOGLE_CLOUD_UNIVERSE_DOMAIN", "FIREBASE_DATABASE_EMULATOR_HOST",
    "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "__FIREBASE_DEFAULTS__",
  ]) rejected({...lab, [key]: "fixture.invalid"});
});
