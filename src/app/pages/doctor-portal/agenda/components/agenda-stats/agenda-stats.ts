import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, CalendarDays, Activity, Clock, User } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { AgendaStatsDTO } from '../../../../../core/services/agenda/agenda.dto';

@Component({
  selector: 'app-agenda-stats',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './agenda-stats.html',
})
export class AgendaStatsComponent {
  @Input() stats: AgendaStatsDTO | null = null;
  @Input() isLoading = true;

  AppointmentsIcon = CalendarDays;
  QueueIcon = Activity;
  ClockIcon = Clock;
  PatientIcon = User;
}
