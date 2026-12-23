import { Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../service/auth-service';

@Component({
  selector: 'app-header-component',
  imports: [NgOptimizedImage],
  templateUrl: './header-component.html',
  styleUrl: './header-component.css',
})
export class HeaderComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  user = this.auth.user;

  goToAdmin() {
    this.router.navigate(['/admin']).then((r) => {});
  }
}
