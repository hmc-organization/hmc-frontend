import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';
import { normalizeSeverity } from '../consultation/consultation';
import { PatientRecordsDTO, RecordDocumentDTO } from './records.dto';

interface RawDocument {
  id: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  uploadedAt: string;
}

interface RawMedicalRecord {
  patient: {
    id: number;
    firstName: string;
    lastName: string;
    gender: string | null;
    age: number | null;
    cin: string | null;
  };
  allergies: { id: number; name: string; severity: string }[] | null;
  vitals: {
    bloodPressure: string | null;
    heartRate: number | null;
    temperature: number | null;
    weight: number | null;
    height: number | null;
    spo2: number | null;
  } | null;
  visitHistory:
    | { appointmentId: number; date: string; reason: string | null; doctorName: string | null }[]
    | null;
  documents: RawDocument[] | null;
}

function mapDocument(raw: RawDocument): RecordDocumentDTO {
  return {
    id: raw.id,
    name: raw.fileName,
    kind: raw.fileType?.toUpperCase() === 'PDF' ? 'PDF' : 'IMG',
    date: raw.uploadedAt,
    url: raw.fileUrl,
  };
}

@Injectable({
  providedIn: 'root',
})
export class RecordsService {
  private http = inject(HttpClient);
  private patientsUrl = `${environment.apiUrl}/doctor/patients`;

  getRecords(patientId: number): Observable<PatientRecordsDTO> {
    return this.http
      .get<{ data: RawMedicalRecord }>(`${this.patientsUrl}/${patientId}/medical-record`)
      .pipe(map((res) => this.toRecords(res.data)));
  }

  uploadDocument(patientId: number, file: File): Observable<RecordDocumentDTO> {
    const body = new FormData();
    body.append('file', file);

    return this.http
      .post<{ data: RawDocument }>(`${this.patientsUrl}/${patientId}/documents`, body)
      .pipe(map((res) => mapDocument(res.data)));
  }

  private toRecords(raw: RawMedicalRecord): PatientRecordsDTO {
    const gender = raw.patient.gender;

    return {
      patient: {
        id: raw.patient.id,
        name: `${raw.patient.firstName} ${raw.patient.lastName}`.trim(),
        gender: gender ? gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase() : '—',
        age: raw.patient.age ?? 0,
        cin: raw.patient.cin ?? '—',
      },
      vitals: raw.vitals
        ? {
            bloodPressure: raw.vitals.bloodPressure ?? '',
            heartRate: raw.vitals.heartRate,
            temperature: raw.vitals.temperature,
            weight: raw.vitals.weight,
            height: raw.vitals.height,
            spo2: raw.vitals.spo2,
          }
        : null,
      allergies: (raw.allergies ?? []).map((allergy) => ({
        id: allergy.id,
        name: allergy.name,
        severity: normalizeSeverity(allergy.severity),
      })),
      consultations: (raw.visitHistory ?? []).map((visit) => ({
        id: visit.appointmentId,
        reason: visit.reason ?? 'Consultation',
        doctorName: visit.doctorName ?? '—',
        date: visit.date,
      })),
      documents: (raw.documents ?? []).map(mapDocument),
    };
  }
}
