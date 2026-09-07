import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { AuthService } from '../../../../core/services/auth.service';
import { CredentialRequestService } from '../../../../core/services/credential-request.service';
import { CredentialTemplateService } from '../../../../core/services/credential-template.service';
import { PrintBatchService } from '../../../../core/services/print-batch.service';
import { AuditLogService } from '../../../../core/services/audit-log.service';
import { AdminUserService } from '../../../../core/services/admin-user.service';
import { InstitutionalProfileService } from '../../../../core/services/institutional-profile.service';
import { ImportSpreadsheet, importColumns } from '../../../../core/services/import-spreadsheet';

describe('Admin import downloads and file loading', () => {
  const download = vi.fn();
  const readExcel = vi.fn();
  const listProfilesForExport = vi.fn();
  const listLegacyCredentialsForExport = vi.fn();
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  beforeEach(async () => {
    vi.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        { provide: AuthService, useValue: {} },
        { provide: CredentialRequestService, useValue: { listLegacyCredentialsForExport } },
        { provide: InstitutionalProfileService, useValue: { listProfilesForExport } },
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
  afterEach(() => vi.restoreAllMocks());
  const event = (file: Partial<File>): Event =>
    ({ target: { files: [file], value: 'file' } }) as unknown as Event;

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
