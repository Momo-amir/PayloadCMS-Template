import type { Order } from '@/payload-types'

import React from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { formatDateTime } from '@/cms/utilities/formatDateTime'
import { OrderStatus } from '@site/components/commerce/OrderStatus'
import { Price } from '@site/components/commerce/Price.client'
import { Button } from '@site/components/elements/button'

type Props = {
  order: Order
}

export const OrderItem: React.FC<Props> = ({ order }) => {
  const t = useTranslations()

  return (
    <div className="flex flex-col gap-12 rounded-lg border border-border bg-surface px-4 py-2 sm:flex-row sm:items-center sm:justify-between md:px-6 md:py-4">
      <div className="flex flex-col gap-4">
        <h3 className="max-w-32 truncate font-mono text-sm uppercase tracking-widest text-primary/50 sm:max-w-none">{`#${order.id}`}</h3>

        <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center">
          <p className="text-xl text-primary">
            <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
          </p>

          {order.status && <OrderStatus status={order.status} />}
        </div>

        <p className="flex gap-2 text-xs text-primary/80">
          <span>{t('shop:order-item-count', { count: order.items?.length ?? 0 })}</span>
          {order.amount && (
            <>
              <span>•</span>
              <Price amount={order.amount} as="span" currencyCode={order.currency ?? undefined} />
            </>
          )}
        </p>
      </div>

      <Button asChild className="self-start sm:self-auto" variant="outline">
        <Link href={`/orders/${order.id}`}>{t('shop:view-order')}</Link>
      </Button>
    </div>
  )
}
