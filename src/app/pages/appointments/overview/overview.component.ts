import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  OverviewRService,
  ReceptionistOverview,
  KpiStats,
  TodayAppointment,
  TriageQueueItem,
} from '../../../core/services/dashboard/overviewR.service';
@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview.component.html',
})
export class OverviewComponent implements OnInit {

  private overviewService = inject(OverviewRService);

  isLoading = true;
  error = '';

  kpis?: KpiStats;
  todaysAppointments: TodayAppointment[] = [];
  triageQueue: TriageQueueItem[] = [];

  ngOnInit(): void {
    this.loadOverview();
    setInterval(() => this.loadOverview(), 30000); // Rafraîchit toutes les 30s
  }

  loadOverview(): void {
    this.isLoading = true;
    this.error = '';

    this.overviewService.getReceptionistOverview().subscribe({
      next: (data: ReceptionistOverview) => {
        this.kpis = data.kpis;
        this.todaysAppointments = data.todaysAppointments;
        this.triageQueue = data.triageQueue;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Impossible de charger les données. Veuillez réessayer.';
        this.isLoading = false;
        console.error(err);
      },
    });
  }

  refresh(): void {
    this.loadOverview();
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'CRITICAL': return 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-900';
      case 'HIGH':     return 'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-900';
      case 'MEDIUM':   return 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-900';
      default:         return 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-900';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'CONFIRMED': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400';
      case 'PENDING':   return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
      case 'CANCELLED': return 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400';
      case 'COMPLETED': return 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400';
      default:          return 'bg-slate-50 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    }
  }
}
