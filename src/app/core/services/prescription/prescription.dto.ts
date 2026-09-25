// prescription.dto.ts
export interface PrescriptionDTO {
  id: number;
  medication: string;
  dosage: string;
  duration: string;
  instructions: string;
  prescribedBy: string;
  prescribedByGrade: string;
  status: string;
  createdAt: string;
}

// Ajoutez cette interface pour gérer le wrapper de votre backend
export interface SuccessResponse<T> {
  status: number;
  title: string;
  message: string;
  data: T;
  timestamp: string;
}
