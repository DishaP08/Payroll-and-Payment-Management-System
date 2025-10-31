import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const expectedRoles = route.data['roles'] as Array<string> | undefined;

  return authService.isLoggedIn$.pipe(
    take(1),
    map(isLoggedIn => {
      if (!isLoggedIn) {
        router.navigate(['/auth/login']);
        return false;
      }
      const userRole = authService.getRole();
      if (!userRole || (expectedRoles && !expectedRoles.some(role => userRole.includes(role)))) {
        authService.logout();
        return false;
      }
      return true;
    })
  );
};