import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import {
  BedDTO,
  BedStatus,
  RoomCreateRequest,
  RoomDTO,
  RoomStatsDTO,
  RoomUpdateRequest,
} from './room.dto';

@Injectable({
  providedIn: 'root',
})
export class RoomService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/rooms`;
  private bedsUrl = `${environment.apiUrl}/beds`;

  getRooms(departmentId?: number | null, type?: string | null): Observable<{ data: RoomDTO[] }> {
    let params = new HttpParams();

    if (departmentId) {
      params = params.set('departmentId', departmentId.toString());
    }

    if (type) {
      params = params.set('type', type);
    }

    return this.http.get<{ data: RoomDTO[] }>(this.apiUrl, { params });
  }

  getRoom(id: number): Observable<{ data: RoomDTO }> {
    return this.http.get<{ data: RoomDTO }>(`${this.apiUrl}/${id}`);
  }

  getRoomStats(): Observable<{ data: RoomStatsDTO }> {
    return this.http.get<{ data: RoomStatsDTO }>(`${this.apiUrl}/stats`);
  }

  getUrgencyRoomNames(): Observable<{ data: string[] }> {
    return this.http.get<{ data: string[] }>(`${this.apiUrl}/urgency-room-names`);
  }

  createRoom(data: RoomCreateRequest): Observable<{ data: RoomDTO }> {
    return this.http.post<{ data: RoomDTO }>(this.apiUrl, data);
  }

  updateRoom(id: number, data: RoomUpdateRequest): Observable<{ data: RoomDTO }> {
    return this.http.put<{ data: RoomDTO }>(`${this.apiUrl}/${id}`, data);
  }

  deleteRoom(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  getRoomBeds(roomId: number): Observable<{ data: BedDTO[] }> {
    return this.http.get<{ data: BedDTO[] }>(`${this.apiUrl}/${roomId}/beds`);
  }

  addBed(roomId: number): Observable<{ data: BedDTO }> {
    return this.http.post<{ data: BedDTO }>(`${this.apiUrl}/${roomId}/beds`, {});
  }

  updateBedStatus(bedId: number, status: BedStatus): Observable<{ data: BedDTO }> {
    return this.http.patch<{ data: BedDTO }>(`${this.bedsUrl}/${bedId}/status`, { status });
  }

  deleteBed(bedId: number): Observable<any> {
    return this.http.delete<any>(`${this.bedsUrl}/${bedId}`);
  }
}
