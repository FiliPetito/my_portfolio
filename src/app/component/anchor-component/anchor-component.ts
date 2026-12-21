import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChildren,
  QueryList,
  ElementRef,
} from '@angular/core';

@Component({
  selector: 'app-anchor-component',
  imports: [],
  templateUrl: './anchor-component.html',
  styleUrl: './anchor-component.css',
})
export class AnchorComponent implements AfterViewInit, OnDestroy {
  private io?: IntersectionObserver;

  // TODO: replace with firebase
  private sections = [
    { name: 'Home', href: '#home' },
    { name: 'Chi sono', href: '#about-me' },
    { name: 'Esperienze', href: '#experiences' },
    { name: 'Progetti', href: '#projects' },
    { name: 'Competenze', href: '#skills' },
    { name: 'Formazione', href: '#learning' },
    { name: 'Contatti', href: '#contact-us' },
  ];

  @ViewChildren('link')
  private links!: QueryList<ElementRef<HTMLAnchorElement>>;

  ngAfterViewInit() {
    if (!this.links.length) return;
    this.io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) this.setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    for (const l of this.links) {
      const el = document.getElementById(l.nativeElement.getAttribute('href')!.slice(1));
      if (el) this.io.observe(el);
    }


  }

  private setActive(id: string) {
    for (const a of this.links)
      a.nativeElement.classList.toggle(
        'is-active',
        a.nativeElement.getAttribute('href') === '#' + id,
      );
  }

  ngOnDestroy() {
    this.io?.disconnect();
  }

  getSections() {
    return this.sections;
  }
}
