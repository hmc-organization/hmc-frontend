import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  OverviewITService,
  ItManagerOverview,
  SystemStats,
  UserRoleDistribution,
  RecentActivity,
  SystemAlert,
} from '../../../../core/services/dashboard/overviewIT.service';
// ⬆️ 5 niveaux : overview-it → user-management → it-admin → pages → app → core

@Component({
  selector: 'app-overview-it',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview-it.component.html',
})
export class OverviewItComponent implements OnInit {

  private overviewService = inject(OverviewITService);

  isLoading = true;
  error = '';

  stats?: SystemStats;
  roleDistribution: UserRoleDistribution[] = [];
  recentActivity: RecentActivity[] = [];
  alerts: SystemAlert[] = [];

  ngOnInit(): void {
    this.loadOverview();
    setInterval(() => this.loadOverview(), 30000); // Rafraîchissement auto
  }

  loadOverview(): void {
    this.isLoading = true;
    this.error = '';

    this.overviewService.getItManagerOverview().subscribe({
      next: (data: ItManagerOverview) => {
        this.stats = data.stats;
        this.roleDistribution = data.roleDistribution;
        this.recentActivity = data.recentActivity;
        this.alerts = data.alerts;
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

  getActivityColor(type: string): string {
    switch (type) {
      case 'USER_CREATED':        return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400';
      case 'USER_UPDATED':        return 'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400';
      case 'DEPARTMENT_UPDATED':  return 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400';
      case 'ROOM_UPDATED':        return 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400';
      case 'SYSTEM_ALERT':        return 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400';
      default:                    return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    }
  }

  getAlertClass(severity: string): string {
    switch (severity) {
      case 'CRITICAL': return 'border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400';
      case 'WARNING':  return 'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400';
      default:         return 'border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400';
    }
  }
}
