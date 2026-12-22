import { computed, Injectable, signal } from '@angular/core';

import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';

import { auth } from './firebase-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  readonly user = signal<User | null>(null);

  readonly isAuthenticated = computed(() => this.user() !== null);

  readonly isLoading = signal(true);

  constructor() {
    onAuthStateChanged(auth, (user) => {
      this.user.set(user);
      this.isLoading.set(false);
    });
  }

  login() {
    const provider = new GoogleAuthProvider();

    return signInWithPopup(auth, provider);
  }

  logout() {
    return signOut(auth);
  }
}
