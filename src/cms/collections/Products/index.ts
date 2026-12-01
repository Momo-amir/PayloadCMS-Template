import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import type { DefaultDocumentIDType, PayloadRequest, Where } from 'payload'
import { slugField } from 'payload'
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

import { CallToActionBlock } from '@site/blocks/CallToAction/config'
import { ContentBlock } from '@site/blocks/Content/config'
import { MediaBlock } from '@site/blocks/Media/config'
import { generatePreviewPath } from '@/cms/utilities/generatePreviewPath'

// The block's dbName is a whole table name, so a second parent needs its own or it writes into Pages' table.
const productsCallToActionBlock = { ...CallToActionBlock, dbName: 'products_cta' }

const productPreviewPath = (slug: unknown, req: PayloadRequest) =>
  typeof slug === 'string' && slug
    ? generatePreviewPath({ slug, collection: 'products', path: `/products/${slug}`, req })
    : null

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  labels: {
    singular: { en: 'Product', da: 'Produkt' },
    plural: { en: 'Products', da: 'Produkter' },
  },
  admin: {
    ...defaultCollection?.admin,
    defaultColumns: ['title', 'enableVariants', '_status', 'variants.variants'],
    livePreview: {
      url: ({ data, req }) => productPreviewPath(data?.slug, req),
    },
    preview: (data, { req }) => productPreviewPath(data?.slug, req),
    useAsTitle: 'title',
  },
  defaultPopulate: {
    ...defaultCollection?.defaultPopulate,
    title: true,
    slug: true,
    variantOptions: true,
    variants: true,
    enableVariants: true,
    gallery: true,
    priceInDKK: true,
    meta: true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: { en: 'Content', da: 'Indhold' },
          fields: [
            {
              name: 'description',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                  HorizontalRuleFeature(),
                ],
              }),
              label: false,
            },
            {
              name: 'gallery',
              type: 'array',
              minRows: 1,
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'variantOption',
                  type: 'relationship',
                  relationTo: 'variantOptions',
                  admin: {
                    condition: (data) =>
                      data?.enableVariants === true && data?.variantTypes?.length > 0,
                  },
                  filterOptions: ({ data }) => {
                    if (data?.enableVariants && data?.variantTypes?.length) {
                      const variantTypeIDs = data.variantTypes.map((item: unknown) =>
                        typeof item === 'object' && item && 'id' in item
                          ? (item as { id: DefaultDocumentIDType }).id
                          : item,
                      ) as DefaultDocumentIDType[]

                      if (variantTypeIDs.length === 0) return { variantType: { in: [] } }

                      const query: Where = { variantType: { in: variantTypeIDs } }
                      return query
                    }
                    return { variantType: { in: [] } }
                  },
                },
              ],
            },
            {
              name: 'layout',
              type: 'blocks',
              blocks: [productsCallToActionBlock, ContentBlock, MediaBlock],
            },
          ],
        },
        {
          label: { en: 'Product Details', da: 'Produktdetaljer' },
          fields: [
            ...defaultCollection.fields,
            {
              name: 'relatedProducts',
              type: 'relationship',
              hasMany: true,
              relationTo: 'products',
              filterOptions: ({ id }) => (id ? { id: { not_in: [id] } } : { id: { exists: true } }),
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      hasMany: true,
      relationTo: 'categories',
      admin: {
        position: 'sidebar',
        sortOptions: 'title',
      },
    },
    slugField(),
  ],
})
