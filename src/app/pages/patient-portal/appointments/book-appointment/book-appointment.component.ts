import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { StepTypeComponent } from './components/step-type/step-type';
import { StepDepartmentComponent } from './components/step-department/step-department';
import { StepDatetimeComponent } from './components/step-datetime/step-datetime';
import { StepSummaryComponent } from './components/step-summary/step-summary';
import { StepUrgentComponent } from './components/step-urgent/step-urgent';

import { HeaderService } from '../../../../core/services/header/header';
import {
  DepartmentService,
  AvailableDoctorDTO,
  AvailableSlotDTO,
  CreateAppointmentRequest,
} from '../../../../core/services/department/department';
import { DepartmentDTO } from '../../../../core/services/department/department.dto';

interface AppointmentDate {
  day: string;
  date: number;
  month: string;
  iso: string;
}

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [
    CommonModule,
    StepTypeComponent,
    StepDepartmentComponent,
    StepDatetimeComponent,
    StepSummaryComponent,
    StepUrgentComponent,
  ],
  templateUrl: './book-appointment.component.html',
})
export class BookAppointmentComponent implements OnInit {
  private readonly headerService = inject(HeaderService);
  private readonly departmentService = inject(DepartmentService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);

  currentStep = 0;
  selectedAppointmentType: 'scheduled' | 'urgent' | null = null;

  // URGENT CARE
  urgentSymptoms = '';
  urgentEmergency = false;
  urgentFile: File | null = null;
  urgentFileName = '';
  isUrgentSubmitting = false;
  showEmergencyModal = false;

  // SCHEDULED
  selectedDepartment: DepartmentDTO | null = null;
  selectedDoctor: AvailableDoctorDTO | null = null;
  selectedDate: AppointmentDate | null = null;
  selectedTime = '';
  reason = 'Scheduled consultation';

  departments: DepartmentDTO[] = [];
  departmentsError: string | null = null;

  doctors: AvailableDoctorDTO[] = [];
  doctorsError: string | null = null;
  isLoadingDoctors = false;

  dates: AppointmentDate[] = [];
  dateWindowStart = 0;
  timeSlots: AvailableSlotDTO[] = [];
  isLoadingSlots = false;
  slotsError: string | null = null;

  showConfirmationModal = false;
  isConfirming = false;
  confirmedAppointment: any = null;

  private readonly ALL_TIME_SLOTS = [
    '09:00',
    '09:30',
    '10:00',
    '10:30',
    '11:00',
    '11:30',
    '14:00',
    '14:30',
    '15:00',
    '15:30',
    '16:00',
    '16:30',
  ];

  ngOnInit(): void {
    this.headerService.setHeader(
      'Book Appointment',
      'AI evaluates your symptoms to prioritize care',
    );
    this.generateDates();
    this.loadDepartments();
  }

  private generateDates(): void {
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const today = new Date();
    const result: AppointmentDate[] = [];
    let added = 0;
    let offset = 1;

    while (added < 15) {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(today.getDate() + offset);
      offset++;
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      result.push({
        day: days[date.getDay()],
        date: date.getDate(),
        month: months[date.getMonth()],
        iso: `${year}-${month}-${day}`,
      });
      added++;
    }
    this.dates = result;
  }

  get visibleDates(): AppointmentDate[] {
    return this.dates.slice(this.dateWindowStart, this.dateWindowStart + 7);
  }
  get canMoveDateWindowBack(): boolean {
    return this.dateWindowStart > 0;
  }
  get canMoveDateWindowForward(): boolean {
    return this.dateWindowStart + 7 < this.dates.length;
  }

  moveDateWindow(direction: -1 | 1): void {
    this.dateWindowStart = Math.min(
      Math.max(0, this.dates.length - 7),
      Math.max(0, this.dateWindowStart + direction * 7),
    );
  }

