import { Component, inject } from '@angular/core';
import { FirebaseService } from '../../service/firebase-service';
import { PdfService } from '../../service/pdf-service.ts';

@Component({
  selector: 'app-home-component',
  imports: [],
  templateUrl: './home-component.html',
  styleUrl: './home-component.css',
})
export class HomeComponent {
  private readonly fb = inject(FirebaseService);
  private readonly pdf = inject(PdfService);
  protected readonly content = this.fb.content; // era private

  downloadCv() {
    const c = this.content();
    if (c) void this.pdf.download(c);
  }

  getTechnologies() {
    return this.content()?.technologies;
  }
}
