import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import React from 'react'
import { getTranslations } from 'next-intl/server'

import { Grid } from '@/website/components/commerce/Grid'
import { ProductGridItem } from '@/website/components/commerce/ProductGridItem'

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  params: Promise<{ locale: TypedLocale }>
  searchParams: Promise<SearchParams>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })

  return {
    title: t('shop:shop'),
    description: t('shop:shop-description'),
  }
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale = 'da' } = await params
  const { q: searchValue, sort, category } = await searchParams
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations()

  const products = await payload.find({
    collection: 'products',
    draft: false,
    locale,
    fallbackLocale: 'da',
    overrideAccess: false,
    sort: typeof sort === 'string' ? sort : 'title',
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInDKK: true,
    },
    where: {
      and: [
        { _status: { equals: 'published' } },
        ...(searchValue
          ? [
              {
                or: [{ title: { like: searchValue } }, { description: { like: searchValue } }],
              },
            ]
          : []),
        ...(category ? [{ categories: { in: [category] } }] : []),
      ],
    },
  })

  return (
    <main className="container pt-16 pb-16">
      <h1 className="mb-8 text-3xl font-bold">{t('shop:shop')}</h1>
      {products.docs.length ? (
        <Grid className="grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.docs.map((product) => (
            <ProductGridItem key={product.id} product={product} />
          ))}
        </Grid>
      ) : (
        <p className="text-primary/60">{t('shop:no-products-found')}</p>
      )}
    </main>
  )
}
