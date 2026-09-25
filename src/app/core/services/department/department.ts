import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DepartmentDTO, DepartmentPageResponse, DepartmentStatsDTO } from './department.dto';
import { environment } from '../../../../environments/environment.development';

// ============================================
// Structure des réponses backend
// ============================================

interface SuccessResponse<T> {
  status: number;
  title: string;
  message: string;
  data: T;
  timestamp?: string;
}

// ============================================
// ✅ Doctor
// ============================================

export interface AvailableDoctorDTO {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  grade?: string;                 // "INTERNE" / "RESIDENT"
  specialty?: string;
  departmentId?: number;
  departmentName?: string;
}

// ============================================
// ✅ Créneau
// ============================================

export interface AvailableSlotDTO {
  time: string;                   // "09:00:00"
  available: boolean;
}

// ============================================
// ✅ Requête création RDV
// ============================================

export interface CreateAppointmentRequest {
  departmentId: number;
  doctorId: number;
  appointmentDate: string;        // "2026-09-28"
  appointmentTime: string;        // "14:00:00" (LocalTime)
  reason: string;
}

// ============================================
// ✅ Réception — création RDV pour un patient donné
// ============================================

export interface CreateReceptionAppointmentRequest extends CreateAppointmentRequest {
  patientId: number;
}

// ============================================
// ✅ Réponse RDV
// ============================================

export interface AppointmentResponseDTO {
  id: number;
  reference: string;              // "APT-5"
  patientId?: number;
  patientName?: string;           // "Youssef Alaoui" (reception schedule only)
  departmentId: number;
  departmentName: string;         // "Cardiology"
  doctorId: number;
  doctorName: string;             // "Sarah Jenkins"
  doctorGrade: string;            // "INTERNE" / "RESIDENT"
  appointmentDate: string;        // "2026-09-28"
  appointmentTime: string;        // "14:00:00"
  reason: string;
  status: string;                 // "CONFIRMED" / "COMPLETED" / "CANCELLED"
  createdAt: string;
}

// ============================================
// ✅ Patient Profile (objet imbriqué dans overview)
// ============================================

export interface PatientProfileDTO {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  cin?: string;
  dateOfBirth?: string;           // "1992-04-12"
  age?: number;
  gender?: string;                // "MALE" / "FEMALE"
  address?: string;
  profileImageUrl?: string | null;
}

// ============================================
// ✅ Next Appointment
// ============================================

export interface NextAppointmentDTO {
  id: number;
  reference: string;              // "APT-10"
  departmentId: number;
  departmentName: string;         // "Cardiology"
  doctorId: number;
  doctorName: string;             // "Dr Interne"
  doctorGrade: string;            // "INTERNE" / "RESIDENT"
  appointmentDate: string;        // "2026-09-30"
  appointmentTime: string;        // "09:00:00"
  reason?: string;
  status: string;                 // "CONFIRMED"
  createdAt: string;
}

// ============================================
// ✅ Visites mensuelles
// ============================================

export interface MonthlyVisitDTO {
  month: string;                  // "Oct", "Nov", ...
  count: number;
}

// ============================================
// ✅ AI Triage
// ============================================

export interface TriageDTO {
  riskLevel: string;              // "LOW" / "MEDIUM" / "HIGH"
  status: string;                 // "Cleared" / "Pending"
  score: number;                  // 0-100
  assessedAt?: string;
}

// ============================================
// ✅ Activité récente
// ============================================

export interface ActivityDTO {
  type: string;                   // "CONSULTATION" / "LAB_RESULT" / "APPOINTMENT"
  title: string;
  subtitle?: string;
  date: string;
}

// ============================================
// ✅ Patient Overview
// ============================================

export interface PatientOverviewDTO {
  profile: PatientProfileDTO;
  nextAppointment?: NextAppointmentDTO | null;
  visitsLast12Months: MonthlyVisitDTO[];
  totalVisits?: number;
  lastTriage?: TriageDTO | null;
  outstandingBalance?: number;
  balanceSettled?: boolean;
  recentActivity?: AppointmentResponseDTO[];
}

// ============================================
// Service
// ============================================

@Injectable({
  providedIn: 'root',
})
export class DepartmentService {

