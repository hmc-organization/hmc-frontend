import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  LucideAngularModule,
  Sun,
  Moon,
  CalendarDays,
  TriangleAlert,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from 'lucide-angular';

import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

import { HeaderService } from '../../../../core/services/header/header';

import {
  DepartmentService,
  AvailableDoctorDTO,
  AvailableSlotDTO,
  CreateAppointmentRequest,
} from '../../../../core/services/department/department';

import { DepartmentDTO } from '../../../../core/services/department/department.dto';

/* ============================================================
   INTERFACES
   ============================================================ */

interface AppointmentDate {
  day: string;
  date: number;
  month: string;
  iso: string;
}

/* ============================================================
   COMPONENT
   ============================================================ */

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './book-appointment.component.html',
})
export class BookAppointmentComponent implements OnInit {
  /* ==========================================================
     SERVICES
     ========================================================== */

  private readonly headerService = inject(HeaderService);
  private readonly departmentService = inject(DepartmentService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);

  /* ==========================================================
     ICONS
     ========================================================== */

  readonly sunIcon = Sun;
  readonly moonIcon = Moon;
  readonly calendarIcon = CalendarDays;
  readonly alertIcon = TriangleAlert;
  readonly alertTriangleIcon = TriangleAlert;
  readonly arrowRightIcon = ArrowRight;
  readonly arrowLeftIcon = ArrowLeft;
  readonly chevronLeftIcon = ChevronLeft;
  readonly previousIcon = ChevronLeft;
  readonly nextIcon = ChevronRight;
  readonly loaderIcon = LoaderCircle;

  /* ==========================================================
     GENERAL
     ========================================================== */

  readonly currentYear = new Date().getFullYear();
  currentStep = 0;
  selectedAppointmentType: 'scheduled' | 'urgent' | null = null;

  /* ==========================================================
     URGENT CARE
     ========================================================== */

  urgentSymptoms = '';
  urgentEmergency = false;
  urgentFile: File | null = null;
  urgentFileName = '';
  isUrgentSubmitting = false;
  showEmergencyModal = false;

  /* ==========================================================
     SCHEDULED APPOINTMENT
     ========================================================== */

  selectedDepartment: DepartmentDTO | null = null;
  selectedDoctor: AvailableDoctorDTO | null = null;
  selectedDate: AppointmentDate | null = null;
  selectedTime = '';
  reason = 'Scheduled consultation';

  /* ==========================================================
     DEPARTMENTS
     ========================================================== */

  departments: DepartmentDTO[] = [];
  departmentsError: string | null = null;

  /* ==========================================================
     DOCTORS
     ========================================================== */

  doctors: AvailableDoctorDTO[] = [];
  doctorsError: string | null = null;
  isLoadingDoctors = false;

  /* ==========================================================
     DATES / SLOTS
     ========================================================== */

  dates: AppointmentDate[] = [];
  dateWindowStart = 0;
  timeSlots: AvailableSlotDTO[] = [];
  isLoadingSlots = false;
  slotsError: string | null = null;

  /* ==========================================================
     CONFIRMATION MODAL
     ========================================================== */

  showConfirmationModal = false;
  isConfirming = false;
  appointmentReference = '';
  confirmedAppointment: {
    doctor: string;
    specialty: string;
    date: string;
    time: string;
    location: string;
  } | null = null;

  /* ==========================================================
     DEFAULT TIME SLOTS
     ========================================================== */

