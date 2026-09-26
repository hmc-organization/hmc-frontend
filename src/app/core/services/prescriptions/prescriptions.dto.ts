export interface PrescriptionHistoryDTO {
  id: number;
  medication: string;
  dosage: string;
  patientName: string;
  patientCin: string;
  date: string;
}

export interface PrescriptionPageResponse {
  items: PrescriptionHistoryDTO[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
}
