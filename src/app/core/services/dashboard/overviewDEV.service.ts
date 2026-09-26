import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

// ============================================
// INTERFACES
// ============================================

export interface DevKpis {
  activeServices: number;
  totalServices: number;
  errorsLast24h: number;
  warningsLast24h: number;
  avgResponseTimeMs: number;
  uptimePercent: number;
  deploymentsThisWeek: number;
  activeSessions: number;
}

export interface SystemHealth {
  cpuUsage: number;      // 0-100
  memoryUsage: number;   // 0-100
  diskUsage: number;     // 0-100
  networkIn: string;     // "45.2 MB/s"
  networkOut: string;    // "12.8 MB/s"
}

export interface ServiceStatus {
  name: string;
  status: 'UP' | 'DOWN' | 'DEGRADED';
  responseTimeMs: number;
  version: string;
  lastCheck: string;
}

export interface RecentDeployment {
  id: number;
  version: string;
  environment: 'PRODUCTION' | 'STAGING' | 'DEV';
  status: 'SUCCESS' | 'FAILED' | 'IN_PROGRESS';
  deployedBy: string;
  timestamp: string;
  commitMessage: string;
}

export interface LogEntry {
  id: number;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  source: string;
  message: string;
  timestamp: string;
}

export interface DevOverview {
  kpis: DevKpis;
  systemHealth: SystemHealth;
  services: ServiceStatus[];
  recentDeployments: RecentDeployment[];
  recentLogs: LogEntry[];
}

// ============================================
// SERVICE — STATIQUE (MOCK)
// ============================================

@Injectable({ providedIn: 'root' })
export class OverviewDEVService {

  getDevOverview(): Observable<DevOverview> {
    return of(MOCK_DATA);
  }
}

// ============================================
// DONNÉES STATIQUES
// ============================================

const MOCK_DATA: DevOverview = {
  kpis: {
    activeServices: 8,
    totalServices: 8,
    errorsLast24h: 3,
    warningsLast24h: 12,
    avgResponseTimeMs: 145,
    uptimePercent: 99.87,
    deploymentsThisWeek: 5,
    activeSessions: 23,
  },

  systemHealth: {
    cpuUsage: 42,
    memoryUsage: 68,
    diskUsage: 55,
    networkIn: '45.2 MB/s',
    networkOut: '12.8 MB/s',
  },

  services: [
    { name: 'auth-service',       status: 'UP',       responseTimeMs: 98,  version: 'v2.4.1', lastCheck: '30s ago' },
    { name: 'patient-service',    status: 'UP',       responseTimeMs: 156, version: 'v1.8.3', lastCheck: '30s ago' },
    { name: 'appointment-service',status: 'UP',       responseTimeMs: 124, version: 'v3.1.0', lastCheck: '30s ago' },
    { name: 'triage-service',     status: 'UP',       responseTimeMs: 210, version: 'v1.2.5', lastCheck: '30s ago' },
    { name: 'notification-service', status: 'DEGRADED', responseTimeMs: 890, version: 'v1.0.7', lastCheck: '30s ago' },
    { name: 'billing-service',    status: 'UP',       responseTimeMs: 132, version: 'v2.0.1', lastCheck: '30s ago' },
    { name: 'websocket-service',  status: 'UP',       responseTimeMs: 45,  version: 'v1.5.2', lastCheck: '30s ago' },
    { name: 'ai-triage-service',  status: 'UP',       responseTimeMs: 2340, version: 'v0.9.3', lastCheck: '30s ago' },
  ],

  recentDeployments: [
    {
      id: 1,
      version: 'v3.1.0',
      environment: 'PRODUCTION',
      status: 'SUCCESS',
      deployedBy: 'Mehdi Idrissi',
      timestamp: '2 hours ago',
      commitMessage: 'feat: add triage priority algorithm v2',
    },
    {
      id: 2,
      version: 'v1.0.7',
      environment: 'STAGING',
      status: 'SUCCESS',
      deployedBy: 'Mehdi Idrissi',
      timestamp: '6 hours ago',
      commitMessage: 'fix: notification websocket reconnect logic',
    },
    {
      id: 3,
      version: 'v1.8.3',
      environment: 'PRODUCTION',
      status: 'SUCCESS',
      deployedBy: 'Sara El Amrani',
      timestamp: '1 day ago',
      commitMessage: 'chore: update Spring Boot to 4.1.0',
    },
    {
      id: 4,
      version: 'v2.4.1',
      environment: 'STAGING',
      status: 'FAILED',
      deployedBy: 'Mehdi Idrissi',
      timestamp: '2 days ago',
      commitMessage: 'refactor: JWT token validation',
    },
  ],

  recentLogs: [
    { id: 1, level: 'ERROR', source: 'notification-service', message: 'WebSocket connection timeout for user #1247', timestamp: '5 min ago' },
    { id: 2, level: 'WARN',  source: 'ai-triage-service',    message: 'AI model response time exceeded threshold (2340ms)', timestamp: '12 min ago' },
    { id: 3, level: 'INFO',  source: 'auth-service',         message: 'User login successful: m.idrissi@hmc.ma', timestamp: '18 min ago' },
    { id: 4, level: 'INFO',  source: 'appointment-service',  message: 'Appointment created: APT-1247 for patient #892', timestamp: '25 min ago' },
    { id: 5, level: 'WARN',  source: 'billing-service',      message: 'Slow query detected: findByInvoiceStatus (450ms)', timestamp: '42 min ago' },
    { id: 6, level: 'ERROR', source: 'patient-service',      message: 'Failed to fetch patient #445: ResourceNotFound', timestamp: '1h ago' },
    { id: 7, level: 'DEBUG', source: 'websocket-service',    message: 'Broadcasting triage update to 12 subscribers', timestamp: '1h ago' },
    { id: 8, level: 'INFO',  source: 'deployment',           message: 'Deployment completed: v3.1.0 to production', timestamp: '2h ago' },
  ],
};
