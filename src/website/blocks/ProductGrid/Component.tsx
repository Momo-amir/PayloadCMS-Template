import React from 'react'
import type { TypedLocale } from 'payload'
import { getPayload } from 'payload'
import { getTranslations } from 'next-intl/server'

import configPromise from '@payload-config'
import { TrackImpression } from '@/cms/components/Analytics/TrackImpression'
import { Grid } from '@site/components/commerce/Grid'
import { ProductGridItem } from '@site/components/commerce/ProductGridItem.client'

interface ProductGridProps {
  title?: string | null
  locale?: TypedLocale
}

export const ProductGrid: React.FC<ProductGridProps> = async ({ title, locale }) => {
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations()

  const { docs: products } = await payload.find({
    collection: 'products',
    draft: false,
    locale,
    fallbackLocale: 'da',
    overrideAccess: false,
    pagination: false,
    sort: 'title',
    select: {
      title: true,
      slug: true,
      gallery: true,
      priceInDKK: true,
    },
    where: { _status: { equals: 'published' } },
  })

  return (
    <TrackImpression componentName="Product Grid Block" componentType="product-grid" as="section">
      <div className="container my-16">
        {title && <h2 className="mb-8 text-3xl font-medium text-primary">{title}</h2>}
        {products.length ? (
          <Grid className="grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductGridItem key={product.id} product={product} />
            ))}
          </Grid>
        ) : (
          <p className="text-primary/60">{t('shop:no-products-found')}</p>
        )}
      </div>
    </TrackImpression>
  )
}
