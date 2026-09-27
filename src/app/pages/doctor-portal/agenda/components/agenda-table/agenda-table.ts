import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  LucideAngularModule,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Stethoscope,
} from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  AgendaAppointmentDTO,
  AgendaStatus,
  AgendaType,
} from '../../../../../core/services/agenda/agenda.dto';

export type AgendaTypeFilter = 'ALL' | AgendaType;

@Component({
  selector: 'app-agenda-table',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    LucideAngularModule,
    HlmSkeletonImports,
    HlmTableImports,
    ...HlmButtonImports,
  ],
  templateUrl: './agenda-table.html',
})
export class AgendaTableComponent {
  @Input() appointments: AgendaAppointmentDTO[] = [];
  @Input() selectedDate = new Date();
  @Input() selectedType: AgendaTypeFilter = 'ALL';
  @Input() isLoading = true;
  // The appointment the doctor should see next (today only): gets the Start button.
  @Input() nextAppointmentId: number | null = null;
  @Input() startingId: number | null = null;

  @Output() typeChange = new EventEmitter<AgendaTypeFilter>();
  @Output() dateChange = new EventEmitter<number>();
  @Output() start = new EventEmitter<AgendaAppointmentDTO>();

  PrevIcon = ChevronLeft;
  NextIcon = ChevronRight;
  ArrowIcon = ArrowRight;
  StartIcon = Stethoscope;

  readonly tabs: { label: string; value: AgendaTypeFilter }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Consultation', value: 'CONSULTATION' },
    { label: 'Follow-up', value: 'FOLLOW_UP' },
    { label: 'Emergency', value: 'EMERGENCY' },
  ];

  private readonly typeLabels: Record<AgendaType, string> = {
    CONSULTATION: 'Consultation',
    FOLLOW_UP: 'Follow-up',
    EMERGENCY: 'Emergency',
  };

  private readonly typeClasses: Record<AgendaType, string> = {
    CONSULTATION: 'border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-400',
    FOLLOW_UP: 'border-cyan-200 bg-cyan-50 text-cyan-600 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-400',
    EMERGENCY: 'border-red-200 bg-red-50 text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400',
  };

  getTypeLabel(type: AgendaType): string {
    return this.typeLabels[type] ?? type;
  }

  getTypeClass(type: AgendaType): string {
    return this.typeClasses[type] ?? this.typeClasses.CONSULTATION;
  }

  isHighlighted(appointment: AgendaAppointmentDTO): boolean {
    return appointment.status === 'IN_PROGRESS' || appointment.id === this.nextAppointmentId;
  }

  isActionable(appointment: AgendaAppointmentDTO): boolean {
    return appointment.status === 'IN_PROGRESS' || appointment.id === this.nextAppointmentId;
  }

  getStatusLabel(status: AgendaStatus): string {
    const labels: Partial<Record<AgendaStatus, string>> = {
      COMPLETED: 'Done',
      CANCELLED: 'Cancelled',
      NO_SHOW: 'No-show',
    };
    return labels[status] ?? 'Upcoming';
  }

  getStatusDotClass(status: AgendaStatus): string {
    const classes: Partial<Record<AgendaStatus, string>> = {
      COMPLETED: 'bg-emerald-500',
      CANCELLED: 'bg-red-500',
      NO_SHOW: 'bg-slate-400',
    };
    return classes[status] ?? 'bg-amber-500';
  }

  getStatusTextClass(status: AgendaStatus): string {
    const classes: Partial<Record<AgendaStatus, string>> = {
      COMPLETED: 'text-emerald-700 dark:text-emerald-400',
      CANCELLED: 'text-red-600 dark:text-red-400',
      NO_SHOW: 'text-slate-500 dark:text-slate-400',
    };
    return classes[status] ?? 'text-amber-600 dark:text-amber-400';
  }

  formatTime(time: string): string {
    return time.slice(0, 5);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  onStart(appointment: AgendaAppointmentDTO) {
    this.start.emit(appointment);
  }
}
