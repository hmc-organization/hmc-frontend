export type AgendaType = 'CONSULTATION' | 'FOLLOW_UP' | 'EMERGENCY';

export type AgendaStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface AgendaAppointmentDTO {
  id: number;
  reference: string;
  patientId: number;
  patientName: string;
  appointmentDate: string;
  appointmentTime: string;
  type: AgendaType;
  status: AgendaStatus;
  reason: string | null;
}

export interface AgendaStatsDTO {
  appointmentsToday: number;
  completedToday: number;
  waitingCount: number;
  avgConsultMinutes: number | null;
  nextPatientId: number | null;
  nextPatientName: string | null;
  nextPatientTime: string | null;
}

export interface AgendaResponseDTO {
  stats: AgendaStatsDTO;
  appointments: AgendaAppointmentDTO[];
}

export type AgendaAlertSeverity = 'CRITICAL' | 'WARNING';

export interface AgendaAlertDTO {
  id: number;
  severity: AgendaAlertSeverity;
  title: string;
  message: string;
  minutesAgo: number | null;
}
