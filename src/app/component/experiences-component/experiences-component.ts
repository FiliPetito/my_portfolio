import { Component, inject } from '@angular/core';
import { FirebaseService } from '../../service/firebase-service';
import { DatePipe, NgClass } from '@angular/common';

@Component({
  selector: 'app-experiences-component',
  imports: [DatePipe, NgClass],
  templateUrl: './experiences-component.html',
  styleUrl: './experiences-component.css',
})
export class ExperiencesComponent {
  private readonly fb = inject(FirebaseService);
  private content = this.fb.content;

  getExperiences() {
    return this.content()?.experiences;
  }
}
