import type { Order } from '@/payload-types'
import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers as getHeaders } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { IconChevronLeft } from '@tabler/icons-react'
import { getTranslations } from 'next-intl/server'

import { formatDateTime } from '@/cms/utilities/formatDateTime'
import { getAccountPagePath, getCustomization } from '@/cms/utilities/customization'
import { AddressItem } from '@site/components/commerce/addresses/AddressItem.client'
import { OrderStatus } from '@site/components/commerce/OrderStatus'
import { Price } from '@site/components/commerce/Price.client'
import { ProductItem } from '@site/components/commerce/ProductItem'
import { Button } from '@site/components/elements/button'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ id: string; locale: TypedLocale }>
  searchParams: Promise<{ accessToken?: string; email?: string }>
}

export default async function Order({ params, searchParams }: PageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })
  const t = await getTranslations()

  const { id, locale } = await params
  const accountPath = getAccountPagePath(await getCustomization(locale)())
  const { accessToken = '', email = '' } = await searchParams

  let order: Order | null = null

  try {
    const {
      docs: [orderResult],
    } = await payload.find({
      collection: 'orders',
      depth: 2,
      overrideAccess: !Boolean(user),
      user,
      where: {
        and: [
          {
            id: {
              equals: id,
            },
          },
          ...(user
            ? [
                {
                  customer: {
                    equals: user.id,
                  },
                },
              ]
            : [
                {
                  accessToken: {
                    equals: accessToken,
                  },
                },
                ...(email
                  ? [
                      {
                        customerEmail: {
                          equals: email,
                        },
                      },
                    ]
                  : []),
              ]),
        ],
      },
      select: {
        amount: true,
        createdAt: true,
        currency: true,
        customer: true,
        customerEmail: true,
        items: true,
        shippingAddress: true,
        status: true,
        updatedAt: true,
      },
    })

    const canAccessAsGuest =
      !user &&
      email &&
      accessToken &&
      orderResult &&
      orderResult.customerEmail &&
      orderResult.customerEmail === email
    const canAccessAsUser =
      user &&
      orderResult &&
      orderResult.customer &&
      (typeof orderResult.customer === 'object'
        ? orderResult.customer.id
        : orderResult.customer) === user.id

    if (orderResult && (canAccessAsGuest || canAccessAsUser)) {
      order = orderResult
    }
  } catch (caughtError) {
    console.error(caughtError)
  }

  if (!order) {
    notFound()
  }

  return (
    <div className="container py-16">
      <div className="mb-6 flex items-center justify-between gap-8">
        {user ? (
          <div className="flex gap-4">
            <Button asChild variant="ghost">
              <Link href={accountPath}>
                <IconChevronLeft className="size-4" />
                {t('shop:all-orders')}
              </Link>
            </Button>
          </div>
        ) : (
          <div></div>
        )}

        <h1 className="rounded bg-primary/10 px-2 font-mono text-sm uppercase tracking-[0.07em] text-primary">
          <span>{t('shop:order-number', { id: order.id })}</span>
        </h1>
      </div>

      <div className="flex flex-col gap-12 rounded-lg border border-border bg-surface px-6 py-4">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <div>
            <p className="mb-1 font-mono text-sm uppercase text-primary/50">
              {t('shop:order-date')}
            </p>
            <p className="text-lg text-primary">
              <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
            </p>
          </div>

          <div>
            <p className="mb-1 font-mono text-sm uppercase text-primary/50">{t('shop:total')}</p>
            {order.amount && <Price amount={order.amount} className="text-lg" />}
          </div>

          {order.status && (
            <div className="max-w-1/3 grow">
              <p className="mb-1 font-mono text-sm uppercase text-primary/50">{t('shop:status')}</p>
              <OrderStatus className="text-sm" status={order.status} />
            </div>
          )}
        </div>

        {order.items && (
          <div>
            <h2 className="mb-4 font-mono text-sm uppercase text-primary/50">{t('shop:items')}</h2>
            <ul className="flex flex-col gap-6">
              {order.items?.map((item, index) => {
                if (typeof item.product === 'string') {
                  return null
                }

                if (!item.product || typeof item.product !== 'object') {
                  return (
                    <div className="text-primary" key={index}>
                      {t('shop:item-unavailable')}
                    </div>
                  )
                }

                const variant =
                  item.variant && typeof item.variant === 'object' ? item.variant : undefined

                return (
                  <li key={item.id}>
                    <ProductItem
                      product={item.product}
                      quantity={item.quantity}
                      variant={variant}
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {order.shippingAddress && (
          <div>
            <h2 className="mb-4 font-mono text-sm uppercase text-primary/50">
              {t('shop:shipping-address')}
            </h2>

            {/* @ts-expect-error - shippingAddress shape differs from Address */}
            <AddressItem address={order.shippingAddress} hideActions />
          </div>
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id, locale } = await params
  const t = await getTranslations({ locale })

  return {
    title: t('shop:order-meta-title', { id }),
    description: t('shop:order-meta-description', { id }),
  }
}
