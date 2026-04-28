import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn) {
    router.navigate(['/login']);
    return false;
  }

  const role = auth.currentUser?.role ?? '';
  const allowed = role === 'ROLE_ADMIN' || role === 'ROLE_MODERATOR';

  if (!allowed) {
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};