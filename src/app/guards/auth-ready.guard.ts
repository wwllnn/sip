import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * This guard pauses navigation until the AuthService has finished 
 * checking the browser's local storage for a session.
 */
export const authReadyGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  await auth.ensureSessionRestored();
  return true;
};