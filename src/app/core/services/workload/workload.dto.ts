import { AgendaType } from '../agenda/agenda.dto';

export type WorkloadPeriod = 'WEEK' | 'MONTH';

export interface WorkloadStatsDTO {
  consultations: number;
  uniquePatients: number;
  avgConsultMinutes: number | null;
  cancellationRate: number;
  cancelledCount: number;
}

export interface WorkloadDayDTO {
  date: string;
  label: string;
  completed: number;
  cancelled: number;
}

export interface WorkloadTypeDTO {
  type: AgendaType;
  count: number;
}

export interface WorkloadDTO {
  period: WorkloadPeriod;
  rangeLabel: string;
  stats: WorkloadStatsDTO;
  perDay: WorkloadDayDTO[];
  byType: WorkloadTypeDTO[];
  upcoming: UpcomingLoadDTO[];
}

export interface UpcomingLoadDTO {
  date: string;
  dayLabel: string;
  count: number;
  busiest: boolean;
}

export interface ChartAxis {
  max: number;
  ticks: number[];
}

// Picks a readable step so the axis has at most 4 intervals (e.g. 17 -> 0..20 by 5).
export function buildAxis(maxValue: number): ChartAxis {
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500];
  const step = steps.find((candidate) => Math.ceil(Math.max(maxValue, 1) / candidate) <= 4) ?? 1000;
  const max = Math.ceil(Math.max(maxValue, 1) / step) * step;

  return {
    max,
    ticks: Array.from({ length: max / step + 1 }, (_, index) => index * step),
  };
}
