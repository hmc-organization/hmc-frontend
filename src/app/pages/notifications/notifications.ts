import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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

interface NotificationMock {
  id: number;
  title: string;
  message: string;
  fullMessage: string;
  time: string;
  fullDate: string;
  type: 'critical' | 'calendar' | 'pill' | 'receipt';
  isRead: boolean;
  channels: string[];
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './notifications.html',
})
export class NotificationsComponent implements OnInit {
  private headerService = inject(HeaderService);

  // Icons
  AlertIcon = TriangleAlert;
  CalendarIcon = Calendar;
  PillIcon = Pill;
  ReceiptIcon = Receipt;
  CloseIcon = X;
  BellIcon = Bell;

  // State Signals
  activeFilter = signal<'All' | 'Unread' | 'Read'>('All');
  selectedNotif = signal<NotificationMock | null>(null);

  // Mock Data (Ghadi t-tbeddel b l-Appel API dyal l-Backend mn be3d)
  notifications = signal<NotificationMock[]>([
    {
      id: 1,
      title: 'Critical triage alert',
      message:
        'Claire Martin (RDV-901) — low O₂ saturation detected during automated vitals check. Immediate review required.',
      fullMessage:
        "Patient Claire Martin (RDV-901) has been flagged by the automated vitals monitoring system for a critically low oxygen saturation reading of 88% SpO₂ (normal: 95-100%). The alert was triggered at 08:42 AM during her pre-consultation check. The attending nurse has been notified. Please review the patient's chart and follow the escalation protocol immediately.",
      time: '3 min ago',
      fullDate: 'Today, 08:42 AM — Mon Sep 21, 2026',
      type: 'critical',
      isRead: false,
      channels: ['In-App', 'SMS'],
    },
    {
      id: 2,
      title: 'Appointment confirmed',
      message: 'Your appointment tomorrow at 10:00 AM with Dr. Jenkins has been confirmed.',
      fullMessage:
        'Your scheduled consultation with Dr. Jenkins (Cardiology) has been confirmed for tomorrow, Tuesday September 22, 2026 at 10:00 AM. Please arrive 10 minutes early at the reception desk. Fee is collected upon arrival. Your reference number is APT-1098.',
      time: '1h ago',
      fullDate: 'Today, 07:45 AM — Mon Sep 21, 2026',
      type: 'calendar',
      isRead: false,
      channels: ['In-App', 'Email', 'WhatsApp'],
    },
    {
      id: 3,
      title: 'Prescription ready',
      message: 'Atorvastatin 20mg is ready for pickup at the hospital pharmacy.',
      fullMessage:
        'Your prescription for Atorvastatin 20mg is now ready for pickup at the ground floor pharmacy. Please bring your ID card.',
      time: '3h ago',
      fullDate: 'Today, 05:30 AM — Mon Sep 21, 2026',
      type: 'pill',
      isRead: true,
      channels: ['In-App', 'SMS'],
    },
    {
      id: 4,
      title: 'Payment received',
      message: 'Invoice INV-892 for $150 has been successfully processed.',
      fullMessage:
        'Payment of $150 for Invoice INV-892 was received successfully. A copy of the receipt has been emailed to you.',
      time: 'Yesterday',
      fullDate: 'Yesterday, 14:15 PM — Sun Sep 20, 2026',
      type: 'receipt',
      isRead: true,
      channels: ['In-App', 'Email'],
    },
  ]);

  ngOnInit() {
    this.headerService.setHeader('Notifications', 'Alerts and reminders');
  }

  // Getters for computed state in template
  get filteredNotifications() {
    if (this.activeFilter() === 'Unread') return this.notifications().filter((n) => !n.isRead);
    if (this.activeFilter() === 'Read') return this.notifications().filter((n) => n.isRead);
    return this.notifications();
  }

  get unreadCount() {
    return this.notifications().filter((n) => !n.isRead).length;
  }

  // Actions
  setFilter(filter: 'All' | 'Unread' | 'Read') {
    this.activeFilter.set(filter);
    this.selectedNotif.set(null); // Close the side panel when filter changes
  }

  selectNotification(notif: NotificationMock) {
    this.selectedNotif.set(notif);
    // Mark as read immediately when clicked (later we will call an API here)
    if (!notif.isRead) {
      this.notifications.update((notifs) =>
        notifs.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)),
      );
    }
  }

  markAllRead() {
    this.notifications.update((notifs) => notifs.map((n) => ({ ...n, isRead: true })));
  }

  getIconProps(type: string) {
    switch (type) {
      case 'critical':
        return {
          icon: this.AlertIcon,
          bgClass: 'bg-red-100 dark:bg-red-900/30',
          textClass: 'text-red-500',
        };
      case 'calendar':
        return {
          icon: this.CalendarIcon,
          bgClass: 'bg-sky-100 dark:bg-sky-900/30',
          textClass: 'text-sky-500',
        };
      case 'pill':
        return {
          icon: this.PillIcon,
          bgClass: 'bg-emerald-100 dark:bg-emerald-900/30',
          textClass: 'text-emerald-500',
        };
      default:
        return {
          icon: this.ReceiptIcon,
          bgClass: 'bg-slate-100 dark:bg-slate-800',
          textClass: 'text-slate-500',
        };
    }
  }
}
