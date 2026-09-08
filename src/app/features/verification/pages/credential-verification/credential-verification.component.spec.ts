import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { CredentialVerificationComponent } from './credential-verification.component';
import { CredentialVerificationService } from '../../../../core/services/credential-verification.service';

describe('QR term label', () => {
  it.each([
    ['PROFILE', 'Cuatrimestre actual'],
    ['CREDENTIAL', 'Cuatrimestre registrado'],
    [undefined, 'Cuatrimestre registrado'],
  ])('labels term source %s accurately', async (cycleSource, label) => {
    await TestBed.configureTestingModule({
      imports: [CredentialVerificationComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ token: 'test-qr' }) } },
        },
        {
          provide: CredentialVerificationService,
          useValue: {
            verify: async () => ({
              valid: true,
              message: 'Válida',
              applicantType: 'STUDENT',
              cycle: 'Cuarto cuatrimestre',
              cycleSource,
              career: 'Licenciatura vigente',
              careerSource: cycleSource,
              academicStatus: 'WITHDRAWN',
              status: 'DELIVERED',
            }),
          },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(CredentialVerificationComponent);
    await fixture.whenStable();
    const labels = Array.from(fixture.nativeElement.querySelectorAll('dt')) as HTMLElement[];
    expect(labels.map((item) => item.textContent?.trim())).toContain(label);
    expect(fixture.nativeElement.textContent).toContain('Cuarto cuatrimestre');
    expect(labels.map((item) => item.textContent?.trim())).toContain(
      cycleSource === 'PROFILE' ? 'Licenciatura actual' : 'Licenciatura registrada',
    );
    expect(fixture.nativeElement.textContent).toContain('Licenciatura vigente');
    expect(fixture.nativeElement.textContent).toContain('Estatus académico');
    expect(fixture.nativeElement.textContent).toContain('Baja');
    expect(fixture.nativeElement.textContent).toContain('Estatus de la credencial');
    expect(fixture.nativeElement.textContent).toContain('Entregada');
  });
});
