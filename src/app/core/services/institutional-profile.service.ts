import { Injectable, InjectionToken, NgZone, inject } from '@angular/core';
import {
  DocumentData,
  DocumentSnapshot,
  doc,
  collection,
  documentId,
  getDocsFromServer,
  getDocFromServer,
  limit,
  orderBy,
  query,
  startAfter,
  onSnapshot,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { Observable } from 'rxjs';
import { db, functions } from '../firebase/firebase.client';
import { exportPageSize, readExportPages } from '../utils/export-pages';
import {
  InstitutionalProfile,
  SaekoImportResult,
  SaekoImportRow,
} from '../models/institutional-profile.model';

interface ImportInstitutionalProfilesPayload {
  rows: SaekoImportRow[];
}

export const INSTITUTIONAL_PROFILE_READER = new InjectionToken<
  (email: string) => Promise<DocumentSnapshot<DocumentData>>
>('institutionalProfileReader', {
  providedIn: 'root',
  factory: () => (email) => getDocFromServer(doc(db, 'institutional_profiles', email)),
});

@Injectable({
  providedIn: 'root',
})
export class InstitutionalProfileService {
  private readonly zone = inject(NgZone);
  private readonly readCurrentProfile = inject(INSTITUTIONAL_PROFILE_READER);

  async getProfileForPrint(email: string): Promise<InstitutionalProfile | null> {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const snapshot = await Promise.race([
        this.readCurrentProfile(email.trim().toLowerCase()),
        new Promise<never>((_resolve, reject) => {
          timeout = setTimeout(() => reject(new Error(
            'No fue posible consultar los datos académicos actuales. Revisa la conexión e intenta nuevamente.'
          )), 15000);
        }),
      ]);
      return this.fromSnapshot(snapshot);
    } finally {
      clearTimeout(timeout);
    }
  }

  async listProfilesForExport(): Promise<InstitutionalProfile[]> {
    const snapshots = await readExportPages<DocumentSnapshot<DocumentData>>(async (cursor) => {
      const page = await getDocsFromServer(query(collection(db, 'institutional_profiles'),
        orderBy(documentId()), ...(cursor ? [startAfter(cursor)] : []), limit(exportPageSize)));
      return page.docs;
    });
    return snapshots.map((snapshot) => this.fromSnapshot(snapshot)!);
  }

  watchProfileByEmail(email: string): Observable<InstitutionalProfile | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const profileRef = doc(db, 'institutional_profiles', normalizedEmail);

    return new Observable((subscriber) => {
      const unsubscribe = onSnapshot(
        profileRef,
        (snapshot) => {
          this.zone.run(() => subscriber.next(this.fromSnapshot(snapshot)));
        },
        (error) => this.zone.run(() => subscriber.error(error))
      );

      return unsubscribe;
    });
  }

  async importSaekoProfiles(rows: SaekoImportRow[]): Promise<SaekoImportResult> {
    const importInstitutionalProfiles = httpsCallable<
      ImportInstitutionalProfilesPayload,
      SaekoImportResult
    >(functions, 'importInstitutionalProfiles');
    const result = await importInstitutionalProfiles({ rows });

    return result.data;
  }

  private fromSnapshot(snapshot: DocumentSnapshot<DocumentData>): InstitutionalProfile | null {
    if (!snapshot.exists()) {
      return null;
    }

    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as InstitutionalProfile;
  }
}
