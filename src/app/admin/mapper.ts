import { Timestamp } from 'firebase/firestore';
import { ProfileContent } from '../model/profile-model';
import { ALL_FIELDS, Field } from './admin/schema';

type Obj = Record<string, any>;

const pad = (n: number) => String(n).padStart(2, '0');

function dateToInput(t?: Timestamp | null): string {
  if (!t) return '';
  const d = t.toDate();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// mezzogiorno: evita che il fuso orario sposti il giorno
const inputToDate = (s: string) => (s ? Timestamp.fromDate(new Date(`${s}T12:00:00`)) : null);

export function toForm(fields: Field[], data: Obj): Obj {
  const out: Obj = { ...data };
  for (const { key, type, fields: sub } of fields) {
    const v = data[key];
    // il doc Firestore potrebbe contenere tipi diversi da quelli attesi
    // (vecchio schema, dati inseriti a mano): difendi sempre con Array.isArray
    if (type === 'date') out[key] = dateToInput(v);
    else if (type === 'checkbox') out[key] = !!v;
    else if (type === 'strings' || type === 'paragraphs') out[key] = Array.isArray(v) ? [...v] : [];
    else if (type === 'list')
      out[key] = (Array.isArray(v) ? v : []).map((x: Obj) => toForm(sub!, x));
    else out[key] = v ?? '';
  }
  return out;
}

function fromForm(fields: Field[], form: Obj): Obj {
  const out: Obj = { ...form };
  for (const { key, type, required, fields: sub } of fields) {
    const v = form[key];
    if (type === 'date') out[key] = inputToDate(v);
    else if (type === 'strings' || type === 'paragraphs')
      out[key] = v.map((s: string) => s.trim()).filter(Boolean);
    else if (type === 'list') out[key] = v.map((x: Obj) => fromForm(sub!, x));
    else if (type !== 'checkbox') {
      out[key] = v.trim();
      if (!required && !out[key]) delete out[key]; // Firestore non accetta undefined
    }
  }
  return out;
}

export function loadForm(data: ProfileContent | null): Obj {
  const source: Obj = { ...data };
  source['education'] = (Array.isArray(data?.education) ? data.education : []).map((e) => ({
    ...e,
    startDate: e.startDate ?? e.duration?.startDate,
    endDate: e.endDate ?? e.duration?.endDate,
  }));
  return toForm(ALL_FIELDS, source);
}

export function toContent(form: Obj): ProfileContent {
  const out = fromForm(ALL_FIELDS, form);
  out['education'] = out['education'].map((e: Obj) => ({
    ...e,
    id: e['id'] ?? crypto.randomUUID(),
    duration: { startDate: e['startDate'], endDate: e['endDate'] },
  }));
  return out as ProfileContent;
}

export function validate(fields: Field[], form: Obj, path = ''): string[] {
  const errors: string[] = [];
  for (const field of fields) {
    const v = form[field.key];
    if (field.required && !String(v).trim()) errors.push(`${path}${field.label} è obbligatorio`);
    if (field.type === 'list') {
      v.forEach((x: Obj, i: number) =>
        errors.push(...validate(field.fields!, x, `${field.label} #${i + 1}: `)),
      );
    }
  }
  if (form['startDate'] && form['endDate'] && form['endDate'] < form['startDate']) {
    errors.push(`${path}la data di fine precede quella di inizio`);
  }
  return errors;
}
