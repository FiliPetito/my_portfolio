import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toForm } from './mapper';
import { Field } from './admin/schema';

@Component({
  selector: 'app-fields',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="grid gap-4 sm:grid-cols-2">
      @for (field of fields; track field.key) {
        <div [class.sm:col-span-2]="wide(field)">
          @switch (field.type) {
            @case ('list') {
              <div class="space-y-4">
                @for (item of model[field.key]; track item; let i = $index) {
                  <details open class="rounded-xl border border-line bg-white/40 p-4">
                    <summary class="cursor-pointer font-semibold text-ink">
                      {{
                        item.name ||
                          item.companyName ||
                          item.institution ||
                          item.type ||
                          'Nuova voce'
                      }}
                    </summary>
                    <div class="my-3 flex justify-end gap-2.5">
                      <button
                        type="button"
                        (click)="move(field.key, i, -1)"
                        [disabled]="i === 0"
                        class="font-mono text-[11px] font-medium tracking-[.14em] uppercase text-muted transition hover:text-ink disabled:opacity-30"
                      >
                        ↑ Su
                      </button>
                      <button
                        type="button"
                        (click)="move(field.key, i, 1)"
                        [disabled]="i === model[field.key].length - 1"
                        class="font-mono text-[11px] font-medium tracking-[.14em] uppercase text-muted transition hover:text-ink disabled:opacity-30"
                      >
                        ↓ Giù
                      </button>
                      <button
                        type="button"
                        (click)="remove(field.key, i)"
                        class="font-mono text-[11px] font-medium tracking-[.14em] uppercase text-accent transition hover:underline"
                      >
                        Elimina
                      </button>
                    </div>
                    <app-fields [fields]="field.fields!" [model]="item" />
                  </details>
                }
                <button
                  type="button"
                  (click)="addItem(field)"
                  class="w-full rounded-xl border border-dashed border-line py-3 font-mono text-[11px] font-medium tracking-[.18em] uppercase text-accent transition hover:border-accent hover:bg-accent/5"
                >
                  + Aggiungi a {{ field.label }}
                </button>
              </div>
            }
            @case ('checkbox') {
              <label class="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  class="size-4 accent-accent"
                  [(ngModel)]="model[field.key]"
                />
                {{ field.label }}
              </label>
            }
            @default {
              <span
                class="mb-1.5 block font-mono text-[11px] font-medium tracking-[.18em] uppercase text-muted"
              >
                {{ field.label }}{{ field.required ? ' *' : '' }}
              </span>
              @switch (field.type) {
                @case ('textarea') {
                  <textarea rows="4" [class]="input" [(ngModel)]="model[field.key]"></textarea>
                }
                @case ('select') {
                  <select [class]="input" [(ngModel)]="model[field.key]">
                    <option value="" disabled>Seleziona…</option>
                    @for (o of field.options; track o.value) {
                      <option [value]="o.value">{{ o.label }}</option>
                    }
                  </select>
                }
                @case ('strings') {
                  <div class="space-y-2">
                    @for (s of model[field.key]; track $index; let i = $index) {
                      <div class="flex gap-2">
                        <input [class]="input" [(ngModel)]="model[field.key][i]" />
                        <button
                          type="button"
                          (click)="remove(field.key, i)"
                          aria-label="Rimuovi"
                          class="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-lg border border-line text-muted transition hover:border-ink/40 hover:text-ink"
                        >
                          ✕
                        </button>
                      </div>
                    }
                    <button
                      type="button"
                      (click)="model[field.key].push('')"
                      class="font-mono text-[11px] font-medium tracking-[.14em] uppercase text-accent transition hover:underline"
                    >
                      + Aggiungi
                    </button>
                  </div>
                }
                @case ('paragraphs') {
                  <div class="space-y-2">
                    @for (s of model[field.key]; track $index; let i = $index) {
                      <div class="flex gap-2">
                        <textarea
                          rows="3"
                          [class]="input"
                          [(ngModel)]="model[field.key][i]"
                        ></textarea>
                        <button
                          type="button"
                          (click)="remove(field.key, i)"
                          aria-label="Rimuovi"
                          class="grid h-[108px] w-[38px] shrink-0 place-items-center rounded-lg border border-line text-muted transition hover:border-ink/40 hover:text-ink"
                        >
                          ✕
                        </button>
                      </div>
                    }
                    <button
                      type="button"
                      (click)="model[field.key].push('')"
                      class="font-mono text-[11px] font-medium tracking-[.14em] uppercase text-accent transition hover:underline"
                    >
                      + Paragrafo
                    </button>
                  </div>
                }
                @default {
                  <input [type]="field.type" [class]="input" [(ngModel)]="model[field.key]" />
                }
              }
            }
          }
        </div>
      }
    </div>
  `,
})
export class FieldsComponent {
  @Input({ required: true }) fields!: Field[];
  @Input({ required: true }) model!: any;

  readonly input =
    'w-full rounded-lg border border-line bg-white/50 px-3 py-2 text-[14px] text-ink outline-none placeholder:text-faint focus:border-accent';

  wide(f: Field) {
    return ['list', 'textarea', 'strings', 'paragraphs'].includes(f.type);
  }

  addItem(field: Field) {
    this.model[field.key].push(toForm(field.fields!, {}));
  }

  remove(key: string, i: number) {
    if (confirm('Eliminare questo elemento?')) this.model[key].splice(i, 1);
  }

  move(key: string, i: number, step: number) {
    const items = this.model[key];
    [items[i], items[i + step]] = [items[i + step], items[i]];
  }
}
