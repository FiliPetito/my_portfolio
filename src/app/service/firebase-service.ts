import { Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager,
  doc,
  onSnapshot,
} from 'firebase/firestore';

import { isDevMode } from '@angular/core';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { ProfileContent } from '../model/profile-model';
import { firebaseConfig } from './firebase-config';

const app = initializeApp(firebaseConfig);

if (isDevMode()) {
  (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider('6LfYzU0uAAAAAGBK-Kmjmd3hTJnxdqI_8R1LnlLm'),
  isTokenAutoRefreshEnabled: true,
});

export const firestore = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentSingleTabManager({
      forceOwnership: false,
    }),
  }),
});

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private readonly contentRef = doc(firestore, 'my_portfolio', 'fpetito');

  /** Unica sorgente di verità. null = ancora non arrivato da Firestore. */
  readonly content = signal<ProfileContent | null>(null);

  constructor() {
    onSnapshot(
      this.contentRef,
      (snap) => {
        this.content.set(snap.exists() ? (snap.data() as ProfileContent) : null);
      },
      (err) => console.error('[Firestore]', err),
    );
  }
}
