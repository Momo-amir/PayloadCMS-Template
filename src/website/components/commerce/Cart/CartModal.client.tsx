'use client'
import type { Product } from '@/payload-types'

import React, { useEffect, useMemo, useState } from 'react'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { IconShoppingCart } from '@tabler/icons-react'

import { cn } from '@/cms/utilities/ui'
import { Button } from '@site/components/elements/button'
import { Media } from '@site/components/Media'
import { Price } from '../Price.client'
import { CloseCart } from './CloseCart.client'
import { DeleteItemButton } from './DeleteItemButton.client'
import { EditItemQuantityButton } from './EditItemQuantityButton.client'
import { OpenCartButton } from './OpenCart.client'

type GalleryItem = NonNullable<Product['gallery']>[number]
type VariantOption = { id?: string | number; label?: string } | string | number

export function CartModal() {
  const { cart } = useCart()
  const [isOpen, setIsOpen] = useState(false)
  const t = useTranslations()

  const pathname = usePathname()

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const totalQuantity = useMemo(() => {
    if (!cart || !cart.items || !cart.items.length) return undefined
    return cart.items.reduce((quantity, item) => (item.quantity || 0) + quantity, 0)
  }, [cart])

  return (
    <>
      <OpenCartButton onClick={() => setIsOpen(true)} quantity={totalQuantity} />

      <div
        aria-hidden={!isOpen}
        className={cn(
          'fixed inset-0 z-50 bg-primary/40 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => setIsOpen(false)}
      />

      <aside
        aria-hidden={!isOpen}
        aria-label={t('shop:cart')}
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-base p-6 transition-transform duration-300',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-primary">{t('shop:my-cart')}</h2>
            <p className="text-sm text-primary/60">{t('shop:cart-intro')}</p>
          </div>
          <button
            aria-label={t('shop:close-cart')}
            className="hover:cursor-pointer"
            onClick={() => setIsOpen(false)}
            type="button"
          >
            <CloseCart />
          </button>
        </div>

        {!cart || cart?.items?.length === 0 ? (
          <div className="mt-16 flex flex-col items-center gap-2 text-center">
            <IconShoppingCart className="h-16 w-16 text-primary" />
            <p className="text-center text-2xl font-bold text-primary">{t('shop:cart-empty')}</p>
          </div>
        ) : (
          <div className="mt-6 flex grow flex-col justify-between overflow-hidden">
            <ul className="grow overflow-auto py-4">
              {cart?.items?.map((item, index) => {
                const product = item.product
                const variant = item.variant

                if (typeof product !== 'object' || !item || !product || !product.slug)
                  return <React.Fragment key={index} />

                const metaImage =
                  product.meta?.image && typeof product.meta?.image === 'object'
                    ? product.meta.image
                    : undefined

                const firstGalleryImage =
                  typeof product.gallery?.[0]?.image === 'object'
                    ? product.gallery?.[0]?.image
                    : undefined

                let image = firstGalleryImage || metaImage
                let price = product.priceInDKK

                const isVariant = Boolean(variant) && typeof variant === 'object'

                if (isVariant) {
                  price = variant?.priceInDKK

                  const imageVariant = product.gallery?.find((galleryItem: GalleryItem) => {
                    if (!galleryItem.variantOption) return false
                    const variantOptionID =
                      typeof galleryItem.variantOption === 'object'
                        ? galleryItem.variantOption.id
                        : galleryItem.variantOption

                    const hasMatch = variant?.options?.some((option: VariantOption) => {
                      if (typeof option === 'object') return option.id === variantOptionID
                      else return option === variantOptionID
                    })

                    return hasMatch
                  })

                  if (imageVariant && typeof imageVariant.image === 'object') {
                    image = imageVariant.image
                  }
                }

                return (
                  <li className="flex w-full flex-col" key={index}>
                    <div className="relative flex w-full flex-row justify-between px-1 py-4">
                      <div className="absolute z-40 -mt-2 ml-[55px]">
                        <DeleteItemButton item={item} />
                      </div>
                      <Link
                        className="z-30 flex flex-row space-x-4"
                        href={`/products/${(item.product as Product)?.slug}`}
                      >
                        <div className="relative h-16 w-16 cursor-pointer overflow-hidden rounded border border-border bg-surface">
                          {image && (
                            <Media
                              className="h-full w-full"
                              fill
                              imgClassName="h-full w-full object-cover"
                              resource={image}
                            />
                          )}
                        </div>

                        <div className="flex flex-1 flex-col text-base">
                          <span className="leading-tight text-primary">{product?.title}</span>
                          {isVariant && variant ? (
                            <p className="text-sm capitalize text-primary/60">
                              {variant.options
                                ?.map((option: VariantOption) => {
                                  if (typeof option === 'object') return option.label
                                  return null
                                })
                                .join(', ')}
                            </p>
                          ) : null}
                        </div>
                      </Link>
                      <div className="flex h-16 flex-col justify-between">
                        {typeof price === 'number' && (
                          <Price
                            amount={price}
                            className="flex justify-end space-y-2 text-right text-sm"
                          />
                        )}
                        <div className="ml-auto flex h-9 flex-row items-center rounded-lg border border-border">
                          <EditItemQuantityButton item={item} type="minus" />
                          <p className="w-6 text-center">
                            <span className="w-full text-sm text-primary">{item.quantity}</span>
                          </p>
                          <EditItemQuantityButton item={item} type="plus" />
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="text-sm text-primary/60">
              {typeof cart?.subtotal === 'number' && (
                <div className="mb-3 flex items-center justify-between border-b border-border pb-1 pt-1">
                  <p>{t('shop:total')}</p>
                  <Price amount={cart?.subtotal} className="text-right text-primary" />
                </div>
              )}

              <Button asChild>
                <Link className="w-full" href="/checkout">
                  {t('shop:proceed-to-checkout')}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
