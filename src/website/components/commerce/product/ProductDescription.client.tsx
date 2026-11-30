'use client'
import type { Product, Variant } from '@/payload-types'

import React, { Suspense } from 'react'
import { useCurrency } from '@payloadcms/plugin-ecommerce/client/react'

import RichText from '@site/components/RichText'
import { Price } from '../Price.client'
import { VariantSelector } from './VariantSelector.client'
import { AddToCart } from './AddToCart.client'

export function ProductDescription({ product }: { product: Product }) {
  const { currency } = useCurrency()
  let amount = 0,
    lowestAmount = 0,
    highestAmount = 0
  const priceField = `priceIn${currency.code}` as keyof Product
  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)

  if (hasVariants) {
    const variantPriceField = `priceIn${currency.code}` as keyof Variant
    const variantsOrderedByPrice = product.variants?.docs
      ?.filter((variant) => variant && typeof variant === 'object')
      .sort((first, second) => {
        if (
          typeof first === 'object' &&
          typeof second === 'object' &&
          variantPriceField in first &&
          variantPriceField in second &&
          typeof first[variantPriceField] === 'number' &&
          typeof second[variantPriceField] === 'number'
        ) {
          return (first[variantPriceField] as number) - (second[variantPriceField] as number)
        }

        return 0
      }) as Variant[]

    if (variantsOrderedByPrice?.length) {
      const lowestVariant = variantsOrderedByPrice[0]![variantPriceField]
      const highestVariant =
        variantsOrderedByPrice[variantsOrderedByPrice.length - 1]![variantPriceField]
      if (typeof lowestVariant === 'number' && typeof highestVariant === 'number') {
        lowestAmount = lowestVariant
        highestAmount = highestVariant
      }
    }
  } else if (product[priceField] && typeof product[priceField] === 'number') {
    amount = product[priceField] as number
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-2xl font-medium">{product.title}</h1>
        <div className="uppercase font-mono">
          {hasVariants ? (
            <Price highestAmount={highestAmount} lowestAmount={lowestAmount} />
          ) : (
            <Price amount={amount} />
          )}
        </div>
      </div>
      {product.description ? <RichText data={product.description} enableGutter={false} /> : null}
      <hr className="border-border" />
      {hasVariants && (
        <>
          <Suspense fallback={null}>
            <VariantSelector product={product} />
          </Suspense>

          <hr className="border-border" />
        </>
      )}
      <div className="flex items-center justify-between">
        <Suspense fallback={null}>
        </Suspense>
      </div>

      <div className="flex items-center justify-between">
        <Suspense fallback={null}>
          <AddToCart product={product} />
        </Suspense>
      </div>
    </div>
  )
}
