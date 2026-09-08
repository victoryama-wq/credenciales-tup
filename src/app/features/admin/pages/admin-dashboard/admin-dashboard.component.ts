import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { Timestamp } from 'firebase/firestore';
import { toDataURL } from 'qrcode';
import {
  AuditLog,
  auditActionLabels,
  auditEntityLabels,
} from '../../../../core/models/audit-log.model';
import { AdminUser } from '../../../../core/models/admin-user.model';
import {
  CredentialApplicantType,
  CredentialRequest,
  CredentialRequestStatus,
  CredentialTimelineEvent,
  LegacyCredentialImportResult,
  LegacyCredentialImportRow,
  canTransitionCredentialRequestStatus,
  credentialApplicantTypeLabels,
  credentialRequestTypeLabels,
  credentialRequestStatuses,
  statusLabels,
} from '../../../../core/models/credential-request.model';
import {
  PrintBatch,
  derivePrintBatchLifecycle,
  isIndividualPrintManagedByBatch,
  printBatchStatusLabels,
  summarizePrintBatchRequestStatuses,
  type PrintBatchRequestStatusSummary,
  type PrintBatchLifecycle,
} from '../../../../core/models/print-batch.model';
import {
  CredentialTemplateAsset,
  CredentialTemplateFieldKey,
  CredentialTemplateFieldLayout,
  CredentialTemplateKey,
  CredentialTemplateLayouts,
  CredentialTemplateSettings,
  CredentialTemplateSide,
} from '../../../../core/models/credential-template.model';
import { AuthService } from '../../../../core/services/auth.service';
import {
  CredentialRequestService,
  CorrectCredentialNameResult,
} from '../../../../core/services/credential-request.service';
import { CorrectNameDialogComponent } from '../../components/correct-name-dialog/correct-name-dialog.component';
import { CredentialTemplateService } from '../../../../core/services/credential-template.service';
import { PrintBatchService } from '../../../../core/services/print-batch.service';
import {
  InstitutionalAcademicStatus,
  InstitutionalProfile,
  SaekoImportRow,
  institutionalAcademicStatusLabels,
} from '../../../../core/models/institutional-profile.model';
import { AuditLogService } from '../../../../core/services/audit-log.service';
import { AdminUserService } from '../../../../core/services/admin-user.service';
import { InstitutionalProfileService } from '../../../../core/services/institutional-profile.service';
import {
  ImportSpreadsheet,
  legacyExportRows,
  profileExportRows,
} from '../../../../core/services/import-spreadsheet';

type AdminModule =
  | 'dashboard'
  | 'reports'
  | 'audit'
  | 'admins'
  | 'requests'
  | 'batches'
  | 'delivery'
  | 'saeko'
  | 'templates';

type ImportTab = 'saeko' | 'legacy';
type CredentialTemplateNumericMetric = 'x' | 'y' | 'w' | 'h' | 'fontSize';
type RequestStatusFilter = CredentialRequestStatus | 'ALL' | 'ACTIONABLE';

interface CredentialTemplateEditorField {
  key: CredentialTemplateFieldKey;
  label: string;
  side: CredentialTemplateSide;
}

interface SaekoPreviewRow extends SaekoImportRow {
  errors: string[];
}

interface LegacyCredentialPreviewRow extends LegacyCredentialImportRow {
  errors: string[];
}

interface DashboardBreakdownRow {
  label: string;
  count: number;
  percent: number;
}

