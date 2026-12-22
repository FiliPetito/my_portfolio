import { Component } from '@angular/core';
import { AboutMeComponent } from '../about-me-component/about-me-component';
import { AnchorComponent } from '../anchor-component/anchor-component';
import { ContactUsComponent } from '../contact-us-component/contact-us-component';
import { ExperiencesComponent } from '../experiences-component/experiences-component';
import { HomeComponent } from '../home-component/home-component';
import { LearningComponent } from '../learning-component/learning-component';
import { ProjectsComponent } from '../projects-component/projects-component';
import { SkillsComponent } from '../skills-component/skills-component';

@Component({
  selector: 'app-landing-component',
  imports: [
    AboutMeComponent,
    AnchorComponent,
    ContactUsComponent,
    ExperiencesComponent,
    HomeComponent,
    LearningComponent,
    ProjectsComponent,
    SkillsComponent,
  ],
  templateUrl: './landing-component.html',
  styleUrl: './landing-component.css',
})
export class LandingComponent {}
