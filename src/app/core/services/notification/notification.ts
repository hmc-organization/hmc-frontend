import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { AuthService } from '../auth/auth';
import { NotificationPreferenceDTO } from './notification.dto';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/notifications`;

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