  loadDepartments(): void {
    this.departmentsError = null;
    this.departmentService.getAvailableDepartmentsForBooking().subscribe({
      next: (data) => {
        this.departments = data ?? [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.departmentsError = `Erreur ${err?.status ?? ''}`.trim();
        this.cdr.detectChanges();
      },
    });
  }

  loadDoctorsForDepartment(departmentId: number): void {
    this.doctorsError = null;
    this.doctors = [];
    this.isLoadingDoctors = true;
    this.cdr.detectChanges();
    this.departmentService.getAvailableDoctorsByDepartment(departmentId).subscribe({
      next: (data) => {
        this.doctors = data ?? [];
        this.isLoadingDoctors = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.doctorsError = `Erreur ${err.status}`;
        this.isLoadingDoctors = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadAvailableSlots(doctorId: number, dateIso: string): void {
    this.isLoadingSlots = true;
    this.slotsError = null;
    this.timeSlots = [];
    this.selectedTime = '';
    this.departmentService.getAvailableSlots(doctorId, dateIso).subscribe({
      next: (data) => {
        const availabilityMap = new Map(
          (data as AvailableSlotDTO[]).map((s) => [s.time.substring(0, 5), s.available]),
        );
        this.timeSlots = this.ALL_TIME_SLOTS.map((time) => ({
          time,
          available: availabilityMap.get(time) ?? false,
        }));
        this.isLoadingSlots = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.slotsError = `Erreur ${err.status}`;
        this.isLoadingSlots = false;
        this.cdr.detectChanges();
      },
    });
  }

  selectAppointment(type: 'scheduled' | 'urgent'): void {
    this.selectedAppointmentType = type;
    if (type === 'scheduled') {
      this.currentStep = 1;
      this.selectedDepartment = null;
      this.selectedDoctor = null;
      this.selectedDate = null;
      this.selectedTime = '';
      this.doctors = [];
      this.isLoadingDoctors = false;
      this.timeSlots = [];
      this.dateWindowStart = 0;
      this.cdr.detectChanges();
    } else {
      this.currentStep = 4;
      this.urgentSymptoms = '';
      this.urgentEmergency = false;
      this.urgentFile = null;
      this.urgentFileName = '';
      this.isUrgentSubmitting = false;
      this.showEmergencyModal = false;
      this.cdr.detectChanges();
    }
  }

  onDepartmentChange(dept: DepartmentDTO | null): void {
    this.selectedDepartment = dept;
    this.selectedDoctor = null;
    this.selectedDate = null;
    this.selectedTime = '';
    this.timeSlots = [];
    this.doctors = [];
    if (dept?.id) this.loadDoctorsForDepartment(dept.id);
    else this.isLoadingDoctors = false;
    this.cdr.detectChanges();
  }

  selectDoctor(doctor: AvailableDoctorDTO): void {
    this.selectedDoctor = doctor;
    this.selectedDate = null;
    this.selectedTime = '';
    this.timeSlots = [];
    this.cdr.detectChanges();
  }

  selectDate(date: AppointmentDate): void {
    this.selectedDate = date;
    this.selectedTime = '';
    this.timeSlots = [];
    this.slotsError = null;
    if (this.selectedDoctor?.id) this.loadAvailableSlots(this.selectedDoctor.id, date.iso);
    this.cdr.detectChanges();
  }

  selectTime(slot: AvailableSlotDTO): void {
    if (!slot.available) return;
    this.selectedTime = slot.time;
    this.cdr.detectChanges();
  }

  goBack(): void {
    if (this.currentStep === 1 || this.currentStep === 4) {
      this.currentStep = 0;
      this.selectedAppointmentType = null;
    } else if (this.currentStep === 2) this.currentStep = 1;
    else if (this.currentStep === 3) this.currentStep = 2;
    this.cdr.detectChanges();
  }

  goToDateTime(): void {
    this.dateWindowStart = 0;
    this.currentStep = 2;
    this.cdr.detectChanges();
  }
  goToSummary(): void {
    this.currentStep = 3;
    this.cdr.detectChanges();
  }

  confirmBooking(): void {
    if (
      !this.selectedDepartment ||
      !this.selectedDoctor ||
      !this.selectedDate ||
      !this.selectedTime ||
      this.isConfirming
    )
      return;
    this.isConfirming = true;
    const timeShort = this.selectedTime.substring(0, 5);
    const payload: CreateAppointmentRequest = {
      departmentId: this.selectedDepartment.id,
      doctorId: this.selectedDoctor.id,
      appointmentDate: this.selectedDate.iso,
      appointmentTime: `${timeShort}:00`,
      reason: this.reason,
    };

    this.departmentService.createAppointment(payload).subscribe({
      next: (response) => {
        this.confirmedAppointment = {
          doctor: `Dr. ${this.selectedDoctor?.firstName} ${this.selectedDoctor?.lastName}`,
          specialty: this.selectedDepartment?.name ?? '',
          date: `${this.selectedDate!.day} ${this.selectedDate!.date} ${this.selectedDate!.month}`,
          time: timeShort,
          location: 'HMC — Main Building',
        };
        this.isConfirming = false;
        this.showConfirmationModal = true;
        this.currentStep = 0;
        this.selectedAppointmentType = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isConfirming = false;
        this.cdr.detectChanges();
        alert(`Erreur ${err?.status ?? ''}`);
      },
    });
  }

  closeModal(): void {
    this.showConfirmationModal = false;
    this.cdr.detectChanges();
  }
  viewAppointment(): void {
    this.showConfirmationModal = false;
    this.router.navigate(['/patient/appointments']);
  }

  toggleEmergency(): void {
    this.urgentEmergency = !this.urgentEmergency;
    if (!this.urgentEmergency) this.showEmergencyModal = false;
    this.cdr.detectChanges();
  }
  cancelEmergencySelection(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.urgentEmergency = false;
    this.showEmergencyModal = false;
    this.cdr.detectChanges();
  }

  onUrgentFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      this.urgentFile = null;
      this.urgentFileName = '';
      return;
    }
    const file = input.files[0];
    if (
      file.size > 10 * 1024 * 1024 ||
      !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)
    ) {
      alert('Invalid file.');
      input.value = '';
      this.urgentFile = null;
      this.urgentFileName = '';
      return;
    }
    this.urgentFile = file;
    this.urgentFileName = file.name;
    this.cdr.detectChanges();
  }

  alertHospitalAndSubmit(): void {
    if (!this.urgentEmergency || !this.urgentSymptoms.trim() || this.isUrgentSubmitting) return;
    this.isUrgentSubmitting = true;
    this.showEmergencyModal = false;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.isUrgentSubmitting = false;
      this.showEmergencyModal = true;
      this.cdr.detectChanges();
    }, 1500);
  }

  closeEmergencyModal(): void {
    this.showEmergencyModal = false;
    this.currentStep = 0;
    this.selectedAppointmentType = null;
    this.cdr.detectChanges();
  }
}
