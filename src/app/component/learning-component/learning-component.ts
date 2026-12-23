import { Component, inject } from '@angular/core';
import { FirebaseService } from '../../service/firebase-service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-learning-component',
  imports: [DatePipe],
  templateUrl: './learning-component.html',
  styleUrl: './learning-component.css',
})
export class LearningComponent {
  private readonly fb = inject(FirebaseService);
  private content = this.fb.content;

  getEducation() {
    return this.content()?.education;
  }
  getCertification() {
    return this.content()?.certification;
  }
}