  private readonly ALL_TIME_SLOTS: string[] = [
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

  /* ==========================================================
     DARK MODE
     ========================================================== */

  get isDark(): boolean {
    return document.documentElement.classList.contains('dark');
  }

  toggleDarkMode(): void {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }

  /* ==========================================================
     DOCTOR HELPERS
     ========================================================== */

  getDoctorInitials(doctor: AvailableDoctorDTO | null): string {
    if (!doctor) return 'DR';
    const first = doctor.firstName?.charAt(0) ?? '';
    const last = doctor.lastName?.charAt(0) ?? '';
    return (first + last).toUpperCase() || 'DR';
  }

  getDoctorFullName(doctor: AvailableDoctorDTO | null): string {
    if (!doctor) return '';
    const firstName = doctor.firstName?.trim() ?? '';
    const lastName = doctor.lastName?.trim() ?? '';
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName ? `Dr. ${fullName}` : 'Dr.';
  }

  /* ==========================================================
     SLOT CSS
     ========================================================== */

  getSlotClasses(slot: AvailableSlotDTO): string {
    if (!slot.available) {
      return `border-[#e5eaf0] dark:border-slate-800 bg-[#f4f7fb] dark:bg-slate-900 text-[#c5cfdb] dark:text-slate-600 cursor-not-allowed line-through`;
    }
    if (this.selectedTime === slot.time) {
      return `border-[#0ea5e9] bg-[#e7f7ff] dark:bg-sky-500/10 text-[#0284c7] dark:text-sky-400 cursor-pointer`;
    }
    return `border-[#d7e2ed] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#9fcfe7] cursor-pointer`;
  }

  get hasAvailableSlots(): boolean {
    return this.timeSlots.some((slot) => slot.available);
  }

  /* ==========================================================
     GENERATE DATES (15 business days)
     ========================================================== */

  private generateDates(): void {
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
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
      const iso = `${year}-${month}-${day}`;

      result.push({
        day: days[date.getDay()],
        date: date.getDate(),
        month: months[date.getMonth()],
        iso,
      });
      added++;
    }

    this.dates = result;
  }

