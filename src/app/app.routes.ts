import { Routes } from '@angular/router';
import { PrivacyPolicyComponent } from './component/privacy-policy-component/privacy-policy-component';
import { LandingComponent } from './component/landing-component/landing-component';

export const routes: Routes = [
  { path: '', component: LandingComponent, title: 'Filippo Petito · Back-end Developer' },
  { path: 'privacy', component: PrivacyPolicyComponent, title: 'Privacy Policy — Filippo Petito' },
];
