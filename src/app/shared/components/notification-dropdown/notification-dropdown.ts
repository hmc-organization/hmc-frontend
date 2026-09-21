import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import {
  LucideAngularModule,
  Bell,
  TriangleAlert,
  Calendar,
  Pill,
  Receipt,
  X,
} from 'lucide-angular';
import { AuthService } from '../../../core/services/auth/auth';
import { WebsocketService } from '../../../core/services/websocket/websocket';
import { NotificationService } from '../../../core/services/notification/notification';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  channels?: string[];
}

@Component({
  selector: 'app-notification-dropdown',
  standalone: true,
  imports: [CommonModule, HlmButtonImports, HlmDropdownMenuImports, LucideAngularModule],
  templateUrl: './notification-dropdown.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDropdownComponent implements OnInit {
  public websocketService = inject(WebsocketService);
  private notificationService = inject(NotificationService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Icons
  BellIcon = Bell;
  AlertIcon = TriangleAlert;
  CalendarIcon = Calendar;
  PillIcon = Pill;
  ReceiptIcon = Receipt;
  CloseIcon = X;

  notifications = signal<AppNotification[]>([]);

  ngOnInit() {
    this.fetchNotifications();
  }

  fetchNotifications() {
    this.notificationService.getUserNotifications().subscribe({
      next: (res) => {
        const notifs = res.data || [];
        this.notifications.set(notifs.slice(0, 5));

        // Update live unread count dynamically based on fetched data
        const unread = notifs.filter((n: AppNotification) => !n.read).length;
        this.websocketService.liveUnreadCount.set(unread);
      },
    });
  }

  markAsRead(notif: AppNotification) {
    if (!notif.read) {
      this.notifications.update((notifs) =>
        notifs.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
      );
      this.websocketService.liveUnreadCount.update((count) => Math.max(0, count - 1));

      this.notificationService.markAsRead(notif.id).subscribe({
        error: () => this.fetchNotifications(),
      });
    }

    this.navigateToMainPage(notif.id);
  }

  markAllAsRead() {
    this.notifications.update((notifs) => notifs.map((n) => ({ ...n, read: true })));
    this.websocketService.liveUnreadCount.set(0);

    this.notificationService.markAllAsRead().subscribe({
      error: () => this.fetchNotifications(),
    });
  }

  goToNotifications() {
    this.navigateToMainPage();
  }

  private navigateToMainPage(notifId?: number) {
    const role = this.authService.getCurrentUser()?.role;
    const basePath = role === 'PATIENT' ? '/patient/notifications' : '/notifications';

    if (notifId) {
      this.router.navigate([basePath], { queryParams: { id: notifId } });
    } else {
      this.router.navigate([basePath]);
    }
  }

  getIconProps(type: string) {
    switch (type?.toUpperCase()) {
      case 'CRITICAL':
        return {
          icon: this.AlertIcon,
          bgClass: 'bg-red-100 dark:bg-red-900/30',
          textClass: 'text-red-500',
        };
      case 'WARNING':
        return {
          icon: this.AlertIcon,
          bgClass: 'bg-amber-100 dark:bg-amber-900/30',
          textClass: 'text-amber-500',
        };
      case 'SUCCESS':
        return {
          icon: this.PillIcon,
          bgClass: 'bg-emerald-100 dark:bg-emerald-900/30',
          textClass: 'text-emerald-500',
        };
      case 'INFO':
      default:
        return {
          icon: this.ReceiptIcon,
          bgClass: 'bg-sky-100 dark:bg-sky-900/30',
          textClass: 'text-sky-500',
        };
    }
  }
}
