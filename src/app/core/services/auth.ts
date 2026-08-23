import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials);
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  // 🔥 ZEDNA FORGOT PASSWORD
  forgotPassword(email: string): Observable<any> {
    // K-n-siftou l-email f body (wla kima tsnaha l-controller dyalek f Spring Boot)
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  // 🔥 ZEDNA RESET PASSWORD
  resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, { token, newPassword });
  }

  saveToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jwt_token', token);
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('jwt_token');
    }
    return null;
  }

  getCurrentUser(): any {
    if (typeof window === 'undefined') return null;
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = token.split('.')[1];
      const decodedToken = JSON.parse(atob(payload));

      return {
        id: decodedToken.id,
        name: `${decodedToken.firstName || ''} ${decodedToken.lastName || ''}`.trim() || 'HMC User',
        email: decodedToken.email || decodedToken.sub,
        role: decodedToken.role || 'RESPONSABLE_IT', // Fallback l t-tajarib
      };
    } catch (error) {
      console.error('Error decoding token', error);
      return null;
    }
  }
}
