import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  OverviewDEVService,
  DevOverview,
  DevKpis,
  SystemHealth,
  ServiceStatus,
  RecentDeployment,
  LogEntry,
} from '../../../../core/services/dashboard/overviewDEV.service';

@Component({
  selector: 'app-overview-dev',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview-dev.component.html',
})
export class OverviewDevComponent implements OnInit {

  private overviewService = inject(OverviewDEVService);

  isLoading = true;
  error = '';

  kpis?: DevKpis;
  systemHealth?: SystemHealth;
  services: ServiceStatus[] = [];
  recentDeployments: RecentDeployment[] = [];
  recentLogs: LogEntry[] = [];

  ngOnInit(): void {
    this.loadOverview();
    setInterval(() => this.loadOverview(), 15000); // Rafraîchissement rapide
  }

  loadOverview(): void {
    this.isLoading = true;
    this.error = '';

    this.overviewService.getDevOverview().subscribe({
      next: (data: DevOverview) => {
        this.kpis = data.kpis;
        this.systemHealth = data.systemHealth;
        this.services = data.services;
        this.recentDeployments = data.recentDeployments;
        this.recentLogs = data.recentLogs;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Impossible de charger les données système.';
        this.isLoading = false;
        console.error(err);
      },
    });
  }

  refresh(): void {
    this.loadOverview();
  }

  // ==========================================
  // HELPERS UI
  // ==========================================

  getServiceStatusColor(status: string): string {
    switch (status) {
      case 'UP':       return 'bg-emerald-500';
      case 'DEGRADED': return 'bg-amber-500';
      case 'DOWN':     return 'bg-red-500';
      default:         return 'bg-slate-400';
    }
  }

  getServiceStatusText(status: string): string {
    switch (status) {
      case 'UP':       return 'text-emerald-500';
      case 'DEGRADED': return 'text-amber-500';
      case 'DOWN':     return 'text-red-500';
      default:         return 'text-slate-400';
    }
  }

  getDeploymentStatusColor(status: string): string {
    switch (status) {
      case 'SUCCESS':     return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400';
      case 'FAILED':      return 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400';
      case 'IN_PROGRESS': return 'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400';
      default:            return 'bg-slate-100 text-slate-600';
    }
  }

  getEnvironmentColor(env: string): string {
    switch (env) {
      case 'PRODUCTION': return 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400';
      case 'STAGING':    return 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400';
      case 'DEV':        return 'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400';
      default:           return 'bg-slate-100 text-slate-600';
    }
  }

  getLogLevelColor(level: string): string {
    switch (level) {
      case 'ERROR': return 'text-red-500';
      case 'WARN':  return 'text-amber-500';
      case 'INFO':  return 'text-sky-500';
      case 'DEBUG': return 'text-slate-400';
      default:      return 'text-slate-500';
    }
  }

  getHealthBarColor(value: number): string {
    if (value >= 80) return 'bg-red-500';
    if (value >= 60) return 'bg-amber-500';
    return 'bg-emerald-500';
  }
}
