import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest-guard';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  // ==========================================
  // ROUTES PUBLIQUES
  // ==========================================
  {
    path: '',
    pathMatch: 'full',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/landing-page/landing-page').then(
        (m) => m.LandingPageComponent,
      ),
  },
  {
    path: 'complete-profile',
    loadComponent: () =>
      import('./pages/auth/complete-profile/complete-profile').then(
        (c) => c.CompleteProfileComponent,
      ),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/login/login.component').then(
        (m) => m.LoginComponent,
      ),
  },

  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/register/register.component').then(
        (m) => m.RegisterComponent,
      ),
  },

  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import(
        './pages/auth/forgot-password/forgot-password.component'
      ).then((m) => m.ForgotPasswordComponent),
  },

  {
    path: 'reset-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import(
        './pages/auth/reset-password/reset-password.component'
      ).then((m) => m.ResetPasswordComponent),
  },

  // ==========================================
  // ROUTES AUTHENTIFIÉES
  // ==========================================
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import(
        './shared/layouts/dashboard-layout/dashboard-layout.component'
      ).then((m) => m.DashboardLayoutComponent),

    children: [
      // ==========================================
      // OVERVIEW
      // ==========================================
      {
        path: '',
        redirectTo: 'overview',
        pathMatch: 'full',
      },

      {
        path: 'overview',
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      // ==========================================
      // SETTINGS
      // ==========================================
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings/settings.component').then(
            (m) => m.SettingsComponent,
          ),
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
          import(
            './pages/it-admin/user-management/user-management'
          ).then((m) => m.UserManagementComponent),
      },
      {
        path: 'departments',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'DIRECTOR'],
        },
        loadComponent: () =>
          import('./pages/departments/departments').then(
            (m) => m.DepartmentsComponent,
          ),
      },
      {
        path: 'system-monitoring',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'IT_DEV'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      {
        path: 'security-logs',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'IT_DEV'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      {
        path: 'ai-settings',
        canActivate: [roleGuard],
        data: {
          roles: ['IT_MANAGER', 'IT_DEV'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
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
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      {
        path: 'statistics',
        canActivate: [roleGuard],
        data: {
          roles: ['DIRECTOR'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      // ==========================================
      // DOCTOR / RECEPTIONIST
      // ==========================================
      {
        path: 'appointments',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'RECEPTIONIST', 'PATIENT'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      {
        path: 'patients',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'RECEPTIONIST'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },
      {
        path: 'triage-queue',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR', 'RECEPTIONIST'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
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
        path: 'appointments',
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR', 'RECEPTIONIST', 'PATIENT'] },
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
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      {
        path: 'workload',
        canActivate: [roleGuard],
        data: {
          roles: ['DOCTOR'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      // ==========================================
      // BILLING
      // ==========================================
      {
        path: 'billing',
        canActivate: [roleGuard],
        data: {
          roles: ['DIRECTOR', 'RECEPTIONIST', 'PATIENT'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      // ==========================================
      // NOTIFICATIONS
      // ==========================================
      {
        path: 'notifications',
        canActivate: [roleGuard],
        data: {
          roles: ['RECEPTIONIST', 'PATIENT'],
        },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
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
          // Patient Overview
          {
            path: 'overview',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },

          // ==========================================
          // PATIENT APPOINTMENTS
          // ==========================================
          {
            path: 'appointments',
            children: [
              {
                path: '',
                loadComponent: () =>
                  import(
                    './pages/patient-portal/appointments/my-appointments/my-appointments.component'
                  ).then((m) => m.MyAppointmentsComponent),
              },

              {
                path: 'book',
                loadComponent: () =>
                  import(
                    './pages/patient-portal/appointments/book-appointment/book-appointment.component'
                  ).then((m) => m.BookAppointmentComponent),
              },
            ],
          },

          // ==========================================
          // PATIENT RECORDS
          // ==========================================
          {
            path: 'records',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },

          // ==========================================
          // PATIENT PRESCRIPTIONS
          // ==========================================
          {
            path: 'prescriptions',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },

          // ==========================================
          // PATIENT BILLING
          // ==========================================
          {
            path: 'billing',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },

          // ==========================================
          // PATIENT NOTIFICATIONS
          // ==========================================
          {
            path: 'notifications',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
        ],
      },

      // ==========================================
      // SUPPORT
      // ==========================================
      {
        path: 'support',
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },

      // ==========================================
      // FEEDBACK
      // ==========================================
      {
        path: 'feedback',
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then(
            (m) => m.OverviewComponent,
          ),
      },
    ],
  },

  // ==========================================
  // ROUTE 404
  // ==========================================
  {
    path: '**',
    redirectTo: 'login',
  },
];
