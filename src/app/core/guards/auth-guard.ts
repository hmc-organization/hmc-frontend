import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth';
import { toast } from '@spartan-ng/brain/sonner';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.getToken()) {
    router.navigate(['/login']);
    return false;
  }

  const user = authService.getCurrentUser();
  if (user && user.requiresPasswordSetup) {
    toast.warning('Please complete your profile to access the dashboard.');
    router.navigate(['/complete-profile']);
    return false;
  }

  return true;
};
