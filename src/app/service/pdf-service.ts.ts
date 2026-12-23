import { Injectable } from '@angular/core';
import type { jsPDF } from 'jspdf';
import type { ProfileContent } from '../model/profile-model'; // adatta il percorso

// Allinea questi valori ai token Tailwind (ink, muted, faint, accent)
const C = {
  paper: '#F7F4EE',
  dark: '#151914',
  ink: '#1C211B',
  muted: '#5C5F57',
  faint: '#8F8C82',
  accent: '#C4553A',
  line: '#D8D3C6',
  light: '#EDEBE3',
};

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 44;
const W = PAGE_W - M * 2;
const HEADER_H = 148;
const PHOTO_D = 90;

type Font = 'regular' | 'bold' | 'mono';
type DateLike = { toDate(): Date } | Date | string | null | undefined;

@Injectable({ providedIn: 'root' })
export class PdfService {
  async download(c: ProfileContent): Promise<void> {
    // import dinamico: jsPDF non appesantisce il bundle iniziale
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const [custom, photo] = await Promise.all([loadFonts(doc), loadPhoto('img/photo_profile.jpg')]);
    const writer = new CvWriter(doc, custom, photo);
    writer.render(c);
    doc.save(`${c.name}-${c.surname}-cv.pdf`.toLowerCase().replace(/\s+/g, '-'));
  }
}

/** Usa Inter e JetBrains Mono se i TTF esistono, altrimenti i font di base. */
async function loadFonts(doc: jsPDF): Promise<boolean> {
  const files: [Font, string][] = [
    ['regular', 'Inter-Regular.ttf'],
    ['bold', 'Inter-Bold.ttf'],
    ['mono', 'JetBrainsMono-Regular.ttf'],
  ];
  try {
    await Promise.all(
      files.map(async ([key, file]) => {
        const res = await fetch(`assets/fonts/${file}`);
        const bytes = new Uint8Array(await res.arrayBuffer());
        // un file mancante può restituire index.html: controllo la firma TTF
        if (!res.ok || bytes[0] !== 0 || bytes[1] !== 1) throw new Error(file);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) {
          bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        doc.addFileToVFS(file, btoa(bin));
        doc.addFont(file, key, 'normal');
      }),
    );
    return true;
  } catch {
    return false;
  }
}

