import { Blob as NodeBlob } from 'node:buffer';
import writeExcelFile from 'write-excel-file/universal';
import { readSheet } from 'read-excel-file/universal';
import { Timestamp } from 'firebase/firestore';
import {
  ImportSpreadsheet,
  importColumns,
  importWorkbookSheets,
  profileExportRows,
  legacyExportRows,
} from './import-spreadsheet';
import { InstitutionalProfile } from '../models/institutional-profile.model';
import { CredentialRequest } from '../models/credential-request.model';

describe('Import spreadsheet format', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(['saeko', 'legacy'] as const)(
    'creates a blank %s template with instructions on a separate sheet',
    (kind) => {
      const sheets = importWorkbookSheets(kind);
      expect(sheets.map((s) => s.sheet)).toEqual(['Datos', 'Instrucciones']);
      expect(sheets[0].data).toHaveLength(3001);
      expect(
        sheets[0].data
          .slice(1)
          .every((row) => row.every((cell) => (cell as { value: string }).value === '')),
      ).toBe(true);
      expect(sheets[0].data[1][0]).toEqual({ value: '', type: String, format: '@' });
      expect(sheets[0].data[0].map((c) => (c as { value: string }).value)).toEqual(
        importColumns[kind],
      );
      expect(sheets[0].stickyRowsCount).toBe(1);
    },
  );

  it('exports profile fields without credential URLs or tokens', () => {
    const rows = profileExportRows([
      {
        studentId: 'TUP0012',
        email: 'tup0012@tecplayacar.edu.mx',
        name: 'Ejemplo',
        career: 'Derecho',
        currentTerm: 'Primero',
        academicStatus: 'SUSPENDED',
        applicantType: 'STUDENT',
        source: 'SAEKO',
        active: false,
      } as InstitutionalProfile,
    ]);
    expect(rows[0]).toEqual([
      'TUP0012',
      'tup0012@tecplayacar.edu.mx',
      'Ejemplo',
      'Derecho',
      'Primero',
      'SUSPENDED',
      '',
      'STUDENT',
      'SAEKO',
      false,
      false,
      null,
    ]);
  });

  it('preserves current legacy status, dates and text identifiers', () => {
    const date = new Date('2026-09-07T15:00:00Z');
    const rows = legacyExportRows([
      {
        id: 'r1',
        studentId: 'TUP0012',
        email: 'tup0012@tecplayacar.edu.mx',
        name: 'Ejemplo',
        career: 'Derecho',
        cycle: 'Primero',
        credentialNumber: '000123',
        status: 'READY_FOR_PICKUP',
        source: 'LEGACY_IMPORT',
        phone: '+529990000000',
        deliveredAt: Timestamp.fromDate(date),
        qrToken: 'excluded',
        photoUrl: 'excluded',
      } as CredentialRequest,
    ]);
    expect(rows[0][5]).toBe('000123');
    expect(rows[0][6]).toBe('READY_FOR_PICKUP');
    expect(rows[0][7]).toEqual(date);
    expect(rows[0]).not.toContain('excluded');
  });

  it('writes actual XLSX and reads text, special characters and dates without executing formulas', async () => {
    vi.stubGlobal('Blob', NodeBlob);
    const date = new Date('2026-09-07T00:00:00Z');
    const values = [
      'TUP0012',
      'tup0012@tecplayacar.edu.mx',
      '=1+1',
      'Diseño & "arte"',
      'Primer cuatrimestre',
      '0000123',
      'DELIVERED',
      date,
      '+529990000000',
    ];
    const blob = await writeExcelFile(importWorkbookSheets('legacy', [values])).toBlob();
    const buffer = await blob.arrayBuffer();
    expect(new Uint8Array(buffer).slice(0, 2)).toEqual(new Uint8Array([80, 75]));
    const rows = await readSheet(blob, 1);
    expect(rows[1].slice(0, values.length)).toEqual(values);
    const instructions = await readSheet(blob, 2);
    expect(instructions[1][0]).toBe('Uso');
    const service = new ImportSpreadsheet();
    const parsed = await service.readExcel(blob as File);
    expect(parsed[1][7]).toBe(date.toISOString());
    expect(parsed[1][2]).toBe('=1+1');
  });

  it('reads a formatted blank template without example records', async () => {
    vi.stubGlobal('Blob', NodeBlob);
    const blob = await writeExcelFile(importWorkbookSheets('saeko')).toBlob();
    const parsed = await new ImportSpreadsheet().readExcel(blob as File);
    const nonempty = parsed.filter((row) => row.some((cell) => cell.trim()));
    expect(nonempty).toEqual([importColumns.saeko]);
  });
});
