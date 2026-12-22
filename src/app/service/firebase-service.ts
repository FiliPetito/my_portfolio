import { Injectable, isDevMode, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAuth } from 'firebase/auth';
import {
  doc,
  DocumentReference,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentSingleTabManager,
  setDoc,
} from 'firebase/firestore';
import { ProfileContent } from '../model/profile-model';
import { firebaseConfig } from './firebase-config';

const app = initializeApp(firebaseConfig);

// Il debug token va impostato prima di inizializzare App Check
if (isDevMode()) {
  (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

// App Check va inizializzato prima degli altri servizi
initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider('6LfYzU0uAAAAAGBK-Kmjmd3hTJnxdqI_8R1LnlLm'),
  isTokenAutoRefreshEnabled: true,
});

export const auth = getAuth(app);

export const firestore = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentSingleTabManager({
      forceOwnership: false,
    }),
  }),
});

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private readonly contentRef = doc(firestore, 'my_portfolio', 'fpetito') as DocumentReference<
    ProfileContent,
    ProfileContent
  >;

  private readonly _content = signal<ProfileContent | null>(null);

  /** Unica sorgente di verità. null = non ancora arrivato o documento inesistente. */
  readonly content = this._content.asReadonly();

  constructor() {
    onSnapshot(
      this.contentRef,
      (snap) => this._content.set(snap.data() ?? null),
      (err) => console.error('[Firestore]', err),
    );
  }

  saveContent(content: ProfileContent): Promise<void> {
    // onSnapshot aggiorna il signal da solo, subito dopo la scrittura locale
    return setDoc(this.contentRef, content);
  }
}
