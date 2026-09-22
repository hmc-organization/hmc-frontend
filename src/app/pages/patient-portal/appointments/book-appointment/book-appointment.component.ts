import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';   // ✅ AJOUT 1
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  LucideAngularModule,
  Sun,
  Moon,
  CalendarDays,
  AlertTriangle,
  ArrowRight,
  Loader2,
} from 'lucide-angular';

import { HeaderService } from '../../../../core/services/header/header';
import { DepartmentService } from '../../../../core/services/department/department';
import { DepartmentDTO } from '../../../../core/services/department/department.dto';

interface Doctor {
  id: number;
  initials: string;
  name: string;
  specialty: string;
  experience?: string;
  badge?: string;
  badgeClass?: string;
}

interface AppointmentDate {
  day: string;
  date: number;
  month: string;
}

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './book-appointment.component.html',
})
export class BookAppointmentComponent implements OnInit {

  private headerService = inject(HeaderService);
  private departmentService = inject(DepartmentService);
  private cdr = inject(ChangeDetectorRef);   // ✅ AJOUT 2

  // Icons
  readonly sunIcon = Sun;
  readonly moonIcon = Moon;
  readonly calendarIcon = CalendarDays;
  readonly alertIcon = AlertTriangle;
  readonly arrowRightIcon = ArrowRight;
  readonly loaderIcon = Loader2;

  // ==============================
  // State
  // ==============================

  currentStep = 0;

  selectedAppointmentType: 'scheduled' | 'urgent' | null = null;

  selectedDepartment: DepartmentDTO | null = null;
  selectedDoctor: Doctor | null = null;

  selectedDate: AppointmentDate | null = null;
  selectedTime = '';

  // ==============================
  // Departments (depuis le backend)
  // ==============================

  departments: DepartmentDTO[] = [];
  isLoadingDepartments = false;
  departmentsError: string | null = null;

  // ==============================
  // Doctors (statique pour l'instant)
  // ==============================

  doctors: Doctor[] = [
    {
      id: 1,
      initials: 'SJ',
      name: 'Dr. Sarah Jenkins',
      specialty: 'Interventional cardiology',
      experience: '18 yrs',
      badge: 'CHIEF DE SERVICE',
      badgeClass: 'blue',
    },
    {
      id: 2,
      initials: 'AS',
      name: 'Dr. Alan Smith',
      specialty: 'Heart-failure clinic',
      experience: '12 yrs',
      badge: 'PROF. AGREGE',
      badgeClass: 'blue',
    },
    {
      id: 3,
      initials: 'EC',
      name: 'Dr. Elena Costa',
      specialty: 'General cardiology',
      badge: 'RESIDENT',
      badgeClass: 'orange',
    },
  ];

  dates: AppointmentDate[] = [
    { day: 'MON', date: 12, month: 'Oct' },
    { day: 'TUE', date: 13, month: 'Oct' },
    { day: 'WED', date: 14, month: 'Oct' },
    { day: 'THU', date: 15, month: 'Oct' },
    { day: 'FRI', date: 16, month: 'Oct' },
    { day: 'MON', date: 19, month: 'Oct' },
    { day: 'TUE', date: 20, month: 'Oct' },
  ];

  timeSlots = [
    '08:30', '09:00', '09:30', '10:00', '10:30', '11:00',
    '11:30', '14:00', '14:30', '15:00', '15:30', '16:00',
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
  // Getter
  // ==============================

  get availableDoctors(): Doctor[] {
    if (!this.selectedDepartment) return [];

    const deptName = this.selectedDepartment.name?.toLowerCase() ?? '';

    if (deptName === 'cardiology') {
      return this.doctors;
    }

    return [
      {
        id: 10,
        initials: 'DR',
        name: 'Dr. Daniel Roberts',
        specialty: `${this.selectedDepartment.name} specialist`,
        experience: '10 yrs',
        badge: 'SPECIALIST',
        badgeClass: 'blue',
      },
      {
        id: 11,
        initials: 'LM',
        name: 'Dr. Laura Martin',
        specialty: `General ${this.selectedDepartment.name}`,
        experience: '8 yrs',
        badge: 'SPECIALIST',
        badgeClass: 'blue',
      },
    ];
  }

  // ==============================
  // Lifecycle
  // ==============================

  ngOnInit(): void {
    this.headerService.setHeader(
      'Book Appointment',
      'AI evaluates your symptoms to prioritize care'
    );

    this.loadDepartments();
  }

  // ==============================
  // Charger les départements
  // ==============================

  loadDepartments(): void {
    this.isLoadingDepartments = true;
    this.departmentsError = null;
    this.cdr.detectChanges();   // ✅ AJOUT 3 : force l'UI à montrer le loader

    this.departmentService
      .getDepartments(0, 100, '', 'ACTIVE')
      .subscribe({
        next: (response) => {
          this.departments = response.data?.items ?? [];
          this.isLoadingDepartments = false;
          this.departmentsError = null;

          console.log('✅ Departments loaded:', this.departments);

          // ✅ AJOUT 4 : force la mise à jour de l'UI
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Erreur chargement départements:', err);
          this.departmentsError = 'Impossible de charger les départements';
          this.isLoadingDepartments = false;

          // ✅ AJOUT 5 : force la mise à jour de l'UI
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
    }
  }

  onDepartmentChange(dept: DepartmentDTO): void {
    this.selectedDepartment = dept;
    this.selectedDoctor = null;
    this.selectedDate = null;
    this.selectedTime = '';
  }

  selectDoctor(doctor: Doctor): void {
    this.selectedDoctor = doctor;
    this.selectedDate = null;
    this.selectedTime = '';
  }

  canGoToDateTime(): boolean {
    return !!this.selectedDepartment && !!this.selectedDoctor;
  }

  goToDateTime(): void {
    if (!this.canGoToDateTime()) return;
    this.currentStep = 2;
  }

  selectDate(date: AppointmentDate): void {
    this.selectedDate = date;
    this.selectedTime = '';
  }

  selectTime(time: string): void {
    this.selectedTime = time;
  }

  goToSummary(): void {
    if (!this.selectedDate || !this.selectedTime) return;
    this.currentStep = 3;
  }

  goBack(): void {
    if (this.currentStep === 1) this.currentStep = 0;
    else if (this.currentStep === 2) this.currentStep = 1;
    else if (this.currentStep === 3) this.currentStep = 2;
  }

  canGoToSummary(): boolean {
    return !!this.selectedDate && !!this.selectedTime;
  }
}
