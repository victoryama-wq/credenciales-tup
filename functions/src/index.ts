import {randomUUID} from "crypto";
import {initializeApp} from "firebase-admin/app";
import {adminOptions} from "./firebase-target";
import {getAuth} from "firebase-admin/auth";
import {
  FieldValue,
  Timestamp,
  getFirestore,
} from "firebase-admin/firestore";
import {getStorage} from "firebase-admin/storage";
import {setGlobalOptions} from "firebase-functions/v2";
import {CallableOptions, onCall, HttpsError} from "firebase-functions/v2/https";
import {toBuffer} from "qrcode";
import {
  isPrintBatchRequestStatusClosable,
  isPrintBatchRequestStatusReadyForPickupCompatible,
  shouldAdvancePrintBatchRequest,
  shouldAdvancePrintBatchRequestToReadyForPickup,
  shouldBlockIndividualPrintTransition,
} from "./print-batch-policy";

initializeApp(adminOptions(process.env));
setGlobalOptions({region: "us-central1"});

type CredentialRequestStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "REJECTED"
  | "APPROVED_FOR_PRINT"
  | "PRINTED"
  | "READY_FOR_PICKUP"
  | "DELIVERED";

type CredentialRequestType = "FIRST_TIME" | "REPLACEMENT";
type CredentialApplicantType = "STUDENT" | "TEACHER" | "STAFF";

interface CredentialDocument {
  type: "photo" | "evidence";
  name: string;
  url: string;
  storagePath: string;
  contentType: string;
}

interface CreateCredentialRequestData {
  applicantType?: CredentialApplicantType;
  requestType?: CredentialRequestType;
  email?: string;
  studentId?: string;
  name?: string;
  career?: string;
  cycle?: string;
  phone?: string;
  photo?: CredentialDocument;
  evidence?: CredentialDocument;
}

interface UpdateStatusData {
  requestId?: string;
  status?: CredentialRequestStatus;
  note?: string;
}

interface SubmitCorrectionData {
  requestId?: string;
  note?: string;
  career?: string;
  photo?: CredentialDocument;
  evidence?: CredentialDocument;
}

interface EnsureQrImageData {
  requestId?: string;
}

interface CorrectCredentialNameData {
  requestId?: string;
  name?: string;
  expectedName?: string;
  reason?: string;
}

interface AdminUserData {
  email?: string;
  name?: string;
}

type PrintBatchStatus = "CREATED" | "PRINTED" | "READY_FOR_PICKUP";

interface CreatePrintBatchData {
  requestIds?: string[];
  note?: string;
}

interface MarkPrintBatchPrintedData {
  batchId?: string;
  note?: string;
}

interface MarkPrintBatchReadyForPickupData {
  batchId?: string;
  note?: string;
}

interface VerifyCredentialData {
  token?: string;
}

type InstitutionalAcademicStatus =
  | "ACTIVE"
  | "WITHDRAWN"
  | "GRADUATED"
  | "SUSPENDED";

interface InstitutionalProfileImportRow {
  rowNumber?: number;
  email?: string;
  applicantType?: CredentialApplicantType;
  academicStatus?: InstitutionalAcademicStatus;
  studentId?: string;
  name?: string;
  career?: string;
  currentTerm?: string;
  position?: string;
}

interface ImportInstitutionalProfilesData {
  rows?: InstitutionalProfileImportRow[];
}

interface LegacyCredentialImportRow {
  rowNumber?: number;
  email?: string;
  studentId?: string;
  name?: string;
  career?: string;
  cycle?: string;
  credentialNumber?: string;
  status?: CredentialRequestStatus;
  deliveredAt?: string;
  phone?: string;
}

interface ImportLegacyCredentialsData {
  rows?: LegacyCredentialImportRow[];
}

interface ValidatedLegacyCredentialRow {
  rowNumber: number;
  email: string;
  studentId: string;
  name: string;
  career: string;
  cycle: string;
  credentialNumber: string;
  status: "PRINTED" | "DELIVERED";
  issuedAt: Timestamp;
  phone: string;
}

interface InstitutionalProfile {
  email: string;
  applicantType: CredentialApplicantType;
  academicStatus: InstitutionalAcademicStatus;
  studentId?: string;
  name: string;
  career?: string;
  currentTerm?: string;
  position?: string;
  active: boolean;
  source: "SAEKO" | "LEGACY_IMPORT";
  hasLegacyCredential?: boolean;
  legacyCredentialStatus?: "PRINTED" | "DELIVERED";
  legacyCredentialNumber?: string;
  legacyCredentialImportedAt?: Timestamp;
  importedAt: Timestamp;
  updatedAt: Timestamp;
}

type UserRole = "admin" | "student";

interface StoredCredentialRequest {
  uid: string;
  applicantType?: CredentialApplicantType;
  requestType?: CredentialRequestType;
  email: string;
  studentId: string;
  name: string;
  career: string;
  cycle: string;
  phone: string;
  status: CredentialRequestStatus;
  credentialNumber?: string;
  qrToken?: string;
  verificationUrl?: string;
  qrImageUrl?: string;
  qrImageStoragePath?: string;
  printBatchId?: string;
  photoUrl?: string;
  documents?: CredentialDocument[];
  studentFollowUpAt?: Timestamp;
  studentFollowUpNote?: string;
  studentFollowUpPending?: boolean;
  reviewedAt?: Timestamp;
  updatedAt?: Timestamp;
  source?: string;
  importedAt?: Timestamp;
}

interface StoredPrintBatch {
  createdBy: string;
  requestIds: string[];
  status: PrintBatchStatus;
  total: number;
  note?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
  printedAt?: Timestamp;
  printedBy?: string;
  readyForPickupAt?: Timestamp;
  readyForPickupBy?: string;
}

interface NotificationCopy {
  title: string;
  lead: string;
  body: string;
  nextStep: string;
  statusLabel: string;
}

interface StoredAdminUser {
  email: string;
  name?: string;
  active: boolean;
  protected?: boolean;
  createdAt?: Timestamp;
  createdBy?: string;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

const db = getFirestore();
const adminAuth = getAuth();
const storageBucket = getStorage().bucket();
const requests = db.collection("credential_requests");
const credentialCounters = db.collection("credential_counters");
const institutionalProfiles = db.collection("institutional_profiles");
const printBatches = db.collection("print_batches");
const adminUsers = db.collection("admin_users");
const institutionalEmailDomain = "tecplayacar.edu.mx";
const publicAppUrl = "https://credencial-tup.web.app";
const logoUrl = `${publicAppUrl}/logo-tup.png`;
const callableOptions: CallableOptions = {
  cors: [
    "https://credencial-tup.web.app",
    "https://credencial-tup.firebaseapp.com",
    "http://localhost:4200",
    "http://127.0.0.1:4200",
  ],
  invoker: "public",
};
const bootstrapAdminEmails = new Set([
  "victor.yama@tecplayacar.edu.mx",
  "omar.sanchez@tecplayacar.edu.mx",
  "lizett.mendez@tecplayacar.edu.mx",
]);
const maxNameLength = 120;
const maxCareerLength = 160;
const maxCycleLength = 80;
const maxPhoneLength = 24;
const maxIdentifierLength = 48;
const maxNoteLength = 500;
const maxFileNameLength = 180;
const maxStoragePathLength = 320;
const maxStorageUrlLength = 1200;
const photoContentTypes = new Set(["image/jpeg", "image/png"]);
const evidenceContentTypes = new Set([
  "image/jpeg",
  "image/png",
  "application/pdf",
]);

const allowedTransitions: Record<
  CredentialRequestStatus,
  CredentialRequestStatus[]
> = {
  SUBMITTED: ["UNDER_REVIEW", "REJECTED"],
  UNDER_REVIEW: ["APPROVED_FOR_PRINT", "REJECTED"],
  REJECTED: ["UNDER_REVIEW"],
  APPROVED_FOR_PRINT: ["PRINTED"],
  PRINTED: ["READY_FOR_PICKUP"],
  READY_FOR_PICKUP: ["DELIVERED"],
  DELIVERED: [],
};

const activeStatuses: CredentialRequestStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED_FOR_PRINT",
  "PRINTED",
  "READY_FOR_PICKUP",
];

