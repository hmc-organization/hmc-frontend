import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest-guard';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  // 🔓 AUTH ROUTES (M7myin b Guest Guard: Ila mlogi, k-t-tmn3 t-dkhel hna)
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/register/register').then((m) => m.RegisterComponent),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/forgot-password/forgot-password').then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'reset-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/reset-password/reset-password').then((m) => m.ResetPasswordComponent),
  },

  // 🔒 PROTECTED ROUTE (M7meya b Auth Guard: Khassk t-koun m-logi)
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent),
  },

  // 🛡️ Mitaal dyal route m7meya b Role (N-testiw biha RoleGuard)
  {
    path: 'settings',
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] }, // <--- N-ferdouha ghir 3la ADMIN
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent), // St3mlna nfs page ghir bach n-testiw
  },

  // ⚠️ FALLBACK
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