/** Foto rotonda su sfondo scuro; null se non si riesce a caricarla. */
async function loadPhoto(src: string): Promise<string | null> {
  try {
    const img = new Image();
    img.src = src;
    await img.decode();

    const size = 400;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = C.dark; // il JPEG non ha trasparenza
    ctx.fillRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();

    // ritaglio quadrato al centro, senza deformare
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(
      img,
      (img.naturalWidth - side) / 2,
      (img.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      size,
      size,
    );
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch {
    return null;
  }
}

const toDate = (d: DateLike): Date | null =>
  !d ? null : typeof d === 'object' && 'toDate' in d ? d.toDate() : new Date(d);

const month = (d: DateLike): string =>
  toDate(d)?.toLocaleDateString('it-IT', { month: 'short', year: 'numeric' }) ?? '';

const period = (start: DateLike, end: DateLike): string =>
  `${month(start)} – ${end ? month(end) : 'oggi'}`;

const byStart = (a: { startDate: DateLike }, b: { startDate: DateLike }) =>
  (toDate(b.startDate)?.getTime() ?? 0) - (toDate(a.startDate)?.getTime() ?? 0);

const toUrl = (href: string): string => (/^https?:\/\//.test(href) ? href : `https://${href}`);

class CvWriter {
  private y = 0;

  constructor(
    private doc: jsPDF,
    private custom: boolean,
    private photo: string | null,
  ) {}

  render(c: ProfileContent): void {
    this.background();
    this.header(c);

    if (c.aboutMe?.length) {
      this.section('Profilo');
      c.aboutMe.forEach((p) => this.paragraph(p));
    }

    if (c.experiences?.length) {
      this.section('Esperienze');
      [...c.experiences].sort(byStart).forEach((e) => {
        this.entry(e.role, `${e.companyName} · ${e.address}`, period(e.startDate, e.endDate));
        this.paragraph(e.description);
        e.activities?.forEach((a) => this.paragraph(a, true));
        this.chips(e.skills ?? []);
      });
    }

    if (c.projects?.length) {
      this.section('Progetti');
      [...c.projects].sort(byStart).forEach((p) => {
        this.entry(p.name, '', period(p.startDate, p.endDate), p.href);
        if (p.description) this.paragraph(p.description);
        if (p.href) {
          const label = /github\.com/i.test(p.href) ? 'Codice su GitHub' : 'Clicca qui';
          this.link(label, p.href);
        }
        this.chips(p.technologies ?? []);
      });
    }

    if (c.education?.length) {
      this.section('Formazione');
      c.education.forEach((e) => {
        const d = e.duration ?? e;
        const dates =
          e.status === 'in_progress'
            ? period(d.startDate, null)
            : d.endDate
              ? period(d.startDate, d.endDate)
              : month(d.startDate);
        this.entry(e.course, `${e.institution} · ${e.location}`, dates);
        if (e.description) this.paragraph(e.description);
        e.projects?.forEach((p) => this.paragraph(p, true));
      });
    }

    if (c.certification?.length) {
      this.section('Certificazioni');
      c.certification.forEach((x) => this.entry(x.name, x.issuer, month(x.date)));
    }

    if (c.skills?.length) {
      this.section('Competenze');
      c.skills.forEach((s) => {
        this.ensure(40);
        this.text(s.type, M, this.y, 'bold', 9.5, C.ink);
        this.y += 16;
        this.chips(s.elements);
      });
    } else if (c.technologies?.length) {
      this.section('Tecnologie');
      this.chips(c.technologies);
    }
  }

  private font(f: Font, size: number, color: string): void {
    if (this.custom) this.doc.setFont(f, 'normal');
    else this.doc.setFont(f === 'mono' ? 'courier' : 'helvetica', f === 'bold' ? 'bold' : 'normal');
    this.doc.setFontSize(size).setTextColor(color);
  }

  private text(t: string, x: number, y: number, f: Font, size: number, color: string): void {
    this.font(f, size, color);
    this.doc.text(t, x, y, { baseline: 'top' });
  }

  private background(): void {
    this.doc.setFillColor(C.paper).rect(0, 0, PAGE_W, PAGE_H, 'F');
  }

  /** Va a pagina nuova se il blocco di altezza h non ci sta. */
  private ensure(h: number): void {
    if (this.y + h <= PAGE_H - M) return;
    this.doc.addPage();
    this.background();
    this.y = M;
  }

  private header(c: ProfileContent): void {
    this.doc.setFillColor(C.dark).rect(0, 0, PAGE_W, HEADER_H, 'F');
    this.doc.setFillColor(C.accent).rect(M, 36, 26, 2, 'F');
    this.text('BACK-END DEVELOPER · JAVA & SPRING', M + 36, 33, 'mono', 8, C.accent);
    this.text(`${c.name} ${c.surname}`, M, 54, 'bold', 30, C.light);

    // contatti: l'indirizzo va a capo se finirebbe sotto la foto
    const room = this.photo ? W - PHOTO_D - 12 : W;
    const contacts = `${c.email}  ·  ${c.phoneNumber}`;
    const full = `${contacts}  ·  ${c.address}`;
    this.font('mono', 8, C.light);
    const lines = this.doc.getTextWidth(full) <= room ? [full] : [contacts, c.address];
    lines.forEach((line, i) => this.text(line, M, 99 + i * 13, 'mono', 8, C.light));

    const siteY = 99 + lines.length * 13 + 5;
    this.text(c.site, M, siteY, 'mono', 8, C.accent);
    this.doc.link(M, siteY - 2, this.doc.getTextWidth(c.site), 12, { url: toUrl(c.site) });

    if (this.photo) {
      const x = PAGE_W - M - PHOTO_D;
      const y = (HEADER_H - PHOTO_D) / 2;
      this.doc.addImage(this.photo, 'JPEG', x, y, PHOTO_D, PHOTO_D);
      this.doc
        .setDrawColor(C.accent)
        .setLineWidth(1.5)
        .circle(x + PHOTO_D / 2, y + PHOTO_D / 2, PHOTO_D / 2, 'S');
    }

    this.y = HEADER_H + 12;
  }

  private section(title: string): void {
    this.y += 14;
    this.ensure(90); // evita titoli orfani a fondo pagina
    this.doc.setFillColor(C.accent).rect(M, this.y + 4, 20, 2, 'F');
    this.text(title.toUpperCase(), M + 30, this.y, 'mono', 9, C.faint);
    this.y += 16;
    this.doc
      .setDrawColor(C.line)
      .setLineWidth(0.7)
      .line(M, this.y, M + W, this.y);
    this.y += 12;
  }

  private entry(title: string, subtitle: string, dates: string, url?: string): void {
    this.ensure(56);
    this.font('mono', 8, C.faint);
    this.doc.text(dates, M + W, this.y + 2, { align: 'right', baseline: 'top' });
    const room = W - this.doc.getTextWidth(dates) - 16;

    this.font('bold', 11.5, C.ink);
    const lines: string[] = this.doc.splitTextToSize(title, room);
    lines.forEach((line) => {
      this.text(line, M, this.y, 'bold', 11.5, C.ink);
      if (url) this.doc.link(M, this.y, this.doc.getTextWidth(line), 13, { url: toUrl(url) });
      this.y += 15;
    });

    if (subtitle) {
      this.font('regular', 9.5, C.accent);
      (this.doc.splitTextToSize(subtitle, W) as string[]).forEach((line) => {
        this.text(line, M, this.y, 'regular', 9.5, C.accent);
        this.y += 13;
      });
    }
    this.y += 4;
  }

  private paragraph(t: string, bullet = false): void {
    const x = bullet ? M + 12 : M;
    this.font('regular', 9.5, C.muted); // prima di splitTextToSize
    const lines: string[] = this.doc.splitTextToSize(t, M + W - x);
    lines.forEach((line, i) => {
      this.ensure(14);
      if (bullet && i === 0) this.doc.setFillColor(C.accent).circle(M + 3, this.y + 4.5, 1.5, 'F');
      this.text(line, x, this.y, 'regular', 9.5, C.muted);
      this.y += 14;
    });
    this.y += 2;
  }

  /** Link cliccabile con la freccia disegnata (i font di base non hanno ↗). */
  private link(label: string, href: string): void {
    this.ensure(16);
    this.text(label, M, this.y, 'mono', 8, C.accent);
    const width = this.doc.getTextWidth(label);

    const x = M + width + 4;
    const y = this.y + 1;
    this.doc.setDrawColor(C.accent).setLineWidth(0.7);
    this.doc.line(x, y + 5, x + 5, y);
    this.doc.line(x + 1, y, x + 5, y);
    this.doc.line(x + 5, y, x + 5, y + 4);

    this.doc.link(M, this.y - 2, width + 9, 12, { url: toUrl(href) });
    this.y += 16;
  }

  private chips(items: string[]): void {
    if (!items.length) return;
    let x = M;
    this.ensure(20);
    items.forEach((item) => {
      this.font('mono', 8, C.ink);
      const width = this.doc.getTextWidth(item) + 14;
      if (x + width > M + W) {
        x = M;
        this.y += 21;
        this.ensure(20);
      }
      this.doc.setDrawColor(C.line).setLineWidth(0.7).roundedRect(x, this.y, width, 16, 4, 4, 'S');
      this.text(item, x + 7, this.y + 4, 'mono', 8, C.ink);
      x += width + 5;
    });
    this.y += 28;
  }
}
