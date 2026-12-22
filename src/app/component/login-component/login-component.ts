import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../service/auth-service';

@Component({
  selector: 'app-login-component',
  imports: [],
  templateUrl: './login-component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  user = this.auth.user;
  loading = false;
  error: string | null = null;

  constructor() {
    // Se la sessione è già attiva (es. refresh della pagina) vai direttamente al bo
    effect(() => {
      const u = this.user();
      if (u && !this.router.url.startsWith('/admin')) {
        this.router.navigate(['/admin']);
      }
    });
  }

  async login() {
    if (this.loading) return;
    this.loading = true;
    this.error = null;

    try {
      await this.auth.login();
      this.router.navigate(['/admin']);
    } catch (err: any) {
      this.loading = false;
      this.error = this.mapError(err.code);
    }
  }

  private mapError(code?: string): string {
    switch (code) {
      case 'popup-blocked-by-browser':
        return 'Il browser ha bloccato la finestra popup. Abilita i popup e riprova.';
      case 'cancelled-popup-request':
        return 'Hai chiuso la finestra di login prima di completare.';
      case 'unauthorized-domain':
        return 'Dominio non autorizzato: aggiungilo in Firebase Console → Authentication → Authorized domains.';
      default:
        return 'Errore durante il login. Riprova.';
    }
  }
}