export const createCredentialRequest = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesión.");
  }

  const data = request.data as CreateCredentialRequestData;
  const email = auth.token.email || data.email || "";
  const normalizedEmail = normalizeEmail(email);
  assertInstitutionalEmail(normalizedEmail);
  assertVerifiedEmail(auth.token.email_verified);
  const institutionalProfile = await getInstitutionalProfile(normalizedEmail);
  const input = validateCreateData(data, auth.uid, normalizedEmail, institutionalProfile);

  if (input.requestType === "FIRST_TIME" && institutionalProfile?.hasLegacyCredential) {
    throw new HttpsError(
      "already-exists",
      "La credencial por primera vez ya existe en el historico institucional."
    );
  }

  const now = Timestamp.now();
  const requestRef = requests.doc();

  await db.runTransaction(async (transaction) => {
    const sameUserCycle = await transaction.get(
      requests
        .where("uid", "==", auth.uid)
        .where("cycle", "==", input.cycle)
    );
    const sameUser = await transaction.get(
      requests.where("uid", "==", auth.uid)
    );
    const sameStudentCycle = await transaction.get(
      requests
        .where("studentId", "==", input.studentId)
        .where("cycle", "==", input.cycle)
    );
    const sameStudent = await transaction.get(
      requests.where("studentId", "==", input.studentId)
    );

    if (
      input.requestType === "FIRST_TIME" &&
      (hasFirstTimeRequest(sameUser.docs) ||
        hasFirstTimeRequest(sameStudent.docs))
    ) {
      throw new HttpsError(
        "already-exists",
        "La credencial por primera vez solo puede solicitarse una vez."
      );
    }

    if (hasActiveRequest(sameUserCycle.docs)) {
      throw new HttpsError(
        "already-exists",
        "Ya tienes una solicitud activa para este cuatrimestre."
      );
    }

    if (hasActiveRequest(sameStudentCycle.docs)) {
      throw new HttpsError(
        "already-exists",
        "El identificador ya tiene una solicitud activa para este periodo."
      );
    }

    const documents = input.evidence ?
      [input.photo, input.evidence] :
      [input.photo];

    const payload: StoredCredentialRequest & {
      photoUrl: string;
      documents: CredentialDocument[];
      timeline: Array<{
        status: CredentialRequestStatus;
        actorUid: string;
        note: string;
        timestamp: Timestamp;
      }>;
      submittedAt: Timestamp;
    } = {
      uid: auth.uid,
      applicantType: input.applicantType,
      requestType: input.requestType,
      email: input.email,
      studentId: input.studentId,
      name: input.name,
      career: input.career,
      cycle: input.cycle,
      phone: input.phone,
      status: "SUBMITTED",
      photoUrl: input.photo.url,
      documents,
      timeline: [
        {
          status: "SUBMITTED",
          actorUid: auth.uid,
          note: `Solicitud enviada por ${applicantTypeLabel(input.applicantType)}.`,
          timestamp: now,
        },
      ],
      submittedAt: now,
      updatedAt: now,
    };

    transaction.set(requestRef, payload);
    writeAudit(transaction, auth.uid, "credential_request.create", requestRef.id, null, payload);
    queueStatusNotification(transaction, requestRef.id, payload, "SUBMITTED", "", now);
  });

  return {requestId: requestRef.id};
});

export const syncUserSession = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesión.");
  }

  const email = normalizeEmail(auth.token.email as string | undefined);

  if (!isInstitutionalEmail(email)) {
    throw new HttpsError(
      "permission-denied",
      "Solo se permiten cuentas institucionales."
    );
  }

  assertVerifiedEmail(auth.token.email_verified);

  const role = await resolveUserRole(email);
  const institutionalProfile = await getInstitutionalProfile(email);
  const userRecord = await adminAuth.getUser(auth.uid);
  const customClaims = userRecord.customClaims || {};
  const nextClaims = {
    ...customClaims,
    role,
    admin: role === "admin",
  };

  if (
    customClaims.role !== nextClaims.role ||
    customClaims.admin !== nextClaims.admin
  ) {
    await adminAuth.setCustomUserClaims(auth.uid, nextClaims);
  }

  const userRef = db.collection("users").doc(auth.uid);
  const userSnapshot = await userRef.get();
  const now = Timestamp.now();
  const profileName = institutionalProfile?.name ||
    resolveDisplayName(
      auth.token.name as string | undefined,
      userRecord.displayName,
      email
    );
  const profile = {
    uid: auth.uid,
    role,
    name: profileName,
    email,
    active: institutionalProfile ? institutionalProfile.active : true,
    applicantType: institutionalProfile?.applicantType || resolveApplicantTypeByEmail(email),
    academicStatus: institutionalProfile?.academicStatus || "ACTIVE",
    studentId: institutionalProfile?.studentId || "",
    career: institutionalProfile?.career || "",
    currentTerm: institutionalProfile?.currentTerm || "",
    position: institutionalProfile?.position || "",
    statusSource: institutionalProfile?.source || "EMAIL_PATTERN",
    updatedAt: now,
  };

  if (userSnapshot.exists) {
    await userRef.set(profile, {merge: true});
  } else {
    await userRef.set({
      ...profile,
      createdAt: now,
    });
  }

  if (institutionalProfile?.hasLegacyCredential) {
    await linkLegacyCredentialRequests(email, auth.uid, now);
  }

  return {role};
});

export const listAdminUsers = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const snapshot = await adminUsers.get();
  const rows = new Map<string, ReturnType<typeof serializeAdminUser>>();

  for (const email of bootstrapAdminEmails) {
    const doc = snapshot.docs.find((item) => item.id === email);
    const data = doc?.data() as StoredAdminUser | undefined;

    rows.set(email, serializeAdminUser(email, {
      ...data,
      email,
      active: true,
      protected: true,
    }));
  }

  for (const doc of snapshot.docs) {
    const data = doc.data() as StoredAdminUser;
    const email = normalizeEmail(data.email || doc.id);

    if (!email || data.active === false || bootstrapAdminEmails.has(email)) {
      continue;
    }

    rows.set(email, serializeAdminUser(email, {
      ...data,
      email,
      protected: false,
    }));
  }

  return {
    admins: Array.from(rows.values()).sort((left, right) =>
      left.email.localeCompare(right.email)
    ),
  };
});

export const addAdminUser = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as AdminUserData;
  const email = normalizeEmail(data.email);
  const name = cleanBoundedString(data.name, "nombre", maxNameLength);

  assertInstitutionalEmail(email);

  const now = Timestamp.now();
  const adminRef = adminUsers.doc(email);
  const before = await adminRef.get();
  const payload: StoredAdminUser = {
    email,
    name,
    active: true,
    protected: bootstrapAdminEmails.has(email),
    createdAt: (before.data() as StoredAdminUser | undefined)?.createdAt || now,
    createdBy: (before.data() as StoredAdminUser | undefined)?.createdBy || auth.uid,
    updatedAt: now,
    updatedBy: auth.uid,
  };

  await adminRef.set(payload, {merge: true});
  const claimsUpdated = await updateAdminClaimsForEmail(email, true);
  await writeAuditLog(
    auth.uid,
    "admin_user.added",
    "admin_users",
    email,
    before.exists ? before.data() : null,
    {...payload, claimsUpdated}
  );

  return {
    ok: true,
    admin: serializeAdminUser(email, payload),
    claimsUpdated,
  };
});

export const removeAdminUser = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as AdminUserData;
  const email = normalizeEmail(data.email);

  assertInstitutionalEmail(email);

  const actorEmail = normalizeEmail(auth.token.email as string | undefined);

  if (email === actorEmail) {
    throw new HttpsError(
      "failed-precondition",
      "No puedes quitar tu propio acceso administrativo."
    );
  }

  if (bootstrapAdminEmails.has(email)) {
    throw new HttpsError(
      "failed-precondition",
      "Este administrador base esta protegido."
    );
  }

  const now = Timestamp.now();
  const adminRef = adminUsers.doc(email);
  const before = await adminRef.get();

  if (!before.exists || (before.data() as StoredAdminUser).active === false) {
    throw new HttpsError("not-found", "El administrador no existe o ya fue removido.");
  }

  const changes = {
    active: false,
    updatedAt: now,
    updatedBy: auth.uid,
  };

  await adminRef.set(changes, {merge: true});
  const claimsUpdated = await updateAdminClaimsForEmail(email, false);
  await writeAuditLog(
    auth.uid,
    "admin_user.removed",
    "admin_users",
    email,
    before.data(),
    {...changes, claimsUpdated}
  );

  return {ok: true, claimsUpdated};
});

export const updateCredentialRequestStatus = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesión.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as UpdateStatusData;
  const requestId = requireString(data.requestId, "requestId");
  const status = requireStatus(data.status);
  const note = cleanBoundedString(data.note, "nota", maxNoteLength);
  const requestRef = requests.doc(requestId);
  const now = Timestamp.now();

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(requestRef);

    if (!snapshot.exists) {
      throw new HttpsError("not-found", "La solicitud no existe.");
    }

    const before = snapshot.data() as StoredCredentialRequest;

    if (!allowedTransitions[before.status]?.includes(status)) {
      throw new HttpsError(
        "failed-precondition",
        "La transición de estatus no está permitida."
      );
    }

    if (status === "REJECTED" && !note) {
      throw new HttpsError(
        "invalid-argument",
        "El rechazo requiere un motivo."
      );
    }

    if (
      before.status === "REJECTED" &&
      status === "UNDER_REVIEW" &&
      before.studentFollowUpPending !== true
    ) {
      throw new HttpsError(
        "failed-precondition",
        "El alumno debe enviar seguimiento antes de reabrir la revision."
      );
    }

    if (
      before.status === "APPROVED_FOR_PRINT" &&
      status === "PRINTED" &&
      before.printBatchId
    ) {
      const batchSnapshot = await transaction.get(
        printBatches.doc(before.printBatchId)
      );
      const printBatch = batchSnapshot.data() as StoredPrintBatch | undefined;

      if (
        batchSnapshot.exists &&
        shouldBlockIndividualPrintTransition(
          before.status,
          status,
          printBatch?.status
        )
      ) {
        throw new HttpsError(
          "failed-precondition",
          `La solicitud pertenece al lote ${before.printBatchId}. ` +
            "Marca el lote como impreso desde Lotes de impresion."
        );
      }
    }

    const credentialIdentity = status === "APPROVED_FOR_PRINT" ?
      await ensureCredentialIdentity(transaction, before, now) :
      null;
    const changes = buildStatusChanges(
      before,
      status,
      auth.uid,
      note,
      now,
      credentialIdentity
    );

    transaction.update(requestRef, changes);
    writeAudit(
      transaction,
      auth.uid,
      "credential_request.status_changed",
      requestRef.id,
      before,
      buildAuditAfter(before, changes)
    );
    queueStatusNotification(transaction, requestRef.id, before, status, note, now);
  });

  return {ok: true};
});

