import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { getTranslations } from 'next-intl/server'

import { ConfirmOrder } from '@site/components/commerce/checkout/ConfirmOrder.client'

type Args = {
  params: Promise<{ locale: TypedLocale }>
}

export default async function ConfirmOrderPage(_props: Args) {
  return (
    <div className="container flex min-h-[90vh] py-12">
      <ConfirmOrder />
    </div>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })

  return {
    title: t('shop:confirm-order'),
    description: t('shop:confirm-order-description'),
  }
}
