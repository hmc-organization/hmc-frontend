import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DepartmentDTO, DepartmentPageResponse } from './department.dto';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class DepartmentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/departments`;

  private getMockGradeCount(department: DepartmentDTO): number {
    // TODO(backend): replace this frontend mock with the real API response for department grade coverage.
    const mockCounts = [5, 5, 5, 4, 2];
    return mockCounts[(department.id - 1) % mockCounts.length] ?? 3;
  }

  private withMockGradeData(items: DepartmentDTO[] = []): DepartmentDTO[] {
    // TODO(backend): populate gradeCount from the department API instead of mocking it here.
    return items.map((department) => ({
      ...department,
      gradeCount: department.gradeCount ?? this.getMockGradeCount(department),
    }));
  }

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

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params }).pipe(
      map((response) => ({
        ...response,
        data: {
          ...response.data,
          items: this.withMockGradeData(response.data?.items ?? []),
        },
      })),
    );
  }

  getAvailableDepartments(status: string = 'INACTIVE'): Observable<{ data: DepartmentPageResponse }> {
    const params = new HttpParams()
      .set('status', status)
      .set('page', '0')
      .set('size', '10');

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params }).pipe(
      map((response) => ({
        ...response,
        data: {
          ...response.data,
          items: this.withMockGradeData(response.data?.items ?? []),
        },
      })),
    );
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
