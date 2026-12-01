'use client'

import type { Product } from '@/payload-types'

import Link from 'next/link'
import React from 'react'

import { Media } from '@site/components/Media'
import { cn } from '@/cms/utilities/ui'
import { useTrackClick } from '@/cms/hooks/useAnalytics'
import { Price } from './Price.client'

type Props = {
  product: Partial<Product>
}

export const ProductGridItem: React.FC<Props> = ({ product }) => {
  const { gallery, priceInDKK, title } = product
  const trackProductClick = useTrackClick('View product', 'Product Grid Block')
  const productPath = `/products/${product.slug}`

  let price = priceInDKK

  const variants = product.variants?.docs

  if (variants && variants.length > 0) {
    const variant = variants[0]
    if (
      variant &&
      typeof variant === 'object' &&
      variant?.priceInDKK &&
      typeof variant.priceInDKK === 'number'
    ) {
      price = variant.priceInDKK
    }
  }

  const image =
    gallery?.[0]?.image && typeof gallery[0]?.image !== 'string' ? gallery[0]?.image : false

  return (
    <Link
      className="relative inline-block h-full w-full group"
      href={productPath}
      onClick={() => trackProductClick(productPath)}
    >
      {image ? (
        <Media
          className={cn(
            'relative aspect-square object-cover border border-border rounded-2xl p-8 bg-surface',
          )}
          imgClassName={cn(
            'h-full w-full object-cover rounded-2xl transition duration-300 ease-in-out group-hover:scale-102',
          )}
          resource={image}
        />
      ) : null}

      <div className="font-mono text-primary/50 group-hover:text-primary flex justify-between items-center mt-4">
        <div>{title}</div>

        {typeof price === 'number' && (
          <div>
            <Price amount={price} />
          </div>
        )}
      </div>
    </Link>
  )
}
