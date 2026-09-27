import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';
import { AgendaType } from '../agenda/agenda.dto';
import { WorkloadDTO, WorkloadPeriod } from './workload.dto';

interface RawWorkload {
  rangeStart: string;
  rangeEnd: string;
  consultations: number;
  uniquePatients: number;
  avgConsultMinutes: number | null;
  cancellationRatePercent: number;
  cancelledCount: number;
  perDay: { date: string; dayLabel: string; completed: number; cancelled: number }[];
  byType: { type: AgendaType; count: number }[];
  upcomingLoad: { date: string; dayLabel: string; count: number; busiest: boolean }[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatRange(startIso: string, endIso: string): string {
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  const startText = sameMonth ? `${start.getDate()}` : `${start.getDate()} ${MONTHS[start.getMonth()]}`;
  return `${startText} – ${end.getDate()} ${MONTHS[end.getMonth()]} ${end.getFullYear()}`;
}

@Injectable({
  providedIn: 'root',
})
export class WorkloadService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/doctor/workload`;

  getWorkload(period: WorkloadPeriod): Observable<WorkloadDTO> {
    const params = new HttpParams().set('period', period.toLowerCase());

    return this.http.get<{ data: RawWorkload }>(this.apiUrl, { params }).pipe(
      map(({ data }) => ({
        period,
        rangeLabel: formatRange(data.rangeStart, data.rangeEnd),
        stats: {
          consultations: data.consultations,
          uniquePatients: data.uniquePatients,
          avgConsultMinutes: data.avgConsultMinutes,
          cancellationRate: data.cancellationRatePercent,
          cancelledCount: data.cancelledCount,
        },
        perDay: (data.perDay ?? []).map((day) => ({
          date: day.date,
          label: day.dayLabel,
          completed: day.completed,
          cancelled: day.cancelled,
        })),
        byType: data.byType ?? [],
        upcoming: data.upcomingLoad ?? [],
      })),
    );
  }
}
