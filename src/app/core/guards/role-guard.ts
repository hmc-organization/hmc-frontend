import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { AuthService } from '../services/auth/auth';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRoles = route.data['roles'] as Array<string>;
  const user = authService.getCurrentUser();

  if (!user || !expectedRoles.includes(user.role)) {
    toast.error("Access Denied: You don't have permission to view this page.");
    router.navigate(['/overview']);
    return false;
  }
  return true;
};
