import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-summary.html',
})
export class StepSummaryComponent {
  @Input() selectedDepartment: any = null;
  @Input() selectedDoctor: any = null;
  @Input() selectedDate: any = null;
  @Input() selectedTime = '';
  @Input() isConfirming = false;

  @Output() goBack = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();

  getDoctorFullName(doctor: any): string {
    if (!doctor) return '';
    return `Dr. ${(doctor.firstName || '').trim()} ${(doctor.lastName || '').trim()}`.trim();
  }
}
