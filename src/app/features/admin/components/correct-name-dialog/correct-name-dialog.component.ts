import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CredentialRequest } from '../../../../core/models/credential-request.model';
import { CredentialRequestService } from '../../../../core/services/credential-request.service';

@Component({
  selector: 'app-correct-name-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Corregir nombre</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content class="!grid !gap-4">
        <p class="text-sm">
          Nombre registrado: <strong>{{ data.name }}</strong>
        </p>
        <p class="text-sm text-[var(--tup-muted)]">
          Se corregirá esta solicitud y su consulta QR. No cambia el perfil Saeko ni otras
          credenciales.
        </p>
        @if (wasPrinted) {
          <p class="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            La credencial ya fue marcada como impresa. Después de guardar, utiliza “Imprimir
            credencial” si la tarjeta física conserva el nombre incorrecto. El estatus y su lote no
            cambiarán.
          </p>
        }
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Nombre correcto</mat-label>
          <input matInput formControlName="name" maxlength="120" autocomplete="off" />
          <mat-error>Escribe el nombre completo, máximo 120 caracteres.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Motivo de la corrección</mat-label>
          <textarea matInput formControlName="reason" maxlength="500" rows="3"></textarea>
          <mat-error>El motivo es obligatorio, máximo 500 caracteres.</mat-error>
        </mat-form-field>
        @if (errorMessage) {
          <p role="alert" class="text-sm text-red-700">{{ errorMessage }}</p>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" [disabled]="saving" (click)="cancel()">Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="!canSave">
          {{ saving ? 'Guardando…' : 'Confirmar corrección' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
})
export class CorrectNameDialogComponent {
  readonly data = inject<CredentialRequest>(MAT_DIALOG_DATA);
  private readonly service = inject(CredentialRequestService);
  private readonly dialogRef = inject(MatDialogRef<CorrectNameDialogComponent>);
  private readonly changeDetector = inject(ChangeDetectorRef);
  readonly form = new FormGroup({
    name: new FormControl(this.data.name, {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    reason: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(500)],
    }),
  });
  saving = false;
  errorMessage = '';
  readonly wasPrinted = ['PRINTED', 'READY_FOR_PICKUP', 'DELIVERED'].includes(this.data.status);

  get canSave(): boolean {
    const { name, reason } = this.form.getRawValue();
    return (
      !this.saving &&
      this.form.valid &&
      !!name.trim() &&
      !!reason.trim() &&
      name.trim() !== this.data.name.trim()
    );
  }

  cancel(): void {
    if (!this.saving) this.dialogRef.close();
  }

  async save(): Promise<void> {
    if (!this.canSave) return;
    this.saving = true;
    this.errorMessage = '';
    this.dialogRef.disableClose = true;
    this.form.disable();
    const { name, reason } = this.form.getRawValue();
    try {
      const result = await this.service.correctName({
        requestId: this.data.id,
        expectedName: this.data.name,
        name: name.trim(),
        reason: reason.trim(),
      });
      this.dialogRef.close(result);
    } catch (error) {
      this.errorMessage =
        error instanceof Error ? error.message : 'No fue posible corregir el nombre.';
    } finally {
      this.saving = false;
      this.form.enable();
      this.dialogRef.disableClose = false;
      this.changeDetector.markForCheck();
    }
  }
}
