import { Injectable } from '@angular/core';
import type { Sheet, Cell } from 'write-excel-file/browser';
import { InstitutionalProfile } from '../models/institutional-profile.model';
import { CredentialRequest } from '../models/credential-request.model';

export type ImportWorkbookKind = 'saeko' | 'legacy';
export const importColumns = {
  saeko: ['matricula', 'correo', 'nombre', 'programa', 'cuatrimestre', 'estatus', 'puesto', 'tipo'],
  legacy: [
    'matricula',
    'correo',
    'nombre',
    'programa',
    'cuatrimestre',
    'folio',
    'estatus',
    'fecha_entrega',
    'telefono',
  ],
};

const columnHelp: Record<string, string> = {
  matricula: 'Estudiantes: obligatoria, texto con formato TUP1234. Conservar ceros iniciales.',
  correo: 'Obligatorio. Correo institucional @tecplayacar.edu.mx. Identifica el perfil.',
  nombre: 'Obligatorio. Nombre completo.',
  programa: 'Obligatorio para estudiantes. Carrera o programa académico.',
  cuatrimestre: 'Obligatorio para estudiantes. Ejemplo: Primer cuatrimestre.',
  estatus: '',
  puesto: 'Obligatorio para colaboradores si programa está vacío. Opcional para los demás.',
  tipo: 'Estudiante, Docente o Colaborador. Si está vacío, se determina por el correo.',
  folio: 'Opcional. Número de credencial como texto, conservando ceros iniciales.',
  fecha_entrega: 'Opcional. Fecha de Excel o texto AAAA-MM-DD. Solo para credenciales entregadas.',
  telefono: 'Opcional. Guardar como texto para conservar prefijos y ceros.',
};

export function profileExportRows(profiles: InstitutionalProfile[]): Cell[][] {
  return profiles.map((p) => [
    p.studentId || '',
    p.email,
    p.name,
    p.career || '',
    p.currentTerm || '',
    p.academicStatus,
    p.position || '',
    p.applicantType,
    p.source || '',
    p.active,
    p.hasLegacyCredential ?? false,
    p.updatedAt?.toDate() || null,
  ]);
}

export function legacyExportRows(requests: CredentialRequest[]): Cell[][] {
  return requests.map((r) => [
    r.studentId,
    r.email,
    r.name,
    r.career,
    r.cycle,
    r.credentialNumber || '',
    r.status,
    r.deliveredAt?.toDate() || null,
    r.phone || '',
    r.id,
    r.source || '',
    r.updatedAt?.toDate() || null,
  ]);
}

export function importWorkbookSheets(kind: ImportWorkbookKind, rows?: Cell[][]): Sheet<Blob>[] {
  const exporting = rows !== undefined;
  const headers = [
    ...importColumns[kind],
    ...(exporting
      ? kind === 'saeko'
        ? ['origen', 'activo', 'credencial_historica', 'actualizado_el']
        : ['id_solicitud', 'origen', 'actualizado_el']
      : []),
  ];
  const header = (values: string[]): Cell[] =>
    values.map((value) => ({
      value,
      fontWeight: 'bold',
      backgroundColor: '#292783',
      textColor: '#FFFFFF',
      height: 28,
    }));
  const instructions = [
    [
      'Uso',
      exporting
        ? 'Consulta de los registros actuales, sin filtros de solicitudes. No es un respaldo completo del sistema.'
        : 'Llena Datos desde la fila 2. No cambies los encabezados. Sube el archivo .xlsx o un CSV.',
    ],
    [
      'Límite de carga',
      'Máximo 3000 registros y 5 MB por archivo. Divide archivos mayores antes de importar.',
    ],
    ['Revisión', 'La carga muestra una vista previa. No guarda hasta confirmar la importación.'],
    [
      'Alcance',
      kind === 'saeko'
        ? 'Perfiles por correo. En estudiantes existentes solo actualiza estatus académico, programa y cuatrimestre; conserva nombre y matrícula. Los perfiles nuevos usan todos los datos. QR e impresión consultan los datos académicos vigentes, sin modificar solicitudes.'
        : 'Solo credenciales con origen LEGACY_IMPORT. El estado exportado es el actual, no el estado inicial.',
    ],
    ...(exporting
      ? [
          [
            'Reimportación',
            kind === 'saeko'
              ? 'Las columnas origen, activo, credencial_historica y actualizado_el son informativas y no se importan.'
              : 'Los históricos existentes se omiten al importar. Solo se admiten impresa o entregada; otros estados actuales son de consulta. Las columnas extra no se importan.',
          ],
        ]
      : []),
    ...importColumns[kind].map((key) => [
      key,
      key === 'estatus'
        ? kind === 'saeko'
          ? 'Obligatorio: activo, baja, egresado o suspendido.'
          : 'Impresa o entregada. Si está vacío, se interpreta como entregada.'
        : columnHelp[key],
    ]),
  ];
  const templateRows: Cell[][] = exporting
    ? []
    : Array.from({ length: 3000 }, () =>
        headers.map((key) => ({
          value: '',
          ...(['matricula', 'folio', 'telefono'].includes(key)
            ? { type: String, format: '@' }
            : {}),
        })),
      );
  return [
    {
      sheet: 'Datos',
      data: [header(headers), ...(rows ?? templateRows)],
      stickyRowsCount: 1,
      dateFormat: 'yyyy-mm-dd hh:mm:ss',
      showGridLines: false,
      columns: headers.map((key) => ({
        width: ['correo', 'nombre', 'programa', 'puesto'].includes(key) ? 40 : 24,
      })),
    },
    {
      sheet: 'Instrucciones',
      data: [
        header(['Campo', 'Descripción']),
        ...instructions.map((row) => row.map((value) => ({ value, wrap: true, height: 44 }))),
      ],
      showGridLines: false,
      columns: [{ width: 25 }, { width: 100 }],
    },
  ];
}

@Injectable({
  providedIn: 'root',
})
export class ImportSpreadsheet {
  async download(kind: ImportWorkbookKind, rows?: Cell[][]): Promise<void> {
    // Load spreadsheet code only when an administrator requests a download.
    const { default: writeExcelFile } = await import('write-excel-file/universal');
    const blob = await writeExcelFile(importWorkbookSheets(kind, rows), {
      fontFamily: 'Arial',
      fontSize: 11,
    }).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${rows ? 'datos' : 'plantilla'}-${kind}-${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async readExcel(file: File): Promise<string[][]> {
    const { readSheet } = await import('read-excel-file/universal');
    const rows = await readSheet(file, 1);
    return rows.map((row) =>
      row.map((cell) => (cell instanceof Date ? cell.toISOString() : String(cell ?? ''))),
    );
  }
}
