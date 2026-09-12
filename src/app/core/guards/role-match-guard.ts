import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { AuthService } from '../services/auth/auth';

export const roleMatchGuard = (allowedRole: string): CanMatchFn => {
  return () => {
    const authService = inject(AuthService);
    const user = authService.getCurrentUser();
    return user?.role === allowedRole;
  };
};
