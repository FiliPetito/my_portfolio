import { Component, effect, HostListener, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../service/auth-service';
import { FirebaseService } from '../../service/firebase-service';
import { FieldsComponent } from '../../admin/fields.component';
import { ALL_FIELDS, TABS } from '../../admin/admin/schema';
import { loadForm, toContent, validate } from '../../admin/mapper';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FieldsComponent],
  templateUrl: 'back-office-component.html',
})
export class BackOfficeComponent {
  private readonly firebase = inject(FirebaseService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly tabs = TABS;
  readonly tab = signal(TABS[0]);
  readonly user = this.auth.user;
  readonly draft = signal<any>(null);
  readonly busy = signal(false);
  readonly message = signal('');
  private saved = '';

  constructor() {
    effect(() => {
      const content = this.firebase.content(); // unica dipendenza

      untracked(() => {
        if (content !== undefined && !this.dirty()) {
          this.setDraft(loadForm(content));
        }
      });
    });
  }

  async logout() {
    if (this.dirty() && !confirm('Uscire senza salvare?')) return;
    this.draft.set(null);
    await this.auth.logout();
    await this.router.navigate(['/']);
  }

  dirty() {
    return !!this.draft() && JSON.stringify(this.draft()) !== this.saved;
  }

  async save() {
    const errors = validate(ALL_FIELDS, this.draft());
    if (errors.length) {
      this.message.set(errors[0]);
      return;
    }
    this.busy.set(true);
    this.message.set('');
    try {
      const content = toContent(this.draft());
      await this.firebase.saveContent(content);
      this.setDraft(loadForm(content)); // riallinea anche il form, non solo "saved"
      this.message.set('Salvato ✓');
      setTimeout(() => this.message.set(''), 2500);
    } catch (e) {
      console.error(e);
      this.message.set(`Salvataggio fallito. Il tuo UID è ${this.user()?.uid}`);
    } finally {
      this.busy.set(false);
    }
  }

  private setDraft(value: object) {
    this.saved = JSON.stringify(value);
    this.draft.set(value);
  }

  @HostListener('window:beforeunload', ['$event'])
  warn(e: BeforeUnloadEvent) {
    if (this.dirty()) e.preventDefault();
  }
}
