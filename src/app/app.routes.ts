import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest-guard';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/landing-page/landing-page').then((m) => m.LandingPageComponent),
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

      {
        path: 'overview',
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },

      // IT Admin Routes
      {
        path: 'it-admin',
        canActivate: [roleGuard],
        data: { roles: ['IT_MANAGER'] },
        children: [
          {
            path: 'user-management',
            loadComponent: () =>
              import('./pages/it-admin/user-management/user-management').then(
                (m) => m.UserManagementComponent,
              ),
          },
          {
            path: 'system-monitoring',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
        ],
      },

      {
        path: 'clinical',
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR'] },
        children: [
          {
            path: 'triage-queue',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
          {
            path: 'prescriptions',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
        ],
      },

      {
        path: 'patient-portal',
        canActivate: [roleGuard],
        data: { roles: ['PATIENT'] },
        children: [
          {
            path: 'prescriptions',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
        ],
      },

      {
        path: 'front-desk',
        canActivate: [roleGuard],
        data: { roles: ['RECEPTIONIST'] },
        children: [
          {
            path: 'triage-queue',
            loadComponent: () =>
              import('./pages/dashboard/overview/overview.component').then(
                (m) => m.OverviewComponent,
              ),
          },
        ],
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
