import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { AgendaType } from '../agenda/agenda.dto';
import {
  AllergyDTO,
  AllergySeverity,
  ConsultationDocumentDTO,
  ConsultationSessionDTO,
  FollowUpRequest,
  PrescriptionRequestDTO,
  VitalsDTO,
} from './consultation.dto';

interface RawWorkspace {
  appointmentId: number;
  reference: string;
  appointmentDate: string;
  appointmentTime: string;
  type: AgendaType;
  status: string;
  reason: string | null;
  startedAt: string | null;
  patient: {
    id: number;
    firstName: string;
    lastName: string;
    gender: string | null;
    dateOfBirth: string | null;
    age: number | null;
    cin: string | null;
    phone: string | null;
  };
  lastVisitDate: string | null;
  allergies: { id: number; name: string; severity: string }[] | null;
  vitals: {
    bloodPressure: string | null;
    heartRate: number | null;
    temperature: number | null;
    weight: number | null;
    height: number | null;
    spo2: number | null;
    bmi: number | null;
  } | null;
  clinicalNotes: string | null;
}

interface RawDocument {
  id: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  uploadedAt: string;
}

export function formatDateLabel(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function normalizeSeverity(severity: string | null | undefined): AllergySeverity {
  const value = (severity ?? '').toUpperCase();
  return value === 'SEVERE' || value === 'MODERATE' ? value : 'MILD';
}

export function mapDocument(raw: RawDocument): ConsultationDocumentDTO {
  return {
    id: raw.id,
    name: raw.fileName,
    kind: raw.fileType?.toUpperCase() === 'PDF' ? 'PDF' : 'IMG',
    dateLabel: formatDateLabel(raw.uploadedAt),
    url: raw.fileUrl,
  };
}

@Injectable({
  providedIn: 'root',
})
export class ConsultationService {
  private http = inject(HttpClient);
  private workspaceUrl = `${environment.apiUrl}/doctor/appointments`;
  private patientsUrl = `${environment.apiUrl}/doctor/patients`;

  getSession(appointmentId: number): Observable<ConsultationSessionDTO> {
    return this.http
      .get<{ data: RawWorkspace }>(`${this.workspaceUrl}/${appointmentId}/workspace`)
      .pipe(
        // The workspace has no documents: they live on the patient, fetched right after.
        switchMap((res) =>
          this.getDocuments(res.data.patient.id).pipe(
            map((documents) => this.buildSession(res.data, documents)),
          ),
        ),
      );
  }

  getDocuments(patientId: number): Observable<ConsultationDocumentDTO[]> {
    return this.http
      .get<{ data: RawDocument[] }>(`${this.patientsUrl}/${patientId}/documents`)
      .pipe(
        map((res) => (res.data ?? []).map(mapDocument)),
        catchError(() => of([])),
      );
  }

  buildSession(raw: RawWorkspace, documents: ConsultationDocumentDTO[]): ConsultationSessionDTO {
    const vitals = raw.vitals;
    return {
      appointmentId: raw.appointmentId,
      reference: raw.reference,
      status: raw.status,
      startedAt: raw.startedAt,
      scheduledTime: (raw.appointmentTime ?? '').slice(0, 5),
      visitType: raw.type,
      reason: raw.reason ?? '—',
      lastVisit: formatDateLabel(raw.lastVisitDate),
      patient: {
        id: raw.patient.id,
        name: `${raw.patient.firstName} ${raw.patient.lastName}`.trim(),
        gender: raw.patient.gender ?? '—',
        age: raw.patient.age ?? 0,
        dateOfBirth: formatDateLabel(raw.patient.dateOfBirth),
        cin: raw.patient.cin ?? '—',
        phone: raw.patient.phone ?? '—',
      },
      allergies: (raw.allergies ?? []).map((allergy) => ({
        id: allergy.id,
        name: allergy.name,
        severity: normalizeSeverity(allergy.severity),
      })),
      documents,
      vitals: {
        bloodPressure: vitals?.bloodPressure ?? '',
        heartRate: vitals?.heartRate ?? null,
        temperature: vitals?.temperature ?? null,
        weight: vitals?.weight ?? null,
        height: vitals?.height ?? null,
        spo2: vitals?.spo2 ?? null,
        bmi: vitals?.bmi ?? null,
      },
      notes: raw.clinicalNotes ?? '',
    };
  }

  saveVitals(appointmentId: number, vitals: VitalsDTO): Observable<unknown> {
    return this.http.put(`${this.workspaceUrl}/${appointmentId}/vitals`, {
      bloodPressure: vitals.bloodPressure || null,
      heartRate: vitals.heartRate,
      temperature: vitals.temperature,
      weight: vitals.weight,
      height: vitals.height,
      spo2: vitals.spo2 ?? null,
    });
  }

  saveNotes(appointmentId: number, notes: string): Observable<unknown> {
    return this.http.put(`${this.workspaceUrl}/${appointmentId}/notes`, { notes });
  }

  addAllergy(appointmentId: number, allergy: AllergyDTO): Observable<AllergyDTO> {
    return this.http
      .post<{ data: { id: number; name: string; severity: string } | null }>(
        `${this.workspaceUrl}/${appointmentId}/allergies`,
        { name: allergy.name, severity: allergy.severity },
      )
      .pipe(
        map((res) => ({
          id: res.data?.id,
          name: res.data?.name ?? allergy.name,
          severity: normalizeSeverity(res.data?.severity ?? allergy.severity),
        })),
      );
  }

  bookFollowUp(appointmentId: number, request: FollowUpRequest): Observable<unknown> {
    return this.http.post(`${this.workspaceUrl}/${appointmentId}/follow-up`, request);
  }

  issuePrescription(prescription: PrescriptionRequestDTO): Observable<unknown> {
    return this.http.post(`${environment.apiUrl}/prescriptions`, prescription);
  }

  uploadDocument(patientId: number, file: File): Observable<ConsultationDocumentDTO> {
    const body = new FormData();
    body.append('file', file);

    return this.http
      .post<{ data: RawDocument }>(`${this.patientsUrl}/${patientId}/documents`, body)
      .pipe(map((res) => mapDocument(res.data)));
  }

  // Cloudinary serves the file cross-origin, so a plain <a download> would just navigate.
  // fetch (not HttpClient) keeps the API bearer token away from the CDN.
  async downloadFile(url: string, fileName: string): Promise<void> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Download failed (${response.status})`);

    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(objectUrl);
  }
}
