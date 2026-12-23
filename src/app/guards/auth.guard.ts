import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { auth } from '../service/firebase-service';

export const authGuard: CanActivateFn = async () => {
  const router = inject(Router); // prima di qualsiasi await

  await auth.authStateReady(); // aspetta il ripristino della sessione

  return auth.currentUser ? true : router.createUrlTree(['/']);
};
