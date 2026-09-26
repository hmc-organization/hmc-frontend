import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest-guard';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { roleMatchGuard } from './core/guards/role-match-guard';
import { completeProfileGuard } from './core/guards/complete-profile-guard';
import { NotFoundComponent } from './pages/not-found/not-found';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/landing-page/landing-page').then((m) => m.LandingPageComponent),
  },
  {
    path: 'complete-profile',
    canActivate: [completeProfileGuard],
    loadComponent: () =>
      import('./pages/auth/complete-profile/complete-profile').then(
        (c) => c.CompleteProfileComponent,
      ),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/forgot-password/forgot-password.component').then(
        (m) => m.ForgotPasswordComponent,
      ),
  },
  {
    path: 'reset-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/reset-password/reset-password.component').then(
        (m) => m.ResetPasswordComponent,
      ),
  },

  // ==========================================
  // ROUTES AUTHENTIFIÉES
  // ==========================================
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/layouts/dashboard-layout/dashboard-layout.component').then(
        (m) => m.DashboardLayoutComponent,
      ),

    children: [
      {
        path: '',
        redirectTo: 'overview',
        pathMatch: 'full',
      },

      // Patient Overview (Loads when role is PATIENT)
      {
        path: 'overview',
        canMatch: [roleMatchGuard('PATIENT')],
        loadComponent: () =>
          import('./pages/patient-portal/overview/overview').then((m) => m.OverviewComponent),
      },
            // Receptionist Overview (Loads when role is RECEPTIONIST)
      {
        path: 'overview',
        canMatch: [roleMatchGuard('RECEPTIONIST')],
        loadComponent: () =>
          import('./pages/appointments/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },
       {
        path: 'overview',
        canMatch: [roleMatchGuard('IT_MANAGER')],
        loadComponent: () =>
          import('./pages/it-admin/user-management/overview-it/overview-it.component').then(
            (m) => m.OverviewItComponent,
          ),
      },
      {
        path: 'overview',
        canMatch: [roleMatchGuard('DIRECTOR')],
        loadComponent: () =>
          import('./pages/dashboard/overview-director/overview-director.component').then(
            (m) => m.OverviewDirectorComponent,
          ),
      },
            {
        path: 'overview',
        canMatch: [roleMatchGuard('IT_DEV')],
        loadComponent: () =>
          import('./pages/it-admin/user-management/overview-dev/overview-dev.component').then(
            (m) => m.OverviewDevComponent,
          ),
      },

      // General Overview (Loads for all other roles)
      {
        path: 'overview',
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },

      // ==========================================
      // SETTINGS
      // ==========================================
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
      },

      // ==========================================
      // IT ADMINISTRATION
      // ==========================================
      {
        path: 'users',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER'],
        },
        loadComponent: () =>
          import('./pages/it-admin/user-management/user-management').then(
            (m) => m.UserManagementComponent,
          ),
      },
      {
        path: 'departments',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'DIRECTOR'],
        },
        loadComponent: () =>
          import('./pages/departments/departments').then((m) => m.DepartmentsComponent),
      },
      {
        path: 'rooms',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'DIRECTOR'],
        },
        loadComponent: () => import('./pages/rooms/rooms').then((m) => m.RoomsComponent),
      },
      {
        path: 'system-monitoring',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'IT_DEV'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'security-logs',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'IT_DEV'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'ai-settings',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'IT_DEV'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },

      // ==========================================
      // DIRECTOR
      // ==========================================
      {
        path: 'staff',
        canActivate: [roleGuard],
        data: {
          roles: ['DIRECTOR'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'statistics',
        canActivate: [roleGuard],
        data: {
          roles: ['DIRECTOR'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },

      // ==========================================
      // DOCTOR / RECEPTIONIST / CLINICAL
      // ==========================================
      {
        path: 'appointments',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'RECEPTIONIST', 'PATIENT'],
        },
        loadComponent: () =>
          import('./pages/appointments/appointments').then((m) => m.AppointmentsComponent),
      },
      {
        path: 'patients',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'RECEPTIONIST'],
        },
        loadComponent: () =>
          import('./pages/patients/patient-management').then((m) => m.PatientManagementComponent),
      },
      {
        path: 'triage-queue',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'RECEPTIONIST'],
        },
        loadComponent: () =>
          import('./pages/appointments/triage-queue/triage-queue.component').then(
            (m) => m.LiveTriageQueueComponent,
          ),
      },
      {
        path: 'walk-in-registration',
        canActivate: [roleGuard],
        data: {
          roles: ['RECEPTIONIST', 'DOCTOR'],
        },
        loadComponent: () =>
          import('./pages/appointments/walk-in-registration/walk-in-registration.component').then(
            (m) => m.WalkInRegistrationComponent,
          ),
      },
      {
        path: 'prescriptions',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'PATIENT'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'billing',
        canActivate: [roleGuard],
        data: { roles: ['DIRECTOR', 'RECEPTIONIST', 'PATIENT'] },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'records',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'PATIENT'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'workload',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },

      // ==========================================
      // NOTIFICATIONS (Doctor & Receptionist)
      // ==========================================
      {
        path: 'notifications',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'RECEPTIONIST'],
        },
        loadComponent: () =>
          import('./pages/notifications/notifications').then((m) => m.NotificationsComponent),
      },

      // ==========================================
      // PATIENT PORTAL
      // ==========================================
      {
        path: 'patient',
        canActivate: [roleGuard],
        data: {
          roles: ['PATIENT'],
        },
        children: [
          {
            path: 'appointments',
            children: [
              {
                path: '',
                loadComponent: () =>
                  import('./pages/patient-portal/appointments/my-appointments/my-appointments.component').then(
                    (m) => m.MyAppointmentsComponent,
                  ),
              },
              {
                path: 'book',
                loadComponent: () =>
                  import('./pages/patient-portal/appointments/book-appointment/book-appointment.component').then(
                    (m) => m.BookAppointmentComponent,
                  ),
              },
            ],
          },
          {
            path: 'records',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
          {
                path: 'prescriptions',
                loadComponent: () =>
                  import('./pages/patient-portal/prescriptions/prescriptions.component').then(
                    (m) => m.PrescriptionsComponent
                  ),
              },
          {
            path: 'billing',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
          // Patient Notifications Route
          {
            path: 'notifications',
            loadComponent: () =>
              import('./pages/notifications/notifications').then((m) => m.NotificationsComponent),
          },
        ],
      },

      // ==========================================
      // SUPPORT & FEEDBACK
      // ==========================================
      {
        path: 'support',
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'feedback',
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
    ],
  },

  // ==========================================
  // ROUTE 404
  // ==========================================
  {
    path: '**',
    component: NotFoundComponent,
  },
];
