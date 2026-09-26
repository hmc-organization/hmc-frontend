import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  LucideAngularModule,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  AlertTriangle,
} from 'lucide-angular';

import { HeaderService } from '../../core/services/header/header';
import {
  DepartmentService,
  AvailableDoctorDTO,
  AppointmentResponseDTO,
} from '../../core/services/department/department';
import { PatientService } from '../../core/services/patient/patient';
import { UserDTO } from '../../core/services/user/user.dto';

// ==============================
// View-model types — backed by the real API
// ==============================

export type AppointmentStatus = 'confirmed' | 'checked-in' | 'in-progress' | 'no-show';
export type CalendarViewMode = 'day' | 'week' | 'month';

export interface StaffAppointment {
  id: number;
  patientName: string;
  doctorName: string;
  departmentName: string;
  dateIso: string; // 'YYYY-MM-DD'
  time: string; // 'HH:mm'
  durationMinutes: number;
  status: AppointmentStatus;
  reason?: string;
}

interface DayColumn {
  label: string; // 'Mon'
  dateNum: number;
  iso: string;
  isToday: boolean;
}

interface MonthCell {
  dateNum: number;
  iso: string;
  inCurrentMonth: boolean;
  isToday: boolean;
  appointmentCount: number;
}

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './appointments.html',
})
export class AppointmentsComponent implements OnInit {

  // ==============================
  // Services
  // ==============================

  private headerService = inject(HeaderService);
  private departmentService = inject(DepartmentService);
  private patientService = inject(PatientService);
  private cdr = inject(ChangeDetectorRef);

  // ==============================
  // Icons
  // ==============================

  readonly chevronLeftIcon = ChevronLeft;
  readonly chevronRightIcon = ChevronRight;
  readonly plusIcon = Plus;
  readonly closeIcon = X;
  readonly alertIcon = AlertTriangle;

  readonly hours: string[] = this.buildHalfHourLabels('08:00', '18:00');

  readonly slotHeightPx = 40; // height of one 30-minute row
  private readonly slotMinutes = 30;
  private readonly fixedDurationMinutes = 30; // the backend has no duration concept — every block renders 30min

  private buildHalfHourLabels(start: string, end: string): string[] {
    const [startH] = start.split(':').map(Number);
    const [endH] = end.split(':').map(Number);
    const labels: string[] = [];
    for (let h = startH; h <= endH; h++) {
      labels.push(`${String(h).padStart(2, '0')}:00`);
      if (h < endH) labels.push(`${String(h).padStart(2, '0')}:30`);
    }
    return labels;
  }

  // ==============================
  // State
  // ==============================

  viewMode: CalendarViewMode = 'week';
  anchorDate = new Date();

  weekDays: DayColumn[] = [];
  monthCells: MonthCell[] = [];
  appointments: StaffAppointment[] = [];

  isLoading = false;
  loadError: string | null = null;

  // ==============================
  // "+ New" modal
  // ==============================

  showNewModal = false;
  isSaving = false;
  saveError: string | null = null;

  allDoctors: AvailableDoctorDTO[] = [];
  selectedDoctor: AvailableDoctorDTO | null = null;

  patientQuery = '';
  patientResults: UserDTO[] = [];
  selectedPatient: UserDTO | null = null;
  isSearchingPatients = false;

  newAppointment: { dateIso: string; time: string; reason: string } = this.buildEmptyDraft();

  // ==============================
  // Lifecycle
  // ==============================

  ngOnInit(): void {
    this.headerService.setHeader('Appointments', 'Manage doctor schedules & calendar');
    this.rebuildCalendar();
    this.loadSchedule();
  }

  // ==============================
  // Loading real appointments for the visible range
  // ==============================

