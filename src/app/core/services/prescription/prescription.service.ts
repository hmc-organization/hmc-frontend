// prescription.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PrescriptionDTO, SuccessResponse } from './prescription.dto';

@Injectable({
  providedIn: 'root'
})
export class PrescriptionService {
  private http = inject(HttpClient);

  // ✅ URL mise à jour selon le backend
  private readonly API_URL = '/api/prescriptions';

  /**
   * Récupérer toutes les prescriptions du patient connecté
   * Backend: GET /api/prescriptions/my
   */
  getMyPrescriptions(): Observable<SuccessResponse<PrescriptionDTO[]>> {
    return this.http.get<SuccessResponse<PrescriptionDTO[]>>(`${this.API_URL}/my`);
  }

  /**
   * Télécharger le PDF d'une prescription
   * Backend: GET /api/prescriptions/{id}/pdf
   */
  downloadPrescriptionPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.API_URL}/${id}/pdf`, {
      responseType: 'blob'
    });
  }
}