export const correctCredentialName = onCall(callableOptions, async (request) => {
  const auth = request.auth;
  if (!auth) throw new HttpsError("unauthenticated", "Inicia sesión.");
  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }
  const data = (request.data || {}) as CorrectCredentialNameData;
  const requestId = requireString(data.requestId, "requestId");
  const name = requireBoundedString(data.name, "nombre", maxNameLength);
  const expectedName = requireBoundedString(data.expectedName, "nombre anterior", maxNameLength);
  const reason = requireBoundedString(data.reason, "motivo", maxNoteLength);
  const requestRef = requests.doc(requestId);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(requestRef);
    if (!snapshot.exists) throw new HttpsError("not-found", "La solicitud no existe.");
    const before = snapshot.data() as StoredCredentialRequest;
    if ((before.applicantType || "STUDENT") !== "STUDENT") {
      throw new HttpsError("failed-precondition", "La corrección es solo para estudiantes.");
    }
    if (before.name.trim() !== expectedName) {
      throw new HttpsError("failed-precondition",
        "El nombre cambió. Cierra y vuelve a abrir la corrección.");
    }
    if (name === before.name.trim()) {
      throw new HttpsError("invalid-argument", "Escribe un nombre distinto al registrado.");
    }
    const nameCorrectedAfterPrint = ["PRINTED", "READY_FOR_PICKUP", "DELIVERED"]
      .includes(before.status);
    const now = Timestamp.now();
    transaction.update(requestRef,
      {name, nameCorrectedAt: now, nameCorrectedAfterPrint, updatedAt: now});
    writeAudit(transaction, auth.uid, "credential_request.name_corrected", requestId,
      {name: before.name}, {name, reason, status: before.status, nameCorrectedAfterPrint});
    return {ok: true, name, nameCorrectedAfterPrint};
  });
});

export const submitCredentialCorrection = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  const data = request.data as SubmitCorrectionData;
  const requestId = requireString(data.requestId, "requestId");
  const note = cleanBoundedString(data.note, "nota", maxNoteLength);
  const requestRef = requests.doc(requestId);
  const now = Timestamp.now();

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(requestRef);

    if (!snapshot.exists) {
      throw new HttpsError("not-found", "La solicitud no existe.");
    }

    const before = snapshot.data() as StoredCredentialRequest;

    if (before.uid !== auth.uid) {
      throw new HttpsError(
        "permission-denied",
        "Solo puedes dar seguimiento a tu propia solicitud."
      );
    }

    if (before.status !== "REJECTED") {
      throw new HttpsError(
        "failed-precondition",
        "Solo se puede dar seguimiento a solicitudes rechazadas."
      );
    }

    const photo = data.photo ? validateDocument(data.photo, "photo", auth.uid) : null;
    const evidence = data.evidence ?
      validateDocument(data.evidence, "evidence", auth.uid) :
      null;

    let correctedCareer: string | undefined;
    if (data.career !== undefined) {
      if ((before.applicantType || "STUDENT") !== "STUDENT") {
        throw new HttpsError("invalid-argument", "Solo estudiantes pueden corregir la carrera.");
      }
      correctedCareer = requireBoundedString(data.career, "career", maxCareerLength);
    }
    const careerChanged = correctedCareer !== undefined && correctedCareer !== before.career;

    if (!photo && !evidence && !note && !careerChanged) {
      throw new HttpsError(
        "invalid-argument",
        "Adjunta una correccion o escribe una nota de seguimiento."
      );
    }

    const nextDocuments = mergeCorrectionDocuments(before.documents || [], photo, evidence);
    const changes: Record<string, unknown> = {
      documents: nextDocuments,
      studentFollowUpAt: now,
      studentFollowUpNote: note,
      studentFollowUpPending: true,
      updatedAt: now,
      timeline: FieldValue.arrayUnion({
        status: "REJECTED",
        actorUid: auth.uid,
        note: careerChanged ?
          `Cambio de carrera: ${before.career} → ${correctedCareer}.${note ? " " + note : ""}` :
          note || "Alumno envio seguimiento de correccion.",
        timestamp: now,
      }),
    };

    if (photo) {
      changes.photoUrl = photo.url;
    }
    if (careerChanged) {
      changes.career = correctedCareer;
    }

    transaction.update(requestRef, changes);
    writeAudit(
      transaction,
      auth.uid,
      "credential_request.student_follow_up",
      requestRef.id,
      before,
      buildAuditAfter(before, changes)
    );
  });

  return {ok: true};
});

export const createPrintBatch = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as CreatePrintBatchData;
  const requestIds = requireRequestIds(data.requestIds);
  const note = cleanBoundedString(data.note, "nota", maxNoteLength);
  const batchRef = printBatches.doc();
  const now = Timestamp.now();

  await db.runTransaction(async (transaction) => {
    const snapshots = await Promise.all(
      requestIds.map((requestId) => transaction.get(requests.doc(requestId)))
    );

    for (const snapshot of snapshots) {
      if (!snapshot.exists) {
        throw new HttpsError("not-found", "Una solicitud del lote no existe.");
      }

      const credential = snapshot.data() as StoredCredentialRequest;

      if (credential.status !== "APPROVED_FOR_PRINT") {
        throw new HttpsError(
          "failed-precondition",
          "Solo se pueden lotificar solicitudes aprobadas para impresion."
        );
      }

      if (credential.printBatchId) {
        throw new HttpsError(
          "already-exists",
          "Una solicitud seleccionada ya pertenece a otro lote."
        );
      }
    }

    const payload: StoredPrintBatch = {
      createdBy: auth.uid,
      requestIds,
      status: "CREATED",
      total: requestIds.length,
      note,
      createdAt: now,
      updatedAt: now,
    };

    transaction.set(batchRef, payload);

    for (const snapshot of snapshots) {
      transaction.update(snapshot.ref, {
        printBatchId: batchRef.id,
        updatedAt: now,
        timeline: FieldValue.arrayUnion({
          status: "APPROVED_FOR_PRINT",
          actorUid: auth.uid,
          note: `Solicitud agregada al lote ${batchRef.id}.`,
          timestamp: now,
        }),
      });
    }

    writeAudit(
      transaction,
      auth.uid,
      "print_batch.create",
      batchRef.id,
      null,
      payload,
      "print_batches"
    );
  });

  return {batchId: batchRef.id};
});

export const markPrintBatchPrinted = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as MarkPrintBatchPrintedData;
  const batchId = requireString(data.batchId, "batchId");
  const cleanNote = cleanBoundedString(data.note, "nota", maxNoteLength);
  const note = cleanNote ?
    cleanNote :
    `Credencial impresa en lote ${batchId}.`;
  const batchRef = printBatches.doc(batchId);
  const now = Timestamp.now();

  await db.runTransaction(async (transaction) => {
    const batchSnapshot = await transaction.get(batchRef);

    if (!batchSnapshot.exists) {
      throw new HttpsError("not-found", "El lote no existe.");
    }

    const printBatch = batchSnapshot.data() as StoredPrintBatch;

    if (printBatch.status !== "CREATED") {
      throw new HttpsError("failed-precondition", "El lote ya fue marcado como impreso.");
    }

    const requestIds = requireRequestIds(printBatch.requestIds);
    const snapshots = await Promise.all(
      requestIds.map((requestId) => transaction.get(requests.doc(requestId)))
    );

    for (const snapshot of snapshots) {
      if (!snapshot.exists) {
        throw new HttpsError("not-found", "Una solicitud del lote no existe.");
      }

      const credential = snapshot.data() as StoredCredentialRequest;

      if (!isPrintBatchRequestStatusClosable(credential.status)) {
        throw new HttpsError(
          "failed-precondition",
          "El lote contiene solicitudes que ya no estan listas para imprimir."
        );
      }
    }

    for (const snapshot of snapshots) {
      const before = snapshot.data() as StoredCredentialRequest;

      if (!shouldAdvancePrintBatchRequest(before.status)) {
        continue;
      }

      const changes = buildStatusChanges(
        before,
        "PRINTED",
        auth.uid,
        note,
        now,
        null
      );

      changes.printBatchId = batchId;
      transaction.update(snapshot.ref, changes);
      writeAudit(
        transaction,
        auth.uid,
        "credential_request.batch_printed",
        snapshot.id,
        before,
        buildAuditAfter(before, changes)
      );
      queueStatusNotification(transaction, snapshot.id, before, "PRINTED", note, now);
    }

    transaction.update(batchRef, {
      status: "PRINTED",
      printedAt: now,
      printedBy: auth.uid,
      updatedAt: now,
    });
    writeAudit(
      transaction,
      auth.uid,
      "print_batch.printed",
      batchId,
      printBatch,
      {
        ...printBatch,
        status: "PRINTED",
        printedAt: now,
        printedBy: auth.uid,
        updatedAt: now,
      },
      "print_batches"
    );
  });

  return {ok: true};
});

