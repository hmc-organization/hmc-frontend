import { Injectable, computed, inject, signal } from '@angular/core';
import { AgendaAlertDTO } from '../agenda/agenda.dto';
import { AppNotification, NotificationService } from '../notification/notification';
import { WebsocketService } from '../websocket/websocket';

// Clinical alerts are the unread CRITICAL / WARNING notifications of the current user
// (GET /notifications). They share the live notification state used by the header, so
// new websocket notifications appear here instantly and dismissing one here also updates
// the header badge.
@Injectable({
  providedIn: 'root',
})
export class AlertsService {
  private notificationService = inject(NotificationService);
  private websocketService = inject(WebsocketService);

  readonly isLoading = signal(true);

  readonly alerts = computed<AgendaAlertDTO[]>(() =>
    this.notificationService
      .notifications()
      .filter(
        (item) =>
          !item.read &&
          (item.type === 'CRITICAL' || item.type === 'WARNING') &&
          // The AI Triage Queue page isn't built yet, so its alerts have nowhere to lead.
          !item.title.toUpperCase().includes('TRIAGE'),
      )
      .map((item) => this.toAlert(item)),
  );

  load() {
    this.notificationService.getUserNotifications().subscribe({
      next: (res) => {
        const notifications: AppNotification[] = res.data || [];
        this.notificationService.setNotifications(notifications);
        this.websocketService.liveUnreadCount.set(notifications.filter((item) => !item.read).length);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  dismiss(id: number) {
    this.notificationService.setNotificationRead(id, true);
    this.websocketService.liveUnreadCount.update((count) => Math.max(0, count - 1));

    this.notificationService.markAsRead(id).subscribe({
      error: () => this.load(),
    });
  }

  private toAlert(item: AppNotification): AgendaAlertDTO {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(item.createdAt).getTime()) / 60000));

    return {
      id: item.id,
      severity: item.type === 'CRITICAL' ? 'CRITICAL' : 'WARNING',
      title: item.title,
      message: item.message,
      minutesAgo: Number.isFinite(minutes) ? minutes : null,
    };
  }
}