interface RequestApplicantTab {
  value: CredentialApplicantType;
  label: string;
  description: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
  ],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private requestService = inject(CredentialRequestService);
  private dialog = inject(MatDialog);
  correctingNameId = '';
  private credentialTemplateService = inject(CredentialTemplateService);
  private printBatchService = inject(PrintBatchService);
  private auditLogService = inject(AuditLogService);
  private adminUserService = inject(AdminUserService);
  private institutionalProfileService = inject(InstitutionalProfileService);
  private importSpreadsheet = inject(ImportSpreadsheet);
  private destroyRef = inject(DestroyRef);
  private changeDetectorRef = inject(ChangeDetectorRef);
  private router = inject(Router);
  private readonly templateLayoutStorageKey = 'tupCredentialTemplateLayoutsV2';

  readonly statusLabels = statusLabels;
  readonly printBatchStatusLabels = printBatchStatusLabels;
  readonly applicantTypeLabels = credentialApplicantTypeLabels;
  readonly requestTypeLabels = credentialRequestTypeLabels;
  readonly auditActionLabels = auditActionLabels;
  readonly auditEntityLabels = auditEntityLabels;
  readonly academicStatusLabels = institutionalAcademicStatusLabels;
  readonly applicantTypes: CredentialApplicantType[] = ['STUDENT', 'TEACHER', 'STAFF'];
  readonly requestOperationalStatuses: CredentialRequestStatus[] = [
    'SUBMITTED',
    'UNDER_REVIEW',
    'REJECTED',
    'APPROVED_FOR_PRINT',
  ];
  readonly requestApplicantTabs: RequestApplicantTab[] = [
    {
      value: 'STUDENT',
      label: 'Estudiantes',
      description: 'Matricula, programa y cuatrimestre.',
    },
    {
      value: 'TEACHER',
      label: 'Docentes',
      description: 'Personal docente institucional.',
    },
    {
      value: 'STAFF',
      label: 'Administrativos',
      description: 'Colaboradores y personal administrativo.',
    },
  ];
  readonly deliveryStatuses: CredentialRequestStatus[] = [
    'PRINTED',
    'READY_FOR_PICKUP',
    'DELIVERED',
  ];
  readonly dashboardActiveStatuses: CredentialRequestStatus[] = [
    'SUBMITTED',
    'UNDER_REVIEW',
    'APPROVED_FOR_PRINT',
    'PRINTED',
    'READY_FOR_PICKUP',
  ];
  readonly dashboardPrintedStatuses: CredentialRequestStatus[] = [
    'PRINTED',
    'READY_FOR_PICKUP',
    'DELIVERED',
  ];
  readonly templateEditorFields: CredentialTemplateEditorField[] = [
    { key: 'photo', label: 'Foto', side: 'front' },
    { key: 'name', label: 'Nombre', side: 'front' },
    { key: 'matricula', label: 'Matricula', side: 'front' },
    { key: 'nivel', label: 'Nivel', side: 'front' },
    { key: 'programa', label: 'Programa / puesto', side: 'front' },
    { key: 'qr', label: 'QR', side: 'back' },
  ];
  readonly defaultTemplateLayouts: CredentialTemplateLayouts = {
    estudiante: {
      photo: { x: 32, y: 26, w: 36, h: 28 },
      name: { x: 12, y: 55.5, w: 76, h: 5.2, fontSize: 3.8, color: '#ffffff' },
      matricula: { x: 18, y: 66.2, w: 64, h: 4.8, fontSize: 3.2, color: '#0f1738' },
      nivel: { x: 18, y: 76.6, w: 64, h: 4.8, fontSize: 3.2, color: '#0f1738' },
      programa: { x: 18, y: 87, w: 64, h: 5, fontSize: 3, color: '#0f1738' },
      qr: { x: 24, y: 46, w: 52, h: 32 },
    },
    docente: {
      photo: { x: 33, y: 29, w: 35, h: 27 },
      name: { x: 18, y: 62.5, w: 66, h: 5.8, fontSize: 3.6, color: '#ffffff' },
      matricula: { x: 18, y: 72.8, w: 66, h: 5, fontSize: 3.2, color: '#0f1738' },
      nivel: { x: 18, y: 83, w: 66, h: 5, fontSize: 3.2, color: '#0f1738' },
      programa: { x: 18, y: 89, w: 66, h: 4, fontSize: 2.8, color: '#0f1738' },
      qr: { x: 24, y: 45, w: 52, h: 32 },
    },
    admin: {
      photo: { x: 33, y: 29, w: 35, h: 27 },
      name: { x: 18, y: 76, w: 64, h: 5.8, fontSize: 3.4, color: '#0f1738' },
      matricula: { x: 18, y: 83, w: 64, h: 4, fontSize: 2.8, color: '#0f1738' },
      nivel: { x: 18, y: 87, w: 64, h: 4, fontSize: 2.8, color: '#0f1738' },
      programa: { x: 18, y: 91, w: 64, h: 4, fontSize: 2.8, color: '#0f1738' },
      qr: { x: 24, y: 46, w: 52, h: 32 },
    },
  };
  readonly statuses = credentialRequestStatuses;
  readonly modules: {
    value: AdminModule;
    label: string;
    eyebrow: string;
    description: string;
    groupLabel?: string;
  }[] = [
    {
      value: 'dashboard',
      label: 'Dashboard',
      eyebrow: 'Resumen ejecutivo',
      description: 'Indicadores, avance y tiempos del flujo.',
      groupLabel: 'Resumen',
    },
    {
      value: 'reports',
      label: 'Reportes',
      eyebrow: 'Analitica operativa',
      description: 'Filtra, consulta y exporta informacion clave.',
    },
    {
      value: 'requests',
      label: 'Solicitudes',
      eyebrow: 'Operacion',
      description: 'Revision, estatus e impresion de credenciales.',
      groupLabel: 'Operacion diaria',
    },
    {
      value: 'batches',
      label: 'Lotes de impresion',
      eyebrow: 'Produccion',
      description: 'Agrupa, imprime y cierra credenciales listas.',
    },
    {
      value: 'delivery',
      label: 'Entrega de credenciales',
      eyebrow: 'Ventanilla',
      description: 'Control de credenciales listas y entregadas.',
    },
    {
      value: 'saeko',
      label: 'Importacion',
      eyebrow: 'Control Escolar',
      description: 'Perfiles Saeko y credenciales historicas.',
      groupLabel: 'Configuracion',
    },
    {
      value: 'templates',
      label: 'Diseño credencial',
      eyebrow: 'Motor de credencial',
      description: 'Ajuste visual de foto, datos y QR.',
    },
    {
      value: 'audit',
      label: 'Auditoria',
      eyebrow: 'Trazabilidad',
      description: 'Bitacora de cambios administrativos y operativos.',
      groupLabel: 'Administracion',
    },
    {
      value: 'admins',
      label: 'Administradores',
      eyebrow: 'Permisos',
      description: 'Alta y baja de accesos administrativos.',
    },
  ];

  activeModule: AdminModule = 'dashboard';
  sidebarVisible = false;
  loading = true;
  savingId = '';
  errorMessage = '';
  importErrorMessage = '';
  importSuccessMessage = '';
  statusFilter: RequestStatusFilter = 'ACTIONABLE';
  requestApplicantTab: CredentialApplicantType = 'STUDENT';
  requestSearchTerm = '';
  selectedRequestId = '';
  deliveryStatusFilter: CredentialRequestStatus | 'ALL' = 'READY_FOR_PICKUP';
  deliveryApplicantFilter: CredentialApplicantType | 'ALL' = 'ALL';
  deliverySearchTerm = '';
  selectedDeliveryRequestId = '';
  reportStatusFilter: CredentialRequestStatus | 'ALL' = 'ALL';
  reportApplicantFilter: CredentialApplicantType | 'ALL' = 'ALL';
  reportStartDate = '';
  reportEndDate = '';
  reportExportMessage = '';
  auditLogs: AuditLog[] = [];
  auditLoading = true;
  auditErrorMessage = '';
  auditExportMessage = '';
  auditActionFilter = 'ALL';
  auditEntityFilter = 'ALL';
  auditStartDate = '';
  auditEndDate = '';
  adminUsers: AdminUser[] = [];
  adminsLoaded = false;
  adminsLoading = false;
  adminEmail = '';
  adminName = '';
  adminActionEmail = '';
  adminMessage = '';
  adminErrorMessage = '';
  printingRequestId = '';
  printingBatchId = '';
  qrImages: Record<string, string> = {};
  private readonly printProfiles = signal<Record<string, InstitutionalProfile | null>>({});
  private printProfileReadVersion = 0;
  private readonly appliedPrintProfileVersions = new Map<string, number>();
  private qrImagePromises = new Map<string, Promise<void>>();
  requests: CredentialRequest[] = [];
  requestsById = new Map<string, CredentialRequest>();
  printBatches: PrintBatch[] = [];
  selectedBatchRequestIds = new Set<string>();
  creatingBatch = false;
  batchActionId = '';
  batchPrintProgress = '';
  batchMessage = '';
  batchErrorMessage = '';
  notes: Record<string, string> = {};
  importTab: ImportTab = 'saeko';
  importDownloadBusy = false;
  importDownloadMessage = '';
  importDownloadError = '';
  readingImportFile = false;
  saekoRows: SaekoPreviewRow[] = [];
  selectedSaekoFileName = '';
  importingProfiles = false;
  legacyRows: LegacyCredentialPreviewRow[] = [];
  selectedLegacyFileName = '';
  importingLegacyCredentials = false;
  legacyImportErrorMessage = '';
  legacyImportSuccessMessage = '';
  selectedTemplateApplicant: CredentialApplicantType = 'STUDENT';
  selectedTemplateSide: CredentialTemplateSide = 'front';
  selectedTemplateField: CredentialTemplateFieldKey = 'photo';
  templateLayouts: CredentialTemplateLayouts = this.loadTemplateLayouts();
  templateSettings: CredentialTemplateSettings = {};
  templateUploadMessage = '';
  templateUploadErrorMessage = '';
  uploadingTemplateKey = '';

  ngOnInit(): void {
    this.requestService
      .watchAllRequests()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (requests) => {
          this.requests = requests;
          this.requestsById = new Map(requests.map((item) => [item.id, item]));
          this.syncSelectedRequest();
          this.syncSelectedDeliveryRequest();
          if (this.activeModule === 'requests') {
            void this.refreshSelectedRequestQr();
          }
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage = error.message || 'No fue posible cargar solicitudes.';
          this.loading = false;
        },
      });

    this.printBatchService
      .watchBatches()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (batches) => {
          this.printBatches = batches;
        },
        error: (error) => {
          this.batchErrorMessage = error.message || 'No fue posible cargar lotes.';
        },
      });

    this.auditLogService
      .watchRecentLogs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (logs) => {
          this.auditLogs = logs;
          this.auditLoading = false;
        },
        error: (error) => {
          this.auditErrorMessage = error.message || 'No fue posible cargar auditoria.';
          this.auditLoading = false;
        },
      });

    this.credentialTemplateService
      .watchSettings()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (settings) => {
          this.templateSettings = settings;
        },
        error: (error) => {
          this.templateUploadErrorMessage =
            error.message || 'No fue posible cargar las plantillas guardadas.';
        },
      });

    this.credentialTemplateService
      .watchLayouts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (layouts) => {
          if (!this.hasStoredTemplateLayouts(layouts)) {
            if (this.hasLocalTemplateLayoutStorage()) {
              void this.credentialTemplateService
                .saveLayouts(this.templateLayouts)
                .catch((error) => {
                  this.templateUploadErrorMessage =
                    error instanceof Error
                      ? error.message
                      : 'No fue posible publicar la calibracion visual guardada.';
                });
            }

            return;
          }

          this.templateLayouts = this.mergeTemplateLayouts(layouts);
          this.persistTemplateLayoutsLocally();
        },
        error: (error) => {
          this.templateUploadErrorMessage =
            error.message || 'No fue posible cargar la calibracion visual guardada.';
        },
      });

    const adminPrefetchTimer = window.setTimeout(() => {
      void this.loadAdminUsers();
    }, 1200);
    this.destroyRef.onDestroy(() => window.clearTimeout(adminPrefetchTimer));
  }

  get filteredRequests(): CredentialRequest[] {
    return this.requestTabRequests.filter((request) => {
      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIONABLE'
          ? this.isRequestActionable(request)
          : request.status === this.statusFilter);
      const matchesSearch = this.matchesRequestSearch(request);

      return matchesStatus && matchesSearch;
    });
  }

  get visibleFilteredRequests(): CredentialRequest[] {
    return this.filteredRequests.slice(0, 30);
  }

  get hiddenFilteredRequestsCount(): number {
    return Math.max(this.filteredRequests.length - this.visibleFilteredRequests.length, 0);
  }

  get requestTabRequests(): CredentialRequest[] {
    return this.requests.filter(
      (request) => (request.applicantType || 'STUDENT') === this.requestApplicantTab,
    );
  }

  get selectedRequest(): CredentialRequest | undefined {
    return (
      this.visibleFilteredRequests.find((request) => request.id === this.selectedRequestId) ||
      this.visibleFilteredRequests[0]
    );
  }

  get batchCandidateRequests(): CredentialRequest[] {
    return this.requests.filter(
      (request) => request.status === 'APPROVED_FOR_PRINT' && !request.printBatchId,
    );
  }

  get selectedBatchRequests(): CredentialRequest[] {
    return this.batchCandidateRequests.filter((request) =>
      this.selectedBatchRequestIds.has(request.id),
    );
  }

  get activePrintBatches(): PrintBatch[] {
    return this.printBatches.filter((batch) => this.batchLifecycle(batch) === 'IN_PROGRESS');
  }

  get completedPrintBatches(): PrintBatch[] {
    return this.printBatches.filter((batch) => this.batchLifecycle(batch) !== 'IN_PROGRESS');
  }

  get deliveryRequests(): CredentialRequest[] {
    return this.requests.filter((request) => {
      const matchesStatus =
        this.deliveryStatusFilter === 'ALL' || request.status === this.deliveryStatusFilter;
      const matchesApplicant =
        this.deliveryApplicantFilter === 'ALL' ||
        (request.applicantType || 'STUDENT') === this.deliveryApplicantFilter;
      const matchesSearch = this.matchesSearchTerm(request, this.deliverySearchTerm);

      return (
        this.deliveryStatuses.includes(request.status) &&
        matchesStatus &&
        matchesApplicant &&
        matchesSearch
      );
    });
  }

  get visibleDeliveryRequests(): CredentialRequest[] {
    return this.deliveryRequests.slice(0, 50);
  }

  get hiddenDeliveryRequestsCount(): number {
    return Math.max(this.deliveryRequests.length - this.visibleDeliveryRequests.length, 0);
  }

  get selectedDeliveryRequest(): CredentialRequest | undefined {
    return (
      this.visibleDeliveryRequests.find(
        (request) => request.id === this.selectedDeliveryRequestId,
      ) || this.visibleDeliveryRequests[0]
    );
  }

  get reportRequests(): CredentialRequest[] {
    const start = this.reportDateBoundary(this.reportStartDate, 'start');
    const end = this.reportDateBoundary(this.reportEndDate, 'end');

    return this.requests.filter((request) => {
      const submittedAt = this.timestampMillis(request.submittedAt) || 0;
      const matchesStatus =
        this.reportStatusFilter === 'ALL' || request.status === this.reportStatusFilter;
      const matchesApplicant =
        this.reportApplicantFilter === 'ALL' ||
        (request.applicantType || 'STUDENT') === this.reportApplicantFilter;
      const matchesStart = !start || submittedAt >= start;
      const matchesEnd = !end || submittedAt <= end;

      return matchesStatus && matchesApplicant && matchesStart && matchesEnd;
    });
  }

  get reportTotalRequests(): number {
    return this.reportRequests.length;
  }

  get reportPrintedRequests(): number {
    return this.reportRequests.filter((request) =>
      this.dashboardPrintedStatuses.includes(request.status),
    ).length;
  }

  get reportDeliveredRequests(): number {
    return this.reportRequests.filter((request) => request.status === 'DELIVERED').length;
  }

  get reportRejectedRequests(): number {
    return this.reportRequests.filter((request) => request.status === 'REJECTED').length;
  }

  get reportReplacementRequests(): number {
    return this.reportRequests.filter((request) => request.requestType === 'REPLACEMENT').length;
  }

  get reportStatusBreakdown(): DashboardBreakdownRow[] {
    return this.statuses.map((status) => {
      const count = this.reportRequests.filter((request) => request.status === status).length;

      return {
        label: this.statusLabels[status],
        count,
        percent: this.dashboardPercent(count, this.reportTotalRequests),
      };
    });
  }

  get reportApplicantBreakdown(): DashboardBreakdownRow[] {
    return this.applicantTypes.map((type) => {
      const count = this.reportRequests.filter(
        (request) => (request.applicantType || 'STUDENT') === type,
      ).length;

      return {
        label: this.applicantTypeLabels[type],
        count,
        percent: this.dashboardPercent(count, this.reportTotalRequests),
      };
    });
  }

  get reportCareerBreakdown(): DashboardBreakdownRow[] {
    return this.dashboardBuildBreakdown(
      this.reportRequests.filter(
        (request) => !request.applicantType || request.applicantType === 'STUDENT',
      ),
      (request) => request.career || 'Sin programa',
    ).slice(0, 8);
  }

  get auditActions(): string[] {
    return Array.from(new Set(this.auditLogs.map((log) => log.action))).sort();
  }

  get auditEntities(): string[] {
    return Array.from(new Set(this.auditLogs.map((log) => log.entity))).sort();
  }

  get filteredAuditLogs(): AuditLog[] {
    const start = this.reportDateBoundary(this.auditStartDate, 'start');
    const end = this.reportDateBoundary(this.auditEndDate, 'end');

    return this.auditLogs.filter((log) => {
      const timestamp = this.timestampMillis(log.timestamp) || 0;
      const matchesAction =
        this.auditActionFilter === 'ALL' || log.action === this.auditActionFilter;
      const matchesEntity =
        this.auditEntityFilter === 'ALL' || log.entity === this.auditEntityFilter;
      const matchesStart = !start || timestamp >= start;
      const matchesEnd = !end || timestamp <= end;

      return matchesAction && matchesEntity && matchesStart && matchesEnd;
    });
  }

  get auditTotalLogs(): number {
    return this.filteredAuditLogs.length;
  }

  get auditStatusChangeLogs(): number {
    return this.filteredAuditLogs.filter((log) => log.action.includes('status')).length;
  }

  get auditPrintBatchLogs(): number {
    return this.filteredAuditLogs.filter((log) => log.entity === 'print_batches').length;
  }

  get auditImportLogs(): number {
    return this.filteredAuditLogs.filter((log) => log.action === 'institutional_profiles.import')
      .length;
  }

  get dashboardTotalRequests(): number {
    return this.requests.length;
  }

  get dashboardActionableRequests(): number {
    return this.requests.filter((request) => this.isRequestActionable(request)).length;
  }

  get dashboardActiveRequests(): number {
    return this.requests.filter((request) => this.dashboardActiveStatuses.includes(request.status))
      .length;
  }

  get dashboardDeliveredRequests(): number {
    return this.countByStatus('DELIVERED');
  }

  get dashboardRejectedRequests(): number {
    return this.countByStatus('REJECTED');
  }

  get dashboardReadyForPickupRequests(): number {
    return this.countByStatus('READY_FOR_PICKUP');
  }

  get dashboardPendingPrintRequests(): number {
    return this.countByStatus('APPROVED_FOR_PRINT');
  }

  get dashboardPrintedRequests(): CredentialRequest[] {
    return this.requests.filter((request) =>
      this.dashboardPrintedStatuses.includes(request.status),
    );
  }

  get dashboardPrintedTotal(): number {
    return this.dashboardPrintedRequests.length;
  }

  get dashboardPrintedStudentRequests(): CredentialRequest[] {
    return this.dashboardPrintedRequests.filter(
      (request) => !request.applicantType || request.applicantType === 'STUDENT',
    );
  }

  get dashboardDeliveryRate(): number {
    return this.dashboardPercent(this.dashboardDeliveredRequests);
  }

  get dashboardRejectionRate(): number {
    return this.dashboardPercent(this.dashboardRejectedRequests);
  }

  get dashboardStatusBreakdown(): DashboardBreakdownRow[] {
    return this.statuses.map((status) => ({
      label: this.statusLabels[status],
      count: this.countByStatus(status),
      percent: this.dashboardPercent(this.countByStatus(status)),
    }));
  }

  get dashboardApplicantBreakdown(): DashboardBreakdownRow[] {
    return this.applicantTypes.map((type) => {
      const count = this.requests.filter(
        (request) => (request.applicantType || 'STUDENT') === type,
      ).length;

      return {
        label: this.applicantTypeLabels[type],
        count,
        percent: this.dashboardPercent(count),
      };
    });
  }

  get dashboardPrintedByCredentialType(): DashboardBreakdownRow[] {
    return this.applicantTypes.map((type) => {
      const count = this.dashboardPrintedRequests.filter(
        (request) => (request.applicantType || 'STUDENT') === type,
      ).length;

      return {
        label: this.dashboardCredentialTypeLabel(type),
        count,
        percent: this.dashboardPercent(count, this.dashboardPrintedTotal),
      };
    });
  }

  get dashboardPrintedByLevel(): DashboardBreakdownRow[] {
    return this.dashboardBuildBreakdown(
      this.dashboardPrintedStudentRequests,
      (request) => request.cycle || 'Sin cuatrimestre',
    );
  }

  get dashboardPrintedByCareer(): DashboardBreakdownRow[] {
    return this.dashboardBuildBreakdown(
      this.dashboardPrintedStudentRequests,
      (request) => request.career || 'Sin programa',
    );
  }

  get dashboardRecentDeliveries(): CredentialRequest[] {
    return this.requests
      .filter((request) => request.status === 'DELIVERED')
      .slice()
      .sort(
        (left, right) =>
          (this.dashboardDeliveredMillis(right) || 0) - (this.dashboardDeliveredMillis(left) || 0),
      )
      .slice(0, 5);
  }

  get dashboardRequestToApprovalAverage(): string {
    return this.averageDurationLabel(
      this.requests.map((request) => ({
        start: this.timestampMillis(request.submittedAt),
        end: this.statusTimestampMillis(request, 'APPROVED_FOR_PRINT'),
      })),
    );
  }

  get dashboardApprovalToPrintAverage(): string {
    return this.averageDurationLabel(
      this.requests.map((request) => ({
        start: this.statusTimestampMillis(request, 'APPROVED_FOR_PRINT'),
        end:
          this.timestampMillis(request.printedAt) || this.statusTimestampMillis(request, 'PRINTED'),
      })),
    );
  }

  get dashboardReadyToDeliveredAverage(): string {
    return this.averageDurationLabel(
      this.requests.map((request) => ({
        start:
          this.timestampMillis(request.readyForPickupAt) ||
          this.statusTimestampMillis(request, 'READY_FOR_PICKUP'),
        end: this.dashboardDeliveredMillis(request),
      })),
    );
  }

  get validSaekoRows(): SaekoImportRow[] {
    return this.saekoRows
      .filter((row) => row.errors.length === 0)
      .map(({ errors: _errors, ...row }) => row);
  }

  get invalidSaekoRows(): SaekoPreviewRow[] {
    return this.saekoRows.filter((row) => row.errors.length > 0);
  }

  get saekoSummary(): string {
    if (!this.saekoRows.length) {
      return 'Aun no hay archivo cargado.';
    }

    return `${this.validSaekoRows.length} validos, ${this.invalidSaekoRows.length} con observaciones.`;
  }

  get validLegacyRows(): LegacyCredentialImportRow[] {
    return this.legacyRows
      .filter((row) => row.errors.length === 0)
      .map(({ errors: _errors, ...row }) => row);
  }

  get invalidLegacyRows(): LegacyCredentialPreviewRow[] {
    return this.legacyRows.filter((row) => row.errors.length > 0);
  }

  get legacySummary(): string {
    if (!this.legacyRows.length) {
      return 'Aun no hay archivo historico cargado.';
    }

    return `${this.validLegacyRows.length} validos, ${this.invalidLegacyRows.length} con observaciones.`;
  }

  setActiveModule(module: AdminModule): void {
    this.activeModule = module;
    this.errorMessage = '';
    this.importErrorMessage = '';
    this.importSuccessMessage = '';
    this.legacyImportErrorMessage = '';
    this.legacyImportSuccessMessage = '';

    if (module === 'requests') {
      this.syncSelectedRequest();
      void this.refreshSelectedRequestQr();
    }

    if (module === 'delivery') {
      this.syncSelectedDeliveryRequest();
    }

    if (module === 'admins' && !this.adminsLoaded) {
      void this.loadAdminUsers();
    }
  }

  setImportTab(tab: ImportTab): void {
    this.importTab = tab;
    this.importDownloadMessage = '';
    this.importDownloadError = '';
    this.importErrorMessage = '';
    this.importSuccessMessage = '';
    this.legacyImportErrorMessage = '';
    this.legacyImportSuccessMessage = '';
  }

  selectModule(module: AdminModule): void {
    this.setActiveModule(module);
    this.sidebarVisible = false;
  }

  activeModuleLabel(): string {
    return this.modules.find((module) => module.value === this.activeModule)?.label || 'Menu';
  }

  activeModuleEyebrow(): string {
    return (
      this.modules.find((module) => module.value === this.activeModule)?.eyebrow || 'Operacion'
    );
  }

  async loadAdminUsers(force = false): Promise<void> {
    if (this.adminsLoading || (this.adminsLoaded && !force)) {
      return;
    }

    this.adminsLoading = true;
    this.adminErrorMessage = '';

    try {
      this.adminUsers = await this.adminUserService.listAdmins();
      this.adminsLoaded = true;
    } catch (error) {
      this.adminErrorMessage =
        error instanceof Error ? error.message : 'No fue posible cargar administradores.';
    } finally {
      this.adminsLoading = false;
    }
  }

  updateAdminEmail(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.adminEmail = input.value;
  }

  updateAdminName(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.adminName = input.value;
  }

  async addAdminUser(): Promise<void> {
    const email = this.adminEmail.trim().toLowerCase();

    if (!email.endsWith('@tecplayacar.edu.mx')) {
      this.adminErrorMessage = 'Ingresa un correo institucional @tecplayacar.edu.mx.';
      return;
    }

    this.adminActionEmail = email;
    this.adminErrorMessage = '';
    this.adminMessage = '';

    try {
      const admin = await this.adminUserService.addAdmin(email, this.adminName.trim());
      this.upsertLocalAdminUser(admin);
      this.adminsLoaded = true;
      this.adminEmail = '';
      this.adminName = '';
      this.adminMessage = `${email} ahora tiene acceso administrativo.`;
    } catch (error) {
      this.adminErrorMessage =
        error instanceof Error ? error.message : 'No fue posible agregar administrador.';
    } finally {
      this.adminActionEmail = '';
    }
  }

  async removeAdminUser(admin: AdminUser): Promise<void> {
    if (admin.protected) {
      this.adminErrorMessage = 'Este administrador base esta protegido.';
      return;
    }

    this.adminActionEmail = admin.email;
    this.adminErrorMessage = '';
    this.adminMessage = '';

    try {
      await this.adminUserService.removeAdmin(admin.email);
      this.adminUsers = this.adminUsers.filter((item) => item.email !== admin.email);
      this.adminMessage = `${admin.email} ya no tiene acceso administrativo.`;
    } catch (error) {
      this.adminErrorMessage =
        error instanceof Error ? error.message : 'No fue posible remover administrador.';
    } finally {
      this.adminActionEmail = '';
    }
  }

  private upsertLocalAdminUser(admin: AdminUser): void {
    const rows = new Map(this.adminUsers.map((item) => [item.email, item]));
    rows.set(admin.email, admin);
    this.adminUsers = Array.from(rows.values()).sort((left, right) =>
      left.email.localeCompare(right.email),
    );
  }

  toggleSidebar(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.sidebarVisible = !this.sidebarVisible;
    this.changeDetectorRef.detectChanges();
  }

  countByStatus(status: CredentialRequestStatus): number {
    return this.requests.filter((request) => request.status === status).length;
  }

  requestStatusCount(status: CredentialRequestStatus): number {
    return this.requestTabRequests.filter((request) => request.status === status).length;
  }

  requestApplicantCount(type: CredentialApplicantType): number {
    return this.requests.filter((request) => (request.applicantType || 'STUDENT') === type).length;
  }

  get actionableRequestCount(): number {
    return this.requestTabRequests.filter((request) => this.isRequestActionable(request)).length;
  }

  setRequestApplicantTab(type: CredentialApplicantType): void {
    this.requestApplicantTab = type;
    this.selectedRequestId = '';
    this.syncSelectedRequest();
    void this.refreshSelectedRequestQr();
  }

  updateRequestSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.requestSearchTerm = input.value;
    this.selectedRequestId = '';
    this.syncSelectedRequest();
    void this.refreshSelectedRequestQr();
  }

  onRequestFiltersChanged(): void {
    this.selectedRequestId = '';
    this.syncSelectedRequest();
    void this.refreshSelectedRequestQr();
  }

  setRequestStatusFilter(filter: RequestStatusFilter): void {
    this.statusFilter = filter;
    this.onRequestFiltersChanged();
  }

  async selectRequest(request: CredentialRequest): Promise<void> {
    this.selectedRequestId = request.id;
    await this.refreshSelectedRequestQr();
  }

  updateDeliverySearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.deliverySearchTerm = input.value;
    this.selectedDeliveryRequestId = '';
    this.syncSelectedDeliveryRequest();
  }

  onDeliveryFiltersChanged(): void {
    this.selectedDeliveryRequestId = '';
    this.syncSelectedDeliveryRequest();
  }

  setDeliveryStatusFilter(status: CredentialRequestStatus): void {
    this.deliveryStatusFilter = status;
    this.onDeliveryFiltersChanged();
  }

  selectDeliveryRequest(request: CredentialRequest): void {
    this.selectedDeliveryRequestId = request.id;
  }

  deliveryCountByStatus(status: CredentialRequestStatus): number {
    return this.requests.filter((request) => request.status === status).length;
  }

  dashboardPercent(count: number, total = this.dashboardTotalRequests): number {
    return total ? Math.round((count / total) * 100) : 0;
  }

  dashboardDeliveredDate(request: CredentialRequest): Date | null {
    const millis = this.dashboardDeliveredMillis(request);

    return millis ? new Date(millis) : null;
  }

  dashboardCredentialTypeLabel(type: CredentialApplicantType): string {
    if (type === 'TEACHER') {
      return 'Docente';
    }

    if (type === 'STAFF') {
      return 'Administrativo';
    }

    return 'Estudiante';
  }

  updateReportStartDate(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.reportStartDate = input.value;
    this.reportExportMessage = '';
  }

  updateReportEndDate(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.reportEndDate = input.value;
    this.reportExportMessage = '';
  }

  clearReportFilters(): void {
    this.reportStatusFilter = 'ALL';
    this.reportApplicantFilter = 'ALL';
    this.reportStartDate = '';
    this.reportEndDate = '';
    this.reportExportMessage = '';
  }

  exportReportCsv(): void {
    if (!this.reportRequests.length) {
      this.reportExportMessage = 'No hay registros para exportar con los filtros actuales.';
      return;
    }

    const headers = [
      'Fecha solicitud',
      'Tipo solicitante',
      'Tipo tramite',
      'Estatus',
      'Nombre',
      'Correo',
      'Matricula',
      'Programa / puesto',
      'Cuatrimestre',
      'Telefono',
      'Folio',
      'Lote',
      'Fecha impresion',
      'Fecha entrega',
    ];
    const rows = this.reportRequests.map((request) => [
      this.reportDateLabel(this.timestampMillis(request.submittedAt)),
      this.applicantLabel(request.applicantType),
      this.reportRequestTypeLabel(request),
      this.statusLabels[request.status],
      request.name,
      request.email,
      this.showIdentifier(request) ? request.studentId : '',
      this.detailValue(request),
      !request.applicantType || request.applicantType === 'STUDENT' ? request.cycle : '',
      request.phone,
      request.credentialNumber || '',
      request.printBatchId || '',
      this.reportDateLabel(
        this.timestampMillis(request.printedAt) || this.statusTimestampMillis(request, 'PRINTED'),
      ),
      this.reportDateLabel(this.dashboardDeliveredMillis(request)),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => this.csvCell(cell)).join(','))
      .join('\r\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `reporte-credenciales-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    this.reportExportMessage = `${this.reportRequests.length} registros exportados.`;
  }

  updateAuditStartDate(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.auditStartDate = input.value;
    this.auditExportMessage = '';
  }

  updateAuditEndDate(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.auditEndDate = input.value;
    this.auditExportMessage = '';
  }

  clearAuditFilters(): void {
    this.auditActionFilter = 'ALL';
    this.auditEntityFilter = 'ALL';
    this.auditStartDate = '';
    this.auditEndDate = '';
    this.auditExportMessage = '';
  }

  exportAuditCsv(): void {
    if (!this.filteredAuditLogs.length) {
      this.auditExportMessage = 'No hay eventos para exportar con los filtros actuales.';
      return;
    }

    const headers = ['Fecha', 'Accion', 'Entidad', 'ID entidad', 'Actor', 'Resumen'];
    const rows = this.filteredAuditLogs.map((log) => [
      this.reportDateLabel(this.timestampMillis(log.timestamp)),
      this.auditActionLabel(log.action),
      this.auditEntityLabel(log.entity),
      log.entityId,
      this.auditActorLabel(log.actorUid),
      this.auditSummary(log),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => this.csvCell(cell)).join(','))
      .join('\r\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `auditoria-credenciales-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    this.auditExportMessage = `${this.filteredAuditLogs.length} eventos exportados.`;
  }

  updateNote(requestId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.notes[requestId] = input.value;
  }

  async move(request: CredentialRequest, status: CredentialRequestStatus): Promise<void> {
    const user = await this.authService.waitForCurrentUser();

    if (!user) {
      this.errorMessage = 'No hay sesión administrativa activa.';
      return;
    }

    const note = this.notes[request.id]?.trim();

    if (status === 'REJECTED' && !note) {
      this.errorMessage = 'Escribe el motivo antes de rechazar.';
      return;
    }

    this.savingId = request.id;
    this.errorMessage = '';

    try {
      await this.requestService.updateStatus(request.id, status, note);
      this.notes[request.id] = '';
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'No fue posible actualizar la solicitud.';
    } finally {
      this.savingId = '';
    }
  }

  canMove(request: CredentialRequest, status: CredentialRequestStatus): boolean {
    if (isIndividualPrintManagedByBatch(request.status, status, request.printBatchId)) {
      return false;
    }

    if (
      request.status === 'REJECTED' &&
      status === 'UNDER_REVIEW' &&
      request.studentFollowUpPending !== true
    ) {
      return false;
    }

    return canTransitionCredentialRequestStatus(request.status, status);
  }

  isWaitingForStudentFollowUp(request: CredentialRequest): boolean {
    return request.status === 'REJECTED' && request.studentFollowUpPending !== true;
  }

  timelineDate(event: CredentialTimelineEvent): Date {
    return event.timestamp.toDate();
  }

  private matchesRequestSearch(request: CredentialRequest): boolean {
    return this.matchesSearchTerm(request, this.requestSearchTerm);
  }

  private matchesSearchTerm(request: CredentialRequest, rawTerm: string): boolean {
    const term = this.normalizeSearchTerm(rawTerm);

    if (!term) {
      return true;
    }

    return [
      request.name,
      request.email,
      request.studentId,
      request.career,
      request.cycle,
      request.phone,
      request.credentialNumber || '',
      this.applicantLabel(request.applicantType),
      this.statusLabels[request.status],
    ].some((value) => this.normalizeSearchTerm(value).includes(term));
  }

  private isRequestActionable(request: CredentialRequest): boolean {
    return (
      request.status === 'SUBMITTED' ||
      request.status === 'UNDER_REVIEW' ||
      (request.status === 'REJECTED' && request.studentFollowUpPending === true) ||
      (request.status === 'APPROVED_FOR_PRINT' && !request.printBatchId)
    );
  }

  private syncSelectedRequest(): void {
    if (!this.visibleFilteredRequests.some((request) => request.id === this.selectedRequestId)) {
      this.selectedRequestId = this.visibleFilteredRequests[0]?.id || '';
    }
  }

  private syncSelectedDeliveryRequest(): void {
    if (
      !this.visibleDeliveryRequests.some((request) => request.id === this.selectedDeliveryRequestId)
    ) {
      this.selectedDeliveryRequestId = this.visibleDeliveryRequests[0]?.id || '';
    }
  }

  private async refreshSelectedRequestQr(): Promise<void> {
    const request = this.selectedRequest;

    if (request) {
      try {
        await Promise.all([this.refreshQrImages([request]), this.refreshPrintProfiles([request])]);
      } catch {
        this.errorMessage =
          'No fue posible cargar la vista previa actualizada. Al imprimir se volverán a consultar los datos.';
      }
      this.changeDetectorRef.markForCheck();
    }
  }

  private normalizeSearchTerm(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  private timestampMillis(value?: { toMillis: () => number } | null): number | null {
    return value ? value.toMillis() : null;
  }

  private statusTimestampMillis(
    request: CredentialRequest,
    status: CredentialRequestStatus,
  ): number | null {
    return request.timeline.find((event) => event.status === status)?.timestamp.toMillis() || null;
  }

  private dashboardDeliveredMillis(request: CredentialRequest): number | null {
    return (
      this.timestampMillis(request.deliveredAt) || this.statusTimestampMillis(request, 'DELIVERED')
    );
  }

  private reportDateBoundary(value: string, boundary: 'start' | 'end'): number | null {
    if (!value) {
      return null;
    }

    const suffix = boundary === 'start' ? 'T00:00:00' : 'T23:59:59.999';
    const date = new Date(`${value}${suffix}`);
    const millis = date.getTime();

    return Number.isNaN(millis) ? null : millis;
  }

  private csvCell(value: string | number): string {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  private auditObject(value: unknown): Record<string, unknown> {
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  }

  private auditText(value: unknown): string {
    if (value === null || value === undefined) {
      return '';
    }

    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }

    if (
      typeof value === 'object' &&
      'toMillis' in value &&
      typeof (value as { toMillis: unknown }).toMillis === 'function'
    ) {
      return this.reportDateLabel((value as { toMillis: () => number }).toMillis());
    }

    return JSON.stringify(value);
  }

  private auditStatusLabel(value: unknown): string {
    const status = this.auditText(value) as CredentialRequestStatus;

    return this.statusLabels[status] || status || '-';
  }

  private auditValueLabel(field: string, value: unknown): string {
    if (field === 'status') {
      return this.auditStatusLabel(value);
    }

    if (field === 'applicantType') {
      const type = this.auditText(value) as CredentialApplicantType;
      return this.applicantTypeLabels[type] || type || '-';
    }

    const text = this.auditText(value);

    return text || '-';
  }

  private auditFieldLabel(field: string): string {
    const labels: Record<string, string> = {
      applicantType: 'Tipo de solicitante',
      career: 'Programa / puesto',
      credentialNumber: 'Folio',
      cycle: 'Cuatrimestre',
      email: 'Correo',
      name: 'Nombre',
      reason: 'Motivo',
      nameCorrectedAfterPrint: 'Corregido después de impresión',
      printBatchId: 'Lote',
      reviewedAt: 'Fecha revision',
      status: 'Estatus',
      studentId: 'Matricula',
      updatedAt: 'Actualizacion',
    };

    return labels[field] || field;
  }

  private averageDurationLabel(ranges: { start: number | null; end: number | null }[]): string {
    const durations = ranges
      .filter((range): range is { start: number; end: number } =>
        Boolean(range.start && range.end && range.end >= range.start),
      )
      .map((range) => range.end - range.start);

    if (!durations.length) {
      return 'Sin datos';
    }

    const averageMs = durations.reduce((total, duration) => total + duration, 0) / durations.length;
    const minutes = Math.round(averageMs / 60000);

    if (minutes < 60) {
      return `${Math.max(minutes, 1)} min`;
    }

    const hours = averageMs / 3600000;

    if (hours < 48) {
      return `${hours < 10 ? hours.toFixed(1) : Math.round(hours)} h`;
    }

    const days = hours / 24;

    return `${days < 10 ? days.toFixed(1) : Math.round(days)} dias`;
  }

  private dashboardBuildBreakdown(
    requests: CredentialRequest[],
    labelForRequest: (request: CredentialRequest) => string,
  ): DashboardBreakdownRow[] {
    const counts = new Map<string, number>();

    for (const request of requests) {
      const label = labelForRequest(request).trim() || 'Sin clasificar';
      counts.set(label, (counts.get(label) || 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([label, count]) => ({
        label,
        count,
        percent: this.dashboardPercent(count, requests.length),
      }))
      .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));
  }

  requestSelectedForBatch(requestId: string): boolean {
    return this.selectedBatchRequestIds.has(requestId);
  }

  toggleBatchSelection(requestId: string, event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.checked) {
      this.selectedBatchRequestIds.add(requestId);
    } else {
      this.selectedBatchRequestIds.delete(requestId);
    }
  }

  selectAllBatchCandidates(): void {
    this.selectedBatchRequestIds = new Set(
      this.batchCandidateRequests.map((request) => request.id),
    );
  }

  clearBatchSelection(): void {
    this.selectedBatchRequestIds.clear();
  }

  async createPrintBatch(): Promise<void> {
    const requestIds = this.selectedBatchRequests.map((request) => request.id);

    if (!requestIds.length) {
      this.batchErrorMessage = 'Selecciona al menos una solicitud aprobada.';
      return;
    }

    this.creatingBatch = true;
    this.batchErrorMessage = '';
    this.batchMessage = '';

    try {
      const batchId = await this.printBatchService.createBatch(requestIds);
      this.batchMessage = `Lote ${batchId} creado con ${requestIds.length} credenciales.`;
      this.applyCreatedBatchLocally(batchId, requestIds);
      this.selectedBatchRequestIds.clear();
    } catch (error) {
      this.batchErrorMessage =
        error instanceof Error ? error.message : 'No fue posible crear el lote.';
    } finally {
      this.creatingBatch = false;
      this.changeDetectorRef.detectChanges();
    }
  }

  batchRequests(batch: PrintBatch): CredentialRequest[] {
    return batch.requestIds
      .map((requestId) => this.requestsById.get(requestId))
      .filter((request): request is CredentialRequest => Boolean(request));
  }

  pendingBatchRequests(batch: PrintBatch): CredentialRequest[] {
    return this.batchRequests(batch).filter((request) => request.status === 'APPROVED_FOR_PRINT');
  }

  batchRequestStatusSummary(batch: PrintBatch): PrintBatchRequestStatusSummary {
    return summarizePrintBatchRequestStatuses(
      this.batchRequests(batch).map((request) => request.status),
    );
  }

  batchLifecycle(batch: PrintBatch): PrintBatchLifecycle {
    return derivePrintBatchLifecycle(
      batch.status,
      batch.requestIds.length,
      this.batchRequests(batch).map((request) => request.status),
    );
  }

  batchLifecycleLabel(batch: PrintBatch): string {
    const lifecycle = this.batchLifecycle(batch);

    if (lifecycle === 'DELIVERED') {
      return 'Entregado';
    }

    if (lifecycle === 'READY_FOR_PICKUP') {
      return 'Listo para entrega';
    }

    return this.printBatchStatusLabels[batch.status];
  }

  batchHistoryDate(batch: PrintBatch): Date {
    return (
      batch.readyForPickupAt ||
      batch.updatedAt ||
      batch.printedAt ||
      batch.createdAt
    ).toDate();
  }

  canMarkBatchReadyForPickup(batch: PrintBatch): boolean {
    const summary = this.batchRequestStatusSummary(batch);

    return (
      batch.status === 'PRINTED' &&
      this.batchRequests(batch).length === batch.requestIds.length &&
      summary.printed > 0 &&
      summary.pending === 0 &&
      summary.incompatible === 0
    );
  }

  batchRequestStatusLabel(batch: PrintBatch): string {
    const summary = this.batchRequestStatusSummary(batch);
    const parts = [
      summary.pending ? `${summary.pending} pendientes` : '',
      summary.printed ? `${summary.printed} impresas` : '',
      summary.readyForPickup ? `${summary.readyForPickup} listas` : '',
      summary.delivered ? `${summary.delivered} entregadas` : '',
      summary.incompatible ? `${summary.incompatible} incompatibles` : '',
    ].filter(Boolean);

    return parts.join(' · ') || 'Cargando solicitudes...';
  }

  printBatchLabel(batch: PrintBatch): string {
    return `Lote ${batch.createdAt.toDate().toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })} · ${batch.id.slice(0, 8)}`;
  }

  credentialCountLabel(total: number): string {
    return `${total} ${total === 1 ? 'credencial' : 'credenciales'}`;
  }

  requestCountLabel(total: number): string {
    return `${total} ${total === 1 ? 'solicitud' : 'solicitudes'}`;
  }

  async printBatch(batch: PrintBatch): Promise<void> {
    if (this.printingBatchId || this.printingRequestId || this.correctingNameId) {
      return;
    }

    const requests = this.pendingBatchRequests(batch);

    if (!requests.length) {
      this.batchErrorMessage =
        'El lote no tiene credenciales pendientes de impresion. Puedes cerrarlo como impreso.';
      return;
    }

    const missingIdentity = requests.find(
      (request) => !request.credentialNumber || !request.qrToken,
    );

    if (missingIdentity) {
      this.batchErrorMessage =
        `La solicitud de ${missingIdentity.name} aun no tiene folio o QR. ` +
        'Vuelve a aprobarla para impresion antes de imprimir el lote.';
      return;
    }

    this.batchErrorMessage = '';
    this.batchMessage = '';
    this.printingBatchId = batch.id;
    this.batchPrintProgress = 'Preparando codigos QR...';
    this.changeDetectorRef.detectChanges();

    let printRoot: HTMLElement | undefined;
    let cleaned = false;
    let mediaQuery: MediaQueryList | undefined;
    let mediaHandler: ((event: MediaQueryListEvent) => void) | undefined;

    const cleanup = () => {
      if (cleaned) {
        return;
      }

      cleaned = true;
      mediaQuery?.removeEventListener('change', mediaHandler as EventListener);
      window.removeEventListener('afterprint', cleanup);
      printRoot?.remove();
      document.body.classList.remove('credential-printing');
      this.printingBatchId = '';
      this.batchPrintProgress = '';
      this.changeDetectorRef.detectChanges();
    };

    try {
      this.batchPrintProgress = 'Consultando datos académicos actuales...';
      await this.refreshPrintProfiles(requests);
      await this.refreshQrImages(requests);
      this.batchPrintProgress = 'Preparando diseno de credenciales...';
      this.changeDetectorRef.detectChanges();
      await this.nextPaint();

      const source = document.querySelector<HTMLElement>('.batch-print-selected');

      if (!source) {
        throw new Error('No fue posible preparar la vista de impresion del lote.');
      }

      printRoot = this.createCredentialPrintRoot(source);

      if (!printRoot.childElementCount) {
        throw new Error('El lote no genero tarjetas para imprimir.');
      }

      document.body.appendChild(printRoot);
      document.body.classList.add('credential-printing');

      this.batchPrintProgress = `Cargando recursos de ${requests.length} credenciales...`;
      this.changeDetectorRef.detectChanges();
      await this.waitForCredentialImages(printRoot, 20000, true);
      this.batchPrintProgress = 'Abriendo vista de impresion...';
      this.changeDetectorRef.detectChanges();
      await this.nextPaint();

      mediaQuery = window.matchMedia('print');
      mediaHandler = (event: MediaQueryListEvent) => {
        if (!event.matches) {
          cleanup();
        }
      };

      mediaQuery.addEventListener('change', mediaHandler);
      window.addEventListener('afterprint', cleanup);
      window.print();
      window.setTimeout(cleanup, 0);
    } catch (error) {
      this.batchErrorMessage =
        error instanceof Error ? error.message : 'No fue posible preparar la impresion del lote.';
      cleanup();
    }
  }

  async markBatchPrinted(batch: PrintBatch): Promise<void> {
    this.batchActionId = batch.id;
    this.batchErrorMessage = '';
    this.batchMessage = '';

    try {
      await this.printBatchService.markPrinted(batch.id);
      this.batchMessage = `Lote ${batch.id} marcado como impreso.`;
    } catch (error) {
      this.batchErrorMessage =
        error instanceof Error ? error.message : 'No fue posible cerrar el lote.';
    } finally {
      this.batchActionId = '';
      this.changeDetectorRef.detectChanges();
    }
  }

  async markBatchReadyForPickup(batch: PrintBatch): Promise<void> {
    this.batchActionId = batch.id;
    this.batchErrorMessage = '';
    this.batchMessage = '';

    try {
      await this.printBatchService.markReadyForPickup(batch.id);
      this.batchMessage =
        `${this.printBatchLabel(batch)} marcado como listo para entrega. ` +
        'Se generaron las notificaciones individuales correspondientes.';
    } catch (error) {
      this.batchErrorMessage =
        error instanceof Error
          ? error.message
          : 'No fue posible marcar el lote como listo para entrega.';
    } finally {
      this.batchActionId = '';
      this.changeDetectorRef.detectChanges();
    }
  }

  applicantLabel(type: CredentialApplicantType | undefined): string {
    return this.applicantTypeLabels[type || 'STUDENT'];
  }

  identifierLabel(type: CredentialApplicantType | undefined): string {
    return type === 'STUDENT' || !type ? 'Matrícula' : 'Identificador';
  }

  showIdentifier(request: CredentialRequest): boolean {
    return !request.applicantType || request.applicantType === 'STUDENT';
  }

  detailLabel(request: CredentialRequest): string {
    if (request.applicantType === 'STAFF') {
      return 'Puesto';
    }

    if (request.applicantType === 'TEACHER') {
      return 'Perfil';
    }

    return 'Programa';
  }

  detailValue(request: CredentialRequest): string {
    if (request.applicantType === 'TEACHER') {
      return 'Docente';
    }

    return request.career;
  }

  displayCycle(request: CredentialRequest): string {
    return !request.applicantType || request.applicantType === 'STUDENT'
      ? ` - ${request.cycle}`
      : '';
  }

  reportRequestTypeLabel(request: CredentialRequest): string {
    return this.requestTypeLabels[request.requestType || 'FIRST_TIME'];
  }

  isReplacementRequest(request: CredentialRequest): boolean {
    return (
      request.requestType === 'REPLACEMENT' ||
      request.documents?.some((document) => document.type === 'evidence') === true
    );
  }

  reportDateLabel(millis: number | null): string {
    if (!millis) {
      return '-';
    }

    return new Date(millis).toLocaleString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  reportSubmittedDateLabel(request: CredentialRequest): string {
    return this.reportDateLabel(this.timestampMillis(request.submittedAt));
  }

  reportPrintedDateLabel(request: CredentialRequest): string {
    return this.reportDateLabel(
      this.timestampMillis(request.printedAt) || this.statusTimestampMillis(request, 'PRINTED'),
    );
  }

  reportDeliveredDateLabel(request: CredentialRequest): string {
    return this.reportDateLabel(this.dashboardDeliveredMillis(request));
  }

  auditActionLabel(action: string): string {
    return this.auditActionLabels[action] || action;
  }

  auditEntityLabel(entity: string): string {
    return this.auditEntityLabels[entity] || entity;
  }

  auditDateLabel(log: AuditLog): string {
    return this.reportDateLabel(this.timestampMillis(log.timestamp));
  }

  auditActorLabel(actorUid: string): string {
    if (!actorUid) {
      return 'Sistema';
    }

    return `UID ${actorUid.slice(0, 8)}`;
  }

  auditSummary(log: AuditLog): string {
    const before = this.auditObject(log.before);
    const after = this.auditObject(log.after);

    if (log.action === 'credential_request.create') {
      return `Solicitud creada para ${this.auditText(after['name']) || 'solicitante'} con estatus ${this.auditStatusLabel(after['status'])}.`;
    }

    if (log.action === 'credential_request.status_changed') {
      return `Estatus: ${this.auditStatusLabel(before['status'])} -> ${this.auditStatusLabel(after['status'])}.`;
    }
    if (log.action === 'credential_request.name_corrected') {
      return `Nombre: ${this.auditText(before['name'])} → ${this.auditText(after['name'])}. Motivo: ${this.auditText(after['reason'])}`;
    }

    if (log.action === 'credential_request.batch_printed') {
      return `Credencial marcada como impresa en lote ${this.auditText(after['printBatchId']) || '-'}.`;
    }

    if (log.action === 'credential_request.batch_ready_for_pickup') {
      return `Credencial marcada como lista para entrega en lote ${this.auditText(after['printBatchId']) || '-'}.`;
    }

    if (log.action === 'print_batch.create') {
      return `Lote creado con ${this.auditText(after['total']) || '0'} credenciales.`;
    }

    if (log.action === 'print_batch.printed') {
      return `Lote cerrado como impreso con ${this.auditText(after['total']) || '0'} credenciales.`;
    }

    if (log.action === 'print_batch.ready_for_pickup') {
      return `Lote marcado como listo para entrega con ${this.auditText(after['total']) || '0'} credenciales.`;
    }

    if (log.action === 'institutional_profiles.import') {
      return `Importacion Saeko: ${this.auditText(after['imported']) || '0'} de ${this.auditText(after['total']) || '0'} registros.`;
    }

    if (log.action === 'legacy_credentials.import') {
      return `Importacion historica: ${this.auditText(after['imported']) || '0'} aplicados, ${this.auditText(after['skipped']) || '0'} omitidos.`;
    }

    return 'Evento registrado en bitacora.';
  }

  auditChangedFields(log: AuditLog): string[] {
    const before = this.auditObject(log.before);
    const after = this.auditObject(log.after);
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    const hidden = new Set(['timeline', 'documents', 'photoUrl', 'qrToken']);

    return Array.from(keys)
      .filter((key) => !hidden.has(key))
      .filter((key) => this.auditText(before[key]) !== this.auditText(after[key]))
      .slice(0, 6);
  }

  auditFieldChange(log: AuditLog, field: string): string {
    const before = this.auditObject(log.before);
    const after = this.auditObject(log.after);
    const beforeValue = this.auditValueLabel(field, before[field]);
    const afterValue = this.auditValueLabel(field, after[field]);

    if (!beforeValue || beforeValue === '-') {
      return `${this.auditFieldLabel(field)}: ${afterValue}`;
    }

    return `${this.auditFieldLabel(field)}: ${beforeValue} -> ${afterValue}`;
  }

  credentialRoleLabel(request: CredentialRequest): string {
    if (request.applicantType === 'TEACHER') {
      return 'DOCENTE';
    }

    if (request.applicantType === 'STAFF') {
      return 'COLABORADOR';
    }

    return 'ESTUDIANTE';
  }

  credentialPrimaryDetail(request: CredentialRequest): string {
    if (request.applicantType === 'TEACHER') {
      return 'Personal docente';
    }

    if (request.applicantType === 'STAFF') {
      return request.career;
    }

    return request.studentId;
  }

  credentialSecondaryDetail(request: CredentialRequest): string {
    if (request.applicantType === 'TEACHER') {
      return 'Tecnológico Universitario Playacar';
    }

    if (request.applicantType === 'STAFF') {
      return 'Personal administrativo';
    }

    return request.career;
  }

  credentialTemplateImageUrl(request: CredentialRequest, side: CredentialTemplateSide): string {
    return this.templateAssetUrl(this.credentialTemplateKey(request), side);
  }

  credentialTemplateElementStyle(
    request: CredentialRequest,
    field: CredentialTemplateFieldKey,
  ): Record<string, string> {
    return this.templateFieldStyle(this.credentialTemplateKey(request), field);
  }

  credentialTemplateMatricula(request: CredentialRequest): string {
    return request.studentId || '';
  }

  credentialTemplateNivel(request: CredentialRequest): string {
    if (request.applicantType === 'TEACHER') {
      return 'Docente';
    }

    if (request.applicantType === 'STAFF') {
      return 'Administrativo';
    }

    const currentTerm = this.printProfile(request)?.currentTerm;
    return typeof currentTerm === 'string' && currentTerm.trim()
      ? currentTerm.trim()
      : request.cycle || '';
  }

  credentialTemplatePrograma(request: CredentialRequest): string {
    if (request.applicantType === 'TEACHER') {
      return '';
    }

    const currentCareer = this.printProfile(request)?.career;
    return typeof currentCareer === 'string' && currentCareer.trim()
      ? currentCareer.trim()
      : request.career || '';
  }

  printAcademicReady(request: CredentialRequest): boolean {
    return (
      (request.applicantType || 'STUDENT') !== 'STUDENT' ||
      Object.hasOwn(this.printProfiles(), request.email.trim().toLowerCase())
    );
  }

  printAcademicStatus(request: CredentialRequest): string {
    const status = this.printProfile(request)?.academicStatus;
    return status ? this.academicStatusLabels[status] || 'Sin información' : 'Sin información';
  }

  private printProfile(request: CredentialRequest): InstitutionalProfile | null | undefined {
    if ((request.applicantType || 'STUDENT') !== 'STUDENT') return null;
    return this.printProfiles()[request.email.trim().toLowerCase()];
  }

  private async refreshPrintProfiles(requests: CredentialRequest[]): Promise<void> {
    const version = ++this.printProfileReadVersion;
    const emails = [
      ...new Set(
        requests
          .filter((request) => (request.applicantType || 'STUDENT') === 'STUDENT')
          .map((request) => request.email.trim().toLowerCase()),
      ),
    ];
    const current: Record<string, InstitutionalProfile | null> = {};
    for (let index = 0; index < emails.length; index += 10) {
      await Promise.all(
        emails.slice(index, index + 10).map(async (email) => {
          current[email] = await this.institutionalProfileService.getProfileForPrint(email);
        }),
      );
    }
    this.printProfiles.update((profiles) => {
      const updated = { ...profiles };
      for (const email of emails) {
        if (version >= (this.appliedPrintProfileVersions.get(email) || 0)) {
          updated[email] = current[email];
          this.appliedPrintProfileVersions.set(email, version);
        }
      }
      return updated;
    });
  }

  showCredentialTemplateField(
    request: CredentialRequest,
    field: CredentialTemplateFieldKey,
  ): boolean {
    if (this.templateLayouts[this.credentialTemplateKey(request)][field].hidden) {
      return false;
    }

    if (request.applicantType === 'STAFF' && (field === 'matricula' || field === 'nivel')) {
      return false;
    }

    if (field === 'programa') {
      return Boolean(this.credentialTemplatePrograma(request));
    }

    return true;
  }

  selectedTemplateKey(): CredentialTemplateKey {
    return this.credentialTemplateKeyFromApplicant(this.selectedTemplateApplicant);
  }

  selectedTemplateImageUrl(): string {
    return this.templateAssetUrl(this.selectedTemplateKey(), this.selectedTemplateSide);
  }

  selectedTemplateAsset(): CredentialTemplateAsset | undefined {
    return this.templateSettings[this.selectedTemplateKey()]?.[this.selectedTemplateSide];
  }

  selectedTemplateUploadKey(): string {
    return `${this.selectedTemplateKey()}-${this.selectedTemplateSide}`;
  }

  templateLabel(templateKey: CredentialTemplateKey): string {
    if (templateKey === 'docente') {
      return 'Docente';
    }

    if (templateKey === 'admin') {
      return 'Administrativo';
    }

    return 'Estudiante';
  }

  templateAssetName(asset: CredentialTemplateAsset | undefined): string {
    return asset?.name || 'Plantilla base incluida';
  }

  async uploadCredentialTemplate(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.templateUploadMessage = '';
    this.templateUploadErrorMessage = '';

    if (!file) {
      return;
    }

    const contentType = this.templateContentType(file);

    if (!contentType) {
      this.templateUploadErrorMessage = 'El diseno debe ser PNG o SVG.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.templateUploadErrorMessage = 'El archivo no debe superar 5 MB.';
      input.value = '';
      return;
    }

    const key = this.selectedTemplateKey();
    const side = this.selectedTemplateSide;

    this.uploadingTemplateKey = `${key}-${side}`;

    try {
      await this.credentialTemplateService.uploadTemplateAsset({ key, side, file });
      this.templateUploadMessage = `Diseno actualizado para ${this.templateLabel(key)} (${
        side === 'front' ? 'frente' : 'reverso'
      }).`;
    } catch (error) {
      this.templateUploadErrorMessage =
        error instanceof Error ? error.message : 'No fue posible subir el diseno.';
    } finally {
      this.uploadingTemplateKey = '';
      input.value = '';
    }
  }

  availableTemplateEditorFields(): CredentialTemplateEditorField[] {
    return this.templateEditorFields.filter((field) => {
      const matchesSide = field.side === this.selectedTemplateSide;
      const matchesTeacher =
        this.selectedTemplateApplicant !== 'TEACHER' || field.key !== 'programa';
      const matchesStaff =
        this.selectedTemplateApplicant !== 'STAFF' ||
        (field.key !== 'matricula' && field.key !== 'nivel');

      return matchesSide && matchesTeacher && matchesStaff;
    });
  }

  visibleTemplateEditorFields(): CredentialTemplateEditorField[] {
    return this.availableTemplateEditorFields().filter(
      (field) => !this.templateFieldHidden(field.key),
    );
  }

  templateEditorFieldLabel(field: CredentialTemplateEditorField): string {
    if (this.selectedTemplateApplicant === 'STAFF' && field.key === 'programa') {
      return 'Puesto';
    }

    return field.label;
  }

  templateEditorFieldStyle(field: CredentialTemplateFieldKey): Record<string, string> {
    return this.templateFieldStyle(this.selectedTemplateKey(), field);
  }

  isTemplateTextField(field: CredentialTemplateFieldKey): boolean {
    return field !== 'photo' && field !== 'qr';
  }

  templateEditorValue(field: CredentialTemplateFieldKey): string {
    if (field === 'name') {
      return this.templateSampleRequest()?.name || 'NOMBRE APELLIDO';
    }

    if (field === 'matricula') {
      return this.templateSampleRequest()?.studentId || this.templateSampleMatricula();
    }

    if (field === 'nivel') {
      return this.templateSampleNivel();
    }

    if (field === 'programa') {
      return this.templateSampleRequest()?.career || this.templateSamplePrograma();
    }

    return '';
  }

  templateEditorPhotoUrl(): string {
    return this.templateSampleRequest()?.photoUrl || '/logo-tup.png';
  }

  templateEditorQrUrl(): string {
    const sample = this.templateSampleRequest();

    return sample ? this.qrImages[sample.id] || '' : '';
  }

  templateEditorLayout(field: CredentialTemplateFieldKey): CredentialTemplateFieldLayout {
    return this.templateLayouts[this.selectedTemplateKey()][field];
  }

  templateFieldHidden(field: CredentialTemplateFieldKey): boolean {
    return this.templateLayouts[this.selectedTemplateKey()][field].hidden === true;
  }

  toggleTemplateFieldVisibility(field: CredentialTemplateFieldKey, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.templateLayouts[this.selectedTemplateKey()][field].hidden = !input.checked;
    this.saveTemplateLayouts();
  }

  templateEditorColor(field: CredentialTemplateFieldKey): string {
    const key = this.selectedTemplateKey();

    return (
      this.templateLayouts[key][field].color ||
      this.defaultTemplateLayouts[key][field].color ||
      '#0f1738'
    );
  }

  updateTemplateFieldMetric(
    field: CredentialTemplateFieldKey,
    metric: CredentialTemplateNumericMetric,
    event: Event,
  ): void {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);

    if (Number.isNaN(value)) {
      return;
    }

    const layout = this.templateLayouts[this.selectedTemplateKey()][field];
    const max = metric === 'x' ? 100 - layout.w : metric === 'y' ? 100 - layout.h : 100;
    layout[metric] = this.clamp(value, metric === 'fontSize' ? 1 : 0, max);
    layout.x = this.clamp(layout.x, 0, 100 - layout.w);
    layout.y = this.clamp(layout.y, 0, 100 - layout.h);
    this.saveTemplateLayouts();
  }

  updateTemplateFieldColor(field: CredentialTemplateFieldKey, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
      return;
    }

    this.templateLayouts[this.selectedTemplateKey()][field].color = value;
    this.saveTemplateLayouts();
  }

  startTemplateDrag(event: PointerEvent, field: CredentialTemplateFieldKey): void {
    const target = event.currentTarget as HTMLElement;
    const card = target.closest<HTMLElement>('.template-designer-card');

    if (!card) {
      return;
    }

    event.preventDefault();
    this.selectedTemplateField = field;

    const rect = card.getBoundingClientRect();
    const layout = this.templateLayouts[this.selectedTemplateKey()][field];
    const startX = event.clientX;
    const startY = event.clientY;
    const originalX = layout.x;
    const originalY = layout.y;

    const move = (moveEvent: PointerEvent) => {
      const nextX = originalX + ((moveEvent.clientX - startX) / rect.width) * 100;
      const nextY = originalY + ((moveEvent.clientY - startY) / rect.height) * 100;

      layout.x = this.clamp(nextX, 0, 100 - layout.w);
      layout.y = this.clamp(nextY, 0, 100 - layout.h);
    };
    const up = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      this.saveTemplateLayouts();
    };

    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  resetSelectedTemplateLayout(): void {
    const key = this.selectedTemplateKey();
    this.templateLayouts[key] = this.cloneLayoutGroup(this.defaultTemplateLayouts[key]);
    this.saveTemplateLayouts();
  }

  verificationUrl(request: CredentialRequest): string {
    return (
      request.verificationUrl ||
      (request.qrToken ? `https://credencial-tup.web.app/verify/${request.qrToken}` : '')
    );
  }

  openCorrectNameDialog(request: CredentialRequest): void {
    if (
      this.correctingNameId ||
      this.printingRequestId ||
      this.printingBatchId ||
      this.savingId ||
      (request.applicantType || 'STUDENT') !== 'STUDENT'
    )
      return;
    this.correctingNameId = request.id;
    this.dialog
      .open<CorrectNameDialogComponent, CredentialRequest, CorrectCredentialNameResult>(
        CorrectNameDialogComponent,
        {
          data: { ...request },
          width: 'min(94vw, 560px)',
          maxHeight: '90dvh',
          autoFocus: 'first-tabbable',
          restoreFocus: true,
        },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.correctingNameId = '';
        if (result?.ok) {
          this.requests = this.requests.map((item) =>
            item.id === request.id && item.name === request.name
              ? {
                  ...item,
                  name: result.name,
                  nameCorrectedAfterPrint: result.nameCorrectedAfterPrint,
                }
              : item,
          );
          this.requestsById = new Map(this.requests.map((item) => [item.id, item]));
        }
        this.changeDetectorRef.markForCheck();
      });
  }

  async printCredential(request: CredentialRequest): Promise<void> {
    if (this.correctingNameId || this.printingRequestId || this.printingBatchId) return;
    this.printingRequestId = request.id;
    let printRoot: HTMLElement | undefined;
    let cleaned = false;
    let mediaQuery: MediaQueryList | undefined;
    let mediaHandler: ((event: MediaQueryListEvent) => void) | undefined;

    const cleanup = () => {
      if (cleaned) {
        return;
      }

      cleaned = true;
      mediaQuery?.removeEventListener('change', mediaHandler as EventListener);
      window.removeEventListener('afterprint', cleanup);
      printRoot?.remove();
      document.body.classList.remove('credential-printing');
      this.printingRequestId = '';
      this.changeDetectorRef.detectChanges();
    };

    try {
      this.errorMessage = '';
      await this.refreshPrintProfiles([request]);
      await this.refreshQrImages([request]);
      this.changeDetectorRef.detectChanges();
      await this.nextPaint();
      const source = document.querySelector<HTMLElement>('.credential-print-selected');
      if (!source) throw new Error('No fue posible preparar la credencial para imprimir.');
      printRoot = this.createCredentialPrintRoot(source);
      document.body.appendChild(printRoot);
      document.body.classList.add('credential-printing');
      await this.waitForCredentialImages(printRoot);
      await this.nextPaint();
      mediaQuery = window.matchMedia('print');
      mediaHandler = (event: MediaQueryListEvent) => {
        if (!event.matches) cleanup();
      };
      mediaQuery.addEventListener('change', mediaHandler);
      window.addEventListener('afterprint', cleanup);
      window.print();
      window.setTimeout(cleanup, 0);
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'No fue posible imprimir la credencial.';
      cleanup();
    }
  }

  async downloadImportFile(kind: ImportTab, template: boolean): Promise<void> {
    if (this.importDownloadBusy) return;
    this.importDownloadBusy = true;
    this.importDownloadMessage = '';
    this.importDownloadError = '';
    try {
      const rows = template
        ? undefined
        : kind === 'saeko'
          ? profileExportRows(await this.institutionalProfileService.listProfilesForExport())
          : legacyExportRows(await this.requestService.listLegacyCredentialsForExport());
      if (rows && !rows.length) {
        this.importDownloadMessage = 'No hay registros disponibles para esta descarga.';
        return;
      }
      await this.importSpreadsheet.download(kind, rows);
      this.importDownloadMessage = rows
        ? `Descarga preparada: ${rows.length} registros de ${kind === 'saeko' ? 'perfiles institucionales' : 'credenciales históricas'}.`
        : 'Plantilla descargada. Llena la hoja Datos y consulta Instrucciones.';
    } catch (error) {
      this.importDownloadError =
        error instanceof Error
          ? error.message
          : 'No fue posible preparar la descarga. Intenta de nuevo.';
    } finally {
      this.importDownloadBusy = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  private async readImportFile(file: File): Promise<string[][]> {
    if (!/\.(csv|xlsx)$/i.test(file.name)) {
      throw new Error('Selecciona un archivo Excel (.xlsx) o CSV.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('El archivo supera 5 MB. Divide los registros en archivos más pequeños.');
    }
    const rows = (
      /\.xlsx$/i.test(file.name)
        ? await this.importSpreadsheet.readExcel(file)
        : this.parseCsv(await file.text())
    ).filter((row) => row.some((cell) => cell.trim()));
    if (rows.length > 3001) throw new Error('Importa un máximo de 3000 registros por archivo.');
    return rows;
  }

  async loadSaekoFile(event: Event): Promise<void> {
    if (this.readingImportFile || this.importingProfiles || this.importingLegacyCredentials) return;
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.importErrorMessage = '';
    this.importSuccessMessage = '';
    this.saekoRows = [];
    this.selectedSaekoFileName = file?.name || '';

    if (!file) {
      return;
    }

    this.readingImportFile = true;
    try {
      this.saekoRows = this.parseSaekoRows(await this.readImportFile(file));

      if (!this.saekoRows.length) {
        this.importErrorMessage = 'El archivo no contiene registros para importar.';
      }
    } catch (error) {
      this.importErrorMessage =
        error instanceof Error ? error.message : 'No fue posible leer el archivo.';
    } finally {
      input.value = '';
      this.readingImportFile = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  async importSaekoProfiles(): Promise<void> {
    const rows = this.validSaekoRows;

    if (!rows.length) {
      this.importErrorMessage = 'No hay registros validos para importar.';
      return;
    }

    this.importingProfiles = true;
    this.importErrorMessage = '';
    this.importSuccessMessage = '';

    try {
      const result = await this.institutionalProfileService.importSaekoProfiles(rows);
      this.importSuccessMessage = `Importacion completa: ${result.imported} de ${result.total} registros aplicados.`;
    } catch (error) {
      this.importErrorMessage =
        error instanceof Error ? error.message : 'No fue posible importar los perfiles.';
    } finally {
      this.importingProfiles = false;
    }
  }

  async loadLegacyFile(event: Event): Promise<void> {
    if (this.readingImportFile || this.importingProfiles || this.importingLegacyCredentials) return;
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.legacyImportErrorMessage = '';
    this.legacyImportSuccessMessage = '';
    this.legacyRows = [];
    this.selectedLegacyFileName = file?.name || '';

    if (!file) {
      return;
    }

    this.readingImportFile = true;
    try {
      this.legacyRows = this.parseLegacyRows(await this.readImportFile(file));

      if (!this.legacyRows.length) {
        this.legacyImportErrorMessage =
          'El archivo no contiene registros históricos para importar.';
      }
    } catch (error) {
      this.legacyImportErrorMessage =
        error instanceof Error ? error.message : 'No fue posible leer el archivo historico.';
    } finally {
      input.value = '';
      this.readingImportFile = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  async importLegacyCredentials(): Promise<void> {
    const rows = this.validLegacyRows;

    if (!rows.length) {
      this.legacyImportErrorMessage = 'No hay registros historicos validos para importar.';
      return;
    }

    this.importingLegacyCredentials = true;
    this.legacyImportErrorMessage = '';
    this.legacyImportSuccessMessage = '';

    try {
      const result: LegacyCredentialImportResult =
        await this.requestService.importLegacyCredentials(rows);
      this.legacyImportSuccessMessage =
        `Importacion historica completa: ${result.imported} aplicados, ` +
        `${result.skipped} omitidos de ${result.total}.`;
    } catch (error) {
      this.legacyImportErrorMessage =
        error instanceof Error
          ? error.message
          : 'No fue posible importar las credenciales historicas.';
    } finally {
      this.importingLegacyCredentials = false;
    }
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }

  async openMyCredential(): Promise<void> {
    await this.router.navigate(['/my-credential']);
  }

  private parseSaekoRows(rows: string[][]): SaekoPreviewRow[] {
    if (rows.length < 2) {
      return [];
    }

    const headers = rows[0].map((header) => this.normalizeHeader(header));

    return rows.slice(1).map((row, index) => {
      const rowNumber = index + 2;
      const value = (...names: string[]) => this.valueForHeader(row, headers, names);
      const email = value('correo', 'email', 'correo institucional').toLowerCase();
      const applicantType = this.normalizeApplicantType(
        value('tipo', 'tipo solicitante', 'solicitante'),
        email,
      );
      const academicStatus = this.normalizeAcademicStatus(value('estatus', 'status', 'situacion'));
      const rawStudentId = value('matricula', 'matrícula', 'studentid', 'student id');
      const preview: SaekoPreviewRow = {
        rowNumber,
        email,
        applicantType,
        academicStatus,
        name: value('nombre', 'nombre completo', 'alumno'),
        studentId:
          applicantType === 'STUDENT' ? this.normalizeStudentId(rawStudentId) : rawStudentId,
        career: value('programa', 'programa academico', 'programa académico', 'carrera'),
        currentTerm: value('cuatrimestre', 'ciclo', 'periodo'),
        position: value('puesto', 'cargo'),
        errors: [],
      };

      this.validateSaekoPreviewRow(preview);

      return preview;
    });
  }

  private parseLegacyRows(rows: string[][]): LegacyCredentialPreviewRow[] {
    if (rows.length < 2) {
      return [];
    }

    const headers = rows[0].map((header) => this.normalizeHeader(header));

    return rows.slice(1).map((row, index) => {
      const rowNumber = index + 2;
      const value = (...names: string[]) => this.valueForHeader(row, headers, names);
      const preview: LegacyCredentialPreviewRow = {
        rowNumber,
        email: value('correo', 'email', 'correo institucional').toLowerCase(),
        studentId: this.normalizeStudentId(
          value('matricula', 'matricula escolar', 'studentid', 'student id'),
        ),
        name: value('nombre', 'nombre completo', 'alumno'),
        career: value('programa', 'programa academico', 'carrera'),
        cycle: value('cuatrimestre', 'ciclo', 'periodo'),
        credentialNumber: value('folio', 'numero credencial', 'numero de credencial'),
        status: this.normalizeLegacyStatus(value('estatus', 'status', 'estado')),
        deliveredAt: value('fecha entrega', 'fecha_entrega', 'entregado el', 'fecha'),
        phone: value('telefono', 'teléfono', 'celular'),
        errors: [],
      };

      this.validateLegacyPreviewRow(preview);

      return preview;
    });
  }

  private parseCsv(text: string): string[][] {
    const delimiter = this.detectCsvDelimiter(text);
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let quoted = false;

    for (let index = 0; index < text.length; index++) {
      const char = text[index];
      const next = text[index + 1];

      if (char === '"' && quoted && next === '"') {
        cell += '"';
        index++;
        continue;
      }

      if (char === '"') {
        quoted = !quoted;
        continue;
      }

      if (char === delimiter && !quoted) {
        row.push(cell.trim());
        cell = '';
        continue;
      }

      if ((char === '\n' || char === '\r') && !quoted) {
        if (char === '\r' && next === '\n') {
          index++;
        }

        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = '';
        continue;
      }

      cell += char;
    }

    row.push(cell.trim());
    rows.push(row);

    return rows;
  }

  private detectCsvDelimiter(text: string): ',' | ';' {
    const headerLine = text.split(/\r?\n/).find((line) => line.trim()) || '';
    const commaCount = (headerLine.match(/,/g) || []).length;
    const semicolonCount = (headerLine.match(/;/g) || []).length;

    return semicolonCount > commaCount ? ';' : ',';
  }

  private validateSaekoPreviewRow(row: SaekoPreviewRow): void {
    if (!row.email.endsWith('@tecplayacar.edu.mx')) {
      row.errors.push('Correo institucional invalido.');
    }

    if (!row.name) {
      row.errors.push('Falta nombre.');
    }

    if (!row.academicStatus) {
      row.errors.push('Estatus no reconocido.');
    }

    if (row.applicantType === 'STUDENT') {
      if (!row.studentId) {
        row.errors.push('Falta matricula.');
      } else if (!/^TUP\d{3,}$/.test(row.studentId)) {
        row.errors.push('La matricula debe tener formato TUP1545.');
      }

      if (!row.career) {
        row.errors.push('Falta programa.');
      }

      if (!row.currentTerm) {
        row.errors.push('Falta cuatrimestre.');
      }
    }

    if (row.applicantType === 'STAFF' && !row.position && !row.career) {
      row.errors.push('Falta puesto.');
    }
  }

  private validateLegacyPreviewRow(row: LegacyCredentialPreviewRow): void {
    if (!row.email.endsWith('@tecplayacar.edu.mx')) {
      row.errors.push('Correo institucional invalido.');
    }

    if (!/^tup\d{4,}@tecplayacar\.edu\.mx$/.test(row.email)) {
      row.errors.push('La importacion historica es solo para alumnos.');
    }

    if (!row.studentId) {
      row.errors.push('Falta matricula.');
    } else if (!/^TUP\d{3,}$/.test(row.studentId)) {
      row.errors.push('La matricula debe tener formato TUP1545.');
    }

    if (!row.name) {
      row.errors.push('Falta nombre.');
    }

    if (!row.career) {
      row.errors.push('Falta programa.');
    }

    if (!row.cycle) {
      row.errors.push('Falta cuatrimestre.');
    }

    if (!row.status) {
      row.errors.push('Estatus historico no reconocido.');
    }

    if (row.deliveredAt && Number.isNaN(Date.parse(row.deliveredAt))) {
      row.errors.push('Fecha de entrega invalida.');
    }
  }

  private normalizeStudentId(value: string): string {
    const clean = value
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');

    if (/^\d+$/.test(clean)) {
      return `TUP${clean}`;
    }

    return clean;
  }

  private valueForHeader(row: string[], headers: string[], names: string[]): string {
    const index = headers.findIndex((header) => names.includes(header));

    if (index === -1) {
      return '';
    }

    return (row[index] || '').trim();
  }

  private normalizeHeader(header: string): string {
    return header
      .replace(/^\uFEFF/, '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
  }

  private normalizeApplicantType(value: string, email: string): CredentialApplicantType {
    const normalized = this.normalizeHeader(value);

    if (['estudiante', 'alumno', 'student'].includes(normalized)) return 'STUDENT';

    if (['docente', 'teacher', 'profesor'].includes(normalized)) {
      return 'TEACHER';
    }

    if (['colaborador', 'staff', 'administrativo', 'personal'].includes(normalized)) {
      return 'STAFF';
    }

    if (/^tup-d\d{4,}@tecplayacar\.edu\.mx$/.test(email)) {
      return 'TEACHER';
    }

    if (/^tup\d{4,}@tecplayacar\.edu\.mx$/.test(email)) {
      return 'STUDENT';
    }

    return 'STAFF';
  }

  private normalizeLegacyStatus(value: string): 'PRINTED' | 'DELIVERED' {
    const normalized = this.normalizeHeader(value);

    if (!normalized || ['entregada', 'entregado', 'delivered'].includes(normalized)) {
      return 'DELIVERED';
    }

    if (['impresa', 'impreso', 'printed'].includes(normalized)) {
      return 'PRINTED';
    }

    return '' as 'PRINTED' | 'DELIVERED';
  }

  private credentialTemplateKey(request: CredentialRequest): CredentialTemplateKey {
    if (request.applicantType === 'TEACHER') {
      return 'docente';
    }

    if (request.applicantType === 'STAFF') {
      return 'admin';
    }

    return 'estudiante';
  }

  private credentialTemplateKeyFromApplicant(
    applicantType: CredentialApplicantType,
  ): CredentialTemplateKey {
    if (applicantType === 'TEACHER') {
      return 'docente';
    }

    if (applicantType === 'STAFF') {
      return 'admin';
    }

    return 'estudiante';
  }

  private templateAssetUrl(
    templateKey: CredentialTemplateKey,
    side: CredentialTemplateSide,
  ): string {
    return (
      this.templateSettings[templateKey]?.[side]?.url ||
      `/credential-templates/${templateKey}-${side}.png`
    );
  }

  private templateContentType(file: File): 'image/png' | 'image/svg+xml' | '' {
    if (file.type === 'image/png' || file.type === 'image/svg+xml') {
      return file.type;
    }

    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.png')) {
      return 'image/png';
    }

    if (fileName.endsWith('.svg')) {
      return 'image/svg+xml';
    }

    return '';
  }

  private templateFieldStyle(
    templateKey: CredentialTemplateKey,
    field: CredentialTemplateFieldKey,
  ): Record<string, string> {
    const layout = this.templateLayouts[templateKey][field];

    return {
      '--credential-font-size': `${layout.fontSize ?? this.defaultTemplateLayouts[templateKey][field].fontSize ?? 3.4}cqw`,
      color: layout.color || this.defaultTemplateLayouts[templateKey][field].color || '#0f1738',
      height: `${layout.h}%`,
      left: `${layout.x}%`,
      top: `${layout.y}%`,
      width: `${layout.w}%`,
    };
  }

  private templateSampleRequest(): CredentialRequest | undefined {
    return this.requests.find(
      (request) => (request.applicantType || 'STUDENT') === this.selectedTemplateApplicant,
    );
  }

  private templateSampleMatricula(): string {
    if (this.selectedTemplateApplicant === 'TEACHER') {
      return 'TUP-D1234';
    }

    if (this.selectedTemplateApplicant === 'STAFF') {
      return 'ADM-0001';
    }

    return 'TUP2104';
  }

  private templateSampleNivel(): string {
    if (this.selectedTemplateApplicant === 'TEACHER') {
      return 'DOCENTE';
    }

    if (this.selectedTemplateApplicant === 'STAFF') {
      return 'ADMINISTRATIVO';
    }

    return 'PRIMER CUATRIMESTRE';
  }

  private templateSamplePrograma(): string {
    if (this.selectedTemplateApplicant === 'STAFF') {
      return 'PUESTO';
    }

    return 'PROGRAMA';
  }

  private nextPaint(): Promise<void> {
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
  }

  private createCredentialPrintRoot(source: HTMLElement): HTMLElement {
    const printRoot = document.createElement('div');
    printRoot.id = 'credential-print-root';

    const cards = Array.from(source.querySelectorAll<HTMLElement>('.credential-card'));

    for (const card of cards) {
      const page = document.createElement('section');
      page.className = 'credential-print-page';
      page.appendChild(card.cloneNode(true));
      printRoot.appendChild(page);
    }

    return printRoot;
  }

  private applyCreatedBatchLocally(batchId: string, requestIds: string[]): void {
    const now = new Date();
    const selectedIds = new Set(requestIds);

    this.requests = this.requests.map((request) => {
      if (!selectedIds.has(request.id)) {
        return request;
      }

      return {
        ...request,
        printBatchId: batchId,
      };
    });
    this.requestsById = new Map(this.requests.map((item) => [item.id, item]));

    if (!this.printBatches.some((batch) => batch.id === batchId)) {
      this.printBatches = [
        {
          id: batchId,
          createdBy: '',
          requestIds,
          status: 'CREATED',
          total: requestIds.length,
          createdAt: Timestamp.fromDate(now),
        },
        ...this.printBatches,
      ];
    }
  }

  private async waitForCredentialImages(
    root: HTMLElement,
    timeoutMs = 20000,
    failOnError = false,
  ): Promise<void> {
    const images = Array.from(root.querySelectorAll('img'));
    const loadImages = Promise.all(
      images.map(
        (image) =>
          new Promise<void>((resolve, reject) => {
            const fail = () => {
              if (failOnError) {
                reject(new Error('Una imagen de la credencial no pudo cargarse.'));
              } else {
                resolve();
              }
            };

            if (image.complete) {
              if (image.naturalWidth > 0) {
                resolve();
              } else {
                fail();
              }

              return;
            }

            image.addEventListener('load', () => resolve(), { once: true });
            image.addEventListener('error', fail, { once: true });
          }),
      ),
    );
    let timeoutId = 0;
    const timeout = new Promise<void>((resolve, reject) => {
      timeoutId = window.setTimeout(() => {
        if (failOnError) {
          reject(new Error('La carga de imagenes excedio 20 segundos. Intenta nuevamente.'));
        } else {
          resolve();
        }
      }, timeoutMs);
    });

    try {
      await Promise.race([loadImages, timeout]);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  private loadTemplateLayouts(): CredentialTemplateLayouts {
    try {
      const raw = localStorage.getItem(this.templateLayoutStorageKey);

      if (!raw) {
        return this.cloneTemplateLayouts(this.defaultTemplateLayouts);
      }

      const stored = JSON.parse(raw) as Partial<CredentialTemplateLayouts>;
      return this.mergeTemplateLayouts(stored);
    } catch {
      return this.cloneTemplateLayouts(this.defaultTemplateLayouts);
    }
  }

  private saveTemplateLayouts(): void {
    this.persistTemplateLayoutsLocally();
    void this.credentialTemplateService.saveLayouts(this.templateLayouts).catch((error) => {
      this.templateUploadErrorMessage =
        error instanceof Error ? error.message : 'No fue posible guardar la calibracion visual.';
    });
  }

  private persistTemplateLayoutsLocally(): void {
    try {
      localStorage.setItem(this.templateLayoutStorageKey, JSON.stringify(this.templateLayouts));
    } catch {
      // La calibracion visual sigue funcionando aunque el navegador no permita guardarla.
    }
  }

  private mergeTemplateLayouts(
    stored: Partial<CredentialTemplateLayouts>,
  ): CredentialTemplateLayouts {
    const defaults = this.cloneTemplateLayouts(this.defaultTemplateLayouts);

    for (const key of Object.keys(defaults) as CredentialTemplateKey[]) {
      const storedGroup = (stored[key] || {}) as Partial<
        Record<CredentialTemplateFieldKey, Partial<CredentialTemplateFieldLayout>>
      >;

      for (const field of Object.keys(defaults[key]) as CredentialTemplateFieldKey[]) {
        defaults[key][field] = {
          ...defaults[key][field],
          ...(storedGroup[field] || {}),
        };
      }
    }

    return defaults;
  }

  private hasStoredTemplateLayouts(layouts: Partial<CredentialTemplateLayouts>): boolean {
    return (Object.keys(layouts) as CredentialTemplateKey[]).some((key) => {
      const group = layouts[key];

      return Boolean(group && Object.keys(group).length);
    });
  }

  private hasLocalTemplateLayoutStorage(): boolean {
    try {
      return Boolean(localStorage.getItem(this.templateLayoutStorageKey));
    } catch {
      return false;
    }
  }

  private cloneTemplateLayouts(layouts: CredentialTemplateLayouts): CredentialTemplateLayouts {
    return {
      estudiante: this.cloneLayoutGroup(layouts.estudiante),
      docente: this.cloneLayoutGroup(layouts.docente),
      admin: this.cloneLayoutGroup(layouts.admin),
    };
  }

  private cloneLayoutGroup(
    group: Record<CredentialTemplateFieldKey, CredentialTemplateFieldLayout>,
  ): Record<CredentialTemplateFieldKey, CredentialTemplateFieldLayout> {
    return {
      photo: { ...group.photo },
      name: { ...group.name },
      matricula: { ...group.matricula },
      nivel: { ...group.nivel },
      programa: { ...group.programa },
      qr: { ...group.qr },
    };
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  private normalizeAcademicStatus(value: string): InstitutionalAcademicStatus {
    const normalized = this.normalizeHeader(value);

    if (['activo', 'activa', 'active', 'vigente'].includes(normalized)) {
      return 'ACTIVE';
    }

    if (['baja', 'inactivo', 'inactive', 'withdrawn', 'baja temporal'].includes(normalized)) {
      return 'WITHDRAWN';
    }

    if (['egresado', 'egresada', 'graduado', 'graduada', 'graduated'].includes(normalized)) {
      return 'GRADUATED';
    }

    if (['suspendido', 'suspendida', 'suspended'].includes(normalized)) {
      return 'SUSPENDED';
    }

    return '' as InstitutionalAcademicStatus;
  }

  private async refreshQrImages(requests: CredentialRequest[]): Promise<void> {
    const pendingRequests = requests.filter(
      (request) => request.qrToken && this.verificationUrl(request) && !this.qrImages[request.id],
    );

    for (let index = 0; index < pendingRequests.length; index += 10) {
      const chunk = pendingRequests.slice(index, index + 10);

      await Promise.all(chunk.map((request) => this.ensureQrImage(request)));
    }
  }

  private ensureQrImage(request: CredentialRequest): Promise<void> {
    if (this.qrImages[request.id]) {
      return Promise.resolve();
    }

    if (request.qrImageUrl) {
      this.qrImages[request.id] = request.qrImageUrl;
      return Promise.resolve();
    }

    const existing = this.qrImagePromises.get(request.id);

    if (existing) {
      return existing;
    }

    const promise = this.requestService
      .ensureQrImage(request.id)
      .then(({ qrImageUrl }) => {
        this.qrImages[request.id] = qrImageUrl;

        const storedRequest = this.requestsById.get(request.id);

        if (storedRequest) {
          storedRequest.qrImageUrl = qrImageUrl;
        }
      })
      .catch(async () => {
        this.qrImages[request.id] = await toDataURL(this.verificationUrl(request), {
          errorCorrectionLevel: 'M',
          margin: 1,
          scale: 5,
        });
      })
      .finally(() => {
        this.qrImagePromises.delete(request.id);
      });

    this.qrImagePromises.set(request.id, promise);

    return promise;
  }
}
