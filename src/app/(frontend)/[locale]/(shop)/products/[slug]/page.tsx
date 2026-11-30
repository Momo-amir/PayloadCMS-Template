import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'
import type { Media, Product } from '@/payload-types'

import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import React, { Suspense, cache } from 'react'
import { IconChevronLeft } from '@tabler/icons-react'
import { getTranslations } from 'next-intl/server'

import { Button } from '@/website/components/elements/button'
import { RenderBlocks } from '@/website/blocks/RenderBlocks'
import { Gallery } from '@/website/components/commerce/product/Gallery.client'
import { ProductDescription } from '@/website/components/commerce/product/ProductDescription.client'
import { generateMeta } from '@/cms/utilities/generateMeta'

type Args = {
  params: Promise<{ slug: string; locale: TypedLocale }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug, locale } = await params
  const product = await queryProductBySlug({ slug, locale })
  return generateMeta({ doc: product })
}

export default async function ProductPage({ params }: Args) {
  const { slug, locale } = await params
  const product = await queryProductBySlug({ slug, locale })

  if (!product) return notFound()

  const t = await getTranslations()

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({ ...item, image: item.image as Media })) ?? []

  return (
    <main>
      <div className="container pt-8 pb-8">
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/shop">
            <IconChevronLeft className="size-4" />
            {t('shop:all-products')}
          </Link>
        </Button>

        <div className="flex flex-col gap-12 rounded-lg border border-border bg-surface p-8 md:py-12 lg:flex-row lg:gap-8">
          <div className="h-full w-full basis-full lg:basis-1/2">
            <Suspense
              fallback={<div className="relative aspect-square h-full w-full overflow-hidden" />}
            >
              {Boolean(gallery.length) && <Gallery gallery={gallery} />}
            </Suspense>
          </div>
          <div className="basis-full lg:basis-1/2">
            <ProductDescription product={product} />
          </div>
        </div>
      </div>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : null}
    </main>
  )
}

const queryProductBySlug = cache(
  async ({ slug, locale }: { slug: string; locale: TypedLocale }) => {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'products',
      depth: 3,
      draft,
      locale,
      fallbackLocale: 'da',
      limit: 1,
      overrideAccess: draft,
      pagination: false,
      where: {
        and: [{ slug: { equals: slug } }, ...(draft ? [] : [{ _status: { equals: 'published' } }])],
      },
      populate: {
        variants: {
          title: true,
          priceInDKK: true,
          options: true,
        },
      },
    })

    return (result.docs?.[0] as Product | undefined) ?? null
  },
)
