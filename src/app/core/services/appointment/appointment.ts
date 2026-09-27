import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';
import { DepartmentDTO } from '../department/department.dto';

interface SuccessResponse<T> {
  status: number;
  title: string;
  message: string;
  data: T;
  timestamp?: string;
}

export interface AvailableDoctorDTO {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  grade?: string;
  specialty?: string;
  departmentId?: number;
  departmentName?: string;
}

export interface AvailableSlotDTO {
  time: string;
  available: boolean;
}

export interface CreateAppointmentRequest {
  departmentId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  patientId?: number;
}

export interface CreateReceptionAppointmentRequest extends CreateAppointmentRequest {
  patientId: number;
}

export interface AppointmentResponseDTO {
  id: number;
  reference: string;
  patientId?: number;
  patientName?: string; // ✅ Zidna hadi bash t-hll error d patientName
  departmentId: number;
  departmentName: string;
  doctorId: number;
  doctorName: string;
  doctorGrade: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: string;
  type?: string;
  currentStage?: string;
  emergencyEnRoute?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private http = inject(HttpClient);
  private appointmentsUrl = `${environment.apiUrl}/appointments`;

  getAvailableDepartmentsForBooking(): Observable<DepartmentDTO[]> {
    return this.http
      .get<SuccessResponse<DepartmentDTO[]>>(`${this.appointmentsUrl}/available-departments`)
      .pipe(map((res) => res.data));
  }

  getAvailableDoctorsByDepartment(departmentId: number): Observable<AvailableDoctorDTO[]> {
    const params = new HttpParams().set('departmentId', departmentId.toString());
    return this.http
      .get<SuccessResponse<AvailableDoctorDTO[]>>(`${this.appointmentsUrl}/available-doctors`, {
        params,
      })
      .pipe(map((res) => res.data));
  }

  getAvailableSlots(doctorId: number, date: string): Observable<AvailableSlotDTO[]> {
    const params = new HttpParams().set('doctorId', doctorId.toString()).set('date', date);
    return this.http
      .get<SuccessResponse<AvailableSlotDTO[]>>(`${this.appointmentsUrl}/available-slots`, {
        params,
      })
      .pipe(map((res) => res.data));
  }

  createAppointment(data: CreateAppointmentRequest): Observable<AppointmentResponseDTO> {
    return this.http
      .post<SuccessResponse<AppointmentResponseDTO>>(`${this.appointmentsUrl}`, data)
      .pipe(map((res) => res.data));
  }

  // ✅ Zidna hadi lli knti m7tajha f appointments component
  createReceptionAppointment(
    data: CreateReceptionAppointmentRequest,
  ): Observable<AppointmentResponseDTO> {
    return this.http
      .post<SuccessResponse<AppointmentResponseDTO>>(`${this.appointmentsUrl}/schedule`, data)
      .pipe(map((res) => res.data));
  }

  createUrgentAppointment(
    departmentId: number,
    enteredSymptoms: string,
    visitReason: string,
    emergencyEnRoute: boolean,
    files: File[],
  ): Observable<AppointmentResponseDTO> {
    const formData = new FormData();
    formData.append('departmentId', departmentId.toString());
    formData.append('enteredSymptoms', enteredSymptoms);
    formData.append('visitReason', visitReason);
    formData.append('emergencyEnRoute', emergencyEnRoute.toString());

    if (files && files.length > 0) {
      files.forEach((file) => formData.append('files', file, file.name));
    }

    return this.http
      .post<SuccessResponse<AppointmentResponseDTO>>(`${this.appointmentsUrl}/urgent`, formData)
      .pipe(map((res) => res.data));
  }

  getMyAppointments(): Observable<AppointmentResponseDTO[]> {
    return this.http
      .get<SuccessResponse<AppointmentResponseDTO[]>>(`${this.appointmentsUrl}/my`)
      .pipe(map((res) => res.data));
  }

  // ✅ Zidna getSchedule lli knti m7tajha f calendar
  getSchedule(
    start: string,
    end: string,
    doctorId?: number,
    departmentId?: number,
  ): Observable<AppointmentResponseDTO[]> {
    let params = new HttpParams().set('start', start).set('end', end);
    if (doctorId) params = params.set('doctorId', doctorId.toString());
    if (departmentId) params = params.set('departmentId', departmentId.toString());

    return this.http
      .get<SuccessResponse<AppointmentResponseDTO[]>>(`${this.appointmentsUrl}/schedule`, {
        params,
      })
      .pipe(map((res) => res.data));
  }

  // ✅ Zidna getAllDoctors lli knti m7tajha f reception modal
  getAllDoctors(departmentId?: number): Observable<AvailableDoctorDTO[]> {
    let params = new HttpParams();
    if (departmentId) params = params.set('departmentId', departmentId.toString());

    return this.http
      .get<SuccessResponse<AvailableDoctorDTO[]>>(`${this.appointmentsUrl}/schedule/doctors`, {
        params,
      })
      .pipe(map((res) => res.data));
  }
}
