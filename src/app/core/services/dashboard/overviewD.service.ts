import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

// ============================================
// INTERFACES
// ============================================

export interface DirectorKpis {
  totalPatients: number;
  patientsChangePercent: number;
  activeDoctors: number;
  doctorsChangePercent: number;
  totalAppointmentsThisMonth: number;
  appointmentsChangePercent: number;
  totalRevenue: number;
  revenueChangePercent: number;
  occupancyRate: number;
}

export interface MonthlyTrend {
  month: string;
  appointments: number;
  consultations: number;
}

export interface DepartmentPerformance {
  departmentName: string;
  appointmentsCount: number;
  revenue: number;
  doctorCount: number;
  occupancyRate: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
}

export interface DoctorPerformance {
  doctorName: string;
  departmentName: string;
  appointmentsCount: number;
  rating: number;
  patientsTreated: number;
}

export interface DirectorOverview {
  kpis: DirectorKpis;
  monthlyTrends: MonthlyTrend[];
  topDepartments: DepartmentPerformance[];
  topDoctors: DoctorPerformance[];
}

// ============================================
// SERVICE — STATIQUE (MOCK)
// ============================================

@Injectable({ providedIn: 'root' })
export class OverviewDService {

  getDirectorOverview(): Observable<DirectorOverview> {
    return of(MOCK_DATA);
  }
}

// ============================================
// DONNÉES STATIQUES
// ============================================

const MOCK_DATA: DirectorOverview = {
  kpis: {
    totalPatients: 1247,
    patientsChangePercent: 12.5,
    activeDoctors: 28,
    doctorsChangePercent: 3.7,
    totalAppointmentsThisMonth: 342,
    appointmentsChangePercent: 8.2,
    totalRevenue: 285400,
    revenueChangePercent: 15.3,
    occupancyRate: 82,
  },

  monthlyTrends: [
    { month: 'Jan', appointments: 245, consultations: 198 },
    { month: 'Feb', appointments: 267, consultations: 220 },
    { month: 'Mar', appointments: 289, consultations: 241 },
    { month: 'Apr', appointments: 312, consultations: 268 },
    { month: 'May', appointments: 298, consultations: 254 },
    { month: 'Jun', appointments: 335, consultations: 287 },
    { month: 'Jul', appointments: 356, consultations: 302 },
    { month: 'Aug', appointments: 289, consultations: 245 },
    { month: 'Sep', appointments: 342, consultations: 291 },
    { month: 'Oct', appointments: 378, consultations: 318 },
    { month: 'Nov', appointments: 401, consultations: 342 },
    { month: 'Dec', appointments: 412, consultations: 356 },
  ],

  topDepartments: [
    {
      departmentName: 'Cardiology',
      appointmentsCount: 87,
      revenue: 78500,
      doctorCount: 6,
      occupancyRate: 92,
      trend: 'UP',
    },
    {
      departmentName: 'Pediatrics',
      appointmentsCount: 72,
      revenue: 54200,
      doctorCount: 5,
      occupancyRate: 85,
      trend: 'UP',
    },
    {
      departmentName: 'Emergency & Trauma',
      appointmentsCount: 65,
      revenue: 62800,
      doctorCount: 8,
      occupancyRate: 78,
      trend: 'STABLE',
    },
    {
      departmentName: 'General Medicine',
      appointmentsCount: 58,
      revenue: 42100,
      doctorCount: 4,
      occupancyRate: 72,
      trend: 'DOWN',
    },
    {
      departmentName: 'Orthopedics',
      appointmentsCount: 42,
      revenue: 47800,
      doctorCount: 5,
      occupancyRate: 68,
      trend: 'STABLE',
    },
  ],

  topDoctors: [
    {
      doctorName: 'Dr. Karim Ziani',
      departmentName: 'Cardiology',
      appointmentsCount: 42,
      rating: 4.9,
      patientsTreated: 38,
    },
    {
      doctorName: 'Dr. Sanaa Berrada',
      departmentName: 'Pediatrics',
      appointmentsCount: 38,
      rating: 4.8,
      patientsTreated: 35,
    },
    {
      doctorName: 'Dr. Rachid Bennani',
      departmentName: 'Emergency & Trauma',
      appointmentsCount: 35,
      rating: 4.7,
      patientsTreated: 33,
    },
    {
      doctorName: 'Dr. Leila Idrissi',
      departmentName: 'Cardiology',
      appointmentsCount: 31,
      rating: 4.9,
      patientsTreated: 29,
    },
  ],
};
