import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { AuthService } from '../auth/auth';
import { UserDTO } from '../user/user.dto';

export interface PatientRegistrationRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  cin?: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE';
  address?: string;
}

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/patients`;

  private getHeaders() {
    return new HttpHeaders({ Authorization: `Bearer ${this.authService.getToken()}` });
  }

  getPatients(page: number, size: number, search: string): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('search', search);
    return this.http.get<any>(this.apiUrl, { headers: this.getHeaders(), params });
  }

  createPatient(patient: PatientRegistrationRequest): Observable<{ data: UserDTO }> {
    return this.http.post<{ data: UserDTO }>(this.apiUrl, patient, {
      headers: this.getHeaders(),
    });
  }

  updatePatient(id: number, patient: PatientRegistrationRequest): Observable<{ data: UserDTO }> {
    return this.http.put<{ data: UserDTO }>(`${this.apiUrl}/${id}`, patient, {
      headers: this.getHeaders(),
    });
  }
}
