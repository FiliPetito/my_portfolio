# My Portfolio

Sito portfolio personale di **Filippo Petito**, Back-end Developer (Java & Spring).
Applicazione single-page costruita con [Angular](https://angular.dev) 21, componenti standalone e rendering server-side (SSR).

## Stack tecnologico

| Tecnologia | Scopo |
| --- | --- |
| Angular 21 + TypeScript | Framework UI (componenti standalone) |
| Tailwind CSS v4 | Stile (tema personalizzato in `src/styles.css`) |
| @angular/ssr + Express | Server-side rendering per la produzione |
| Vitest | Test unitari (`ng test`) |
| Prettier | Formattazione del codice |

## Requisiti

- Node.js ^20.19.0 || ^22.12.0 (richiesto da Angular 21)
- npm

## Getting started

```bash
npm install
npm start          # = ng serve
```

Poi apri <http://localhost:4200/> nel browser. La pagina viene ricaricata automaticamente a ogni modifica dei file sorgente.

## Script disponibili

| Script | Descrizione |
| --- | --- |
| `npm start` | Avvia il server di sviluppo (`ng serve`) |
| `npm run build` | Build di produzione (browser + server) in `dist/my_portfolio/` |
| `npm run watch` | Build di sviluppo in modalità watch |
| `npm test` | Esegue i test unitari con Vitest (`ng test`) |
| `npm run serve:ssr:my_portfolio` | Avvia il server SSR di produzione (`node dist/my_portfolio/server/server.mjs`) |

### Produzione con SSR

```bash
npm run build
npm run serve:ssr:my_portfolio
```

La build genera due output in `dist/my_portfolio/`:

- `browser/` — client statico (HTML, JS, CSS)
- `server/` — server Node.js basato su Express per il rendering SSR

## Struttura del progetto

```
src/
├── main.ts               # Entry point client
├── main.server.ts        # Entry point server
├── server.ts             # Setup Express + Angular SSR
├── styles.css            # Stili globali e tema Tailwind (@theme)
└── app/
    ├── app.html          # Template del componente radice
    └── component/
        ├── header-component/       # Barra fissa in alto
        ├── home-component/         # Sezione hero (#home)
        ├── about-me-component/     # Chi sono (#about-me)
        ├── experiences-component/  # Esperienze (#experiences)
        ├── projects-component/     # Progetti (#projects)
        ├── skills-component/       # Competenze (#skills)
        ├── learning-component/     # Formazione (#learning)
        ├── contact-us-component/   # Contatti (#contact-us)
        └── anchor-component/       # Navigazione laterale con ancore (scroll-spy)
```

La pagina è una single page composta dalle sezioni: Home, Chi sono, Esperienze, Progetti, Competenze, Formazione e Contatti. La navigazione tra le sezioni è gestita da `anchor-component`, che evidenziona la sezione attiva durante lo scroll.

## Asset

I file statici risiedono in `public/` e vengono copiati immutati nell'output della build:

- `favicon.ico`
- `img/photo_profile.jpg` — foto profilo

## Test

```bash
npm test
```

Ogni componente ha un file `.spec.ts` con i relativi test unitari.

## Stile del codice

Viene usato Prettier con la configurazione definita in `.prettierrc` (virgolette singole, print width 100, parser Angular per i file HTML) e le regole di `editorconfig`.
