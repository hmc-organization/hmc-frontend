import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth';

export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.getToken()) {
    const user = authService.getCurrentUser();

    if (user && user.requiresPasswordSetup) {
      router.navigate(['/complete-profile']);
    } else {
      router.navigate(['/overview']);
    }
    return false;
  }

  return true;
};
