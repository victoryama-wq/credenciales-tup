import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { InstitutionalProfile } from '../../../../core/models/institutional-profile.model';
import { CredentialRequest } from '../../../../core/models/credential-request.model';
import { AuthService } from '../../../../core/services/auth.service';
import { CredentialRequestService } from '../../../../core/services/credential-request.service';
import { ImageCompressionService } from '../../../../core/services/image-compression.service';
import { InstitutionalDialogService } from '../../../../core/services/institutional-dialog.service';
import { InstitutionalProfileService } from '../../../../core/services/institutional-profile.service';
import { StudentDashboardComponent } from './student-dashboard.component';

describe('StudentDashboardComponent', () => {
  const logout = vi.fn();
  let profiles: Subject<InstitutionalProfile | null>;
  const submitCorrection = vi.fn();

  beforeEach(async () => {
    logout.mockReset();
    submitCorrection.mockReset();
    profiles = new Subject<InstitutionalProfile | null>();

    await TestBed.configureTestingModule({
      imports: [StudentDashboardComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            logout,
            waitForCurrentUser: async () => ({
              uid: 'student-test',
              email: 'tup9999@tecplayacar.edu.mx',
            }),
          },
        },
        {
          provide: CredentialRequestService,
          useValue: {
            watchRequestsByUser: () => of([]),
            submitCorrection,
          },
        },
        {
          provide: InstitutionalProfileService,
          useValue: {
            watchProfileByEmail: () => profiles,
          },
        },
        { provide: InstitutionalDialogService, useValue: {} },
        { provide: ImageCompressionService, useValue: {} },
        { provide: ActivatedRoute, useValue: { snapshot: { data: {} } } },
        { provide: Router, useValue: { navigate: vi.fn() } },
      ],
    }).compileComponents();
  });

  it('allows a replacement career and preserves edits during Saeko refreshes', async () => {
    const fixture = TestBed.createComponent(StudentDashboardComponent);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    const profile: InstitutionalProfile = {
      id: 'test',
      email: 'tup9999@tecplayacar.edu.mx',
      applicantType: 'STUDENT',
      academicStatus: 'ACTIVE',
      active: true,
      source: 'SAEKO',
      name: 'Estudiante de prueba',
      studentId: 'TUP9999',
      career: 'Programa importado fuera del catálogo',
      currentTerm: 'Segundo cuatrimestre',
      hasLegacyCredential: true,
    };
    profiles.next(profile);
    await fixture.whenStable();
    expect(component.selectedRequestType).toBe('REPLACEMENT');
    expect(component.form.controls.career.enabled).toBe(true);
    expect(component.form.controls.name.disabled).toBe(true);
    expect(component.form.controls.studentId.disabled).toBe(true);
    expect(component.careerOptions(profile.career)).toContain(profile.career);
    const selected = component.careers[0];
    component.form.controls.career.setValue(selected);
    component.form.controls.career.markAsDirty();
    profiles.next({ ...profile, career: 'Otro valor de Saeko' });
    await fixture.whenStable();
    expect(component.form.controls.career.value).toBe(selected);
    expect(component.form.getRawValue().career).toBe(selected);
    fixture.destroy();
  });

  it('uses new Saeko values while career is untouched', async () => {
    const fixture = TestBed.createComponent(StudentDashboardComponent);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    const profile: InstitutionalProfile = {
      id: 'test',
      email: 'tup9999@tecplayacar.edu.mx',
      applicantType: 'STUDENT',
      academicStatus: 'ACTIVE',
      active: true,
      source: 'SAEKO',
      name: 'Estudiante de prueba',
      career: component.careers[0],
    };
    profiles.next(profile);
    profiles.next({ ...profile, career: component.careers[1] });
    expect(component.form.controls.career.value).toBe(component.careers[1]);
    fixture.destroy();
  });

  it('sends a career-only correction through the existing request service', async () => {
    const fixture = TestBed.createComponent(StudentDashboardComponent);
    const component = fixture.componentInstance;
    const request = {
      id: 'r1',
      applicantType: 'STUDENT',
      career: component.careers[0],
      status: 'REJECTED',
    } as CredentialRequest;
    component.requests = [request];
    expect(component.hasCorrectionData(request.id)).toBe(false);
    component.correctionCareers[request.id] = request.career;
    expect(component.hasCorrectionData(request.id)).toBe(false);
    component.correctionCareers[request.id] = component.careers[1];
    expect(component.hasCorrectionData(request.id)).toBe(true);
    await component.submitCorrection(request);
    expect(submitCorrection).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: 'r1',
        career: component.careers[1],
      }),
    );
    expect(component.correctionCareers[request.id]).toBeUndefined();
    fixture.destroy();
  });

  it('moves focus to tracking without navigating or closing the session', () => {
    const fixture = TestBed.createComponent(StudentDashboardComponent);
    const component = fixture.componentInstance;
    const trackingPanel = fixture.nativeElement.querySelector('#student-requests') as HTMLElement;
    const trackingTitle = fixture.nativeElement.querySelector(
      '#student-requests-title',
    ) as HTMLElement;
    const scrollIntoView = vi.fn();
    const initialUrl = window.location.href;

    Object.defineProperty(trackingPanel, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    });
    const focus = vi.spyOn(trackingTitle, 'focus');

    component.scrollToTracking();

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(window.location.href).toBe(initialUrl);
    expect(logout).not.toHaveBeenCalled();

    fixture.destroy();
  });
});
