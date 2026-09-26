import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Stethoscope, Users, Clock, CalendarDays } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { WorkloadPeriod, WorkloadStatsDTO } from '../../../../../core/services/workload/workload.dto';

@Component({
  selector: 'app-workload-stats',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './workload-stats.html',
})
export class WorkloadStatsComponent {
  @Input() stats: WorkloadStatsDTO | null = null;
  @Input() period: WorkloadPeriod = 'WEEK';
  @Input() isLoading = true;

  ConsultationsIcon = Stethoscope;
  PatientsIcon = Users;
  ClockIcon = Clock;
  CancelledIcon = CalendarDays;
}
