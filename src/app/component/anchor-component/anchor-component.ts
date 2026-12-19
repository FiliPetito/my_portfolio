import { Component, AfterViewInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-anchor-component',
  imports: [],
  templateUrl: './anchor-component.html',
  styleUrl: './anchor-component.css',
})
export class AnchorComponent implements AfterViewInit, OnDestroy {
  private io?: IntersectionObserver;

  ngAfterViewInit() {
    const links = Array.from(document.querySelectorAll<HTMLElement>('.side-nav a[href^="#"]'));
    if (!links.length) return;
    this.io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) this.setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    for (const l of links) {
      const el = document.getElementById(l.getAttribute('href')!.slice(1));
      if (el) this.io.observe(el);
    }
  }

  private setActive(id: string) {
    for (const a of document.querySelectorAll<HTMLElement>('.side-nav a[href^="#"]'))
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
  }

  ngOnDestroy() {
    this.io?.disconnect();
  }
}
