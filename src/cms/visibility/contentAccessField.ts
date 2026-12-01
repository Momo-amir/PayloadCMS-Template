import type { Field, FieldAccess } from 'payload'

import { DEFAULT_AUDIENCE, documentAudiences } from './audiences'
import { canViewDocument } from './canViewDocument'

export const contentAccessField: Field = {
  name: 'contentAccess',
  type: 'select',
  label: { en: 'Content access', da: 'Adgang til indhold' },
  defaultValue: DEFAULT_AUDIENCE,
  required: true,
  options: documentAudiences.map(({ label, value }) => ({ label, value })),
  admin: {
    description: {
      en: 'Who can read the body. The title and the SEO fields stay public.',
      da: 'Hvem der kan læse indholdet. Titel og SEO-felter er altid offentlige.',
    },
  },
}

// Server rendering gates the body itself. This rule keeps a gated body out of the REST and GraphQL APIs.
export const readGatedContent: FieldAccess = ({ doc, req }) =>
  req.payloadAPI === 'local' || canViewDocument(doc, { user: req.user })
