import React from 'react'
import { getTranslations } from 'next-intl/server'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import { TrackImpression } from '@/cms/components/Analytics/TrackImpression'
import { OrderItem } from '@site/components/commerce/OrderItem'

interface OrderHistoryProps {
  title?: string | null
}

// Guests see nothing here, because the Account Details block on the same page shows the sign-in prompt.
export const OrderHistory: React.FC<OrderHistoryProps> = async ({ title }) => {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await getHeaders() })
  if (!user) return null

  const t = await getTranslations()
  const { docs: orders } = await payload.find({
    collection: 'orders',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    sort: '-createdAt',
    user,
    where: { customer: { equals: user.id } },
  })

  return (
    <TrackImpression componentName="Order History Block" componentType="order-history">
      <section className="container my-16">
        <div className="rounded-lg border border-border bg-surface p-8">
          <h2 className="mb-8 text-3xl font-medium text-primary">{title || t('shop:orders')}</h2>
          {orders.length === 0 ? (
            <p className="text-primary">{t('shop:no-orders')}</p>
          ) : (
            <ul className="flex flex-col gap-6">
              {orders.map((order) => (
                <li key={order.id}>
                  <OrderItem order={order} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </TrackImpression>
  )
}
