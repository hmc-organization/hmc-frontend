import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, TriangleAlert, X } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { AlertsService } from '../../../../../core/services/alerts/alerts';

// Self-contained: shows the current user's unread CRITICAL/WARNING notifications.
@Component({
  selector: 'app-agenda-alerts',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './agenda-alerts.html',
})
export class AgendaAlertsComponent implements OnInit {
  private alertsService = inject(AlertsService);

  readonly alerts = this.alertsService.alerts;
  readonly isLoading = this.alertsService.isLoading;

  AlertIcon = TriangleAlert;
  CloseIcon = X;

  ngOnInit() {
    this.alertsService.load();
  }

  dismiss(id: number) {
    this.alertsService.dismiss(id);
  }

  formatAge(minutes: number): string {
    if (minutes < 60) return `${minutes} min ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
    return `${Math.floor(minutes / 1440)} d ago`;
  }
}
