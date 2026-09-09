import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest-guard';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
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
    path: 'complete-profile',
    loadComponent: () =>
      import('./pages/auth/complete-profile/complete-profile').then(
        (c) => c.CompleteProfileComponent,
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
      {
        path: 'users',
        canActivate: [roleGuard],
        data: { roles: ['IT_MANAGER'] },
        loadComponent: () =>
          import('./pages/it-admin/user-management/user-management').then(
            (m) => m.UserManagementComponent,
          ),
      },
      {
        path: 'departments',
        canActivate: [roleGuard],
        data: { roles: ['IT_MANAGER', 'DIRECTOR'] },
        loadComponent: () =>
          import('./pages/departments/departments').then((m) => m.DepartmentsComponent),
      },
      {
        path: 'system-monitoring',
        canActivate: [roleGuard],
        data: { roles: ['IT_MANAGER', 'IT_DEV'] },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'triage-queue',
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR', 'RECEPTIONIST'] },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'prescriptions',
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR', 'PATIENT'] },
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
        data: { roles: ['DOCTOR', 'PATIENT'] },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
