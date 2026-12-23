import { Component, inject } from '@angular/core';
import { FirebaseService } from '../../service/firebase-service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-about-me-component',
  imports: [NgClass],
  templateUrl: './about-me-component.html',
  styleUrl: './about-me-component.css',
})
export class AboutMeComponent {
  private readonly fb = inject(FirebaseService);
  content = this.fb.content;

  getAboutMe() {
    return this.content()?.aboutMe;
  }
}
