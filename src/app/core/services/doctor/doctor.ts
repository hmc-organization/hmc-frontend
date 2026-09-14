import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { DoctorTypeDTO } from './doctor.dto';

@Injectable({
  providedIn: 'root',
})
export class DoctorService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/departments`;

  getDoctorTypes(departmentName: string): Observable<{ data: DoctorTypeDTO[] }> {
    const encodedDepartmentName = encodeURIComponent(departmentName);
    return this.http
      .get<{ data: unknown }>(`${this.apiUrl}/${encodedDepartmentName}/available-grades`)
      .pipe(
        map((response: { data: unknown }) => ({
          data: this.normalizeDoctorTypes(response.data),
        })),
      );
  }

  private normalizeDoctorTypes(data: unknown): DoctorTypeDTO[] {
    const values = Array.isArray(data)
      ? data
      : data && typeof data === 'object' && 'grades' in data && Array.isArray(data.grades)
        ? data.grades
        : [];

    return values
      .map((value, index) => {
        if (typeof value === 'string') {
          return { id: index, name: value };
        }

        if (value && typeof value === 'object') {
          const item = value as { id?: number; name?: string; grade?: string };
          const name = item.name ?? item.grade;

          if (name) {
            return { id: item.id ?? index, name };
          }
        }

        return null;
      })
      .filter((value): value is DoctorTypeDTO => value !== null);
  }
}