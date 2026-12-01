import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import { AccountShell } from '@site/components/auth/AccountShell'
import { LOGIN_PATH, withRedirect } from '@site/components/auth/paths'
import { OrderItem } from '@site/components/commerce/OrderItem'
import { ordersAccountLink } from '@site/components/commerce/accountLinks'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: TypedLocale }>
}

export default async function OrdersPage({ params }: Args) {
  const { locale } = await params
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await getHeaders() })
  if (!user) redirect(withRedirect(LOGIN_PATH, ordersAccountLink.href))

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
    <AccountShell locale={locale}>
      <div className="rounded-lg border border-border bg-surface p-8">
        <h1 className="mb-8 text-3xl font-medium text-primary">{t('shop:orders')}</h1>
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
    </AccountShell>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })

  return { title: t('shop:orders'), robots: { index: false } }
}
