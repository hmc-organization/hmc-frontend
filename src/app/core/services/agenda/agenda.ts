import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { AgendaAppointmentDTO, AgendaResponseDTO } from './agenda.dto';

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

@Injectable({
  providedIn: 'root',
})
export class AgendaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/doctor/agenda`;

  getAgenda(date: string): Observable<{ data: AgendaResponseDTO }> {
    const params = new HttpParams().set('date', date);
    return this.http.get<{ data: AgendaResponseDTO }>(this.apiUrl, { params });
  }

  startConsultation(appointmentId: number): Observable<{ data: AgendaAppointmentDTO }> {
    return this.http.post<{ data: AgendaAppointmentDTO }>(`${this.apiUrl}/${appointmentId}/start`, {});
  }

  completeConsultation(appointmentId: number): Observable<{ data: AgendaAppointmentDTO }> {
    return this.http.post<{ data: AgendaAppointmentDTO }>(`${this.apiUrl}/${appointmentId}/complete`, {});
  }
}
