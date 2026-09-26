import { AgendaType } from '../agenda/agenda.dto';

export type AllergySeverity = 'MILD' | 'MODERATE' | 'SEVERE';

export interface AllergyDTO {
  id?: number;
  name: string;
  severity: AllergySeverity;
}

export interface ConsultationPatientDTO {
  id: number;
  name: string;
  gender: string;
  age: number;
  dateOfBirth: string;
  cin: string;
  phone: string;
}

export interface ConsultationDocumentDTO {
  id: number;
  name: string;
  kind: 'PDF' | 'IMG';
  dateLabel: string;
  url?: string;
}

export interface VitalsDTO {
  bloodPressure: string;
  heartRate: number | null;
  temperature: number | null;
  weight: number | null;
  height: number | null;
  spo2?: number | null;
  bmi?: number | null;
}

export interface ConsultationSessionDTO {
  appointmentId: number;
  reference: string;
  status: string;
  startedAt: string | null;
  scheduledTime: string;
  visitType: AgendaType;
  reason: string;
  lastVisit: string;
  patient: ConsultationPatientDTO;
  allergies: AllergyDTO[];
  documents: ConsultationDocumentDTO[];
  vitals: VitalsDTO;
  notes: string;
}

export interface FollowUpRequest {
  date: string;
  time: string;
  durationMinutes: 15 | 30;
}

export interface PrescriptionFormValue {
  medication: string;
  dosage: string;
  duration: string;
  instructions: string;
}

export interface PrescriptionRequestDTO extends PrescriptionFormValue {
  patientId: number;
}
