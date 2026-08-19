  import { Routes } from '@angular/router';

  export const routes: Routes = [
    {
      path: 'login',
      loadComponent: () =>
        import('./pages/auth/login/login.component/login.component').then((m) => m.LoginComponent),
    },
    {
      path: 'register',
      loadComponent: () =>
        import('./pages/auth/register/register.component/register.component').then(
          (m) => m.RegisterComponent,
        ),
    },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./pages/auth/forgot-password/forgot-password.component/forgot-password.component').then(
            (m) => m.ForgotPasswordComponent,
          ),
      },
    {
      path: '',
      redirectTo: 'login',
      pathMatch: 'full',
    },
  ];
