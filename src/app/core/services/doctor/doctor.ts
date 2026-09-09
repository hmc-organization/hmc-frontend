import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { DoctorTypeDTO } from './doctor.dto';

@Injectable({
  providedIn: 'root',
})
export class DoctorService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/doctor-types`;

  getDoctorTypes(departmentId: number): Observable<{ data: DoctorTypeDTO[] }> {
    const params = new HttpParams().set('departmentId', departmentId.toString());
    return this.http.get<{ data: DoctorTypeDTO[] }>(this.apiUrl, { params });
  }
}