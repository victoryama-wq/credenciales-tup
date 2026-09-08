import { Injectable, NgZone, inject } from '@angular/core';
import {
  DocumentData,
  Query,
  QueryDocumentSnapshot,
  collection,
  documentId,
  getDocsFromServer,
  limit,
  orderBy,
  startAfter,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { Observable } from 'rxjs';
import { db, functions, storage } from '../firebase/firebase.client';
import { exportPageSize, readExportPages } from '../utils/export-pages';
import {
  CreateCredentialRequestInput,
  CredentialApplicantType,
  CredentialDocument,
  CredentialRequest,
  CredentialRequestStatus,
  CredentialRequestType,
  LegacyCredentialImportResult,
  LegacyCredentialImportRow,
  SubmitCredentialCorrectionInput,
} from '../models/credential-request.model';

interface CreateCredentialRequestPayload {
  applicantType: CredentialApplicantType;
  requestType: CredentialRequestType;
  email: string;
  studentId: string;
  name: string;
  career: string;
  cycle: string;
  phone: string;
  photo: CredentialDocument;
  evidence?: CredentialDocument;
}

interface CreateCredentialRequestResponse {
  requestId: string;
}

interface UpdateCredentialRequestStatusPayload {
  requestId: string;
  status: CredentialRequestStatus;
  note?: string;
}

interface SubmitCredentialCorrectionPayload {
  requestId: string;
  career?: string;
  note?: string;
  photo?: CredentialDocument;
  evidence?: CredentialDocument;
}

interface ImportLegacyCredentialsPayload {
  rows: LegacyCredentialImportRow[];
}

interface EnsureCredentialQrImagePayload {
  requestId: string;
}

interface EnsureCredentialQrImageResponse {
  qrImageUrl: string;
  qrImageStoragePath: string;
}

export interface CorrectCredentialNameInput {
  requestId: string;
  name: string;
  expectedName: string;
  reason: string;
}

export interface CorrectCredentialNameResult {
  ok: boolean;
  name: string;
  nameCorrectedAfterPrint: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class CredentialRequestService {
  private readonly zone = inject(NgZone);
  private readonly collectionRef = collection(db, 'credential_requests');

  watchRequestsByUser(uid: string): Observable<CredentialRequest[]> {
    const requestQuery = query(this.collectionRef, where('uid', '==', uid));

    return this.watchQuery(requestQuery);
  }

  watchAllRequests(): Observable<CredentialRequest[]> {
    return this.watchQuery(query(this.collectionRef));
  }

  async listLegacyCredentialsForExport(): Promise<CredentialRequest[]> {
    const snapshots = await readExportPages<QueryDocumentSnapshot<DocumentData>>(async (cursor) => {
      const page = await getDocsFromServer(query(this.collectionRef,
        where('source', '==', 'LEGACY_IMPORT'), orderBy(documentId()),
        ...(cursor ? [startAfter(cursor)] : []), limit(exportPageSize)));
      return page.docs;
    });
    return snapshots.map((snapshot) => ({ ...snapshot.data(), id: snapshot.id }) as CredentialRequest);
  }

  async createRequest(input: CreateCredentialRequestInput): Promise<string> {
    const basePath = `credential-requests/${input.uid}/${Date.now()}`;
    const photo = await this.uploadDocument(
      `${basePath}/photo-${this.safeName(input.photo.name)}`,
      input.photo,
      'photo'
    );
    const evidence = input.evidence
      ? await this.uploadDocument(
          `${basePath}/evidence-${this.safeName(input.evidence.name)}`,
          input.evidence,
          'evidence'
        )
      : undefined;
    const createCredentialRequest = httpsCallable<
      CreateCredentialRequestPayload,
      CreateCredentialRequestResponse
    >(functions, 'createCredentialRequest');
    const result = await createCredentialRequest({
      applicantType: input.applicantType,
      requestType: input.requestType,
      email: input.email,
      studentId: input.studentId,
      name: input.name,
      career: input.career,
      cycle: input.cycle,
      phone: input.phone,
      photo,
      evidence,
    });

    return result.data.requestId;
  }

  async correctName(input: CorrectCredentialNameInput): Promise<CorrectCredentialNameResult> {
    const correctCredentialName = httpsCallable<CorrectCredentialNameInput, CorrectCredentialNameResult>(
      functions, 'correctCredentialName'
    );
    return (await correctCredentialName(input)).data;
  }

  async updateStatus(
    requestId: string,
    status: CredentialRequestStatus,
    note?: string
  ): Promise<void> {
    const updateCredentialRequestStatus = httpsCallable<
      UpdateCredentialRequestStatusPayload,
      { ok: boolean }
    >(functions, 'updateCredentialRequestStatus');

    await updateCredentialRequestStatus({
      requestId,
      status,
      note,
    });
  }

  async submitCorrection(input: SubmitCredentialCorrectionInput): Promise<void> {
    const basePath = `credential-requests/${input.uid}/${input.requestId}/correction-${Date.now()}`;
    const photo = input.photo
      ? await this.uploadDocument(
          `${basePath}/photo-${this.safeName(input.photo.name)}`,
          input.photo,
          'photo'
        )
      : undefined;
    const evidence = input.evidence
      ? await this.uploadDocument(
          `${basePath}/evidence-${this.safeName(input.evidence.name)}`,
          input.evidence,
          'evidence'
        )
      : undefined;
    const submitCredentialCorrection = httpsCallable<
      SubmitCredentialCorrectionPayload,
      { ok: boolean }
    >(functions, 'submitCredentialCorrection');

    await submitCredentialCorrection({
      requestId: input.requestId,
      ...(input.career !== undefined ? { career: input.career } : {}),
      note: input.note,
      photo,
      evidence,
    });
  }

  async importLegacyCredentials(
    rows: LegacyCredentialImportRow[]
  ): Promise<LegacyCredentialImportResult> {
    const importLegacyCredentials = httpsCallable<
      ImportLegacyCredentialsPayload,
      LegacyCredentialImportResult
    >(functions, 'importLegacyCredentials');
    const result = await importLegacyCredentials({ rows });

    return result.data;
  }

  async ensureQrImage(requestId: string): Promise<EnsureCredentialQrImageResponse> {
    const ensureCredentialQrImage = httpsCallable<
      EnsureCredentialQrImagePayload,
      EnsureCredentialQrImageResponse
    >(functions, 'ensureCredentialQrImage');
    const result = await ensureCredentialQrImage({ requestId });

    return result.data;
  }

  private async uploadDocument(
    storagePath: string,
    file: File,
    type: CredentialDocument['type']
  ): Promise<CredentialDocument> {
    const fileRef = ref(storage, storagePath);
    const contentType = this.normalizedFileContentType(file);
    await uploadBytes(fileRef, file, { contentType });
    const url = await getDownloadURL(fileRef);

    return {
      type,
      name: file.name,
      url,
      storagePath,
      contentType,
    };
  }

  private watchQuery(requestQuery: Query<DocumentData>): Observable<CredentialRequest[]> {
    return new Observable((subscriber) => {
      const unsubscribe = onSnapshot(
        requestQuery,
        (snapshot) => {
          const requests = snapshot.docs
            .map((item) => this.fromSnapshot(item))
            .sort((a, b) => b.submittedAt.toMillis() - a.submittedAt.toMillis());

          this.zone.run(() => subscriber.next(requests));
        },
        (error) => this.zone.run(() => subscriber.error(error))
      );

      return unsubscribe;
    });
  }

  private fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): CredentialRequest {
    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as CredentialRequest;
  }

  private safeName(fileName: string): string {
    return fileName.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
  }

  private normalizedFileContentType(file: File): string {
    const contentType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();

    if (contentType === 'image/jpg' || contentType === 'image/pjpeg') {
      return 'image/jpeg';
    }

    if (contentType) {
      return contentType;
    }

    if (fileName.endsWith('.jpg') || fileName.endsWith('.jpeg')) {
      return 'image/jpeg';
    }

    if (fileName.endsWith('.png')) {
      return 'image/png';
    }

    if (fileName.endsWith('.pdf')) {
      return 'application/pdf';
    }

    return 'application/octet-stream';
  }
}
