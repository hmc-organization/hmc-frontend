import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DepartmentDTO, DepartmentPageResponse, DepartmentStatsDTO } from './department.dto';
import { environment } from '../../../../environments/environment.development';

// Structure des réponses backend
interface SuccessResponse<T> {
  status: number;
  title: string;
  message: string;
  data: T;
  timestamp?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DepartmentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/departments`;
  private appointmentsUrl = `${environment.apiUrl}/appointments`;

  // ============================================
  // ✅ NOUVELLE MÉTHODE pour Book Appointment
  // Endpoint : GET /api/appointments/available-departments
  // Accessible par PATIENT (dans /api/appointments/**)
  // ============================================
  getAvailableDepartmentsForBooking(): Observable<DepartmentDTO[]> {
    return this.http
      .get<SuccessResponse<DepartmentDTO[]>>(`${this.appointmentsUrl}/available-departments`)
      .pipe(map(res => res.data));
  }

  // ============================================
  // MÉTHODES ADMIN (gardées telles quelles)
  // ============================================

  getDepartments(
    page: number = 0,
    size: number = 5,
    search: string = '',
    status?: string,
  ): Observable<{ data: DepartmentPageResponse }> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    if (status?.trim()) {
      params = params.set('status', status.trim());
    }

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params });
  }

  // ✅ CORRECTION : 'ACTIVE' au lieu de 'INACTIVE'
  getAvailableDepartments(status: string = 'ACTIVE'): Observable<{ data: DepartmentPageResponse }> {
    const params = new HttpParams()
      .set('status', status)
      .set('page', '0')
      .set('size', '100');

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params });
  }

  getDepartmentStats(): Observable<{ data: DepartmentStatsDTO }> {
    return this.http.get<{ data: DepartmentStatsDTO }>(`${this.apiUrl}/stats`);
  }

  createDepartment(data: Partial<DepartmentDTO>): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateDepartment(id: number, data: Partial<DepartmentDTO>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  deleteDepartment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
