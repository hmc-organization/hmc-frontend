import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HeaderService } from '../../../core/services/header/header';
import { WorkloadService } from '../../../core/services/workload/workload';
import {
  WorkloadDTO,
  WorkloadPeriod,
} from '../../../core/services/workload/workload.dto';
import { AgendaAlertsComponent } from '../agenda/components/agenda-alerts/agenda-alerts';
import { WorkloadStatsComponent } from './components/workload-stats/workload-stats';
import { DailyChartComponent } from './components/daily-chart/daily-chart';
import { TypeChartComponent } from './components/type-chart/type-chart';
import { UpcomingChartComponent } from './components/upcoming-chart/upcoming-chart';

@Component({
  selector: 'app-workload',
  standalone: true,
  imports: [
    CommonModule,
    HlmSkeletonImports,
    AgendaAlertsComponent,
    WorkloadStatsComponent,
    DailyChartComponent,
    TypeChartComponent,
    UpcomingChartComponent,
  ],
  templateUrl: './workload.component.html',
})
export class WorkloadComponent implements OnInit {
  private workloadService = inject(WorkloadService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  private requestId = 0;

  workload: WorkloadDTO | null = null;

  period: WorkloadPeriod = 'WEEK';

  isLoading = true;

  readonly periods: { label: string; value: WorkloadPeriod }[] = [
    { label: 'This week', value: 'WEEK' },
    { label: 'This month', value: 'MONTH' },
  ];

  ngOnInit() {
    this.headerService.setHeader('My Workload', 'Consultation volume & capacity');
    this.loadWorkload();
  }

  loadWorkload() {
    const requestId = ++this.requestId;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.workloadService.getWorkload(this.period).subscribe({
      next: (workload) => {
        if (requestId !== this.requestId) return;

        this.workload = workload;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading workload:', err);
        toast.error(err?.error?.message || 'Failed to load workload statistics.');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onPeriodChange(period: WorkloadPeriod) {
    if (period === this.period) return;

    this.period = period;
    this.loadWorkload();
  }
}
