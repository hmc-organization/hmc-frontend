import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';
import { normalizeSeverity } from '../consultation/consultation';
import { MyPatientDTO } from './my-patients.dto';

interface RawPatientListItem {
  id: number;
  firstName: string;
  lastName: string;
  cin: string | null;
  age: number | null;
  lastSeenDate: string | null;
  lastReason: string | null;
  bloodPressure: string | null;
  heartRate: number | null;
  weight: number | null;
}

interface RawMedicalRecord {
  patient: {
    id: number;
    firstName: string;
    lastName: string;
    gender: string | null;
    dateOfBirth: string | null;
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
  } | null;
  clinicalNotes: string | null;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatBirthDate(dateOfBirth: string | null): string {
  if (!dateOfBirth) return '—';

  const date = new Date(`${dateOfBirth}T00:00:00`);
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatGender(gender: string | null): string {
  if (!gender) return '—';
  return gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();
}

@Injectable({
  providedIn: 'root',
})
export class MyPatientsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/doctor/patients`;

  getMyPatients(search = ''): Observable<MyPatientDTO[]> {
    let params = new HttpParams();
    if (search.trim()) params = params.set('search', search.trim());

    return this.http
      .get<{ data: RawPatientListItem[] }>(this.apiUrl, { params })
      .pipe(map((res) => (res.data ?? []).map((item) => this.toPatient(item))));
  }

  // The list only carries card fields; the summary dialog completes them from the medical record.
  getSummary(patient: MyPatientDTO): Observable<MyPatientDTO> {
    return this.http
      .get<{ data: RawMedicalRecord }>(`${this.apiUrl}/${patient.id}/medical-record`)
      .pipe(
        map(({ data }) => ({
          ...patient,
          gender: formatGender(data.patient?.gender ?? null),
          age: data.patient?.age ?? patient.age,
          dateOfBirth: formatBirthDate(data.patient?.dateOfBirth ?? null),
          allergies: (data.allergies ?? []).map((allergy) => ({
            id: allergy.id,
            name: allergy.name,
            severity: normalizeSeverity(allergy.severity),
          })),
          vitals: data.vitals
            ? {
                bloodPressure: data.vitals.bloodPressure ?? '',
                heartRate: data.vitals.heartRate,
                temperature: data.vitals.temperature,
                weight: data.vitals.weight,
                height: data.vitals.height,
              }
            : patient.vitals,
          clinicalNote: data.clinicalNotes || null,
        })),
      );
  }

  private toPatient(item: RawPatientListItem): MyPatientDTO {
    return {
      id: item.id,
      name: `${item.firstName} ${item.lastName}`.trim(),
      cin: item.cin ?? '—',
      gender: '—',
      age: item.age ?? 0,
      dateOfBirth: '—',
      lastVisitDate: item.lastSeenDate,
      lastReason: item.lastReason,
      vitals: {
        bloodPressure: item.bloodPressure ?? '',
        heartRate: item.heartRate,
        temperature: null,
        weight: item.weight,
        height: null,
      },
      allergies: [],
      clinicalNote: null,
    };
  }
}
