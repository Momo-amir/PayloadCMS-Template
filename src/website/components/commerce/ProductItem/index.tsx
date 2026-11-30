import type { Product, Variant } from '@/payload-types'

import React from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { Price } from '@site/components/commerce/Price.client'
import { Media } from '@site/components/Media'

type Props = {
  currencyCode?: string
  product: Product
  quantity?: number
  style?: 'compact' | 'default'
  variant?: Variant
}

export const ProductItem: React.FC<Props> = ({ currencyCode, product, quantity, variant }) => {
  const { title } = product
  const t = useTranslations()

  const metaImage =
    product.meta?.image && typeof product.meta?.image !== 'string' ? product.meta.image : undefined

  const firstGalleryImage =
    typeof product.gallery?.[0]?.image !== 'string' ? product.gallery?.[0]?.image : undefined

  let image = firstGalleryImage || metaImage

  const isVariant = Boolean(variant) && typeof variant === 'object'

  if (isVariant) {
    const imageVariant = product.gallery?.find((galleryItem) => {
      if (!galleryItem.variantOption) return false
      const variantOptionID =
        typeof galleryItem.variantOption === 'object'
          ? galleryItem.variantOption.id
          : galleryItem.variantOption

      const hasMatch = variant?.options?.some((option) => {
        if (typeof option === 'object') return option.id === variantOptionID
        return option === variantOptionID
      })

      return hasMatch
    })

    if (imageVariant && typeof imageVariant.image !== 'string') {
      image = imageVariant.image
    }
  }

  const itemPrice = variant?.priceInDKK || product.priceInDKK
  const itemURL = `/products/${product.slug}${variant ? `?variant=${variant.id}` : ''}`

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-20 w-20 items-stretch justify-stretch rounded-lg border border-border p-2">
        <div className="relative h-full w-full">
          {image && typeof image !== 'string' && (
            <Media fill imgClassName="rounded-lg object-cover" resource={image} />
          )}
        </div>
      </div>
      <div className="flex grow items-center justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-lg font-medium text-primary">
            <Link href={itemURL}>{title}</Link>
          </p>
          {variant && (
            <p className="font-mono text-sm tracking-widest text-primary/50">
              {variant.options
                ?.map((option) => {
                  if (typeof option === 'object') return option.label
                  return null
                })
                .join(', ')}
            </p>
          )}
          <div className="text-primary">
            {'x'}
            {quantity}
          </div>
        </div>

        {itemPrice && quantity && (
          <div className="text-right">
            <p className="text-lg font-medium text-primary">{t('shop:subtotal')}</p>
            <Price
              amount={itemPrice * quantity}
              className="font-mono text-sm text-primary/50"
              currencyCode={currencyCode}
            />
          </div>
        )}
      </div>
    </div>
  )
}
