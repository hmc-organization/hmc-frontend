import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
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

interface AppointmentDate {
  day: string;
  date: number;
  month: string;
  iso: string;
}

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './book-appointment.component.html',
})
export class BookAppointmentComponent implements OnInit {
  // ==============================
  // Services
  // ==============================

  private headerService = inject(HeaderService);
  private departmentService = inject(DepartmentService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  // ==============================
  // Icons
  // ==============================

  readonly sunIcon = Sun;
  readonly moonIcon = Moon;
  readonly calendarIcon = CalendarDays;
  readonly alertIcon = TriangleAlert;
  readonly arrowRightIcon = ArrowRight;
  readonly previousIcon = ChevronLeft;
  readonly nextIcon = ChevronRight;
  readonly loaderIcon = LoaderCircle;

  // ==============================
  // State
  // ==============================

  currentStep = 0;
  selectedAppointmentType: 'scheduled' | 'urgent' | null = null;

  readonly currentYear = new Date().getFullYear();

  selectedDepartment: DepartmentDTO | null = null;
  selectedDoctor: AvailableDoctorDTO | null = null;

  selectedDate: AppointmentDate | null = null;
  selectedTime = '';

  reason = 'Scheduled consultation'; // ✅ AJOUTÉ - requis par le backend

  // ==============================
  // Departments & Doctors
  // ==============================

  departments: DepartmentDTO[] = [];
  departmentsError: string | null = null;

  doctors: AvailableDoctorDTO[] = [];
  doctorsError: string | null = null;
  isLoadingDoctors = false;

  // ==============================
  // Slots
  // ==============================

  dates: AppointmentDate[] = [];
  dateWindowStart = 0;
  timeSlots: AvailableSlotDTO[] = [];
  isLoadingSlots = false;
  slotsError: string | null = null;

  // ==============================
  // Modal de confirmation
  // ==============================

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

  // ==============================
  // ✅ Créneaux EXACTS du backend (WORKING_SLOTS)
  // ==============================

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

  // ==============================
  // Dark mode
  // ==============================

  get isDark(): boolean {
    return document.documentElement.classList.contains('dark');
  }

  toggleDarkMode(): void {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }

  // ==============================
  // Helpers
  // ==============================

  getDoctorInitials(doctor: AvailableDoctorDTO | null): string {
    if (!doctor) return 'DR';
    const first = doctor.firstName?.[0] ?? '';
    const last = doctor.lastName?.[0] ?? '';
    return (first + last).toUpperCase() || 'DR';
  }

  getDoctorFullName(doctor: AvailableDoctorDTO | null): string {
    if (!doctor) return '';
    return `Dr. ${doctor.firstName ?? ''} ${doctor.lastName ?? ''}`.trim();
  }

  getSlotClasses(slot: AvailableSlotDTO): string {
    if (!slot.available) {
      return 'border-[#e5eaf0] dark:border-slate-800 bg-[#f4f7fb] dark:bg-slate-900 text-[#c5cfdb] dark:text-slate-600 cursor-not-allowed line-through';
    }
    if (this.selectedTime === slot.time) {
      return 'border-[#0ea5e9] bg-[#e7f7ff] dark:bg-sky-500/10 text-[#0284c7] dark:text-sky-400 cursor-pointer';
    }
    return 'border-[#d7e2ed] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#334155] dark:text-slate-200 hover:border-[#9fcfe7] cursor-pointer';
  }

  get hasAvailableSlots(): boolean {
    return this.timeSlots.some((slot) => slot.available);
  }

  // ==============================
  // Générer les 15 prochains jours ouvrés, à partir de demain (hors week-end)
  // ==============================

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
    let offset = 1; // commence à demain, jamais aujourd'hui

    while (added < 15) {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      offset++;

      // ✅ Sauter samedi (6) et dimanche (0)
      if (d.getDay() === 0 || d.getDay() === 6) continue;

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const iso = `${year}-${month}-${day}`;

      result.push({
        day: days[d.getDay()],
        date: d.getDate(),
        month: months[d.getMonth()],
        iso,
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
    const lastWindowStart = Math.max(0, this.dates.length - 7);
    this.dateWindowStart = Math.min(
      lastWindowStart,
      Math.max(0, this.dateWindowStart + direction * 7),
    );
  }

  // ==============================
  // Fusionner les créneaux backend avec tous les créneaux possibles
  // ==============================

  private mergeSlotsWithAll(backendSlots: AvailableSlotDTO[]): AvailableSlotDTO[] {
    const availabilityMap = new Map<string, boolean>();

    for (const s of backendSlots) {
      const key = s.time.substring(0, 5); // "09:00:00" → "09:00"
      availabilityMap.set(key, s.available);
    }

    return this.ALL_TIME_SLOTS.map((time) => ({
      time,
      available: availabilityMap.get(time) ?? false,
    }));
  }

  // ==============================
  // Lifecycle
  // ==============================

  ngOnInit(): void {
    this.headerService.setHeader(
      'Book Appointment',
      'AI evaluates your symptoms to prioritize care',
    );

    this.generateDates();
    this.loadDepartments();
  }

  // ==============================
  // Charger les départements
  // ==============================

  loadDepartments(): void {
    this.departmentsError = null;
    this.cdr.detectChanges();

    this.departmentService.getAvailableDepartmentsForBooking().subscribe({
      next: (data) => {
        this.departments = data ?? [];
        console.log('✅ Departments loaded:', this.departments);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur chargement départements:', err);
        this.departmentsError = `Erreur ${err.status}`;
        this.cdr.detectChanges();
      },
    });
  }

  // ==============================
  // Charger les doctors
  // ==============================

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

  // ==============================
  // Charger les créneaux
  // ==============================

  loadAvailableSlots(doctorId: number, dateIso: string): void {
    this.isLoadingSlots = true;
    this.slotsError = null;
    this.timeSlots = [];
    this.selectedTime = '';
    this.cdr.detectChanges();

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

  // ==============================
  // Actions
  // ==============================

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
    }

    this.cdr.detectChanges();
  }

  onDepartmentChange(dept: DepartmentDTO): void {
    this.selectedDepartment = dept;
    this.selectedDoctor = null;
    this.selectedDate = null;
    this.selectedTime = '';
    this.timeSlots = [];

    if (dept?.id) {
      this.loadDoctorsForDepartment(dept.id);
    } else {
      this.doctors = [];
      this.isLoadingDoctors = false;
    }

    this.cdr.detectChanges();
  }

  selectDoctor(doctor: AvailableDoctorDTO): void {
    this.selectedDoctor = doctor;
    this.selectedDate = null;
    this.selectedTime = '';
    this.timeSlots = [];
    this.cdr.detectChanges();
  }

  canGoToDateTime(): boolean {
    return !!this.selectedDepartment && !!this.selectedDoctor;
  }

  goToDateTime(): void {
    if (!this.canGoToDateTime()) return;
    this.dateWindowStart = 0;
    this.currentStep = 2;
    this.cdr.detectChanges();
  }

  selectDate(date: AppointmentDate): void {
    this.selectedDate = date;
    this.selectedTime = '';
    this.timeSlots = [];

    if (this.selectedDoctor?.id) {
      this.loadAvailableSlots(this.selectedDoctor.id, date.iso);
    }

    this.cdr.detectChanges();
  }

  selectTime(slot: AvailableSlotDTO): void {
    if (!slot.available) return;
    this.selectedTime = slot.time;
    this.cdr.detectChanges();
  }

  goToSummary(): void {
    if (!this.selectedDate || !this.selectedTime) return;
    this.currentStep = 3;
    this.cdr.detectChanges();
  }

  goBack(): void {
    if (this.currentStep === 1) this.currentStep = 0;
    else if (this.currentStep === 2) this.currentStep = 1;
    else if (this.currentStep === 3) this.currentStep = 2;

    this.cdr.detectChanges();
  }

  canGoToSummary(): boolean {
    return !!this.selectedDate && !!this.selectedTime;
  }

  // ==============================
  // ✅ Confirmer le rendez-vous — VERSION FINALE
  // ==============================

  confirmBooking(): void {
    // Vérification des sélections
    if (
      !this.selectedDepartment ||
      !this.selectedDoctor ||
      !this.selectedDate ||
      !this.selectedTime
    ) {
      return;
    }

    this.isConfirming = true;
    this.cdr.detectChanges();

    // ✅ Format LocalTime : "14:00" → "14:00:00"
    const timeShort = this.selectedTime.substring(0, 5); // "14:00"
    const timeFull = `${timeShort}:00`; // "14:00:00"

    const payload: CreateAppointmentRequest = {
      departmentId: this.selectedDepartment.id,
      doctorId: this.selectedDoctor.id,
      appointmentDate: this.selectedDate.iso, // "2026-09-28"
      appointmentTime: timeFull, // "14:00:00"
      reason: this.reason.trim() || 'Scheduled consultation', // ✅ REQUIS
    };

    console.log('📤 Sending appointment payload:', JSON.stringify(payload, null, 2));

    this.departmentService.createAppointment(payload).subscribe({
      next: (response) => {
        console.log('✅ Appointment created:', response);

        this.appointmentReference = response?.reference ?? 'APT-' + Date.now();

        this.confirmedAppointment = {
          doctor: this.getDoctorFullName(this.selectedDoctor),
          specialty: this.selectedDepartment?.name ?? '',
          date: `${this.selectedDate!.day} ${this.selectedDate!.date} ${this.selectedDate!.month}`,
          time: timeShort,
          location: 'HMC — Main Building',
        };

        this.isConfirming = false;
        this.showConfirmationModal = true;

        // ✅ Empêche un re-submit du même créneau via le bouton "Back"
        this.resetBookingSelection();

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur création RDV:', err);

        // ✅ Afficher le VRAI message d'erreur du backend
        const backendMessage =
          err?.error?.message ||
          err?.error?.error ||
          (typeof err?.error === 'string' ? err.error : null) ||
          err?.message ||
          'Erreur inconnue';

        console.error('❌ Message backend:', backendMessage);

        this.isConfirming = false;
        this.cdr.detectChanges();

        alert(`❌ Erreur ${err.status} : ${backendMessage}`);
      },
    });
  }

  // ==============================
  // Modal actions
  // ==============================

  closeModal(): void {
    this.showConfirmationModal = false;
    this.cdr.detectChanges();
  }

  viewAppointment(): void {
    this.showConfirmationModal = false;
    this.router.navigate(['/patient/appointments']);
  }

  // ==============================
  // ✅ Reset après une réservation réussie
  // ==============================
  // Le créneau vient d'être réservé côté backend : on vide la sélection
  // et on revient à l'étape 0 pour éviter qu'un "Back" derrière le modal
  // ne renvoie le même département/date/heure (=> 409 au second clic).
  private resetBookingSelection(): void {
    this.currentStep = 0;
    this.selectedAppointmentType = null;
    this.selectedDepartment = null;
    this.selectedDoctor = null;
    this.selectedDate = null;
    this.selectedTime = '';
    this.reason = 'Scheduled consultation';
    this.dates = [];
    this.timeSlots = [];
  }
}