  // ==============================
  // Config
  // ==============================

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/departments`;
  private appointmentsUrl = `${environment.apiUrl}/appointments`;
  private patientsUrl = `${environment.apiUrl}/patients`;

  // ============================================
  // Départements pour Book Appointment
  // GET /api/appointments/available-departments
  // ============================================

  getAvailableDepartmentsForBooking(): Observable<DepartmentDTO[]> {
    return this.http
      .get<SuccessResponse<DepartmentDTO[]>>(`${this.appointmentsUrl}/available-departments`)
      .pipe(map(res => res.data));
  }

  // ============================================
  // Doctors d'un département
  // GET /api/appointments/available-doctors?departmentId=X
  // ============================================

  getAvailableDoctorsByDepartment(departmentId: number): Observable<AvailableDoctorDTO[]> {
    const params = new HttpParams().set('departmentId', departmentId.toString());
    return this.http
      .get<SuccessResponse<AvailableDoctorDTO[]>>(
        `${this.appointmentsUrl}/available-doctors`,
        { params }
      )
      .pipe(map(res => res.data));
  }

  // ============================================
  // Créneaux disponibles
  // GET /api/appointments/available-slots?doctorId=X&date=YYYY-MM-DD
  // ============================================

  getAvailableSlots(doctorId: number, date: string): Observable<AvailableSlotDTO[]> {
    const params = new HttpParams()
      .set('doctorId', doctorId.toString())
      .set('date', date);

    return this.http
      .get<SuccessResponse<AvailableSlotDTO[]>>(
        `${this.appointmentsUrl}/available-slots`,
        { params }
      )
      .pipe(map(res => res.data));
  }

  // ============================================
  // Créer un rendez-vous
  // POST /api/appointments
  // ============================================

  createAppointment(data: CreateAppointmentRequest): Observable<AppointmentResponseDTO> {
    return this.http
      .post<SuccessResponse<AppointmentResponseDTO>>(
        `${this.appointmentsUrl}`,
        data
      )
      .pipe(map(res => res.data));
  }

  // ============================================
  // Mes rendez-vous
  // GET /api/appointments/my
  // ============================================

  getMyAppointments(): Observable<AppointmentResponseDTO[]> {
    return this.http
      .get<SuccessResponse<AppointmentResponseDTO[]>>(
        `${this.appointmentsUrl}/my`
      )
      .pipe(map(res => res.data));
  }

  // ============================================
  // Patient Overview
  // GET /api/patients/me/overview
  // ============================================

  getPatientOverview(): Observable<PatientOverviewDTO> {
    return this.http
      .get<SuccessResponse<PatientOverviewDTO>>(
        `${this.patientsUrl}/me/overview`
      )
      .pipe(map(res => res.data));
  }

  // ============================================
  // Réception — calendrier RDV tous médecins
  // GET /api/appointments/schedule?start=&end=&doctorId=&departmentId=
  // ============================================

  getSchedule(start: string, end: string, doctorId?: number, departmentId?: number): Observable<AppointmentResponseDTO[]> {
    let params = new HttpParams().set('start', start).set('end', end);
    if (doctorId) params = params.set('doctorId', doctorId.toString());
    if (departmentId) params = params.set('departmentId', departmentId.toString());

    return this.http
      .get<SuccessResponse<AppointmentResponseDTO[]>>(`${this.appointmentsUrl}/schedule`, { params })
      .pipe(map(res => res.data));
  }

  // ============================================
  // Réception — tous les médecins (tous grades)
  // GET /api/appointments/schedule/doctors?departmentId=
  // ============================================

  getAllDoctors(departmentId?: number): Observable<AvailableDoctorDTO[]> {
    let params = new HttpParams();
    if (departmentId) params = params.set('departmentId', departmentId.toString());

    return this.http
      .get<SuccessResponse<AvailableDoctorDTO[]>>(`${this.appointmentsUrl}/schedule/doctors`, { params })
      .pipe(map(res => res.data));
  }

  // ============================================
  // Réception — créer un RDV pour un patient donné
  // POST /api/appointments/schedule
  // ============================================

  createReceptionAppointment(data: CreateReceptionAppointmentRequest): Observable<AppointmentResponseDTO> {
    return this.http
      .post<SuccessResponse<AppointmentResponseDTO>>(`${this.appointmentsUrl}/schedule`, data)
      .pipe(map(res => res.data));
  }

  // ============================================
  // Méthodes admin (départements)
  // ============================================

  getDepartments(
    page: number = 0,
    size: number = 5,
    search: string = '',
    status?: string,
  ): Observable<{ data: DepartmentPageResponse }> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search.trim()) params = params.set('search', search.trim());
    if (status?.trim()) params = params.set('status', status.trim());

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params });
  }

  getAvailableDepartments(status: string = 'ACTIVE'): Observable<{ data: DepartmentPageResponse }> {
    const params = new HttpParams()
      .set('status', status)
      .set('page', '0')
      .set('size', '100');

    return this.http.get<{ data: DepartmentPageResponse }>(this.apiUrl, { params });
  }

  getDepartmentStats(): Observable<{ data: DepartmentStatsDTO }> {
    return this.http.get<{ data: DepartmentStatsDTO }>(`${this.apiUrl}/stats`);
  }

  createDepartment(data: Partial<DepartmentDTO>): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateDepartment(id: number, data: Partial<DepartmentDTO>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  deleteDepartment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
