import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

// ============================================
// INTERFACES
// ============================================

export interface KpiStats {
  appointmentsToday: number;
  appointmentsChangePercent: number;
  confirmedToday: number;
  pendingToday: number;
  cancelledToday: number;
  triageWaiting: number;
  triageCritical: number;
  newPatientsToday: number;
  avgWaitMinutes: number;
}

export interface TodayAppointment {
  id: number;
  patientName: string;
  patientCin: string;
  doctorName: string;
  departmentName: string;
  appointmentTime: string;
  status: string;
  type: string;
  currentStage: string;
}

export interface TriageQueueItem {
  id: number;
  patientName: string;
  patientCin: string;
  symptoms: string;
  priority: string;
  arrivalTime: string;
  score: number;
}

export interface ReceptionistOverview {
  kpis: KpiStats;
  todaysAppointments: TodayAppointment[];
  triageQueue: TriageQueueItem[];
}

// ============================================
// SERVICE — STATIQUE (MOCK)
// ============================================

@Injectable({ providedIn: 'root' })
export class OverviewRService {

  getReceptionistOverview(): Observable<ReceptionistOverview> {
    return of(MOCK_DATA);
  }

  getKpis(): Observable<KpiStats> {
    return of(MOCK_DATA.kpis);
  }

  getTriageQueue(): Observable<TriageQueueItem[]> {
    return of(MOCK_DATA.triageQueue);
  }

  getTodayAppointments(): Observable<TodayAppointment[]> {
    return of(MOCK_DATA.todaysAppointments);
  }
}

// ============================================
// DONNÉES STATIQUES
// ============================================

const MOCK_DATA: ReceptionistOverview = {
  kpis: {
    appointmentsToday: 12,
    appointmentsChangePercent: 8,
    confirmedToday: 7,
    pendingToday: 3,
    cancelledToday: 2,
    triageWaiting: 4,
    triageCritical: 1,
    newPatientsToday: 5,
    avgWaitMinutes: 12,
  },

  todaysAppointments: [
    {
      id: 1,
      patientName: 'Youssef Alaoui',
      patientCin: 'AB123456',
      doctorName: 'Karim Ziani',
      departmentName: 'Cardiology',
      appointmentTime: '09:00',
      status: 'CONFIRMED',
      type: 'CONSULTATION',
      currentStage: 'WAITING',
    },
    {
      id: 2,
      patientName: 'Omar Amrani',
      patientCin: 'CD456789',
      doctorName: 'Karim Ziani',
      departmentName: 'Cardiology',
      appointmentTime: '10:30',
      status: 'PENDING',
      type: 'CONSULTATION',
      currentStage: 'WAITING',
    },
    {
      id: 3,
      patientName: 'Sara Idrissi',
      patientCin: 'EF789012',
      doctorName: 'Sanaa Berrada',
      departmentName: 'Pediatrics',
      appointmentTime: '11:15',
      status: 'CONFIRMED',
      type: 'CONSULTATION',
      currentStage: 'IN_PROGRESS',
    },
    {
      id: 4,
      patientName: 'Mehdi Tazi',
      patientCin: 'GH012345',
      doctorName: 'Rachid Bennani',
      departmentName: 'Emergency & Trauma',
      appointmentTime: '14:00',
      status: 'CANCELLED',
      type: 'URGENT',
      currentStage: 'CANCELLED',
    },
    {
      id: 5,
      patientName: 'Laila Fassi',
      patientCin: 'IJ345678',
      doctorName: 'Sanaa Berrada',
      departmentName: 'Pediatrics',
      appointmentTime: '15:30',
      status: 'CONFIRMED',
      type: 'CONSULTATION',
      currentStage: 'WAITING',
    },
  ],

  triageQueue: [
    {
      id: 101,
      patientName: 'Claire Martin',
      patientCin: 'RDV-901',
      symptoms: 'Low O₂ saturation, difficulty breathing',
      priority: 'CRITICAL',
      arrivalTime: '09:15',
      score: 95,
    },
    {
      id: 102,
      patientName: 'Ahmed Benali',
      patientCin: 'KL456789',
      symptoms: 'Chest pain, high blood pressure',
      priority: 'HIGH',
      arrivalTime: '09:30',
      score: 78,
    },
    {
      id: 103,
      patientName: 'Fatima Zahra',
      patientCin: 'MN789012',
      symptoms: 'Severe headache, dizziness',
      priority: 'MEDIUM',
      arrivalTime: '09:45',
      score: 55,
    },
    {
      id: 104,
      patientName: 'Hassan Alami',
      patientCin: 'OP012345',
      symptoms: 'Minor cut on hand',
      priority: 'STANDARD',
      arrivalTime: '10:00',
      score: 25,
    },
  ],
};
