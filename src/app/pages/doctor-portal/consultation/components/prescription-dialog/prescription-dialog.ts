import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, X } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { PrescriptionFormValue } from '../../../../../core/services/consultation/consultation.dto';

@Component({
  selector: 'app-prescription-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, ...HlmButtonImports, ...HlmInputImports],
  templateUrl: './prescription-dialog.html',
})
export class PrescriptionDialogComponent implements OnChanges {
  @Input() isOpen = false;
  // When set, the patient is fixed (e.g. opened from a consultation workspace).
  @Input() patientName = '';
  @Input() isSaving = false;

  @Output() close = new EventEmitter<void>();
  @Output() issue = new EventEmitter<PrescriptionFormValue>();

  CloseIcon = X;

  patient = '';
  medication = '';
  dosage = '';
  duration = '';
  instructions = '';

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && this.isOpen) {
      this.patient = this.patientName;
      this.medication = '';
      this.dosage = '';
      this.duration = '';
      this.instructions = '';
    }
  }

  // A patient passed in (workspace) always wins over whatever was typed.
  get effectivePatient(): string {
    return (this.patientName || this.patient).trim();
  }

  get isValid(): boolean {
    return (
      !!this.effectivePatient &&
      !!this.medication.trim() &&
      !!this.dosage.trim() &&
      !!this.duration.trim()
    );
  }

  onSubmit() {
    if (!this.isValid) return;

    this.issue.emit({
      medication: this.medication.trim(),
      dosage: this.dosage.trim(),
      duration: this.duration.trim(),
      instructions: this.instructions.trim(),
    });
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
