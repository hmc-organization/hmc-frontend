import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { AuthService } from '../auth/auth';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/users`;

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  getUsers(page: number, size: number, search: string, role: string): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('search', search)
      .set('role', role);

    return this.http.get<any>(this.apiUrl, { headers: this.getHeaders(), params });
  }

  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  createUser(userData: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, userData, { headers: this.getHeaders() });
  }

  updateUser(id: number, userData: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, userData, { headers: this.getHeaders() });
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  resetPassword(id: number, newPassword: string): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/${id}/reset-password`,
      { newPassword },
      { headers: this.getHeaders() },
    );
  }

  // --- ZIDNA UPLOAD IMAGE ---
  uploadProfileImage(id: number, formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/upload-image`, formData, {
      headers: this.getHeaders(),
    });
  }

  updateProfile(id: number, userData: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/profile`, userData, {
      headers: this.getHeaders(),
    });
  }

  removeProfileImage(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}/remove-image`, {
      headers: this.getHeaders(),
    });
  }

  changePassword(id: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/change-password`, data, {
      headers: this.getHeaders(),
    });
  }

  toggle2FA(id: number): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${id}/toggle-2fa`,
      {},
      {
        headers: this.getHeaders(),
      },
    );
  }
}
