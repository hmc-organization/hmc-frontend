// Board columns shown to the doctor (IN_ICU and IN_SURVEILLANCE share "In recovery").
export type FlowStatus = 'WAITING' | 'IN_BED' | 'IN_SURGERY' | 'IN_RECOVERY' | 'DISCHARGED';

// Stages the backend understands for POST /flow-board/{appointmentId}/transfer.
export type FlowStage =
  | 'WAITING'
  | 'IN_URGENCY_ROOM'
  | 'IN_SURGERY'
  | 'IN_ICU'
  | 'IN_SURVEILLANCE'
  | 'DISCHARGED'
  | 'DECEASED';

export type TriageLevel = 'CRITICAL' | 'URGENT' | 'STABLE';

export interface FlowPatientDTO {
  // Appointment id: one card per appointment, and what the transfer endpoint expects.
  id: number;
  patientId: number;
  name: string;
  code: string;
  triageScore: number;
  priority: TriageLevel;
  doctorName: string;
  stage: FlowStage;
  status: FlowStatus;
  location: string;
}

export interface FlowBoardDTO {
  recoveryOccupied: number;
  recoveryTotal: number;
  patients: FlowPatientDTO[];
}

export interface FlowColumnConfig {
  status: FlowStatus;
  label: string;
  dotClass: string;
}

export interface FlowStageOption {
  stage: FlowStage;
  label: string;
  dotClass: string;
}

export const FLOW_COLUMNS: FlowColumnConfig[] = [
  { status: 'WAITING', label: 'Waiting', dotClass: 'bg-slate-400' },
  { status: 'IN_BED', label: 'In bed', dotClass: 'bg-sky-500' },
  { status: 'IN_SURGERY', label: 'In surgery', dotClass: 'bg-red-500' },
  { status: 'IN_RECOVERY', label: 'In recovery', dotClass: 'bg-amber-500' },
  { status: 'DISCHARGED', label: 'Discharged', dotClass: 'bg-emerald-500' },
];

export const FLOW_STAGE_OPTIONS: FlowStageOption[] = [
  { stage: 'WAITING', label: 'Waiting', dotClass: 'bg-slate-400' },
  { stage: 'IN_URGENCY_ROOM', label: 'In bed', dotClass: 'bg-sky-500' },
  { stage: 'IN_SURGERY', label: 'In surgery', dotClass: 'bg-red-500' },
  { stage: 'IN_ICU', label: 'ICU', dotClass: 'bg-amber-500' },
  { stage: 'IN_SURVEILLANCE', label: 'Surveillance', dotClass: 'bg-amber-400' },
  { stage: 'DISCHARGED', label: 'Discharged', dotClass: 'bg-emerald-500' },
];

export function stageToStatus(stage: FlowStage): FlowStatus | null {
  switch (stage) {
    case 'WAITING':
      return 'WAITING';
    case 'IN_URGENCY_ROOM':
      return 'IN_BED';
    case 'IN_SURGERY':
      return 'IN_SURGERY';
    case 'IN_ICU':
    case 'IN_SURVEILLANCE':
      return 'IN_RECOVERY';
    case 'DISCHARGED':
      return 'DISCHARGED';
    default:
      return null;
  }
}

// Default stage when a card is dropped on a column.
export function statusToStage(status: FlowStatus): FlowStage {
  switch (status) {
    case 'IN_BED':
      return 'IN_URGENCY_ROOM';
    case 'IN_RECOVERY':
      return 'IN_ICU';
    default:
      return status;
  }
}

export function getTriageLevel(score: number): TriageLevel {
  if (score >= 80) return 'CRITICAL';
  if (score >= 50) return 'URGENT';
  return 'STABLE';
}

export function getStageLabel(stage: FlowStage): string {
  return FLOW_STAGE_OPTIONS.find((option) => option.stage === stage)?.label ?? stage;
}
