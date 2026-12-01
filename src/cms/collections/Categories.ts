import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { isAdminOrEditor } from '../access/isAdmin'
import { slugField } from 'payload'
import { createBreadcrumbsField, createParentField } from '@payloadcms/plugin-nested-docs'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: { en: 'Category', da: 'Kategori' },
    plural: { en: 'Categories', da: 'Kategorier' },
  },
  access: {
    create: isAdminOrEditor,
    delete: isAdminOrEditor,
    read: anyone,
    update: isAdminOrEditor,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
    },
    createParentField('categories', {
      filterOptions: ({ id }) => {
        if (id) {
          return {
            id: {
              not_equals: id,
            },
            'breadcrumbs.doc': {
              not_in: [id],
            },
          }
        }
        return true
      },
    }),
    createBreadcrumbsField('categories', {
      admin: {
        condition: (data) => Boolean(data?.parent),
      },
    }),
    slugField({
      position: undefined,
    }),
  ],
}