  private loadSchedule(): void {
    const { start, end } = this.getFetchRange();
    this.isLoading = true;
    this.loadError = null;
    this.cdr.detectChanges();

    this.departmentService.getSchedule(start, end).subscribe({
      next: (data) => {
        this.appointments = data
          .filter(a => a.status !== 'CANCELLED')
          .map(a => this.mapToStaffAppointment(a));
        this.isLoading = false;
        this.rebuildCalendar();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load schedule:', err);
        this.loadError = `Error ${err.status}`;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private mapToStaffAppointment(a: AppointmentResponseDTO): StaffAppointment {
    return {
      id: a.id,
      patientName: a.patientName ?? 'Unknown patient',
      doctorName: 'Dr. ' + a.doctorName,
      departmentName: a.departmentName,
      dateIso: a.appointmentDate,
      time: a.appointmentTime ? a.appointmentTime.substring(0, 5) : '00:00',
      durationMinutes: this.fixedDurationMinutes,
      status: a.status === 'COMPLETED' ? 'checked-in'
        : a.status === 'IN_PROGRESS' ? 'in-progress'
        : a.status === 'NO_SHOW' ? 'no-show'
        : 'confirmed',
      reason: a.reason,
    };
  }

  private getFetchRange(): { start: string; end: string } {
    if (this.viewMode === 'day') {
      const iso = this.toIso(this.anchorDate);
      return { start: iso, end: iso };
    }
    if (this.viewMode === 'week') {
      const monday = this.getMonday(this.anchorDate);
      return { start: this.toIso(monday), end: this.toIso(this.addDays(monday, 6)) };
    }
    const gridStart = this.getMonthGridStart(this.anchorDate);
    return { start: this.toIso(gridStart), end: this.toIso(this.addDays(gridStart, 41)) };
  }

  // ==============================
  // Calendar building
  // ==============================

  private rebuildCalendar(): void {
    this.buildWeekDays();
    this.buildMonthCells();
  }

  private buildWeekDays(): void {
    const monday = this.getMonday(this.anchorDate);
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayIso = this.toIso(new Date());

    this.weekDays = dayLabels.map((label, index) => {
      const d = this.addDays(monday, index);
      const iso = this.toIso(d);
      return { label, dateNum: d.getDate(), iso, isToday: iso === todayIso };
    });
  }

  private getMonthGridStart(anchor: Date): Date {
    const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    return this.addDays(firstOfMonth, -startOffset);
  }

  private buildMonthCells(): void {
    const todayIso = this.toIso(new Date());
    const month = this.anchorDate.getMonth();
    const gridStart = this.getMonthGridStart(this.anchorDate);

    const cells: MonthCell[] = [];
    for (let i = 0; i < 42; i++) {
      const d = this.addDays(gridStart, i);
      const iso = this.toIso(d);
      cells.push({
        dateNum: d.getDate(),
        iso,
        inCurrentMonth: d.getMonth() === month,
        isToday: iso === todayIso,
        appointmentCount: this.appointments.filter(a => a.dateIso === iso).length,
      });
    }
    this.monthCells = cells;
  }

  // ==============================
  // Navigation
  // ==============================

  setViewMode(mode: CalendarViewMode): void {
    this.viewMode = mode;
    this.rebuildCalendar();
    this.loadSchedule();
  }

  goToday(): void {
    this.anchorDate = new Date();
    this.rebuildCalendar();
    this.loadSchedule();
  }

  goPrev(): void {
    this.shiftAnchor(-1);
  }

  goNext(): void {
    this.shiftAnchor(1);
  }

  private shiftAnchor(direction: 1 | -1): void {
    if (this.viewMode === 'day') {
      this.anchorDate = this.addDays(this.anchorDate, direction);
    } else if (this.viewMode === 'week') {
      this.anchorDate = this.addDays(this.anchorDate, direction * 7);
    } else {
      this.anchorDate = new Date(
        this.anchorDate.getFullYear(),
        this.anchorDate.getMonth() + direction,
        1,
      );
    }
    this.rebuildCalendar();
    this.loadSchedule();
  }

  selectMonthCell(cell: MonthCell): void {
    this.anchorDate = new Date(cell.iso);
    this.viewMode = 'day';
    this.rebuildCalendar();
    this.loadSchedule();
  }

  // ==============================
  // Labels
  // ==============================

  get dateRangeLabel(): string {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];

    if (this.viewMode === 'day') {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return `${days[this.anchorDate.getDay()]}, ${months[this.anchorDate.getMonth()]} ${this.anchorDate.getDate()}, ${this.anchorDate.getFullYear()}`;
    }

    if (this.viewMode === 'month') {
      return `${months[this.anchorDate.getMonth()]} ${this.anchorDate.getFullYear()}`;
    }

    if (this.weekDays.length === 0) return '';
    const first = this.weekDays[0];
    const last = this.weekDays[this.weekDays.length - 1];
    const firstMonth = new Date(first.iso).getMonth();
    const lastMonth = new Date(last.iso).getMonth();
    const year = new Date(last.iso).getFullYear();

    if (firstMonth === lastMonth) {
      return `${months[firstMonth]} ${first.dateNum} – ${last.dateNum}, ${year}`;
    }
    return `${months[firstMonth]} ${first.dateNum} – ${months[lastMonth]} ${last.dateNum}, ${year}`;
  }

  // ==============================
  // Grid helpers
  // ==============================

  get singleDayColumn(): DayColumn[] {
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayIso = this.toIso(new Date());
    const iso = this.toIso(this.anchorDate);
    return [{
      label: dayLabels[this.anchorDate.getDay()],
      dateNum: this.anchorDate.getDate(),
      iso,
      isToday: iso === todayIso,
    }];
  }

  appointmentsForDay(iso: string): StaffAppointment[] {
    return this.appointments.filter(a => a.dateIso === iso);
  }

  getAppointmentTop(appt: StaffAppointment): number {
    const startMinutes = this.toMinutes(this.hours[0]);
    const minutesFromStart = this.toMinutes(appt.time) - startMinutes;
    return (minutesFromStart / this.slotMinutes) * this.slotHeightPx + 1;
  }

  getAppointmentHeight(appt: StaffAppointment): number {
    // No artificial minimum here: back-to-back 30min appointments must fit
    // exactly within their slot, or they visually overlap the next block.
    return Math.max((appt.durationMinutes / this.slotMinutes) * this.slotHeightPx - 2, 16);
  }

  // Same-day appointments with no time conflict keep the full-width layout used before.
  // Only appointments that actually overlap in time get split side by side.
  getAppointmentLayout(appt: StaffAppointment): { left: string; width: string } {
    const sameDay = this.appointments.filter(a => a.dateIso === appt.dateIso);
    const overlapping = sameDay
      .filter(a => this.timesOverlap(a, appt))
      .sort((a, b) => a.time.localeCompare(b.time) || a.id - b.id);

    const count = overlapping.length || 1;
    if (count === 1) {
      return { left: '6px', width: 'calc(100% - 12px)' };
    }

    const index = Math.max(overlapping.findIndex(a => a.id === appt.id), 0);
    const gap = 3;
    return {
      left: `calc(6px + ${index} * (100% - 12px + ${gap}px) / ${count})`,
      width: `calc((100% - 12px - ${(count - 1) * gap}px) / ${count})`,
    };
  }

  private timesOverlap(a: StaffAppointment, b: StaffAppointment): boolean {
    const aStart = this.toMinutes(a.time);
    const aEnd = aStart + a.durationMinutes;
    const bStart = this.toMinutes(b.time);
    const bEnd = bStart + b.durationMinutes;
    return aStart < bEnd && bStart < aEnd;
  }

  private toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  private readonly departmentColors: Record<string, string> = {
    Cardiology: 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
    Dermatology: 'border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
    Neurology: 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    Pediatrics: 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  };
  private readonly defaultDepartmentColor =
    'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-500/10 dark:text-slate-300';

  departmentClasses(departmentName: string): string {
    return this.departmentColors[departmentName] ?? this.defaultDepartmentColor;
  }

  // ==============================
  // "+ New" modal
  // ==============================

  openNewModal(prefillIso?: string): void {
    this.newAppointment = this.buildEmptyDraft();
    if (prefillIso) this.newAppointment.dateIso = prefillIso;
    this.selectedDoctor = null;
    this.selectedPatient = null;
    this.patientQuery = '';
    this.patientResults = [];
    this.saveError = null;
    this.showNewModal = true;
    this.loadAllDoctors();
  }

  closeNewModal(): void {
    this.showNewModal = false;
  }

  private loadAllDoctors(): void {
    this.departmentService.getAllDoctors().subscribe({
      next: (data) => { this.allDoctors = data; this.cdr.detectChanges(); },
      error: (err) => console.error('Failed to load doctors:', err),
    });
  }

  onDoctorSelected(doctorId: number): void {
    this.selectedDoctor = this.allDoctors.find(d => d.id === Number(doctorId)) ?? null;
  }

  onPatientQueryChange(): void {
    this.selectedPatient = null;
    const query = this.patientQuery.trim();
    if (query.length < 2) {
      this.patientResults = [];
      return;
    }
    this.isSearchingPatients = true;
    this.patientService.getPatients(0, 8, query).subscribe({
      next: (res) => {
        this.patientResults = res?.data?.items ?? res?.data?.content ?? [];
        this.isSearchingPatients = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.patientResults = [];
        this.isSearchingPatients = false;
        this.cdr.detectChanges();
      },
    });
  }

  selectPatient(patient: UserDTO): void {
    this.selectedPatient = patient;
    this.patientQuery = `${patient.firstName} ${patient.lastName}`;
    this.patientResults = [];
  }

  saveNewAppointment(): void {
    if (!this.selectedPatient || !this.selectedDoctor ||
        !this.newAppointment.dateIso || !this.newAppointment.time) {
      this.saveError = 'Please select a patient, a doctor, a date and a time.';
      return;
    }

    this.isSaving = true;
    this.saveError = null;

    this.departmentService.createReceptionAppointment({
      patientId: this.selectedPatient.id,
      departmentId: this.selectedDoctor.departmentId!,
      doctorId: this.selectedDoctor.id,
      appointmentDate: this.newAppointment.dateIso,
      appointmentTime: `${this.newAppointment.time}:00`,
      reason: this.newAppointment.reason.trim() || 'Reception booking',
    }).subscribe({
      next: () => {
        this.isSaving = false;
        this.showNewModal = false;
        this.loadSchedule();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to create appointment:', err);
        this.saveError = err?.error?.message || `Error ${err.status}`;
        this.isSaving = false;
        this.cdr.detectChanges();
      },
    });
  }

  private buildEmptyDraft() {
    return {
      dateIso: this.toIso(new Date()),
      time: '09:00',
      reason: '',
    };
  }

  // ==============================
  // Date utils
  // ==============================

  private getMonday(d: Date): Date {
    const date = new Date(d);
    const day = date.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    date.setDate(date.getDate() + diff);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private addDays(d: Date, days: number): Date {
    const date = new Date(d);
    date.setDate(date.getDate() + days);
    return date;
  }

  private toIso(d: Date): string {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