export const markPrintBatchReadyForPickup = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as MarkPrintBatchReadyForPickupData;
  const batchId = requireString(data.batchId, "batchId");
  const cleanNote = cleanBoundedString(data.note, "nota", maxNoteLength);
  const note = cleanNote ?
    cleanNote :
    `Credencial lista para entrega en lote ${batchId}.`;
  const batchRef = printBatches.doc(batchId);
  const now = Timestamp.now();

  await db.runTransaction(async (transaction) => {
    const batchSnapshot = await transaction.get(batchRef);

    if (!batchSnapshot.exists) {
      throw new HttpsError("not-found", "El lote no existe.");
    }

    const printBatch = batchSnapshot.data() as StoredPrintBatch;

    if (printBatch.status === "READY_FOR_PICKUP") {
      throw new HttpsError(
        "failed-precondition",
        "El lote ya fue marcado como listo para entrega."
      );
    }

    if (printBatch.status !== "PRINTED") {
      throw new HttpsError(
        "failed-precondition",
        "Primero debes marcar el lote como impreso."
      );
    }

    const requestIds = requireRequestIds(printBatch.requestIds);
    const snapshots = await Promise.all(
      requestIds.map((requestId) => transaction.get(requests.doc(requestId)))
    );

    for (const snapshot of snapshots) {
      if (!snapshot.exists) {
        throw new HttpsError("not-found", "Una solicitud del lote no existe.");
      }

      const credential = snapshot.data() as StoredCredentialRequest;

      if (!isPrintBatchRequestStatusReadyForPickupCompatible(credential.status)) {
        throw new HttpsError(
          "failed-precondition",
          "El lote contiene solicitudes que aun no estan impresas."
        );
      }
    }

    for (const snapshot of snapshots) {
      const before = snapshot.data() as StoredCredentialRequest;

      if (!shouldAdvancePrintBatchRequestToReadyForPickup(before.status)) {
        continue;
      }

      const changes = buildStatusChanges(
        before,
        "READY_FOR_PICKUP",
        auth.uid,
        note,
        now,
        null
      );

      changes.printBatchId = batchId;
      transaction.update(snapshot.ref, changes);
      writeAudit(
        transaction,
        auth.uid,
        "credential_request.batch_ready_for_pickup",
        snapshot.id,
        before,
        buildAuditAfter(before, changes)
      );
      queueStatusNotification(
        transaction,
        snapshot.id,
        before,
        "READY_FOR_PICKUP",
        note,
        now
      );
    }

    const batchChanges = {
      status: "READY_FOR_PICKUP" as const,
      readyForPickupAt: now,
      readyForPickupBy: auth.uid,
      updatedAt: now,
    };
    transaction.update(batchRef, batchChanges);
    writeAudit(
      transaction,
      auth.uid,
      "print_batch.ready_for_pickup",
      batchId,
      printBatch,
      {...printBatch, ...batchChanges},
      "print_batches"
    );
  });

  return {ok: true};
});

export const verifyCredential = onCall(callableOptions, async (request) => {
  const data = request.data as VerifyCredentialData;
  const token = requireString(data.token, "token");

  if (!/^[a-f0-9-]{20,}$/i.test(token)) {
    throw new HttpsError("invalid-argument", "Token de verificación inválido.");
  }

  const snapshot = await requests.where("qrToken", "==", token).limit(1).get();

  if (snapshot.empty) {
    return {
      valid: false,
      message: "No encontramos una credencial asociada a este QR.",
    };
  }

  const credential = snapshot.docs[0].data() as StoredCredentialRequest;
  const profile = await getInstitutionalProfile(credential.email);
  const isStudent = credential.applicantType === "STUDENT" || !credential.applicantType;
  const currentTerm = typeof profile?.currentTerm === "string" ? profile.currentTerm.trim() : "";
  const currentCareer = typeof profile?.career === "string" ? profile.career.trim() : "";
  const validStatuses: CredentialRequestStatus[] = [
    "APPROVED_FOR_PRINT",
    "PRINTED",
    "READY_FOR_PICKUP",
    "DELIVERED",
  ];
  const valid =
    validStatuses.includes(credential.status) &&
    (!profile || profile.academicStatus === "ACTIVE");

  return {
    valid,
    message: valid ?
      "Credencial institucional válida." :
      "La credencial no se encuentra vigente para verificación.",
    status: credential.status,
    credentialNumber: credential.credentialNumber || "",
    applicantType: credential.applicantType || "STUDENT",
    name: credential.name,
    career: credential.applicantType === "TEACHER" ? "Docente" :
      isStudent ? currentCareer || credential.career : credential.career,
    cycle: isStudent ? currentTerm || credential.cycle : "",
    ...(isStudent ? {cycleSource: currentTerm ? "PROFILE" : "CREDENTIAL"} : {}),
    ...(isStudent ? {careerSource: currentCareer ? "PROFILE" : "CREDENTIAL",
      academicStatus: profile?.academicStatus || null} : {}),
    verifiedAt: new Date().toISOString(),
  };
});

export const ensureCredentialQrImage = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as EnsureQrImageData;
  const requestId = requireString(data.requestId, "requestId");
  const snapshot = await requests.doc(requestId).get();

  if (!snapshot.exists) {
    throw new HttpsError("not-found", "La solicitud no existe.");
  }

  const credential = snapshot.data() as StoredCredentialRequest;

  if (credential.qrImageUrl) {
    return {
      qrImageUrl: credential.qrImageUrl,
      qrImageStoragePath: credential.qrImageStoragePath || "",
    };
  }

  if (!credential.qrToken) {
    throw new HttpsError(
      "failed-precondition",
      "La solicitud aun no tiene token QR."
    );
  }

  const verificationUrl = credential.verificationUrl || buildVerificationUrl(credential.qrToken);
  const qrImageStoragePath = `credential-qrs/${requestId}.png`;
  const downloadToken = randomUUID();
  const qrBuffer = await toBuffer(verificationUrl, {
    errorCorrectionLevel: "M",
    margin: 1,
    scale: 5,
  });

  await storageBucket.file(qrImageStoragePath).save(qrBuffer, {
    metadata: {
      cacheControl: "public,max-age=31536000,immutable",
      contentType: "image/png",
      metadata: {
        firebaseStorageDownloadTokens: downloadToken,
      },
    },
  });

  const qrImageUrl = buildStorageDownloadUrl(qrImageStoragePath, downloadToken);

  await snapshot.ref.update({
    qrImageUrl,
    qrImageStoragePath,
    updatedAt: Timestamp.now(),
  });

  return {
    qrImageUrl,
    qrImageStoragePath,
  };
});

export const importInstitutionalProfiles = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as ImportInstitutionalProfilesData;
  const rows = Array.isArray(data.rows) ? data.rows : [];

  if (!rows.length) {
    throw new HttpsError("invalid-argument", "El archivo no contiene registros.");
  }

  if (rows.length > 3000) {
    throw new HttpsError(
      "invalid-argument",
      "Importa un maximo de 3000 registros por archivo."
    );
  }

  const now = Timestamp.now();
  const profiles = rows.map((row, index) => validateInstitutionalProfileRow(row, index, now));
  let imported = 0;

  for (let index = 0; index < profiles.length; index += 450) {
    const chunk = profiles.slice(index, index + 450);
    await db.runTransaction(async (transaction) => {
      const refs = chunk.map((profile) => institutionalProfiles.doc(profile.email));
      // Read before writing so concurrent profile edits are preserved on retry.
      const snapshots = await transaction.getAll(...refs);
      chunk.forEach((profile, position) => {
        const existing = snapshots[position];
        const before = existing.data() as InstitutionalProfile | undefined;
        const existingType = before?.applicantType || resolveApplicantTypeByEmail(profile.email);
        if (existing.exists &&
          (profile.applicantType === "STUDENT" || existingType === "STUDENT")) {
          if (existingType !== "STUDENT" || profile.applicantType !== "STUDENT") {
            throw new HttpsError("failed-precondition",
              "No se puede cambiar el tipo de un perfil de estudiante mediante esta importación.");
          }
          transaction.update(refs[position], {
            academicStatus: profile.academicStatus,
            active: profile.active,
            career: profile.career,
            currentTerm: profile.currentTerm,
            importedAt: now,
            updatedAt: now,
          });
        } else {
          transaction.set(refs[position], profile, {merge: true});
        }
      });
    });
    imported += chunk.length;
  }

  const batch = db.batch();
  batch.set(db.collection("audit_logs").doc(), {
    actorUid: auth.uid,
    action: "institutional_profiles.import",
    entity: "institutional_profiles",
    entityId: "saeko-import",
    before: null,
    after: {
      imported,
      total: rows.length,
      source: "SAEKO",
      studentUpdateScope: "ACADEMIC_ONLY",
    },
    timestamp: now,
  });

  await batch.commit();

  return {
    ok: true,
    imported,
    total: rows.length,
  };
});

export const importLegacyCredentials = onCall(callableOptions, async (request) => {
  const auth = request.auth;

  if (!auth) {
    throw new HttpsError("unauthenticated", "Inicia sesion.");
  }

  if (!isAdmin(auth.token)) {
    throw new HttpsError("permission-denied", "Requiere rol administrativo.");
  }

  const data = request.data as ImportLegacyCredentialsData;
  const rows = Array.isArray(data.rows) ? data.rows : [];

  if (!rows.length) {
    throw new HttpsError("invalid-argument", "El archivo no contiene registros.");
  }

  if (rows.length > 3000) {
    throw new HttpsError(
      "invalid-argument",
      "Importa un maximo de 3000 registros por archivo."
    );
  }

  const now = Timestamp.now();
  const legacyRows = rows.map((row, index) => validateLegacyCredentialRow(row, index, now));
  const existingFirstTime = await findExistingFirstTimeKeys(legacyRows);
  const userUidByEmail = await resolveExistingUserUids(legacyRows.map((row) => row.email));
  let batch = db.batch();
  let pendingWrites = 0;
  let imported = 0;
  let skipped = 0;

  for (const legacyRow of legacyRows) {
    if (
      existingFirstTime.studentIds.has(legacyRow.studentId) ||
      existingFirstTime.emails.has(legacyRow.email)
    ) {
      skipped++;
      continue;
    }

    const uid = userUidByEmail.get(legacyRow.email) || legacyUid(legacyRow.email);
    const requestRef = requests.doc();
    const requestPayload = buildLegacyCredentialPayload(legacyRow, uid, auth.uid, now);
    const profilePayload = buildLegacyInstitutionalProfile(legacyRow, now);

    batch.set(requestRef, requestPayload);
    batch.set(institutionalProfiles.doc(legacyRow.email), profilePayload, {merge: true});
    pendingWrites += 2;
    imported++;
    existingFirstTime.studentIds.add(legacyRow.studentId);
    existingFirstTime.emails.add(legacyRow.email);

    if (pendingWrites >= 420) {
      await batch.commit();
      batch = db.batch();
      pendingWrites = 0;
    }
  }

  batch.set(db.collection("audit_logs").doc(), {
    actorUid: auth.uid,
    action: "legacy_credentials.import",
    entity: "credential_requests",
    entityId: "legacy-import",
    before: null,
    after: {
      imported,
      skipped,
      total: rows.length,
      source: "LEGACY_IMPORT",
    },
    timestamp: now,
  });

  await batch.commit();

  return {
    ok: true,
    imported,
    skipped,
    total: rows.length,
  };
});

