import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CredentialRequestService } from '../../../../core/services/credential-request.service';
import { CorrectNameDialogComponent } from './correct-name-dialog.component';

describe('Correct name dialog', () => {
  const correctName = vi.fn();
  const close = vi.fn();
  const ref = { close, disableClose: false };
  beforeEach(async () => {
    vi.resetAllMocks();
    ref.disableClose = false;
    await TestBed.configureTestingModule({
      imports: [CorrectNameDialogComponent],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: { id: 'r1', name: 'Nombre anterior', status: 'DELIVERED' },
        },
        { provide: MatDialogRef, useValue: ref },
        { provide: CredentialRequestService, useValue: { correctName } },
      ],
    }).compileComponents();
  });
  it('requires a changed name and a nonblank reason, and explains reprinting', async () => {
    const fixture = TestBed.createComponent(CorrectNameDialogComponent);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    expect(component.canSave).toBe(false);
    component.form.setValue({ name: 'Nombre correcto', reason: '  ' });
    await component.save();
    expect(correctName).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Imprimir credencial');
    expect(fixture.nativeElement.textContent).toContain('No cambia el perfil Saeko');
  });
  it('sends only the scoped change and closes with the backend result', async () => {
    const component = TestBed.createComponent(CorrectNameDialogComponent).componentInstance;
    const result = { ok: true, name: 'Nombre correcto', nameCorrectedAfterPrint: true };
    correctName.mockResolvedValue(result);
    component.form.setValue({ name: ' Nombre correcto ', reason: ' Documento escolar ' });
    await component.save();
    expect(correctName).toHaveBeenCalledWith({
      requestId: 'r1',
      expectedName: 'Nombre anterior',
      name: 'Nombre correcto',
      reason: 'Documento escolar',
    });
    expect(close).toHaveBeenCalledWith(result);
  });
  it('blocks double submission and stays open on errors for retry', async () => {
    const component = TestBed.createComponent(CorrectNameDialogComponent).componentInstance;
    component.form.setValue({ name: 'Nombre correcto', reason: 'Documento escolar' });
    let reject!: (error: Error) => void;
    correctName.mockReturnValue(
      new Promise((_resolve, rejectPromise) => {
        reject = rejectPromise;
      }),
    );
    const saving = component.save();
    expect(ref.disableClose).toBe(true);
    await component.save();
    component.cancel();
    expect(close).not.toHaveBeenCalled();
    expect(correctName).toHaveBeenCalledTimes(1);
    reject(new Error('El nombre cambió'));
    await saving;
    expect(component.errorMessage).toBe('El nombre cambió');
    expect(component.saving).toBe(false);
    expect(component.form.enabled).toBe(true);
    expect(ref.disableClose).toBe(false);
  });
});
