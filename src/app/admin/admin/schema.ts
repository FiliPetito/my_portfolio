export interface Field {
  key: string;
  label: string;
  type:
    | 'text'
    | 'email'
    | 'textarea'
    | 'date'
    | 'checkbox'
    | 'select'
    | 'strings'
    | 'paragraphs'
    | 'list';
  required?: boolean;
  options?: { value: string; label: string }[];
  fields?: Field[];
}

const f = (
  key: string,
  label: string,
  type: Field['type'] = 'text',
  extra: Partial<Field> = {},
): Field => ({ key, label, type, ...extra });

const req = { required: true };
const dates = [f('startDate', 'Inizio', 'date', req), f('endDate', 'Fine', 'date')];
const list = (key: string, label: string, fields: Field[]) => f(key, label, 'list', { fields });

export const TABS: { label: string; fields: Field[] }[] = [
  {
    label: 'Profilo',
    fields: [
      f('name', 'Nome', 'text', req),
      f('surname', 'Cognome', 'text', req),
      f('email', 'Email', 'email', req),
      f('phoneNumber', 'Telefono'),
      f('address', 'Indirizzo'),
      f('aboutMe', 'Su di me', 'paragraphs'),
      f('technologies', 'Tecnologie', 'strings'),
    ],
  },
  {
    label: 'Menu',
    fields: [
      list('sections', 'Sezioni', [f('name', 'Nome', 'text', req), f('href', 'Link', 'text', req)]),
    ],
  },
  {
    label: 'Esperienze',
    fields: [
      list('experiences', 'Esperienze', [
        f('companyName', 'Azienda', 'text', req),
        f('role', 'Ruolo', 'text', req),
        f('address', 'Sede'),
        ...dates,
        f('isStage', 'Stage', 'checkbox'),
        f('description', 'Descrizione', 'textarea'),
        f('activities', 'Attività', 'strings'),
        f('skills', 'Competenze', 'strings'),
      ]),
    ],
  },
  {
    label: 'Progetti',
    fields: [
      list('projects', 'Progetti', [
        f('name', 'Nome', 'text', req),
        f('href', 'Link', 'text', req),
        ...dates,
        f('description', 'Descrizione', 'textarea'),
        f('technologies', 'Tecnologie', 'strings'),
      ]),
    ],
  },
  {
    label: 'Skill',
    fields: [
      list('skills', 'Gruppi di skill', [
        f('type', 'Categoria', 'text', req),
        f('elements', 'Elementi', 'strings'),
      ]),
    ],
  },
  {
    label: 'Formazione',
    fields: [
      list('education', 'Formazione', [
        f('institution', 'Istituto', 'text', req),
        f('course', 'Corso', 'text', req),
        f('location', 'Luogo'),
        f('type', 'Tipo', 'select', {
          ...req,
          options: [
            { value: 'university', label: 'Università' },
            { value: 'high_school', label: 'Scuola superiore' },
          ],
        }),
        f('status', 'Stato', 'select', {
          ...req,
          options: [
            { value: 'in_progress', label: 'In corso' },
            { value: 'completed', label: 'Completato' },
            { value: 'transferred', label: 'Trasferito' },
            { value: 'not_completed', label: 'Non completato' },
          ],
        }),
        ...dates,
        f('description', 'Descrizione', 'textarea'),
        f('projects', 'Progetti', 'strings'),
      ]),
    ],
  },
  {
    label: 'Certificazioni',
    fields: [
      list('certification', 'Certificazioni', [
        f('name', 'Nome', 'text', req),
        f('issuer', 'Ente', 'text', req),
        f('date', 'Data', 'date', req),
      ]),
    ],
  },
];

export const ALL_FIELDS = TABS.flatMap((t) => t.fields);