function validateCreateData(
  data: CreateCredentialRequestData,
  uid: string,
  email: string,
  profile: InstitutionalProfile | null
) {
  const normalizedEmail = normalizeEmail(email);
  const applicantType = resolveApplicantTypeByEmail(normalizedEmail);
  const profileApplicantType = profile?.applicantType || applicantType;

  if (profile && profile.academicStatus !== "ACTIVE") {
    const statusLabel = academicStatusLabel(profile.academicStatus);

    throw new HttpsError(
      "failed-precondition",
      `Tu perfil institucional aparece como ${statusLabel}. ` +
        "Contacta a Control Escolar."
    );
  }

  const requestType = requireRequestType(data.requestType);
  const photo = validateDocument(data.photo, "photo", uid);
  const evidence = requestType === "REPLACEMENT" ?
    validateDocument(data.evidence, "evidence", uid) :
    null;
  const isStudent = profileApplicantType === "STUDENT";
  const isStaff = profileApplicantType === "STAFF";
  const rawStudentId = profile?.studentId || data.studentId;
  const rawCareer = isStudent ?
    data.career :
    isStaff ?
      profile?.position || profile?.career || data.career :
      "Docente";

  return {
    applicantType: profileApplicantType,
    requestType,
    email: normalizedEmail,
    studentId: isStudent ?
      normalizeStudentId(
        requireBoundedString(rawStudentId, "studentId", maxIdentifierLength)
      ) :
      buildNonStudentIdentifier(normalizedEmail, uid),
    name: requireBoundedString(profile?.name || data.name, "name", maxNameLength),
    career: requireBoundedString(rawCareer, "career", maxCareerLength),
    cycle: isStudent ?
      requireBoundedString(profile?.currentTerm || data.cycle, "cycle", maxCycleLength) :
      "No aplica",
    phone: isStudent ?
      normalizePhone(requireBoundedString(data.phone, "phone", maxPhoneLength)) :
      "No aplica",
    photo,
    evidence,
  };
}

function validateInstitutionalProfileRow(
  row: InstitutionalProfileImportRow,
  index: number,
  now: Timestamp
): InstitutionalProfile {
  const rowNumber = row.rowNumber || index + 2;
  const email = normalizeEmail(row.email);
  const applicantType = requireApplicantType(row.applicantType, email, rowNumber);
  const academicStatus = requireAcademicStatus(row.academicStatus, rowNumber);
  const isStudent = applicantType === "STUDENT";
  const isStaff = applicantType === "STAFF";
  const position = cleanOptionalString(row.position || row.career);
  const profile: InstitutionalProfile = {
    email,
    applicantType,
    academicStatus,
    name: requireBoundedString(row.name, `nombre fila ${rowNumber}`, maxNameLength),
    active: academicStatus === "ACTIVE",
    source: "SAEKO",
    importedAt: now,
    updatedAt: now,
  };

  if (isStudent) {
    profile.studentId = normalizeStudentId(
      requireBoundedString(row.studentId, `matricula fila ${rowNumber}`, maxIdentifierLength),
      `matricula fila ${rowNumber}`
    );
    profile.career = requireBoundedString(
      row.career,
      `programa fila ${rowNumber}`,
      maxCareerLength
    );
    profile.currentTerm = requireBoundedString(
      row.currentTerm,
      `cuatrimestre fila ${rowNumber}`,
      maxCycleLength
    );
  } else if (isStaff) {
    profile.position = requireBoundedString(
      position,
      `puesto fila ${rowNumber}`,
      maxCareerLength
    );
    profile.career = profile.position;
  } else {
    profile.position = "Docente";
    profile.career = "Docente";
  }

  return profile;
}

function validateLegacyCredentialRow(
  row: LegacyCredentialImportRow,
  index: number,
  now: Timestamp
): ValidatedLegacyCredentialRow {
  const rowNumber = row.rowNumber || index + 2;
  const email = normalizeEmail(row.email);
  assertInstitutionalEmail(email);

  if (resolveApplicantTypeByEmail(email) !== "STUDENT") {
    throw new HttpsError(
      "invalid-argument",
      `La fila ${rowNumber} no corresponde a una cuenta de alumno.`
    );
  }

  const studentId = normalizeStudentId(
    requireBoundedString(row.studentId, `matricula fila ${rowNumber}`, maxIdentifierLength),
    `matricula fila ${rowNumber}`
  );
  const credentialNumber = cleanBoundedString(
    row.credentialNumber,
    `folio fila ${rowNumber}`,
    maxIdentifierLength
  ) || `LEG-${studentId}`;
  const status = requireLegacyCredentialStatus(row.status, rowNumber);
  const phone = cleanBoundedString(row.phone, `telefono fila ${rowNumber}`, maxPhoneLength);

  if (phone) {
    normalizePhone(phone);
  }

  return {
    rowNumber,
    email,
    studentId,
    name: requireBoundedString(row.name, `nombre fila ${rowNumber}`, maxNameLength),
    career: requireBoundedString(row.career, `programa fila ${rowNumber}`, maxCareerLength),
    cycle: requireBoundedString(row.cycle, `cuatrimestre fila ${rowNumber}`, maxCycleLength),
    credentialNumber: normalizeIdentifier(credentialNumber, `folio fila ${rowNumber}`),
    status,
    issuedAt: parseLegacyDate(row.deliveredAt, rowNumber, now),
    phone: phone || "No registrado",
  };
}

function requireLegacyCredentialStatus(
  value: unknown,
  rowNumber: number
): "PRINTED" | "DELIVERED" {
  if (value === "PRINTED" || value === "DELIVERED") {
    return value;
  }

  throw new HttpsError(
    "invalid-argument",
    `Estatus historico invalido en fila ${rowNumber}.`
  );
}

async function findExistingFirstTimeKeys(rows: ValidatedLegacyCredentialRow[]) {
  const studentIds = new Set<string>();
  const emails = new Set<string>();
  const rowStudentIds = uniqueStrings(rows.map((row) => row.studentId));
  const rowEmails = uniqueStrings(rows.map((row) => row.email));

  for (const chunk of chunkArray(rowStudentIds, 30)) {
    const snapshot = await requests.where("studentId", "in", chunk).get();
    collectFirstTimeKeys(snapshot.docs, studentIds, emails);
  }

  for (const chunk of chunkArray(rowEmails, 30)) {
    const snapshot = await requests.where("email", "in", chunk).get();
    collectFirstTimeKeys(snapshot.docs, studentIds, emails);
  }

  return {studentIds, emails};
}

function collectFirstTimeKeys(
  docs: FirebaseFirestore.QueryDocumentSnapshot[],
  studentIds: Set<string>,
  emails: Set<string>
): void {
  for (const doc of docs) {
    const data = doc.data() as StoredCredentialRequest;

    if (!data.requestType || data.requestType === "FIRST_TIME") {
      studentIds.add(data.studentId);
      emails.add(data.email);
    }
  }
}

async function resolveExistingUserUids(emails: string[]): Promise<Map<string, string>> {
  const userUidByEmail = new Map<string, string>();

  for (const chunk of chunkArray(uniqueStrings(emails), 100)) {
    try {
      const result = await adminAuth.getUsers(chunk.map((email) => ({email})));

      for (const user of result.users) {
        if (user.email) {
          userUidByEmail.set(normalizeEmail(user.email), user.uid);
        }
      }
    } catch (_error) {
      continue;
    }
  }

  return userUidByEmail;
}

async function linkLegacyCredentialRequests(
  email: string,
  uid: string,
  now: Timestamp
): Promise<void> {
  const snapshot = await requests.where("email", "==", email).get();
  const legacyDocs = snapshot.docs.filter((doc) => {
    const data = doc.data() as StoredCredentialRequest;

    return data.source === "LEGACY_IMPORT" && data.uid === legacyUid(email);
  });

  if (!legacyDocs.length) {
    return;
  }

  const batch = db.batch();

  for (const doc of legacyDocs) {
    batch.update(doc.ref, {
      uid,
      updatedAt: now,
    });
  }

  await batch.commit();
}

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

function legacyUid(email: string): string {
  return `legacy:${email}`;
}

function parseLegacyDate(value: unknown, rowNumber: number, fallback: Timestamp): Timestamp {
  const clean = cleanOptionalString(value);

  if (!clean) {
    return fallback;
  }

  const date = new Date(clean);

  if (Number.isNaN(date.getTime())) {
    throw new HttpsError(
      "invalid-argument",
      `Fecha de entrega invalida en fila ${rowNumber}.`
    );
  }

  return Timestamp.fromDate(date);
}

function buildLegacyCredentialPayload(
  row: ValidatedLegacyCredentialRow,
  uid: string,
  actorUid: string,
  now: Timestamp
) {
  const qrToken = randomUUID();
  const timeline = [
    {
      status: "SUBMITTED",
      actorUid,
      note: "Registro historico importado.",
      timestamp: row.issuedAt,
    },
    {
      status: "APPROVED_FOR_PRINT",
      actorUid,
      note: "Credencial historica aprobada para impresion.",
      timestamp: row.issuedAt,
    },
    {
      status: "PRINTED",
      actorUid,
      note: "Credencial historica impresa.",
      timestamp: row.issuedAt,
    },
  ];

  if (row.status === "DELIVERED") {
    timeline.push(
      {
        status: "READY_FOR_PICKUP",
        actorUid,
        note: "Credencial historica lista para entrega.",
        timestamp: row.issuedAt,
      },
      {
        status: "DELIVERED",
        actorUid,
        note: "Credencial historica entregada.",
        timestamp: row.issuedAt,
      }
    );
  }

  return {
    uid,
    applicantType: "STUDENT",
    requestType: "FIRST_TIME",
    email: row.email,
    studentId: row.studentId,
    name: row.name,
    career: row.career,
    cycle: row.cycle,
    phone: row.phone,
    status: row.status,
    photoUrl: `${publicAppUrl}/logo-tup.png`,
    documents: [],
    timeline,
    submittedAt: row.issuedAt,
    reviewedAt: row.issuedAt,
    printedAt: row.issuedAt,
    readyForPickupAt: row.status === "DELIVERED" ? row.issuedAt : null,
    deliveredAt: row.status === "DELIVERED" ? row.issuedAt : null,
    updatedAt: now,
    credentialNumber: row.credentialNumber,
    qrToken,
    verificationUrl: buildVerificationUrl(qrToken),
    source: "LEGACY_IMPORT",
    importedAt: now,
  };
}

