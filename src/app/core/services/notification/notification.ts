import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { AuthService } from '../auth/auth';
import { NotificationPreferenceDTO } from './notification.dto';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  channels?: string[];
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/notifications`;

  readonly notifications = signal<AppNotification[]>([]);

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  getPreferences(): Observable<any> {
    return this.http.get(`${this.apiUrl}/preferences`, { headers: this.getHeaders() });
  }

  updatePreferences(data: NotificationPreferenceDTO): Observable<any> {
    return this.http.put(`${this.apiUrl}/preferences`, data, { headers: this.getHeaders() });
  }

  getUserNotifications(): Observable<any> {
    return this.http.get(`${this.apiUrl}`, { headers: this.getHeaders() });
  }

  setNotifications(notifications: AppNotification[]): void {
    this.notifications.set(notifications);
  }

  addNotification(notification: AppNotification): boolean {
    let added = false;

    this.notifications.update((notifications) => {
      if (notifications.some((existing) => existing.id === notification.id)) {
        return notifications;
      }

      added = true;
      return [notification, ...notifications];
    });

    return added;
  }

  setNotificationRead(notificationId: number, read: boolean): void {
    this.notifications.update((notifications) =>
      notifications.map((notification) =>
        notification.id === notificationId ? { ...notification, read } : notification,
      ),
    );
  }

  setAllNotificationsRead(): void {
    this.notifications.update((notifications) =>
      notifications.map((notification) => ({ ...notification, read: true })),
    );
  }

  markAsRead(notifId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${notifId}/read`, {}, { headers: this.getHeaders() });
  }

  getUnreadCount(): Observable<any> {
    return this.http.get(`${this.apiUrl}/unread-count`, { headers: this.getHeaders() });
  }

  markAllAsRead(): Observable<any> {
    return this.http.put(`${this.apiUrl}/read-all`, {}, { headers: this.getHeaders() });
  }
}
