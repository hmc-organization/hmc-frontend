import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
<<<<<<< HEAD
import { DepartmentDTO, DepartmentPageResponse } from './department.dto';
=======
import { DepartmentDTO, DepartmentPageResponse, DepartmentStatsDTO } from './department.dto';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class DepartmentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/departments`;

  getDepartments(
    page: number = 0,
    size: number = 5,
    search: string = '',
    status?: string,
  ): Observable<{ data: DepartmentPageResponse }> {
    let params = new HttpParams().set('page', page.toString()).set('size', size.toString());

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    if (status?.trim()) {
      params = params.set('status', status.trim());
    }

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params });
  }

  getAvailableDepartments(status: string = 'INACTIVE'): Observable<{ data: DepartmentPageResponse }> {
    const params = new HttpParams()
      .set('status', status)
      .set('page', '0')
      .set('size', '10');

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params });
  }

<<<<<<< HEAD
=======
  getDepartmentStats(): Observable<{ data: DepartmentStatsDTO }> {
    return this.http.get<{ data: DepartmentStatsDTO }>(`${this.apiUrl}/stats`);
  }

>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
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
