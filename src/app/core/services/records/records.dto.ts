import { AllergyDTO, VitalsDTO } from '../consultation/consultation.dto';

export interface RecordConsultationDTO {
  id: number;
  reason: string;
  doctorName: string;
  date: string;
}

export interface RecordDocumentDTO {
  id: number;
  name: string;
  kind: 'PDF' | 'IMG';
  date: string;
  url?: string;
}

export interface PatientRecordsDTO {
  patient: {
    id: number;
    name: string;
    gender: string;
    age: number;
    cin: string;
  };
  vitals: VitalsDTO | null;
  allergies: AllergyDTO[];
  consultations: RecordConsultationDTO[];
  documents: RecordDocumentDTO[];
}
