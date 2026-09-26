import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, CalendarDays, Plus } from 'lucide-angular';
import { toast } from '@spartan-ng/brain/sonner';

import { HeaderService } from '../../../../core/services/header/header';
// ✅ Import m-gadd mn appointment service
import {
  AppointmentService,
  AppointmentResponseDTO,
} from '../../../../core/services/appointment/appointment';

import { MyAppointmentsPageSkeletonComponent } from './components/my-appointments-page-skeleton/my-appointments-page-skeleton';
import { MyAppointmentsToolbarComponent } from './components/my-appointments-toolbar/my-appointments-toolbar';
import { MyAppointmentsTableComponent } from './components/my-appointments-table/my-appointments-table';
import { MyAppointmentsModalComponent } from './components/my-appointments-modal/my-appointments-modal';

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
  imports: [
    CommonModule,
    RouterLink,
    LucideAngularModule,
    MyAppointmentsPageSkeletonComponent,
    MyAppointmentsToolbarComponent,
    MyAppointmentsTableComponent,
    MyAppointmentsModalComponent,
  ],
  templateUrl: './my-appointments.component.html',
})
export class MyAppointmentsComponent implements OnInit {
  private headerService = inject(HeaderService);
  // ✅ Inject dyal AppointmentService
  private appointmentService = inject(AppointmentService);
  private cdr = inject(ChangeDetectorRef);

  readonly calendarIcon = CalendarDays;
  readonly plusIcon = Plus;

  appointments: AppointmentView[] = [];
  isLoading = true;
  error: string | null = null;

  showDetailsModal = false;
  selectedAppointment: AppointmentView | null = null;

  get confirmedCount(): number {
    return this.appointments.filter((a) => a.status === 'confirmed').length;
  }

  get nonConfirmedCount(): number {
    return this.appointments.filter((a) => a.status !== 'confirmed').length;
  }

  ngOnInit(): void {
    this.headerService.setHeader('My Appointments', 'Manage your scheduled visits and history');
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.isLoading = true;
    this.error = null;
    this.cdr.detectChanges();

    // ✅ Stcmlna appointmentService w 3tina types (implicit any fixed)
    this.appointmentService.getMyAppointments().subscribe({
      next: (data: AppointmentResponseDTO[]) => {
        this.appointments = (data ?? []).map((a: AppointmentResponseDTO) => this.mapToView(a));
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        if (err.status === 0) {
          this.error = 'Cannot connect to the server. Please verify the backend is running.';
        } else if (err.status === 401 || err.status === 403) {
          this.error = 'Authentication error. Please log in again.';
        } else {
          this.error = `Error ${err.status}: ${err?.error?.message ?? 'Failed to load appointments'}`;
        }

        toast.error(this.error);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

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
    const short = time.substring(0, 5);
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
    toast.success('Downloading receipt...');
    console.log('Receipt downloaded:', appointment.ref);
  }
}