function buildLegacyInstitutionalProfile(
  row: ValidatedLegacyCredentialRow,
  now: Timestamp
): InstitutionalProfile {
  return {
    email: row.email,
    applicantType: "STUDENT",
    academicStatus: "ACTIVE",
    studentId: row.studentId,
    name: row.name,
    career: row.career,
    currentTerm: row.cycle,
    active: true,
    source: "LEGACY_IMPORT",
    hasLegacyCredential: true,
    legacyCredentialStatus: row.status,
    legacyCredentialNumber: row.credentialNumber,
    legacyCredentialImportedAt: now,
    importedAt: now,
    updatedAt: now,
  };
}

async function getInstitutionalProfile(email: string): Promise<InstitutionalProfile | null> {
  const normalizedEmail = normalizeEmail(email);
  const snapshot = await institutionalProfiles.doc(normalizedEmail).get();

  if (!snapshot.exists) {
    return null;
  }

  return snapshot.data() as InstitutionalProfile;
}

function requireApplicantType(
  value: unknown,
  email: string,
  rowNumber: number
): CredentialApplicantType {
  if (value === "STUDENT" || value === "TEACHER" || value === "STAFF") {
    return value;
  }

  const resolved = resolveApplicantTypeByEmail(email);

  if (resolved) {
    return resolved;
  }

  throw new HttpsError("invalid-argument", `Tipo de solicitante invalido en fila ${rowNumber}.`);
}

function requireAcademicStatus(value: unknown, rowNumber: number): InstitutionalAcademicStatus {
  if (
    value === "ACTIVE" ||
    value === "WITHDRAWN" ||
    value === "GRADUATED" ||
    value === "SUSPENDED"
  ) {
    return value;
  }

  throw new HttpsError("invalid-argument", `Estatus institucional invalido en fila ${rowNumber}.`);
}

function cleanOptionalString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function academicStatusLabel(status: InstitutionalAcademicStatus): string {
  const labels: Record<InstitutionalAcademicStatus, string> = {
    ACTIVE: "activo",
    WITHDRAWN: "baja",
    GRADUATED: "egresado",
    SUSPENDED: "suspendido",
  };

  return labels[status];
}

function validateDocument(
  document: CredentialDocument | undefined,
  type: CredentialDocument["type"],
  uid: string
): CredentialDocument {
  if (!document || document.type !== type) {
    throw new HttpsError("invalid-argument", `Documento ${type} inválido.`);
  }

  const name = requireBoundedString(document.name, `documento ${type}`, maxFileNameLength);
  const storagePath = requireBoundedString(
    document.storagePath,
    `ruta documento ${type}`,
    maxStoragePathLength
  );
  const url = requireBoundedString(document.url, `url documento ${type}`, maxStorageUrlLength);
  const contentType = requireBoundedString(
    document.contentType,
    `tipo documento ${type}`,
    80
  );
  const filePrefix = type === "photo" ? "/photo-" : "/evidence-";

  if (
    !storagePath.startsWith(`credential-requests/${uid}/`) ||
    !storagePath.includes(filePrefix)
  ) {
    throw new HttpsError("permission-denied", "Ruta de archivo no permitida.");
  }

  if (!isAllowedDocumentContentType(type, contentType)) {
    throw new HttpsError("invalid-argument", `Tipo de archivo ${type} no permitido.`);
  }

  if (!isAllowedStorageUrl(url)) {
    throw new HttpsError("permission-denied", "URL de archivo no permitida.");
  }

  return {
    ...document,
    name,
    storagePath,
    url,
    contentType,
  };
}

function mergeCorrectionDocuments(
  currentDocuments: CredentialDocument[],
  photo: CredentialDocument | null,
  evidence: CredentialDocument | null
): CredentialDocument[] {
  const replacements = new Map<CredentialDocument["type"], CredentialDocument>();

  if (photo) {
    replacements.set("photo", photo);
  }

  if (evidence) {
    replacements.set("evidence", evidence);
  }

  const merged = currentDocuments
    .filter((document) => !replacements.has(document.type))
    .concat(Array.from(replacements.values()));

  return merged;
}

function isAllowedDocumentContentType(
  type: CredentialDocument["type"],
  contentType: string
): boolean {
  const allowed = type === "photo" ? photoContentTypes : evidenceContentTypes;

  return allowed.has(contentType);
}

function isAllowedStorageUrl(url: string): boolean {
  return (
    url.startsWith("https://firebasestorage.googleapis.com/") ||
    url.startsWith("http://127.0.0.1:9199/") ||
    url.startsWith("http://localhost:9199/")
  );
}

function buildStatusChanges(
  before: StoredCredentialRequest,
  status: CredentialRequestStatus,
  actorUid: string,
  note: string,
  now: Timestamp,
  credentialIdentity?: {
    credentialNumber: string;
    qrToken: string;
    verificationUrl: string;
  } | null
) {
  const changes: Record<string, unknown> = {
    status,
    updatedAt: now,
    timeline: FieldValue.arrayUnion({
      status,
      actorUid,
      note,
      timestamp: now,
    }),
  };

  if (["UNDER_REVIEW", "APPROVED_FOR_PRINT", "REJECTED"].includes(status)) {
    changes.reviewedAt = now;
    changes.reviewNotes = note;
  }

  if (status === "REJECTED") {
    changes.rejectionReason = note;
    changes.studentFollowUpPending = false;
  }

  if (before.status === "REJECTED" && status === "UNDER_REVIEW") {
    changes.studentFollowUpPending = false;
  }

  if (status === "APPROVED_FOR_PRINT") {
    const identity = credentialIdentity || {
      credentialNumber: before.credentialNumber || buildCredentialNumber(before, now),
      qrToken: before.qrToken || randomUUID(),
      verificationUrl: before.verificationUrl || "",
    };

    changes.credentialNumber = identity.credentialNumber;
    changes.qrToken = identity.qrToken;
    changes.verificationUrl = identity.verificationUrl || buildVerificationUrl(identity.qrToken);
  }

  if (status === "PRINTED") {
    changes.printedAt = now;
  }

  if (status === "READY_FOR_PICKUP") {
    changes.readyForPickupAt = now;
  }

  if (status === "DELIVERED") {
    changes.deliveredAt = now;
  }

  return changes;
}

async function ensureCredentialIdentity(
  transaction: FirebaseFirestore.Transaction,
  request: StoredCredentialRequest,
  now: Timestamp
) {
  const year = now.toDate().getFullYear();
  const prefix = credentialPrefix(request.applicantType);
  const qrToken = request.qrToken || randomUUID();
  let credentialNumber = request.credentialNumber;

  if (!credentialNumber) {
    const counterRef = credentialCounters.doc(`${year}-${prefix}`);
    const counterSnapshot = await transaction.get(counterRef);
    const counterData = counterSnapshot.exists ? counterSnapshot.data() : null;
    const nextValue = typeof counterData?.nextValue === "number" ?
      counterData.nextValue :
      1;

    credentialNumber = buildCredentialNumber(prefix, year, nextValue);

    transaction.set(counterRef, {
      prefix,
      year,
      nextValue: nextValue + 1,
      updatedAt: now,
    }, {merge: true});
  }

  return {
    credentialNumber,
    qrToken,
    verificationUrl: buildVerificationUrl(qrToken),
  };
}

function buildCredentialNumber(
  prefixOrRequest: string | StoredCredentialRequest,
  yearOrNow: number | Timestamp,
  sequence?: number
): string {
  if (typeof prefixOrRequest === "string" && typeof yearOrNow === "number") {
    return `TUP-${prefixOrRequest}-${yearOrNow}-${String(sequence || 1).padStart(5, "0")}`;
  }

  const request = prefixOrRequest as StoredCredentialRequest;
  const now = yearOrNow as Timestamp;
  const year = now.toDate().getFullYear();
  const prefix = credentialPrefix(request.applicantType);

  return `TUP-${prefix}-${year}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function credentialPrefix(type: CredentialApplicantType | undefined): string {
  if (type === "TEACHER") {
    return "DOC";
  }

  if (type === "STAFF") {
    return "COL";
  }

  return "EST";
}

function buildVerificationUrl(token: string): string {
  return `${publicAppUrl}/verify/${encodeURIComponent(token)}`;
}

function buildStorageDownloadUrl(storagePath: string, token: string): string {
  const encodedPath = encodeURIComponent(storagePath);
  const baseUrl = `https://firebasestorage.googleapis.com/v0/b/${storageBucket.name}`;

  return `${baseUrl}/o/${encodedPath}?alt=media&token=${token}`;
}

