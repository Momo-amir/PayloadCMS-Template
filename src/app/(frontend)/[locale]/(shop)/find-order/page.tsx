import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers as getHeaders } from 'next/headers'

import { FindOrderForm } from '@site/components/commerce/forms/FindOrderForm/index.client'

type Args = {
  params: Promise<{ locale: TypedLocale }>
}

export default async function FindOrderPage(_props: Args) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  return (
    <div className="container py-16">
      <FindOrderForm initialEmail={user?.email} />
    </div>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })

  return {
    title: t('shop:find-order'),
    description: t('shop:find-order-description'),
  }
}
