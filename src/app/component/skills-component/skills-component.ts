import { Component, inject } from '@angular/core';
import { FirebaseService } from '../../service/firebase-service';

@Component({
  selector: 'app-skills-component',
  imports: [],
  templateUrl: './skills-component.html',
  styleUrl: './skills-component.css',
})
export class SkillsComponent {
  private readonly fb = inject(FirebaseService);
  private content = this.fb.content;

  getSkills() {
    return this.content()?.skills;
  }
}
