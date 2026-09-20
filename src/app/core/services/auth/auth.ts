import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/auth`;

  currentUserSignal = signal<any>(null);

  constructor() {
    this.currentUserSignal.set(this.getCurrentUser());
  }

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials);
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string, confirmPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, { token, newPassword, confirmPassword });
  }

  saveToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jwt_token', token);
      this.currentUserSignal.set(this.getCurrentUser());
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('jwt_token');
    }
    return null;
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('jwt_token');
      this.currentUserSignal.set(null);
    }
    this.router.navigate(['/login']);
  }

  getCurrentUser(): any {
    if (typeof window === 'undefined') return null;
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = token.split('.')[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const pad = base64.length % 4;
      const paddedBase64 = pad ? base64 + '='.repeat(4 - pad) : base64;

      const decodedToken = JSON.parse(atob(paddedBase64));

      return {
        id: decodedToken.id,
        name: `${decodedToken.firstName || ''} ${decodedToken.lastName || ''}`.trim() || 'HMC User',
        email: decodedToken.email || null,
        cin: decodedToken.cin || null,
        role: decodedToken.role || 'RESPONSABLE_IT',
        requiresPasswordSetup: decodedToken.requires_password_setup || false,
      };
    } catch (error) {
      console.error('Error decoding token', error);
      return null;
    }
  }

  googleLogin(idToken: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/google`, { idToken });
  }

  completeProfile(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/complete-profile`, data);
  }

  getInitials(name?: string): string {
    if (!name) return 'HM';
    const nameParts = name.trim().split(/\s+/);
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
    }
    return nameParts[0].substring(0, 2).toUpperCase();
  }

  verify2FA(data: { userId: number; code: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-2fa`, data);
  }
}
