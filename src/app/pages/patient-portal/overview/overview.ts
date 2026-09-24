import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { LucideAngularModule, Loader2, Calendar, Activity } from 'lucide-angular';

import { AuthService } from '../../../core/services/auth/auth';
import { HeaderService } from '../../../core/services/header/header';
import {
  DepartmentService,
  PatientOverviewDTO,
} from '../../../core/services/department/department';
import { OverviewPageSkeletonComponent } from './components/overview-page-skeleton/overview-page-skeleton';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, OverviewPageSkeletonComponent],
  templateUrl: './overview.html',
})
export class OverviewComponent implements OnInit {
  // ==============================
  // Services
  // ==============================

  public authService = inject(AuthService);
  private headerService = inject(HeaderService);
  private departmentService = inject(DepartmentService);
  private cdr = inject(ChangeDetectorRef);

  // ==============================
  // Icons
  // ==============================

  readonly loaderIcon = Loader2;
  readonly calendarIcon = Calendar;
  readonly activityIcon = Activity;

  // ==============================
  // State
  // ==============================

  overview: PatientOverviewDTO | null = null;
  isLoading = true;
  error: string | null = null;

  // ==============================
  // Dark mode
  // ==============================

  get isDark(): boolean {
    return document.documentElement.classList.contains('dark');
  }

  toggleDarkMode(): void {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }

  // ==============================
  // Helpers
  // ==============================

  get maxMonthlyVisits(): number {
    const counts = this.overview?.visitsLast12Months?.map((m) => m.count) ?? [];
    return Math.max(1, ...counts);
  }

  getVisitBarHeight(count: number): number {
    if (count <= 0) return 4;
    return Math.max(8, (count / this.maxMonthlyVisits) * 100);
  }

  getInitials(): string {
    const p = this.overview?.profile;
    if (!p) return 'JD';
    const f = p.firstName?.[0] ?? '';
    const l = p.lastName?.[0] ?? '';
    return (f + l).toUpperCase() || 'JD';
  }

  getFullName(): string {
    const p = this.overview?.profile;
    if (!p) return '—';
    return `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim();
  }

  formatDate(iso?: string): string {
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

  formatTime(time?: string): string {
    if (!time) return '—';
    const short = time.substring(0, 5);
    const [hStr, mStr] = short.split(':');
    let h = parseInt(hStr, 10);
    const period = h >= 12 ? 'PM' : 'AM';
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return `${String(h).padStart(2, '0')}:${mStr} ${period}`;
  }

  getRelativeDay(iso?: string): string {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const target = new Date(d);
      target.setHours(0, 0, 0, 0);
      const diff = Math.round((target.getTime() - today.getTime()) / 86400000);

      if (diff === 0) return 'Today';
      if (diff === 1) return 'Tomorrow';
      if (diff > 1 && diff <= 7) return `In ${diff} days`;
      return this.formatDate(iso);
    } catch {
      return iso;
    }
  }

  getDoctorInitials(name?: string): string {
    if (!name) return 'DR';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  getRiskBadgeClass(risk?: string): string {
    switch (risk?.toUpperCase()) {
      case 'LOW':
        return 'bg-[#dff8ef] text-[#00a77d] dark:bg-emerald-500/10 dark:text-emerald-400';
      case 'MEDIUM':
        return 'bg-[#fff2d9] text-[#f5a623] dark:bg-orange-500/10 dark:text-orange-400';
      case 'HIGH':
        return 'bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400';
      default:
        return 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
    }
  }

  getActivityIconClass(type?: string): string {
    switch (type?.toUpperCase()) {
      case 'CONSULTATION':
        return 'bg-[#def5ff] text-[#08a6e8] dark:bg-sky-500/10 dark:text-sky-400';
      case 'LAB_RESULT':
        return 'bg-[#ddf7ef] text-[#11b88b] dark:bg-emerald-500/10 dark:text-emerald-400';
      case 'APPOINTMENT':
        return 'bg-[#fff2d9] text-[#f5a623] dark:bg-orange-500/10 dark:text-orange-400';
      default:
        return 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
    }
  }

  // ==============================
  // Lifecycle
  // ==============================

  ngOnInit(): void {
    this.headerService.setHeader('Overview', 'Overview of your care & upcoming visits');

    this.loadOverview();
  }

  loadOverview(): void {
    this.isLoading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.departmentService.getPatientOverview().subscribe({
      next: (data) => {
        console.log('✅ Overview loaded:', data);
        this.overview = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur overview:', err);
        this.error = `Erreur ${err.status} : ${err?.error?.message ?? 'Impossible de charger'}`;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
