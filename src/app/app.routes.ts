import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest-guard';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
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
      {
        path: 'system-monitoring',
        canActivate: [roleGuard],
        data: { roles: ['IT_DEV', 'IT_MANAGER'] },
        loadComponent: () =>
          import('./pages/dashboard/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'user-management',
        canActivate: [roleGuard],
        data: { roles: ['IT_MANAGER'] },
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
    ],
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
