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
  // TODO(backend): POST /rooms currently always saves null for CONSULTATION
  // rooms regardless of what's sent — hence the nullable type here. Use
  // getRoomDisplayName() below instead of this field directly in UI code.
  name: string | null;
  capacite: number | null;
  headDoctorId: number | null;
  headDoctorName: string | null;
  status: string;
  notes?: string;
  bedsSummary?: BedsSummaryDTO | null;
}

// Derives a display name from roomCode when the backend hasn't returned one
// (see TODO above). roomCode is always server-generated correctly, so this
// stays consistent even while `name` is unreliable for CONSULTATION rooms.
export function getRoomDisplayName(room: RoomDTO): string {
  if (room.name) return room.name;

  if (room.roomType === 'CONSULTATION') {
    const match = room.roomCode.match(/(\d+)$/);
    const sequence = match ? parseInt(match[1], 10) : null;
    return sequence ? `Consultation Room ${sequence}` : room.roomCode;
  }

  return room.roomCode;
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

