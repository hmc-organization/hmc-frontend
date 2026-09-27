import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { LucideAngularModule, X, FolderOpen } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { AllergySeverity } from '../../../../../core/services/consultation/consultation.dto';
import {
  MyPatientDTO,
  calculateBmi,
  getPatientInitials,
} from '../../../../../core/services/my-patients/my-patients.dto';

@Component({
  selector: 'app-patient-summary-dialog',
  standalone: true,
  imports: [CommonModule, DatePipe, LucideAngularModule, HlmSkeletonImports, ...HlmButtonImports],
  templateUrl: './patient-summary-dialog.html',
})
export class PatientSummaryDialogComponent {
  @Input() isOpen = false;
  @Input() patient: MyPatientDTO | null = null;
  @Input() isLoading = false;

  @Output() close = new EventEmitter<void>();
  @Output() openRecords = new EventEmitter<MyPatientDTO>();

  CloseIcon = X;
  RecordsIcon = FolderOpen;

  private readonly allergyClasses: Record<AllergySeverity, string> = {
    SEVERE: 'border-red-200 bg-red-50 text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400',
    MODERATE: 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400',
    MILD: 'border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-400',
  };

  get initials(): string {
    return this.patient ? getPatientInitials(this.patient.name) : '';
  }

  get bmi(): string {
    return calculateBmi(this.patient?.vitals?.weight ?? null, this.patient?.vitals?.height ?? null);
  }

  getAllergyClass(severity: AllergySeverity): string {
    return this.allergyClasses[severity];
  }

  getAllergyLabel(severity: AllergySeverity): string {
    return severity.charAt(0) + severity.slice(1).toLowerCase();
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
