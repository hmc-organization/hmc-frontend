import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth';

export const roleMatchGuard = (allowedRole: string): CanMatchFn => {
  return () => {
    const authService = inject(AuthService);
    const user = authService.getCurrentUser();
    return user?.role === allowedRole;
  };
};

// Redirects users with `role` to `path`; other roles keep matching the following routes.
// (redirectTo can't be combined with canMatch, so the redirect is a returned UrlTree.)
export const redirectRoleTo = (role: string, path: string): CanMatchFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    return authService.getCurrentUser()?.role === role ? router.createUrlTree([path]) : false;
  };
};
