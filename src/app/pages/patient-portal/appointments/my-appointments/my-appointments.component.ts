import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  LucideAngularModule,
  Plus,
  CreditCard,
  LoaderCircle,
  CalendarDays,
  Clock,
} from 'lucide-angular';

import { HeaderService } from '../../../../core/services/header/header';
import {
  DepartmentService,
  AppointmentResponseDTO,
} from '../../../../core/services/department/department';
import { MyAppointmentsPageSkeletonComponent } from './components/my-appointments-page-skeleton/my-appointments-page-skeleton';

// ✅ Interface pour l'affichage (mappé depuis le backend)
interface AppointmentView {
  id: number;
  ref: string;
  type: string;
  date: string;
  time: string;
  department: string;
  doctor: string;
  doctorGrade?: string;
  reason?: string;
  status: 'pending' | 'emergency' | 'confirmed' | 'completed' | 'cancelled';
}

@Component({
  selector: 'app-my-appointments',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, MyAppointmentsPageSkeletonComponent],
  templateUrl: './my-appointments.component.html',
})
export class MyAppointmentsComponent implements OnInit {
  // ==============================
  // Services
  // ==============================

  private headerService = inject(HeaderService);
  private departmentService = inject(DepartmentService);
  private cdr = inject(ChangeDetectorRef);

  // ==============================
  // Icons
  // ==============================

  readonly plusIcon = Plus;
  readonly creditCardIcon = CreditCard;
  readonly loaderIcon = LoaderCircle;
  readonly calendarIcon = CalendarDays;
  readonly clockIcon = Clock;

  // ==============================
  // State
  // ==============================

  appointments: AppointmentView[] = [];
  isLoading = true;
  error: string | null = null;

  // ==============================
  // Details popup
  // ==============================

  showDetailsModal = false;
  selectedAppointment: AppointmentView | null = null;

  // ==============================
  // Counts (confirmed vs non-confirmed)
  // ==============================

  get confirmedCount(): number {
    return this.appointments.filter((a) => a.status === 'confirmed').length;
  }

  get nonConfirmedCount(): number {
    return this.appointments.filter((a) => a.status !== 'confirmed').length;
  }

  // ==============================
  // Lifecycle
  // ==============================

  ngOnInit(): void {
    this.headerService.setHeader('My Appointments', 'Manage your scheduled visits and history');

    this.loadAppointments();
  }

  // ==============================
  // ✅ Charger depuis le backend
  // ==============================

  loadAppointments(): void {
    this.isLoading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.departmentService.getMyAppointments().subscribe({
      next: (data) => {
        console.log('✅ Appointments loaded:', data);

        this.appointments = (data ?? []).map((a) => this.mapToView(a));
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur chargement RDV:', err);
        this.error = `Erreur ${err.status} : ${err?.error?.message ?? 'Impossible de charger'}`;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // ==============================
  // ✅ Mapper backend → affichage
  // ==============================

  private mapToView(a: AppointmentResponseDTO): AppointmentView {
    return {
      id: a.id,
      ref: a.reference ?? `APT-${a.id}`,
      type: this.buildType(a),
      date: this.formatDate(a.appointmentDate),
      time: this.formatTime(a.appointmentTime),
      department: a.departmentName ?? '—',
      doctor: a.doctorName ? `Dr. ${a.doctorName}` : '—',
      doctorGrade: a.doctorGrade,
      reason: a.reason,
      status: this.mapStatus(a.status),
    };
  }

  // ==============================
  // Helpers de formatage
  // ==============================

  private buildType(a: AppointmentResponseDTO): string {
    const dept = a.departmentName ?? '';
    const reason = a.reason ?? 'Consultation';
    return `${reason} — ${dept}`;
  }

  private formatDate(iso?: string): string {
    if (!iso) return '—';

    try {
      const d = new Date(iso);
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
      return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`;
    } catch {
      return iso;
    }
  }

  private formatTime(time?: string): string {
    if (!time) return '—';

    // Backend : "14:00:00" → Frontend : "02:00 PM"
    const short = time.substring(0, 5); // "14:00"
    const [hStr, mStr] = short.split(':');
    let h = parseInt(hStr, 10);
    const period = h >= 12 ? 'PM' : 'AM';
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return `${String(h).padStart(2, '0')}:${mStr} ${period}`;
  }

  private mapStatus(
    backendStatus: string,
  ): 'pending' | 'emergency' | 'confirmed' | 'completed' | 'cancelled' {
    switch (backendStatus?.toUpperCase()) {
      case 'CONFIRMED':
        return 'confirmed';
      case 'COMPLETED':
        return 'completed';
      case 'CANCELLED':
        return 'cancelled';
      case 'PENDING':
        return 'pending';
      case 'EMERGENCY':
        return 'emergency';
      default:
        return 'confirmed';
    }
  }

  // ==============================
  // Actions
  // ==============================

  newAppointment(): void {
    console.log('New appointment');
  }

  viewDetails(appointment: AppointmentView): void {
    this.selectedAppointment = appointment;
    this.showDetailsModal = true;
    this.cdr.detectChanges();
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedAppointment = null;
    this.cdr.detectChanges();
  }

  downloadReceipt(appointment: AppointmentView): void {
    console.log('Receipt:', appointment.ref);
  }
}
