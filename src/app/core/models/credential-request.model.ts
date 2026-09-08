import { Timestamp } from 'firebase/firestore';

export type CredentialRequestStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'REJECTED'
  | 'APPROVED_FOR_PRINT'
  | 'PRINTED'
  | 'READY_FOR_PICKUP'
  | 'DELIVERED';

export type CredentialRequestType = 'FIRST_TIME' | 'REPLACEMENT';
export type CredentialApplicantType = 'STUDENT' | 'TEACHER' | 'STAFF';

export const credentialRequestTypeLabels: Record<CredentialRequestType, string> = {
  FIRST_TIME: 'Trámite por primera vez',
  REPLACEMENT: 'Reposición de credencial',
};

export const credentialApplicantTypeLabels: Record<CredentialApplicantType, string> = {
  STUDENT: 'Estudiante',
  TEACHER: 'Docente',
  STAFF: 'Colaborador',
};

export const credentialRequestStatuses: CredentialRequestStatus[] = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'REJECTED',
  'APPROVED_FOR_PRINT',
  'PRINTED',
  'READY_FOR_PICKUP',
  'DELIVERED',
];

export const statusLabels: Record<CredentialRequestStatus, string> = {
  SUBMITTED: 'Enviada',
  UNDER_REVIEW: 'En revisión',
  REJECTED: 'Rechazada',
  APPROVED_FOR_PRINT: 'Aprobada para impresión',
  PRINTED: 'Impresa',
  READY_FOR_PICKUP: 'Lista para entrega',
  DELIVERED: 'Entregada',
};

export const allowedStatusTransitions: Record<
  CredentialRequestStatus,
  CredentialRequestStatus[]
> = {
  SUBMITTED: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['APPROVED_FOR_PRINT', 'REJECTED'],
  REJECTED: ['UNDER_REVIEW'],
  APPROVED_FOR_PRINT: ['PRINTED'],
  PRINTED: ['READY_FOR_PICKUP'],
  READY_FOR_PICKUP: ['DELIVERED'],
  DELIVERED: [],
};

export function canTransitionCredentialRequestStatus(
  current: CredentialRequestStatus,
  next: CredentialRequestStatus
): boolean {
  return allowedStatusTransitions[current].includes(next);
}

export interface CredentialDocument {
  type: 'photo' | 'evidence';
  name: string;
  url: string;
  storagePath: string;
  contentType: string;
}

export interface CredentialTimelineEvent {
  status: CredentialRequestStatus;
  actorUid: string;
  note?: string;
  timestamp: Timestamp;
}

export interface CredentialRequest {
  id: string;
  uid: string;
  applicantType?: CredentialApplicantType;
  requestType?: CredentialRequestType;
  studentId: string;
  name: string;
  email: string;
  nameCorrectedAt?: Timestamp;
  nameCorrectedAfterPrint?: boolean;
  career: string;
  cycle: string;
  phone: string;
  status: CredentialRequestStatus;
  photoUrl: string;
  documents: CredentialDocument[];
  reviewNotes?: string;
  rejectionReason?: string;
  credentialNumber?: string;
  qrToken?: string;
  verificationUrl?: string;
  qrImageUrl?: string;
  qrImageStoragePath?: string;
  printBatchId?: string;
  studentFollowUpAt?: Timestamp;
  studentFollowUpNote?: string;
  studentFollowUpPending?: boolean;
  timeline: CredentialTimelineEvent[];
  submittedAt: Timestamp;
  updatedAt: Timestamp;
  reviewedAt?: Timestamp;
  printedAt?: Timestamp;
  readyForPickupAt?: Timestamp;
  deliveredAt?: Timestamp;
  source?: 'LEGACY_IMPORT' | string;
  importedAt?: Timestamp;
}

export interface CreateCredentialRequestInput {
  uid: string;
  email: string;
  applicantType: CredentialApplicantType;
  studentId: string;
  name: string;
  career: string;
  cycle: string;
  phone: string;
  photo: File;
  evidence?: File | null;
  requestType: CredentialRequestType;
}

export interface SubmitCredentialCorrectionInput {
  uid: string;
  requestId: string;
  career?: string;
  note?: string;
  photo?: File | null;
  evidence?: File | null;
}

export interface CredentialVerificationResult {
  valid: boolean;
  message: string;
  status?: CredentialRequestStatus;
  credentialNumber?: string;
  applicantType?: CredentialApplicantType;
  name?: string;
  career?: string;
  cycle?: string;
  cycleSource?: 'PROFILE' | 'CREDENTIAL';
  careerSource?: 'PROFILE' | 'CREDENTIAL';
  academicStatus?: 'ACTIVE' | 'WITHDRAWN' | 'GRADUATED' | 'SUSPENDED' | null;
  verifiedAt?: string;
}

export interface LegacyCredentialImportRow {
  rowNumber: number;
  email: string;
  studentId: string;
  name: string;
  career: string;
  cycle: string;
  credentialNumber?: string;
  status?: 'PRINTED' | 'DELIVERED';
  deliveredAt?: string;
  phone?: string;
}

export interface LegacyCredentialImportResult {
  ok: boolean;
  imported: number;
  skipped: number;
  total: number;
}
