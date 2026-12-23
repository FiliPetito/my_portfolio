import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  QueryList,
  ViewChildren,
} from '@angular/core';

import { FirebaseService } from '../../service/firebase-service';

@Component({
  selector: 'app-anchor-component',
  imports: [],
  templateUrl: './anchor-component.html',
  styleUrl: './anchor-component.css',
})
export class AnchorComponent implements AfterViewInit, OnDestroy {
  private io?: IntersectionObserver;

  private readonly fb = inject(FirebaseService);
  private content = this.fb.content;

  @ViewChildren('link')
  private links!: QueryList<ElementRef<HTMLAnchorElement>>;

  ngAfterViewInit() {
    // Prima inizializzazione
    this.observeSections();

    // Quando Firebase genera nuovi link,
    // aggiorniamo l'IntersectionObserver
    this.links.changes.subscribe(() => {
      this.observeSections();
    });
  }

  private observeSections() {
    // Eliminiamo il vecchio observer
    this.io?.disconnect();

    if (!this.links.length) return;

    this.io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.setActive(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-45% 0px -45% 0px',
      },
    );

    for (const link of this.links) {
      const href = link.nativeElement.getAttribute('href');

      if (!href) continue;

      const id = href.slice(1);
      const section = document.getElementById(id);

      if (section) {
        this.io.observe(section);
      }
    }
  }

  private setActive(id: string) {
    for (const link of this.links) {
      link.nativeElement.classList.toggle(
        'is-active',
        link.nativeElement.getAttribute('href') === `#${id}`,
      );
    }
  }

  ngOnDestroy() {
    this.io?.disconnect();
  }

  getSections() {
    return this.content()?.sections ?? [];
  }
}