function queueStatusNotification(
  transaction: FirebaseFirestore.Transaction,
  requestId: string,
  request: StoredCredentialRequest,
  status: CredentialRequestStatus,
  note: string,
  now: Timestamp
) {
  if (status === "DELIVERED" && request.source === "LEGACY_IMPORT") {
    return;
  }

  const template = notificationTemplate(status);

  if (!template) {
    return;
  }

  const notificationRef = db.collection("notifications").doc();
  const mailRef = db.collection("mail").doc(notificationRef.id);
  const subject = notificationSubject(status);
  const text = notificationText(status, request, note);
  const html = notificationHtml(status, request, note);
  const notification = {
    uid: request.uid,
    type: "EMAIL",
    template,
    payload: {
      requestId,
      to: request.email,
      subject,
      text,
      html,
      status,
      applicantType: request.applicantType || "STUDENT",
      studentId: request.studentId,
    },
    status: "PENDING",
    createdAt: now,
    sentAt: null,
  };

  transaction.set(notificationRef, notification);
  transaction.set(mailRef, {
    to: [request.email],
    message: {
      subject,
      text,
      html,
    },
    createdAt: now,
    notificationId: notificationRef.id,
  });
}

function notificationTemplate(status: CredentialRequestStatus): string | null {
  const templates: Partial<Record<CredentialRequestStatus, string>> = {
    SUBMITTED: "credential_submitted",
    UNDER_REVIEW: "credential_under_review",
    REJECTED: "credential_rejected",
    APPROVED_FOR_PRINT: "credential_approved_for_print",
    PRINTED: "credential_printed",
    READY_FOR_PICKUP: "credential_ready_for_pickup",
    DELIVERED: "credential_delivered",
  };

  return templates[status] || null;
}

function notificationSubject(status: CredentialRequestStatus): string {
  const subjects: Partial<Record<CredentialRequestStatus, string>> = {
    SUBMITTED: "Hemos recibido tu solicitud de credencial institucional",
    UNDER_REVIEW: "Tu solicitud de credencial está en revisión",
    REJECTED: "Tu solicitud requiere una corrección",
    APPROVED_FOR_PRINT: "Tu credencial institucional fue aprobada para impresión",
    PRINTED: "Tu credencial institucional ya fue impresa",
    READY_FOR_PICKUP: "Tu credencial está lista para recoger",
    DELIVERED: "Entrega de credencial institucional confirmada",
  };

  return subjects[status] || "Actualización de solicitud de credencial institucional";
}

function notificationText(
  status: CredentialRequestStatus,
  request: StoredCredentialRequest,
  note: string
): string {
  const copy = notificationCopy(status, note);
  const detailLines = notificationDetailRows(request, status)
    .map((row) => `${row.label}: ${row.value}`)
    .join("\n");

  return [
    `Hola ${request.name},`,
    "",
    copy.lead,
    copy.body,
    copy.nextStep,
    "",
    `Estatus: ${copy.statusLabel}`,
    detailLines,
    "",
    `Consulta tu avance: ${publicAppUrl}/login`,
    "",
    "Tecnológico Universitario Playacar",
    "Innovación con sentido humano",
  ].filter((line) => line !== "").join("\n");
}

function notificationHtml(
  status: CredentialRequestStatus,
  request: StoredCredentialRequest,
  note: string
): string {
  const copy = notificationCopy(status, note);
  const rows = notificationDetailRows(request, status)
    .map((row) => notificationDetailRow(row.label, row.value))
    .join("");

  return notificationHtmlShell(status, request, copy, rows);
}

