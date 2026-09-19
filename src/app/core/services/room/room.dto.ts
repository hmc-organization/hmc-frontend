export type RoomType = 'CONSULTATION' | 'URGENCY';

export type BedStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';

export interface BedsSummaryDTO {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
}

export interface RoomDTO {
  id: number;
  departmentId: number;
  departmentName: string;
  roomCode: string;
  roomType: RoomType;
  name: string;
  capacite: number | null;
  headDoctorId: number | null;
  headDoctorName: string | null;
  status: string;
  notes?: string;
  bedsSummary?: BedsSummaryDTO | null;
}

export interface RoomCreateRequest {
  departmentId: number;
  roomType: RoomType;
  name: string;
  headDoctorId?: number | null;
  capacite?: number | null;
  notes?: string;
  status?: string;
}

export interface RoomUpdateRequest {
  notes?: string;
  status?: string;
  headDoctorId?: number | null;
  capacite?: number | null;
}

export interface BedDTO {
  id: number;
  bedCode: string;
  status: BedStatus;
}

export interface BedStatusUpdateRequest {
  status: BedStatus;
}

export interface RoomStatsDTO {
  totalRooms: number;
  urgencyRooms: number;
  consultationRooms: number;
  totalBeds: number;
  availableBeds: number;
}

// TODO(backend): no catalog endpoint exists for urgency room names yet; this stays
// a frontend-only picklist until one is added. Spelling must match the backend's
// validation list exactly, including the lack of accents on "Operatoire"/"Reanimation".
export const URGENCY_ROOM_NAMES: string[] = [
  "Salle d'urgence",
  'Bloc Operatoire',
  'Reanimation',
  'Salle de Surveillance',
];
