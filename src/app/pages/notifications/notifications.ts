import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LucideAngularModule,
  Calendar,
  Pill,
  Receipt,
  X,
  Bell,
  TriangleAlert,
} from 'lucide-angular';
import { HeaderService } from '../../core/services/header/header';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import {
  AppNotification,
  NotificationService,
} from '../../core/services/notification/notification';
import { WebsocketService } from '../../core/services/websocket/websocket';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './notifications.html',
})
export class NotificationsComponent implements OnInit {
  private headerService = inject(HeaderService);
  private notificationService = inject(NotificationService);
  public websocketService = inject(WebsocketService); // Changed to public to listen to live updates
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Icons
  AlertIcon = TriangleAlert;
  CalendarIcon = Calendar;
  PillIcon = Pill;
  ReceiptIcon = Receipt;
  CloseIcon = X;
  BellIcon = Bell;

  // State Signals
  activeFilter = signal<'All' | 'Unread' | 'Read'>('All');
  selectedNotif = signal<AppNotification | null>(null);
  notifications = this.notificationService.notifications;
  isLoading = signal<boolean>(true);

  ngOnInit() {
    this.headerService.setHeader('Notifications', 'Alerts and reminders');

    this.route.queryParams.subscribe((params) => {
      const idFromUrl = params['id'];
      if (idFromUrl) {
        if (this.notifications().length > 0) {
          this.isLoading.set(false);
          this.openNotificationFromUrl(Number(idFromUrl));
        } else {
          this.fetchNotifications(Number(idFromUrl));
        }
      } else {
        this.fetchNotifications();
      }
    });
  }

  fetchNotifications(idToSelect: number | null = null) {
    this.isLoading.set(true);
    this.notificationService.getUserNotifications().subscribe({
      next: (res) => {
        const fetchedNotifs = res.data || [];
        this.notificationService.setNotifications(fetchedNotifs);
        this.isLoading.set(false);

        // Update live unread count
        const unread = fetchedNotifs.filter((n: AppNotification) => !n.read).length;
        this.websocketService.liveUnreadCount.set(unread);

        if (idToSelect) {
          this.openNotificationFromUrl(idToSelect);
        }
      },
      error: () => {
        toast.error('Failed to load notifications');
        this.isLoading.set(false);
      },
    });
  }

  openNotificationFromUrl(id: number) {
    const found = this.notifications().find((n) => Number(n.id) === Number(id));
    if (found) {
      this.selectedNotif.set(found);

      if (!found.read) {
        this.selectNotification(found);
      }
    }
  }

  get filteredNotifications() {
    if (this.activeFilter() === 'Unread') return this.notifications().filter((n) => !n.read);
    if (this.activeFilter() === 'Read') return this.notifications().filter((n) => n.read);
    return this.notifications();
  }

  get unreadCount() {
    return this.notifications().filter((n) => !n.read).length;
  }

  setFilter(filter: 'All' | 'Unread' | 'Read') {
    this.activeFilter.set(filter);
    this.selectedNotif.set(null);
  }

  selectNotification(notif: AppNotification) {
    this.selectedNotif.set(notif);

    if (!notif.read) {
      this.notificationService.setNotificationRead(notif.id, true);

      this.websocketService.liveUnreadCount.update((count) => Math.max(0, count - 1));

      this.notificationService.markAsRead(notif.id).subscribe({
        error: () => {
          this.notificationService.setNotificationRead(notif.id, false);
          this.websocketService.liveUnreadCount.update((count) => count + 1);
        },
      });
    }
  }

  markAllRead() {
    this.notificationService.setAllNotificationsRead();

    const previousCount = this.websocketService.liveUnreadCount();
    this.websocketService.liveUnreadCount.set(0);

    this.notificationService.markAllAsRead().subscribe({
      next: () => toast.success('All notifications marked as read'),
      error: () => {
        toast.error('Failed to mark all as read');
        this.fetchNotifications();
        this.websocketService.liveUnreadCount.set(previousCount);
      },
    });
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