function notificationHtmlShell(
  status: CredentialRequestStatus,
  request: StoredCredentialRequest,
  copy: NotificationCopy,
  rows: string
): string {
  const subject = escapeHtml(notificationSubject(status));
  const safeName = escapeHtml(request.name);
  const safeLead = escapeHtml(copy.lead);
  const safeBody = escapeHtml(copy.body);
  const safeNextStep = escapeHtml(copy.nextStep);
  const safeTitle = escapeHtml(copy.title);
  const safeStatus = escapeHtml(copy.statusLabel);
  const bodyHtml = notificationBodyHtml(
    safeName,
    safeLead,
    safeBody,
    safeNextStep,
    safeStatus,
    rows
  );

  return `
  <!doctype html>
  <html lang="es">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>${subject}</title>
    </head>
    <body style="margin:0;background:#f7f8fc;font-family:Arial,Helvetica,sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
        style="background:#f7f8fc;padding:28px 12px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
              style="max-width:640px;background:#ffffff;border:1px solid #d9dcf2;
                border-radius:14px;overflow:hidden;">
              ${notificationHeaderHtml(safeTitle)}
              ${bodyHtml}
              ${notificationFooterHtml()}
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

function notificationHeaderHtml(title: string): string {
  return `
    <tr>
      <td style="padding:22px 28px;border-left:6px solid #252a86;">
        <img src="${logoUrl}" alt="Tecnológico Universitario Playacar"
          style="display:block;max-width:230px;width:100%;height:auto;">
      </td>
    </tr>
    <tr>
      <td style="background:#252a86;color:#ffffff;padding:22px 28px;">
        <p style="margin:0 0 8px;font-size:12px;font-weight:700;
          letter-spacing:.04em;text-transform:uppercase;">
          Credenciales institucionales
        </p>
        <h1 style="margin:0;font-size:26px;line-height:1.2;font-weight:800;">
          ${title}
        </h1>
      </td>
    </tr>`;
}

function notificationBodyHtml(
  name: string,
  lead: string,
  body: string,
  nextStep: string,
  statusLabel: string,
  rows: string
): string {
  return `
    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 16px;color:#271e5d;font-size:18px;line-height:1.5;">
          Hola <strong>${name}</strong>,
        </p>
        <p style="margin:0 0 12px;color:#1c1b33;font-size:16px;line-height:1.6;">
          ${lead}
        </p>
        <p style="margin:0 0 12px;color:#45445a;font-size:15px;line-height:1.6;">
          ${body}
        </p>
        <p style="margin:0 0 22px;color:#45445a;font-size:15px;line-height:1.6;">
          ${nextStep}
        </p>
        ${notificationStatusHtml(statusLabel)}
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
          style="margin-top:20px;border-top:1px solid #e5e7f5;border-bottom:1px solid #e5e7f5;">
          ${rows}
        </table>
        ${notificationButtonHtml()}
      </td>
    </tr>`;
}

function notificationStatusHtml(statusLabel: string): string {
  return `
    <div style="background:#f3f4ff;border:1px solid #d9dcf2;
      border-radius:12px;padding:16px 18px;">
      <p style="margin:0 0 10px;color:#252a86;font-size:12px;
        font-weight:800;text-transform:uppercase;">
        Estatus actual
      </p>
      <p style="margin:0;color:#271e5d;font-size:22px;font-weight:800;">
        ${statusLabel}
      </p>
    </div>`;
}

function notificationButtonHtml(): string {
  return `
    <div style="text-align:center;margin:28px 0 6px;">
      <a href="${publicAppUrl}/login"
        style="display:inline-block;background:#252a86;color:#ffffff;
          text-decoration:none;border-radius:8px;padding:13px 22px;
          font-size:15px;font-weight:700;">
        Ver estado de mi solicitud
      </a>
    </div>`;
}

function notificationFooterHtml(): string {
  return `
    <tr>
      <td style="background:#271e5d;color:#ffffff;padding:18px 28px;">
        <p style="margin:0;font-size:14px;font-weight:700;">
          Tecnológico Universitario Playacar
        </p>
        <p style="margin:4px 0 0;color:#d9dcf2;font-size:12px;">
          Innovación con sentido humano
        </p>
      </td>
    </tr>`;
}

function notificationCopy(status: CredentialRequestStatus, note: string): NotificationCopy {
  const copies: Partial<Record<CredentialRequestStatus, NotificationCopy>> = {
    SUBMITTED: {
      title: "Solicitud recibida",
      lead: "Gracias por enviar tu solicitud de credencial institucional.",
      body: "El área de sistemas revisará que tus datos y fotografía " +
        "cumplan con los requisitos.",
      nextStep: "Puedes consultar el avance desde el portal institucional.",
      statusLabel: "Solicitud enviada",
    },
    UNDER_REVIEW: {
      title: "Solicitud en revisión",
      lead: "Tu solicitud ya está siendo revisada por el área de sistemas.",
      body: "Validaremos la información registrada, la fotografía y los archivos requeridos.",
      nextStep: "Si necesitamos alguna corrección, te notificaremos por este medio.",
      statusLabel: "En revisión",
    },
    REJECTED: {
      title: "Solicitud con observaciones",
      lead: "Necesitamos que realices una corrección para continuar con tu trámite.",
      body: `Motivo: ${
        note || "Revisa las observaciones registradas por el área administrativa."
      }`,
      nextStep: "Ingresa al portal, corrige la información solicitada " +
        "y vuelve a enviar tu solicitud.",
      statusLabel: "Requiere corrección",
    },
    APPROVED_FOR_PRINT: {
      title: "Aprobada para impresión",
      lead: "Tu solicitud cumple con los requisitos institucionales.",
      body: "El área de sistemas continuará con el proceso de impresión " +
        "de tu credencial.",
      nextStep: "Te avisaremos nuevamente cuando la credencial esté impresa " +
        "o lista para recoger.",
      statusLabel: "Aprobada para impresión",
    },
    PRINTED: {
      title: "Credencial impresa",
      lead: "Tu credencial institucional ya fue impresa correctamente.",
      body: "Estamos preparando el siguiente paso para que pueda ser entregada.",
      nextStep: "Recibirás una nueva notificación cuando esté lista para recoger.",
      statusLabel: "Impresa",
    },
    READY_FOR_PICKUP: {
      title: "Lista para recoger",
      lead: "Tu credencial institucional del Tecnológico Universitario " +
        "Playacar ya está lista.",
      body: "Te esperamos en el área de sistemas.",
      nextStep: "Recuerda presentar una identificación oficial o indicar " +
        "tu matrícula institucional.",
      statusLabel: "Lista para recoger",
    },
    DELIVERED: {
      title: "Entrega confirmada",
      lead: "Confirmamos que tu credencial institucional fue entregada.",
      body: "Gracias por completar el proceso de credencialización institucional.",
      nextStep: "Conserva tu credencial en buen estado; es tu identificación " +
        "dentro de la universidad.",
      statusLabel: "Entregada",
    },
  };

  return copies[status] || {
    title: "Actualización de solicitud",
    lead: "Tu solicitud de credencial institucional tuvo una actualización.",
    body: "Puedes consultar el detalle desde el portal institucional.",
    nextStep: "Si tienes dudas, acude al área de sistemas.",
    statusLabel: "Actualizada",
  };
}

function notificationDetailRows(
  request: StoredCredentialRequest,
  status: CredentialRequestStatus
): Array<{label: string; value: string}> {
  const isStudent = !request.applicantType || request.applicantType === "STUDENT";
  const rows = [
    {label: "Tipo de credencial", value: emailApplicantLabel(request.applicantType)},
    {label: isStudent ? "Matrícula" : "Identificador", value: request.studentId},
    {label: emailDetailLabel(request.applicantType), value: emailDetailValue(request)},
    {label: "Estatus", value: notificationCopy(status, "").statusLabel},
  ];

  if (isStudent && request.cycle) {
    rows.splice(3, 0, {label: "Cuatrimestre", value: request.cycle});
  }

  if (request.credentialNumber) {
    rows.push({label: "Folio", value: request.credentialNumber});
  }

  return rows.filter((row) => !!row.value);
}

function notificationDetailRow(label: string, value: string): string {
  return `
    <tr>
      <td style="padding:10px 0;color:#888887;font-size:13px;">
        ${escapeHtml(label)}
      </td>
      <td style="padding:10px 0;color:#271e5d;font-size:13px;text-align:right;">
        <strong>${escapeHtml(value)}</strong>
      </td>
    </tr>`;
}

function emailApplicantLabel(type: CredentialApplicantType | undefined): string {
  if (type === "TEACHER") {
    return "Docente";
  }

  if (type === "STAFF") {
    return "Administrativo";
  }

  return "Estudiante";
}

function emailDetailLabel(type: CredentialApplicantType | undefined): string {
  if (type === "TEACHER") {
    return "Perfil";
  }

  if (type === "STAFF") {
    return "Puesto";
  }

  return "Programa académico";
}

function emailDetailValue(request: StoredCredentialRequest): string {
  if (request.applicantType === "TEACHER") {
    return "Docente";
  }

  return request.career;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function writeAudit(
  transaction: FirebaseFirestore.Transaction,
  actorUid: string,
  action: string,
  entityId: string,
  before: unknown,
  after: unknown,
  entity = "credential_requests"
) {
  transaction.set(db.collection("audit_logs").doc(), {
    actorUid,
    action,
    entity,
    entityId,
    before,
    after,
    timestamp: FieldValue.serverTimestamp(),
  });
}

async function writeAuditLog(
  actorUid: string,
  action: string,
  entity: string,
  entityId: string,
  before: unknown,
  after: unknown
): Promise<void> {
  await db.collection("audit_logs").add({
    actorUid,
    action,
    entity,
    entityId,
    before,
    after,
    timestamp: FieldValue.serverTimestamp(),
  });
}

function buildAuditAfter(
  before: StoredCredentialRequest,
  changes: Record<string, unknown>
) {
  const plainChanges = {...changes};

  delete plainChanges.timeline;

  return {
    ...before,
    ...plainChanges,
  };
}

function hasActiveRequest(
  docs: FirebaseFirestore.QueryDocumentSnapshot[]
): boolean {
  return docs.some((doc) => {
    const data = doc.data() as StoredCredentialRequest;

    return activeStatuses.includes(data.status);
  });
}

function hasFirstTimeRequest(
  docs: FirebaseFirestore.QueryDocumentSnapshot[]
): boolean {
  return docs.some((doc) => {
    const data = doc.data() as StoredCredentialRequest;

    return !data.requestType || data.requestType === "FIRST_TIME";
  });
}

function isAdmin(token: Record<string, unknown>): boolean {
  return token.admin === true || token.role === "admin" || token.role === "ADMIN";
}

function isInstitutionalEmail(email: string): boolean {
  return !!email && email.endsWith(`@${institutionalEmailDomain}`);
}

function assertInstitutionalEmail(email: string): void {
  if (!isInstitutionalEmail(email)) {
    throw new HttpsError(
      "permission-denied",
      "Solo se permiten cuentas institucionales."
    );
  }
}

function assertVerifiedEmail(emailVerified: unknown): void {
  if (emailVerified === false) {
    throw new HttpsError(
      "permission-denied",
      "La cuenta institucional debe estar verificada."
    );
  }
}

async function resolveUserRole(email: string): Promise<UserRole> {
  if (bootstrapAdminEmails.has(email)) {
    return "admin";
  }

  const snapshot = await adminUsers.doc(email).get();
  const data = snapshot.exists ? snapshot.data() as StoredAdminUser : null;

  return data?.active === true ? "admin" : "student";
}

function serializeAdminUser(email: string, data: StoredAdminUser) {
  return {
    email,
    name: data.name || "",
    active: data.active !== false,
    protected: data.protected === true || bootstrapAdminEmails.has(email),
    createdAt: timestampToIso(data.createdAt),
    createdBy: data.createdBy || "",
    updatedAt: timestampToIso(data.updatedAt),
    updatedBy: data.updatedBy || "",
  };
}

function timestampToIso(timestamp: Timestamp | undefined): string {
  return timestamp ? timestamp.toDate().toISOString() : "";
}

async function updateAdminClaimsForEmail(email: string, active: boolean): Promise<boolean> {
  try {
    const user = await adminAuth.getUserByEmail(email);
    const customClaims = user.customClaims || {};

    await adminAuth.setCustomUserClaims(user.uid, {
      ...customClaims,
      role: active ? "admin" : "student",
      admin: active,
    });

    return true;
  } catch (error) {
    if ((error as {code?: string}).code === "auth/user-not-found") {
      return false;
    }

    throw error;
  }
}

function resolveDisplayName(
  tokenName: string | undefined,
  userName: string | null | undefined,
  email: string
): string {
  const baseName = tokenName?.trim() || userName?.trim();

  if (baseName) {
    return baseName;
  }

  return email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpsError("invalid-argument", `Campo requerido: ${field}.`);
  }

  return value.trim();
}

function cleanBoundedString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }

  const clean = value.trim();

  if (clean.length > maxLength) {
    throw new HttpsError(
      "invalid-argument",
      `${field} no debe superar ${maxLength} caracteres.`
    );
  }

  return clean;
}

function requireBoundedString(value: unknown, field: string, maxLength: number): string {
  const clean = cleanBoundedString(value, field, maxLength);

  if (!clean) {
    throw new HttpsError("invalid-argument", `Campo requerido: ${field}.`);
  }

  return clean;
}

function normalizeIdentifier(value: string, field = "identificador"): string {
  const clean = value.trim().toUpperCase();

  if (!/^[A-Z0-9._-]{2,48}$/.test(clean)) {
    throw new HttpsError("invalid-argument", `${field} tiene formato invalido.`);
  }

  return clean;
}

function normalizeStudentId(value: string, field = "matricula"): string {
  const clean = value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const normalized = /^\d+$/.test(clean) ? `TUP${clean}` : clean;

  if (!/^TUP\d{3,}$/.test(normalized)) {
    throw new HttpsError(
      "invalid-argument",
      `${field} debe tener formato TUP seguido de numeros. Ejemplo: TUP1545.`
    );
  }

  return normalized;
}

function normalizePhone(value: string): string {
  const clean = value.trim();

  if (!/^[0-9+\s().-]{7,24}$/.test(clean)) {
    throw new HttpsError("invalid-argument", "Telefono tiene formato invalido.");
  }

  return clean;
}

function requireStatus(value: unknown): CredentialRequestStatus {
  const statuses = Object.keys(allowedTransitions);

  if (typeof value !== "string" || !statuses.includes(value)) {
    throw new HttpsError("invalid-argument", "Estatus inválido.");
  }

  return value as CredentialRequestStatus;
}

function requireRequestIds(value: unknown): string[] {
  if (!Array.isArray(value)) {
    throw new HttpsError("invalid-argument", "Selecciona al menos una solicitud.");
  }

  const requestIds = Array.from(
    new Set(
      value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );

  if (!requestIds.length) {
    throw new HttpsError("invalid-argument", "Selecciona al menos una solicitud.");
  }

  if (requestIds.length > 100) {
    throw new HttpsError("invalid-argument", "El lote no puede superar 100 solicitudes.");
  }

  return requestIds;
}

function requireRequestType(value: unknown): CredentialRequestType {
  if (value === "FIRST_TIME" || value === "REPLACEMENT") {
    return value;
  }

  throw new HttpsError("invalid-argument", "Tipo de trámite inválido.");
}

function buildNonStudentIdentifier(email: string, uid: string): string {
  return (email.split("@")[0] || uid).toUpperCase();
}

function resolveApplicantTypeByEmail(email: string): CredentialApplicantType {
  const account = email.split("@")[0] || "";

  if (/^tup-d\d+$/.test(account)) {
    return "TEACHER";
  }

  if (/^tup\d{4,}$/.test(account)) {
    return "STUDENT";
  }

  return "STAFF";
}

function applicantTypeLabel(type: CredentialApplicantType): string {
  if (type === "TEACHER") {
    return "docente";
  }

  if (type === "STAFF") {
    return "colaborador";
  }

  return "estudiante";
}

function normalizeEmail(email: string | undefined): string {
  const clean = (email || "").trim().toLowerCase();

  if (!clean || !clean.includes("@") || clean.length > 254) {
    throw new HttpsError("invalid-argument", "Correo inválido.");
  }

  return clean;
}
