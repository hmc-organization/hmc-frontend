import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-step-department',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './step-department.html',
})
export class StepDepartmentComponent {
  @Input() departments: any[] = [];
  @Input() departmentsError: string | null = null;
  @Input() selectedDepartment: any = null;
  @Input() doctors: any[] = [];
  @Input() doctorsError: string | null = null;
  @Input() isLoadingDoctors = false;
  @Input() selectedDoctor: any = null;

  @Output() departmentChange = new EventEmitter<any>();
  @Output() doctorSelect = new EventEmitter<any>();
  @Output() retryDepartments = new EventEmitter<void>();
  @Output() retryDoctors = new EventEmitter<void>();
  @Output() goBack = new EventEmitter<void>();
  @Output() goNext = new EventEmitter<void>();

  onDeptChange(dept: any) {
    this.departmentChange.emit(dept);
  }

  getDoctorInitials(doctor: any): string {
    if (!doctor) return 'DR';
    return (
      ((doctor.firstName?.charAt(0) || '') + (doctor.lastName?.charAt(0) || '')).toUpperCase() ||
      'DR'
    );
  }

  getDoctorFullName(doctor: any): string {
    if (!doctor) return '';
    return `Dr. ${(doctor.firstName || '').trim()} ${(doctor.lastName || '').trim()}`.trim();
  }
}
