import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  OverviewDService,
  DirectorOverview,
  DirectorKpis,
  MonthlyTrend,
  DepartmentPerformance,
  DoctorPerformance,
} from '../../../core/services/dashboard/overviewD.service';

@Component({
  selector: 'app-overview-director',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview-director.component.html',
})
export class OverviewDirectorComponent implements OnInit {

  private overviewService = inject(OverviewDService);

  isLoading = true;
  error = '';

  kpis?: DirectorKpis;
  monthlyTrends: MonthlyTrend[] = [];
  topDepartments: DepartmentPerformance[] = [];
  topDoctors: DoctorPerformance[] = [];

  ngOnInit(): void {
    this.loadOverview();
    setInterval(() => this.loadOverview(), 60000);
  }

  loadOverview(): void {
    this.isLoading = true;
    this.error = '';

    this.overviewService.getDirectorOverview().subscribe({
      next: (data: DirectorOverview) => {
        this.kpis = data.kpis;
        this.monthlyTrends = data.monthlyTrends;
        this.topDepartments = data.topDepartments;
        this.topDoctors = data.topDoctors;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Impossible de charger les données.';
        this.isLoading = false;
        console.error(err);
      },
    });
  }

  refresh(): void {
    this.loadOverview();
  }

  getTrendIcon(trend: string): string {
    switch (trend) {
      case 'UP':     return '↑';
      case 'DOWN':   return '↓';
      default:       return '→';
    }
  }

  getTrendColor(trend: string): string {
    switch (trend) {
      case 'UP':     return 'text-emerald-500';
      case 'DOWN':   return 'text-red-500';
      default:       return 'text-slate-400';
    }
  }

  /** Calcule la hauteur d'une barre du graphique en % */
  getBarHeight(appointments: number): number {
    const max = Math.max(...this.monthlyTrends.map(m => m.appointments));
    return max > 0 ? (appointments / max) * 100 : 0;
  }

  /** Formate un montant en DH */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      maximumFractionDigits: 0,
    }).format(amount);
  }
}
