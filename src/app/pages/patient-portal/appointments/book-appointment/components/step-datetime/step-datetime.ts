import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step-datetime',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-datetime.html',
})
export class StepDatetimeComponent {
  @Input() selectedDoctor: any = null;
  @Input() selectedDepartment: any = null;
  @Input() dates: any[] = [];
  @Input() visibleDates: any[] = [];
  @Input() selectedDate: any = null;
  @Input() timeSlots: any[] = [];
  @Input() selectedTime = '';
  @Input() slotsError: string | null = null;
  @Input() canMoveBack = false;
  @Input() canMoveForward = false;

  @Output() moveWindow = new EventEmitter<-1 | 1>();
  @Output() dateSelect = new EventEmitter<any>();
  @Output() timeSelect = new EventEmitter<any>();
  @Output() retrySlots = new EventEmitter<void>();
  @Output() goBack = new EventEmitter<void>();
  @Output() goNext = new EventEmitter<void>();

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

  getSlotClasses(slot: any): string {
    if (!slot.available)
      return `border-[#e5eaf0] dark:border-slate-800 bg-[#f4f7fb] dark:bg-slate-900 text-[#c5cfdb] dark:text-slate-600 cursor-not-allowed line-through`;
    if (this.selectedTime === slot.time)
      return `border-[#0ea5e9] bg-[#e7f7ff] dark:bg-sky-500/10 text-[#0284c7] dark:text-sky-400 cursor-pointer`;
    return `border-[#d7e2ed] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#9fcfe7] cursor-pointer`;
  }
}
