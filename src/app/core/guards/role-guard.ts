import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { AuthService } from '../services/auth';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Njbdou l-Adwar li m-smou7 liha mn route data
  const expectedRoles = route.data['roles'] as Array<string>;
  const user = authService.getCurrentUser();

  if (!user || !expectedRoles.includes(user.role)) {
    toast.error("Access Denied: You don't have permission to view this page.");
    router.navigate(['/dashboard']);
    return false;
  }
  return true;
};
