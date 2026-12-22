import { Component, inject } from '@angular/core';
import { FirebaseService } from '../../service/firebase-service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-projects-component',
  imports: [DatePipe],
  templateUrl: './projects-component.html',
  styleUrl: './projects-component.css',
})
export class ProjectsComponent {
  private readonly fb = inject(FirebaseService);
  private content = this.fb.content;

  getProjects() {
    return this.content()?.projects;
  }
}
