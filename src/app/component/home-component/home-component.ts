import { Component, inject } from '@angular/core';
import { FirebaseService } from '../../service/firebase-service';

@Component({
  selector: 'app-home-component',
  imports: [],
  templateUrl: './home-component.html',
  styleUrl: './home-component.css',
})
export class HomeComponent {

  private readonly fb = inject(FirebaseService);
  private content = this.fb.content;

  getTechnologies() {
    return this.content()?.technologies;
  }
}
