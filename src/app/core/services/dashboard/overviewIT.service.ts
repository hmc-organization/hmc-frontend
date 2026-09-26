import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

// ============================================
// INTERFACES
// ============================================

export interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  totalDepartments: number;
  totalRooms: number;
  availableRooms: number;
  appointmentsToday: number;
  unreadNotifications: number;
}

export interface UserRoleDistribution {
  role: string;
  count: number;
  percent: number;
  color: string;
}

export interface RecentActivity {
  id: number;
  type: 'USER_CREATED' | 'USER_UPDATED' | 'DEPARTMENT_UPDATED' | 'ROOM_UPDATED' | 'SYSTEM_ALERT';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
}

export interface SystemAlert {
  id: number;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  timestamp: string;
}

export interface ItManagerOverview {
  stats: SystemStats;
  roleDistribution: UserRoleDistribution[];
  recentActivity: RecentActivity[];
  alerts: SystemAlert[];
}

// ============================================
// SERVICE — STATIQUE (MOCK)
// ============================================

@Injectable({ providedIn: 'root' })
export class OverviewITService {

  getItManagerOverview(): Observable<ItManagerOverview> {
    return of(MOCK_DATA);
  }

  getStats(): Observable<SystemStats> {
    return of(MOCK_DATA.stats);
  }
}

// ============================================
// DONNÉES STATIQUES
// ============================================

const MOCK_DATA: ItManagerOverview = {
  stats: {
    totalUsers: 47,
    activeUsers: 42,
    newUsersThisMonth: 12,
    totalDepartments: 8,
    totalRooms: 40,
    availableRooms: 32,
    appointmentsToday: 15,
    unreadNotifications: 7,
  },

  roleDistribution: [
    { role: 'Doctors',        count: 15, percent: 32, color: 'bg-sky-500' },
    { role: 'Receptionists',  count: 8,  percent: 17, color: 'bg-emerald-500' },
    { role: 'Patients',       count: 20, percent: 43, color: 'bg-violet-500' },
    { role: 'IT Staff',       count: 4,  percent: 8,  color: 'bg-amber-500' },
  ],

  recentActivity: [
    {
      id: 1,
      type: 'USER_CREATED',
      title: 'New doctor created',
      description: 'Dr. Karim Ziani joined Cardiology',
      timestamp: '2 hours ago',
      icon: 'user-plus',
    },
    {
      id: 2,
      type: 'DEPARTMENT_UPDATED',
      title: 'Department updated',
      description: 'Cardiology — bed capacity increased',
      timestamp: '5 hours ago',
      icon: 'building',
    },
    {
      id: 3,
      type: 'ROOM_UPDATED',
      title: 'Room maintenance',
      description: 'Block A - Room 102 marked for maintenance',
      timestamp: '1 day ago',
      icon: 'wrench',
    },
    {
      id: 4,
      type: 'USER_UPDATED',
      title: 'User permissions changed',
      description: 'Amina Bennani promoted to Senior Receptionist',
      timestamp: '2 days ago',
      icon: 'shield',
    },
  ],

  alerts: [
    {
      id: 1,
      severity: 'WARNING',
      message: 'High memory usage detected (85%)',
      timestamp: '15 minutes ago',
    },
    {
      id: 2,
      severity: 'INFO',
      message: 'Database backup completed successfully',
      timestamp: '1 hour ago',
    },
    {
      id: 3,
      severity: 'INFO',
      message: 'All services are running normally',
      timestamp: '3 hours ago',
    },
  ],
};