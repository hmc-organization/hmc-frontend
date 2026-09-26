import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { HeaderService } from '../../../core/services/header/header';
import { AgendaService, toIsoDate } from '../../../core/services/agenda/agenda';
import {
  AgendaAppointmentDTO,
  AgendaStatsDTO,
} from '../../../core/services/agenda/agenda.dto';
import { AgendaAlertsComponent } from './components/agenda-alerts/agenda-alerts';
import { AgendaStatsComponent } from './components/agenda-stats/agenda-stats';
import {
  AgendaTableComponent,
  AgendaTypeFilter,
} from './components/agenda-table/agenda-table';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule, AgendaAlertsComponent, AgendaStatsComponent, AgendaTableComponent],
  templateUrl: './agenda.component.html',
})
export class AgendaComponent implements OnInit {
  private agendaService = inject(AgendaService);
  private headerService = inject(HeaderService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private allAppointments: AgendaAppointmentDTO[] = [];
  private requestId = 0;

  appointments: AgendaAppointmentDTO[] = [];
  stats: AgendaStatsDTO | null = null;
  nextAppointmentId: number | null = null;

  selectedDate = new Date();
  selectedType: AgendaTypeFilter = 'ALL';

  isLoading = true;
  startingId: number | null = null;

  ngOnInit() {
    this.headerService.setHeader('My Agenda', "Today's schedule & upcoming consultations");
    this.loadDay();
  }

  loadDay() {
    const requestId = ++this.requestId;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.agendaService.getAgenda(toIsoDate(this.selectedDate)).subscribe({
      next: (res) => {
        if (requestId !== this.requestId) return;

        this.stats = res.data.stats;
        this.allAppointments = res.data.appointments;
        this.nextAppointmentId = this.findNextAppointmentId();
        this.applyTypeFilter();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading agenda:', err);
        toast.error(err?.error?.message || 'Failed to load the agenda.');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Only today can be started: the next not-yet-seen appointment gets the Start button.
  private findNextAppointmentId(): number | null {
    if (toIsoDate(this.selectedDate) !== toIsoDate(new Date())) return null;
    if (this.allAppointments.some((item) => item.status === 'IN_PROGRESS')) return null;

    const waiting = this.allAppointments
      .filter((item) => item.status === 'CONFIRMED' || item.status === 'PENDING')
      .sort((a, b) => a.appointmentTime.localeCompare(b.appointmentTime));

    return waiting[0]?.id ?? null;
  }

  applyTypeFilter() {
    this.appointments =
      this.selectedType === 'ALL'
        ? this.allAppointments
        : this.allAppointments.filter((item) => item.type === this.selectedType);
  }

  onTypeChange(type: AgendaTypeFilter) {
    this.selectedType = type;
    this.applyTypeFilter();
    this.cdr.detectChanges();
  }

  onDateChange(offsetDays: number) {
    const next = new Date(this.selectedDate);
    next.setDate(next.getDate() + offsetDays);
    this.selectedDate = next;
    this.loadDay();
  }

  onStart(appointment: AgendaAppointmentDTO) {
    if (appointment.status === 'IN_PROGRESS') {
      this.router.navigate(['/consultation', appointment.id]);
      return;
    }

    this.startingId = appointment.id;
    this.cdr.detectChanges();

    this.agendaService.startConsultation(appointment.id).subscribe({
      next: () => {
        this.startingId = null;
        this.router.navigate(['/consultation', appointment.id]);
      },
      error: (err) => {
        this.startingId = null;
        toast.error(err?.error?.message || 'Failed to start the consultation.');
        this.cdr.detectChanges();
      },
    });
  }
}
