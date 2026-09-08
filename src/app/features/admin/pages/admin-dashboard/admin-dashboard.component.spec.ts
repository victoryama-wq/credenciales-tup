import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { Timestamp } from 'firebase/firestore';
import { PrintBatch } from '../../../../core/models/print-batch.model';
import {
  CredentialRequest,
  CredentialRequestStatus,
} from '../../../../core/models/credential-request.model';
import { CorrectCredentialNameResult } from '../../../../core/services/credential-request.service';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { AuthService } from '../../../../core/services/auth.service';
import { CredentialRequestService } from '../../../../core/services/credential-request.service';
import { CredentialTemplateService } from '../../../../core/services/credential-template.service';
import { PrintBatchService } from '../../../../core/services/print-batch.service';
import { AuditLogService } from '../../../../core/services/audit-log.service';
import { AdminUserService } from '../../../../core/services/admin-user.service';
import { InstitutionalProfileService } from '../../../../core/services/institutional-profile.service';
import { ImportSpreadsheet, importColumns } from '../../../../core/services/import-spreadsheet';

describe('Admin imports, name correction and individual printing', () => {
  const openDialog = vi.fn();
  const updateStatus = vi.fn();
  const download = vi.fn();
  const readExcel = vi.fn();
  const listProfilesForExport = vi.fn();
  const getProfileForPrint = vi.fn();
  const listLegacyCredentialsForExport = vi.fn();
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  beforeEach(async () => {
    vi.resetAllMocks();
    getProfileForPrint.mockResolvedValue(null);
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        { provide: AuthService, useValue: {} },
        {
          provide: CredentialRequestService,
          useValue: { listLegacyCredentialsForExport, updateStatus },
        },
        { provide: MatDialog, useValue: { open: openDialog } },
        {
          provide: InstitutionalProfileService,
          useValue: { listProfilesForExport, getProfileForPrint },
        },
        { provide: ImportSpreadsheet, useValue: { download, readExcel } },
        ...[
          CredentialTemplateService,
          PrintBatchService,
          AuditLogService,
          AdminUserService,
          Router,
        ].map((provide) => ({ provide, useValue: {} })),
      ],
    }).compileComponents();
    vi.spyOn(AdminDashboardComponent.prototype, 'ngOnInit').mockImplementation(() => {});
    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.querySelector('#credential-print-root')?.remove();
    document.body.classList.remove('credential-printing');
  });
  const event = (file: Partial<File>): Event =>
    ({ target: { files: [file], value: 'file' } }) as unknown as Event;

  const student = (status: CredentialRequestStatus = 'DELIVERED'): CredentialRequest => ({
    id: 'r1',
    uid: 'u1',
    name: 'Nombre anterior',
    email: 'tup0001@tecplayacar.edu.mx',
    applicantType: 'STUDENT',
    studentId: 'TUP0001',
    status,
    career: 'Derecho',
    cycle: 'Primero',
    phone: '9990000000',
    photoUrl: '',
    documents: [],
    timeline: [],
    credentialNumber: '00001',
    qrToken: 'token',
    printBatchId: 'lote-activo',
    submittedAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  function showRequest(request: CredentialRequest): void {
    component.loading = false;
    component.activeModule = 'requests';
    component.statusFilter = 'ALL';
    component.requests = [request];
    component.selectedRequestId = request.id;
    component.qrImages[request.id] = 'data:image/png;base64,test';
  }

  it('corrects only the selected request, preserving status, QR and batch', async () => {
    const request = student();
    showRequest(request);
    const other = { ...request, id: 'r2' };
    component.requests.push(other);
    const closed = new Subject<CorrectCredentialNameResult | undefined>();
    openDialog.mockReturnValue({ afterClosed: () => closed });
    component.openCorrectNameDialog(request);
    component.openCorrectNameDialog(request);
    expect(openDialog).toHaveBeenCalledTimes(1);
    expect(openDialog.mock.calls[0][1].data).toEqual(request);
    closed.next({ ok: true, name: 'Nombre correcto', nameCorrectedAfterPrint: true });
    expect(component.requests[0]).toEqual({
      ...request,
      name: 'Nombre correcto',
      nameCorrectedAfterPrint: true,
    });
    expect(component.requests[1]).toBe(other);
    expect(component.requestsById.get('r1')?.name).toBe('Nombre correcto');
    expect(component.correctingNameId).toBe('');
    expect(updateStatus).not.toHaveBeenCalled();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain(
      'La corrección no cambia el estatus ni el lote',
    );
  });

  it('does not overwrite newer names from the listener and leaves cancellation unchanged', () => {
    const request = student();
    showRequest(request);
    const closed = new Subject<CorrectCredentialNameResult | undefined>();
    openDialog.mockReturnValue({ afterClosed: () => closed });
    component.openCorrectNameDialog(request);
    closed.next(undefined);
    expect(component.requests[0]).toBe(request);
    expect(component.correctingNameId).toBe('');
    closed.complete();
    const secondClosed = new Subject<CorrectCredentialNameResult>();
    openDialog.mockReturnValue({ afterClosed: () => secondClosed });
    component.openCorrectNameDialog(request);
    component.requests = [{ ...request, name: 'Corrección posterior' }];
    secondClosed.next({ ok: true, name: 'Corrección previa', nameCorrectedAfterPrint: true });
    expect(component.requests[0].name).toBe('Corrección posterior');
  });

  it('keeps non-student requests and concurrent print jobs out of the correction dialog', async () => {
    component.openCorrectNameDialog({ ...student(), applicantType: 'TEACHER' });
    component.printingBatchId = 'lote-activo';
    component.openCorrectNameDialog(student());
    expect(openDialog).not.toHaveBeenCalled();
    component.printingBatchId = '';
    component.correctingNameId = 'r1';
    await component.printCredential(student());
    expect(component.printingRequestId).toBe('');
    expect(component.canMove(student('APPROVED_FOR_PRINT'), 'PRINTED')).toBe(false);
    expect(
      component.canMove({ ...student('APPROVED_FOR_PRINT'), printBatchId: undefined }, 'PRINTED'),
    ).toBe(true);
  });

  it.each(['PRINTED', 'READY_FOR_PICKUP', 'DELIVERED'] as const)(
    'reuses the print button for %s with or without a batch, without moving status',
    async (status) => {
      const request = { ...student(status), name: 'Nombre corregido' };
      const original = { ...request };
      getProfileForPrint.mockResolvedValue({
        name: 'Nombre en Saeko',
        studentId: 'OTRO',
        career: 'Licenciatura actual',
        currentTerm: 'Quinto',
        academicStatus: 'ACTIVE',
      });
      showRequest(request);
      await fixture.whenStable();
      const buttons = Array.from(
        fixture.nativeElement.querySelectorAll('button'),
      ) as HTMLButtonElement[];
      expect(buttons.some((b) => b.textContent?.includes('Corregir nombre'))).toBe(true);
      expect(buttons.find((b) => b.textContent?.includes('Imprimir credencial'))?.disabled).toBe(
        false,
      );
      const internals = component as unknown as {
        nextPaint(): Promise<void>;
        waitForCredentialImages(root: HTMLElement): Promise<void>;
      };
      vi.spyOn(internals, 'nextPaint').mockResolvedValue();
      vi.spyOn(internals, 'waitForCredentialImages').mockResolvedValue();
      vi.stubGlobal(
        'matchMedia',
        vi.fn(() => ({ addEventListener: vi.fn(), removeEventListener: vi.fn() })),
      );
      const print = vi.spyOn(window, 'print').mockImplementation(() => {
        expect(document.querySelector('#credential-print-root')?.textContent).toContain(
          'Nombre corregido',
        );
        expect(document.querySelector('#credential-print-root')?.textContent).toContain(
          'Licenciatura actual',
        );
        expect(document.querySelector('#credential-print-root')?.textContent).toContain('Quinto');
        expect(document.querySelector('#credential-print-root')?.textContent).not.toContain(
          'Nombre en Saeko',
        );
        window.dispatchEvent(new Event('afterprint'));
      });
      await component.printCredential(request);
      expect(request).toEqual(original);
      request.printBatchId = undefined;
      await component.printCredential(request);
      expect(print).toHaveBeenCalledTimes(2);
      expect(getProfileForPrint).toHaveBeenCalledTimes(2);
      expect(request.status).toBe(status);
      expect(updateStatus).not.toHaveBeenCalled();
      expect(component.printingRequestId).toBe('');
      expect(document.querySelector('#credential-print-root')).toBeNull();
    },
  );

  it('cleans up individual print state if preparation fails', async () => {
    const request = student();
    showRequest(request);
    const internals = component as unknown as {
      refreshQrImages(requests: CredentialRequest[]): Promise<void>;
    };
    vi.spyOn(internals, 'refreshQrImages').mockRejectedValue(
      new Error('No se pudo preparar el QR'),
    );
    await component.printCredential(request);
    expect(component.errorMessage).toBe('No se pudo preparar el QR');
    expect(component.printingRequestId).toBe('');
    expect(document.body.classList.contains('credential-printing')).toBe(false);
    expect(updateStatus).not.toHaveBeenCalled();
  });

  it('loads the current preview on selection and falls back field by field without changing history', async () => {
    const request = student();
    showRequest(request);
    getProfileForPrint.mockResolvedValue({
      career: '  Nueva licenciatura  ',
      currentTerm: '  ',
      academicStatus: 'SUSPENDED',
    });
    await component.selectRequest(request);
    await fixture.whenStable();
    expect(getProfileForPrint).toHaveBeenCalledWith(request.email);
    expect(component.credentialTemplatePrograma(request)).toBe('Nueva licenciatura');
    expect(component.credentialTemplateNivel(request)).toBe('Primero');
    expect(fixture.nativeElement.textContent).toContain('Estatus académico: Suspendido');
    expect(request.career).toBe('Derecho');
    expect(request.name).toBe('Nombre anterior');
    getProfileForPrint.mockResolvedValue(null);
    await component.selectRequest(request);
    await fixture.whenStable();
    expect(component.credentialTemplatePrograma(request)).toBe('Derecho');
    expect(component.printAcademicStatus(request)).toBe('Sin información');
  });

  it('does not apply student profile data to teachers or staff', async () => {
    const request = { ...student(), applicantType: 'TEACHER' as const };
    showRequest(request);
    component.requestApplicantTab = 'TEACHER';
    await component.selectRequest(request);
    await fixture.whenStable();
    expect(getProfileForPrint).not.toHaveBeenCalled();
    expect(component.credentialTemplateNivel(request)).toBe('Docente');
    expect(component.credentialTemplatePrograma(request)).toBe('');
    expect(component.credentialTemplatePrograma({ ...request, applicantType: 'STAFF' })).toBe(
      request.career,
    );
  });

  it('does not let a slow preview overwrite a more recent successful academic lookup', async () => {
    const request = student();
    showRequest(request);
    let finishOld!: (value: unknown) => void;
    getProfileForPrint.mockReturnValueOnce(
      new Promise((resolve) => {
        finishOld = resolve;
      }),
    );
    const oldPreview = component.selectRequest(request);
    getProfileForPrint.mockResolvedValue({ career: 'Nueva carrera', currentTerm: 'Quinto' });
    await component.selectRequest(request);
    finishOld({ career: 'Carrera obsoleta', currentTerm: 'Primero' });
    await oldPreview;
    expect(component.credentialTemplatePrograma(request)).toBe('Nueva carrera');
    expect(component.credentialTemplateNivel(request)).toBe('Quinto');
  });

  it('does not print cached data when the fresh profile lookup fails', async () => {
    const request = student();
    showRequest(request);
    await component.selectRequest(request);
    await fixture.whenStable();
    getProfileForPrint.mockRejectedValue(new Error('No fue posible consultar Saeko'));
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    await component.printCredential(request);
    expect(print).not.toHaveBeenCalled();
    expect(component.errorMessage).toBe('No fue posible consultar Saeko');
    expect(component.printingRequestId).toBe('');
    expect(updateStatus).not.toHaveBeenCalled();
  });

  it('prints pending batch cards with current academic data, preserving processed requests', async () => {
    const request = student('APPROVED_FOR_PRINT');
    const delivered = { ...student(), id: 'r2', name: 'Ya entregada' };
    showRequest(request);
    component.activeModule = 'batches';
    component.requests = [request, delivered];
    component.requestsById = new Map(component.requests.map((item) => [item.id, item]));
    const batch: PrintBatch = {
      id: 'lote-activo',
      status: 'CREATED',
      requestIds: ['r1', 'r2'],
      total: 2,
      createdBy: 'admin',
      createdAt: Timestamp.now(),
    };
    component.printBatches = [batch];
    getProfileForPrint.mockResolvedValue({
      career: 'Carrera vigente del lote',
      currentTerm: 'Sexto',
    });
    const internals = component as unknown as {
      nextPaint(): Promise<void>;
      waitForCredentialImages(root: HTMLElement): Promise<void>;
    };
    vi.spyOn(internals, 'nextPaint').mockResolvedValue();
    vi.spyOn(internals, 'waitForCredentialImages').mockResolvedValue();
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      const text = document.querySelector('#credential-print-root')?.textContent;
      expect(text).toContain('Carrera vigente del lote');
      expect(text).toContain('Sexto');
      expect(text).not.toContain('Ya entregada');
      window.dispatchEvent(new Event('afterprint'));
    });
    await component.printBatch(batch);
    expect(print).toHaveBeenCalledTimes(1);
    expect(request.career).toBe('Derecho');
    expect(request.status).toBe('APPROVED_FOR_PRINT');
    expect(delivered.status).toBe('DELIVERED');
    expect(batch.status).toBe('CREATED');
    expect(component.printingBatchId).toBe('');
    expect(updateStatus).not.toHaveBeenCalled();
    getProfileForPrint.mockRejectedValue(new Error('Consulta no disponible'));
    await component.printBatch(batch);
    expect(print).toHaveBeenCalledTimes(1);
    expect(component.batchErrorMessage).toBe('Consulta no disponible');
    expect(component.printingBatchId).toBe('');
  });

  it('shows the download actions in both import tabs and accepts Excel uploads', async () => {
    component.loading = false;
    component.activeModule = 'saeko';
    await fixture.whenStable();
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];
    const template = buttons.find((b) => b.textContent?.includes('Descargar plantilla Excel'))!;
    expect(template.type).toBe('button');
    template.click();
    await fixture.whenStable();
    expect(download).toHaveBeenCalledWith('saeko', undefined);
    expect(fixture.nativeElement.querySelector('#saekoCsvFile').accept).toContain('.xlsx');
    buttons.find((b) => b.textContent?.includes('Importacion Historica'))!.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('#legacyCsvFile').accept).toContain('.xlsx');
    template.click();
    await fixture.whenStable();
    expect(download).toHaveBeenLastCalledWith('legacy', undefined);
  });

  it('downloads the selected template without reading private data', async () => {
    await component.downloadImportFile('saeko', true);
    expect(download).toHaveBeenCalledWith('saeko', undefined);
    expect(listProfilesForExport).not.toHaveBeenCalled();
    expect(component.importDownloadBusy).toBe(false);
  });

  it('exports profiles independently of the request filters', async () => {
    listProfilesForExport.mockResolvedValue([
      { email: 'tup0001@tecplayacar.edu.mx', name: 'Ejemplo' },
    ]);
    await component.downloadImportFile('saeko', false);
    expect(download).toHaveBeenCalledWith('saeko', expect.any(Array));
    expect(listLegacyCredentialsForExport).not.toHaveBeenCalled();
    expect(component.importDownloadMessage).toContain('1 registros');
  });

  it('does not generate misleading empty exports and recovers from permission errors', async () => {
    listLegacyCredentialsForExport.mockResolvedValue([]);
    await component.downloadImportFile('legacy', false);
    expect(download).not.toHaveBeenCalled();
    expect(component.importDownloadMessage).toContain('No hay registros');
    listProfilesForExport.mockRejectedValue(new Error('permission-denied'));
    await component.downloadImportFile('saeko', false);
    expect(component.importDownloadError).toContain('permission-denied');
    expect(component.importDownloadBusy).toBe(false);
  });

  it('prevents duplicate downloads while a request is pending', async () => {
    component.importDownloadBusy = true;
    await component.downloadImportFile('legacy', false);
    expect(listLegacyCredentialsForExport).not.toHaveBeenCalled();
  });

  it('loads exported XLSX profile columns using the existing row validation', async () => {
    readExcel.mockResolvedValue([
      importColumns.saeko,
      [
        'TUP0012',
        'tup0012@tecplayacar.edu.mx',
        'Ejemplo',
        'Derecho',
        'Primero',
        'ACTIVE',
        '',
        'STUDENT',
      ],
    ]);
    await component.loadSaekoFile(event({ name: 'datos.xlsx', size: 100 }));
    expect(component.validSaekoRows).toHaveLength(1);
    expect(component.validSaekoRows[0].applicantType).toBe('STUDENT');
    expect(component.validSaekoRows[0].studentId).toBe('TUP0012');
    expect(component.readingImportFile).toBe(false);
  });

  it('keeps semicolon CSV working and preserves leading zeros on folios', async () => {
    await component.loadLegacyFile(
      event({
        name: 'historico.csv',
        size: 100,
        text: async () =>
          importColumns.legacy.join(';') +
          '\nTUP0012;tup0012@tecplayacar.edu.mx;Ejemplo;Derecho;Primero;0000123;entregada;2026-09-07;+529990000000',
      }),
    );
    expect(component.validLegacyRows).toHaveLength(1);
    expect(component.validLegacyRows[0].credentialNumber).toBe('0000123');
    expect(readExcel).not.toHaveBeenCalled();
  });

  it('rejects oversized, unsupported and malformed files and clears busy state', async () => {
    await component.loadSaekoFile(event({ name: 'datos.xls', size: 1 }));
    expect(component.importErrorMessage).toContain('.xlsx');
    await component.loadSaekoFile(event({ name: 'datos.xlsx', size: 6 * 1024 * 1024 }));
    expect(component.importErrorMessage).toContain('5 MB');
    readExcel.mockRejectedValue(new Error('Archivo dañado'));
    await component.loadSaekoFile(event({ name: 'datos.xlsx', size: 10 }));
    expect(component.importErrorMessage).toBe('Archivo dañado');
    expect(component.readingImportFile).toBe(false);
    expect(component.saekoRows).toHaveLength(0);
  });

  it('rejects more than 3000 rows and keeps an empty template out of the import', async () => {
    readExcel.mockResolvedValue([
      importColumns.saeko,
      ...Array.from({ length: 3001 }, () => ['x']),
    ]);
    await component.loadSaekoFile(event({ name: 'datos.xlsx', size: 100 }));
    expect(component.importErrorMessage).toContain('3000');
    readExcel.mockResolvedValue([importColumns.saeko]);
    await component.loadSaekoFile(event({ name: 'plantilla.xlsx', size: 100 }));
    expect(component.importErrorMessage).toContain('no contiene registros');
  });
});
