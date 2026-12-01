import type { Field } from 'payload'

import { audiences } from './audiences'

export const audienceField: Field = {
  name: 'audience',
  type: 'select',
  label: { en: 'Audience', da: 'Målgruppe' },
  required: true,
  options: audiences.map(({ label, value }) => ({ label, value })),
}
