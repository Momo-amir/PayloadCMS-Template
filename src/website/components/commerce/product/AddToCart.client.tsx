'use client'
import type { Product, Variant } from '@/payload-types'

import React, { useCallback, useMemo } from 'react'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'

import { Button } from '@site/components/elements/button'
import { useTrackEvent } from '@/cms/hooks/useAnalytics'

export function AddToCart({ product }: { product: Product }) {
  const { addItem, isLoading } = useCart()
  const searchParams = useSearchParams()
  const trackAddToCart = useTrackEvent('add_to_cart')
  const t = useTranslations()

  const variants = product.variants?.docs || []

  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (product.enableVariants && variants.length) {
      const variantId = searchParams.get('variant')

      const validVariant = variants.find((variant) => {
        if (typeof variant === 'object') {
          return String(variant.id) === variantId
        }
        return String(variant) === variantId
      })

      if (validVariant && typeof validVariant === 'object') {
        return validVariant
      }
    }

    return undefined
  }, [product.enableVariants, searchParams, variants])

  const addToCart = useCallback(
    (event: React.FormEvent<HTMLButtonElement>) => {
      event.preventDefault()

      addItem({
        product: product.id,
        variant: selectedVariant?.id ?? undefined,
      }).then(() => {
        trackAddToCart({
          product_id: product.id,
          product_title: product.title,
          variant_id: selectedVariant?.id,
        })
        toast.success(t('shop:added-to-cart'))
      })
    },
    [addItem, product, selectedVariant, t, trackAddToCart],
  )

  const disabled = product.enableVariants && !selectedVariant

  return (
    <Button
      aria-label={t('shop:add-to-cart')}
      variant="outline"
      disabled={disabled || isLoading}
      onClick={addToCart}
      type="submit"
    >
      {t('shop:add-to-cart')}
    </Button>
  )
}