  /* ==========================================================
     DATE WINDOW (7 at a time)
     ========================================================== */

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
    const lastWindowStart = Math.max(0, this.dates.length - 7);
    this.dateWindowStart = Math.min(
      lastWindowStart,
      Math.max(0, this.dateWindowStart + direction * 7),
    );
  }

  /* ==========================================================
     MERGE SLOTS
     ========================================================== */

  private mergeSlotsWithAll(backendSlots: AvailableSlotDTO[]): AvailableSlotDTO[] {
    const availabilityMap = new Map<string, boolean>();

    for (const slot of backendSlots) {
      const key = slot.time.substring(0, 5);
      availabilityMap.set(key, slot.available);
    }

    return this.ALL_TIME_SLOTS.map((time) => ({
      time,
      available: availabilityMap.get(time) ?? false,
    }));
  }

  /* ==========================================================
     INIT
     ========================================================== */

  ngOnInit(): void {
    this.headerService.setHeader(
      'Book Appointment',
      'AI evaluates your symptoms to prioritize care',
    );
    this.generateDates();
    this.loadDepartments();
  }

  /* ==========================================================
     LOAD DEPARTMENTS
     ========================================================== */

  loadDepartments(): void {
    this.departmentsError = null;
    this.departmentService.getAvailableDepartmentsForBooking().subscribe({
      next: (data) => {
        this.departments = data ?? [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur chargement départements:', err);
        this.departmentsError = `Erreur ${err?.status ?? ''}`.trim();
        this.cdr.detectChanges();
      },
    });
  }

  /* ==========================================================
     LOAD DOCTORS
     ========================================================== */

  loadDoctorsForDepartment(departmentId: number): void {
    this.doctorsError = null;
    this.doctors = [];
    this.isLoadingDoctors = true;
    this.cdr.detectChanges();

    this.departmentService.getAvailableDoctorsByDepartment(departmentId).subscribe({
      next: (data) => {
        this.doctors = data ?? [];
        this.isLoadingDoctors = false;
        console.log('✅ Doctors loaded:', this.doctors);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur chargement doctors:', err);
        this.doctorsError = `Erreur ${err.status}`;
        this.isLoadingDoctors = false;
        this.cdr.detectChanges();
      },
    });
  }

  /* ==========================================================
     LOAD AVAILABLE SLOTS
     ========================================================== */

  loadAvailableSlots(doctorId: number, dateIso: string): void {
    this.isLoadingSlots = true;
    this.slotsError = null;
    this.timeSlots = [];
    this.selectedTime = '';

    this.departmentService.getAvailableSlots(doctorId, dateIso).subscribe({
      next: (data) => {
        this.timeSlots = this.mergeSlotsWithAll(Array.isArray(data) ? data : []);
        this.isLoadingSlots = false;
        console.log('✅ Slots loaded (merged):', this.timeSlots);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur chargement slots:', err);
        this.slotsError = `Erreur ${err.status}`;
        this.isLoadingSlots = false;
        this.cdr.detectChanges();
      },
    });
  }

  /* ==========================================================
     SELECT APPOINTMENT TYPE
     ========================================================== */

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
      this.generateDates();
      this.cdr.detectChanges();
      return;
    }

    if (type === 'urgent') {
      this.openUrgentCare();
      return;
    }
  }

  /* ==========================================================
     DEPARTMENT CHANGE
     ========================================================== */

  onDepartmentChange(dept: DepartmentDTO | null): void {
    this.selectedDepartment = dept;
    this.selectedDoctor = null;
    this.selectedDate = null;
    this.selectedTime = '';
    this.timeSlots = [];
    this.doctors = [];

    if (dept?.id) {
      this.loadDoctorsForDepartment(dept.id);
    } else {
      this.doctors = [];
      this.isLoadingDoctors = false;
    }

    this.cdr.detectChanges();
  }

  /* ==========================================================
     SELECT DOCTOR
     ========================================================== */

  selectDoctor(doctor: AvailableDoctorDTO): void {
    this.selectedDoctor = doctor;
    this.selectedDate = null;
    this.selectedTime = '';
    this.timeSlots = [];
    this.cdr.detectChanges();
  }

  /* ==========================================================
     STEP 1 → STEP 2
     ========================================================== */

  canGoToDateTime(): boolean {
    return !!this.selectedDepartment && !!this.selectedDoctor;
  }

  goToDateTime(): void {
    if (!this.canGoToDateTime()) return;
    this.dateWindowStart = 0;
    this.currentStep = 2;
    this.cdr.detectChanges();
  }

  /* ==========================================================
     SELECT DATE
     ========================================================== */

  selectDate(date: AppointmentDate): void {
    this.selectedDate = date;
    this.selectedTime = '';
    this.timeSlots = [];
    this.slotsError = null;

    if (this.selectedDoctor?.id) {
      this.loadAvailableSlots(this.selectedDoctor.id, date.iso);
    }

    this.cdr.detectChanges();
  }

  /* ==========================================================
     SELECT TIME
     ========================================================== */

  selectTime(slot: AvailableSlotDTO): void {
    if (!slot.available) return;
    this.selectedTime = slot.time;
    this.cdr.detectChanges();
  }

  /* ==========================================================
     STEP 2 → STEP 3
     ========================================================== */

  canGoToSummary(): boolean {
    return !!this.selectedDate && !!this.selectedTime;
  }

  goToSummary(): void {
    if (!this.canGoToSummary()) return;
    this.currentStep = 3;
    this.cdr.detectChanges();
  }

  /* ==========================================================
     BACK
     ========================================================== */

  goBack(): void {
    if (this.currentStep === 1) this.currentStep = 0;
    else if (this.currentStep === 2) this.currentStep = 1;
    else if (this.currentStep === 3) this.currentStep = 2;
    else if (this.currentStep === 4) {
      this.goBackFromUrgentCare();
      return;
    }
    this.cdr.detectChanges();
  }

  /* ==========================================================
     CREATE NORMAL APPOINTMENT
     ========================================================== */

  confirmBooking(): void {
    if (
      !this.selectedDepartment ||
      !this.selectedDoctor ||
      !this.selectedDate ||
      !this.selectedTime
    ) {
      return;
    }

    if (this.isConfirming) return;

    this.isConfirming = true;

    const timeShort = this.selectedTime.substring(0, 5);
    const timeFull = `${timeShort}:00`;

    const payload: CreateAppointmentRequest = {
      departmentId: this.selectedDepartment.id,
      doctorId: this.selectedDoctor.id,
      appointmentDate: this.selectedDate.iso,
      appointmentTime: timeFull,
      reason: this.reason.trim() || 'Scheduled consultation',
    };

    this.departmentService.createAppointment(payload).subscribe({
      next: (response) => {
        this.appointmentReference = response?.reference ?? `APT-${Date.now()}`;
        this.confirmedAppointment = {
          doctor: this.getDoctorFullName(this.selectedDoctor),
          specialty: this.selectedDepartment?.name ?? '',
          date: `${this.selectedDate!.day} ${this.selectedDate!.date} ${this.selectedDate!.month}`,
          time: timeShort,
          location: 'HMC — Main Building',
        };
        this.isConfirming = false;
        this.showConfirmationModal = true;
        this.resetBookingSelection();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur création rendez-vous:', err);
        const backendMessage =
          err?.error?.message ||
          err?.error?.error ||
          (typeof err?.error === 'string' ? err.error : null) ||
          err?.message ||
          'Erreur inconnue';
        this.isConfirming = false;
        this.cdr.detectChanges();
        alert(`Erreur ${err?.status ?? ''} : ${backendMessage}`);
      },
    });
  }

  /* ==========================================================
     NORMAL MODAL
     ========================================================== */

  closeModal(): void {
    this.showConfirmationModal = false;
    this.cdr.detectChanges();
  }

  viewAppointment(): void {
    this.showConfirmationModal = false;
    this.router.navigate(['/patient/appointments']);
  }

  /* ==========================================================
     RESET NORMAL BOOKING
     ========================================================== */

  private resetBookingSelection(): void {
    this.currentStep = 0;
    this.selectedAppointmentType = null;
    this.selectedDepartment = null;
    this.selectedDoctor = null;
    this.selectedDate = null;
    this.selectedTime = '';
    this.reason = 'Scheduled consultation';
    this.doctors = [];
    this.timeSlots = [];
    this.slotsError = null;
    this.doctorsError = null;
  }

  /* ==========================================================
     OPEN URGENT CARE
     ========================================================== */

  openUrgentCare(): void {
    this.currentStep = 4;
    this.selectedAppointmentType = 'urgent';
    this.urgentSymptoms = '';
    this.urgentEmergency = false;
    this.urgentFile = null;
    this.urgentFileName = '';
    this.isUrgentSubmitting = false;
    this.showEmergencyModal = false;
    this.cdr.detectChanges();
  }

  /* ==========================================================
     BACK FROM URGENT CARE
     ========================================================== */

  goBackFromUrgentCare(): void {
    this.currentStep = 0;
    this.selectedAppointmentType = null;
    this.showEmergencyModal = false;
    this.urgentSymptoms = '';
    this.urgentEmergency = false;
    this.urgentFile = null;
    this.urgentFileName = '';
    this.isUrgentSubmitting = false;
    this.cdr.detectChanges();
  }

  /* ==========================================================
     EMERGENCY CHECKBOX
     ========================================================== */

  onEmergencyChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    this.urgentEmergency = checkbox.checked;
    if (!this.urgentEmergency) {
      this.showEmergencyModal = false;
    }
    this.cdr.detectChanges();
  }

  /* ==========================================================
     CANCEL EMERGENCY SELECTION
     ========================================================== */

  cancelEmergencySelection(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.urgentEmergency = false;
    this.showEmergencyModal = false;
    this.cdr.detectChanges();
  }

  /* ==========================================================
     FILE UPLOAD
     ========================================================== */

  onUrgentFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      this.urgentFile = null;
      this.urgentFileName = '';
      return;
    }

    const file = input.files[0];
    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      alert('The file must be smaller than 10 MB.');
      input.value = '';
      this.urgentFile = null;
      this.urgentFileName = '';
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];

    if (!allowedTypes.includes(file.type)) {
      alert('Only PDF, JPG or PNG files are allowed.');
      input.value = '';
      this.urgentFile = null;
      this.urgentFileName = '';
      return;
    }

    this.urgentFile = file;
    this.urgentFileName = file.name;
    this.cdr.detectChanges();
  }

  /* ==========================================================
     ALERT HOSPITAL & SUBMIT
     ========================================================== */

  alertHospitalAndSubmit(): void {
    if (!this.urgentEmergency) return;
    if (!this.urgentSymptoms.trim()) return;
    if (this.isUrgentSubmitting) return;

    this.isUrgentSubmitting = true;
    this.showEmergencyModal = false;
    this.cdr.detectChanges();

    const urgentCase = {
      symptoms: this.urgentSymptoms.trim(),
      emergency: true,
      file: this.urgentFile,
    };

    console.log('Urgent Care Case:', urgentCase);

    setTimeout(() => {
      this.isUrgentSubmitting = false;
      this.showEmergencyModal = true;
      this.cdr.detectChanges();
    }, 1500);
  }

  /* ==========================================================
     CLOSE EMERGENCY MODAL
     ========================================================== */

  closeEmergencyModal(): void {
    this.showEmergencyModal = false;
    this.urgentSymptoms = '';
    this.urgentEmergency = false;
    this.urgentFile = null;
    this.urgentFileName = '';
    this.isUrgentSubmitting = false;
    this.currentStep = 0;
    this.selectedAppointmentType = null;
    this.cdr.detectChanges();
  }

  canSubmitEmergency(): boolean {
    return (
      this.urgentEmergency &&
      this.urgentSymptoms.trim().length > 0 &&
      !this.isUrgentSubmitting
    );
  }
}
