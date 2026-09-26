import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';
import {
  FlowBoardDTO,
  FlowPatientDTO,
  FlowStage,
  TriageLevel,
  getTriageLevel,
  stageToStatus,
} from './flow-board.dto';

interface RawCard {
  appointmentId: number;
  patientId: number;
  patientName: string;
  reference: string;
  urgencyScore: number | null;
  priorityLevel: string | null;
  doctorName: string | null;
  stage: FlowStage;
  locationLabel: string | null;
  roomName: string | null;
  bedCode: string | null;
}

interface RawBoard {
  recoveryZoneOccupied: number;
  recoveryZoneTotal: number;
  cards: RawCard[];
}

function toPriority(card: RawCard): TriageLevel {
  const level = (card.priorityLevel ?? '').toUpperCase();
  if (level === 'CRITICAL' || level === 'URGENT') return level;
  return getTriageLevel(card.urgencyScore ?? 0);
}

@Injectable({
  providedIn: 'root',
})
export class FlowBoardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/flow-board`;

  getBoard(): Observable<FlowBoardDTO> {
    return this.http.get<{ data: RawBoard }>(this.apiUrl).pipe(
      map(({ data }) => ({
        recoveryOccupied: data.recoveryZoneOccupied ?? 0,
        recoveryTotal: data.recoveryZoneTotal ?? 0,
        // DECEASED cards have no column, so they are left off the board.
        patients: (data.cards ?? [])
          .map((card) => this.toPatient(card))
          .filter((patient): patient is FlowPatientDTO => patient !== null),
      })),
    );
  }

  // The backend assigns the bed/room itself; only the target stage is sent.
  transferPatient(appointmentId: number, targetStage: FlowStage): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/${appointmentId}/transfer`, { targetStage });
  }

  private toPatient(card: RawCard): FlowPatientDTO | null {
    const status = stageToStatus(card.stage);
    if (!status) return null;

    return {
      id: card.appointmentId,
      patientId: card.patientId,
      name: card.patientName,
      code: card.reference,
      triageScore: card.urgencyScore ?? 0,
      priority: toPriority(card),
      doctorName: card.doctorName ?? '—',
      stage: card.stage,
      status,
      location: card.locationLabel || card.bedCode || card.roomName || '—',
    };
  }
}
