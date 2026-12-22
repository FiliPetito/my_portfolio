import { Routes } from '@angular/router';
import { PrivacyPolicyComponent } from './component/privacy-policy-component/privacy-policy-component';
import { LandingComponent } from './component/landing-component/landing-component';
import { LoginComponent } from './component/login-component/login-component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent, title: 'Filippo Petito · Back-end Developer' },
  { path: 'privacy', component: PrivacyPolicyComponent, title: 'Privacy Policy — Filippo Petito' },
  { path: 'login', component: LoginComponent, title: 'Login' },
  {
    path: 'admin',
    loadComponent: () =>
      import('./component/back-office-component/back-office-component').then(
        (m) => m.BackOfficeComponent,
      ),
    canActivate: [authGuard],
    title: 'Admin — Filippo Petito',
  },
  // facoltativo, sempre per ultimo: URL sconosciuti → home
  { path: '**', redirectTo: '' },
];
