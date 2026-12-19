import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './component/header-component/header-component';
import { HomeComponent } from './component/home-component/home-component';
import { AboutMeComponent } from './component/about-me-component/about-me-component';
import { ExperiencesComponent } from './component/experiences-component/experiences-component';
import { ProjectsComponent } from './component/projects-component/projects-component';
import { LearningComponent } from './component/learning-component/learning-component';
import { ContactUsComponent } from './component/contact-us-component/contact-us-component';
import { AnchorComponent } from './component/anchor-component/anchor-component';
import { SkillsComponent } from './component/skills-component/skills-component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    HeaderComponent,
    HomeComponent,
    AboutMeComponent,
    ExperiencesComponent,
    ProjectsComponent,
    LearningComponent,
    ContactUsComponent,
    AnchorComponent,
    SkillsComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('my_portfolio');
}
