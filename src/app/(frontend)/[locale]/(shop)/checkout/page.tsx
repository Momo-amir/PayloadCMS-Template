import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { getTranslations } from 'next-intl/server'

import { getCustomization, getLoginPagePath, getShopPage } from '@/cms/utilities/customization'
import { getPagePath } from '@/utils/paths'

import { CheckoutPage } from '@site/components/commerce/checkout/CheckoutPage.client'

type Args = {
  params: Promise<{ locale: TypedLocale }>
}

export default async function Checkout({ params }: Args) {
  const { locale } = await params
  const t = await getTranslations()
  const customization = await getCustomization(locale)()
  const loginPath = getLoginPagePath(customization)
  const shopPage = getShopPage(customization)

  return (
    <div className="container flex min-h-[90vh] flex-col">
      <h1 className="sr-only">{t('shop:checkout')}</h1>

      <CheckoutPage loginPath={loginPath} shopPath={shopPage ? getPagePath(shopPage) : '/'} />
    </div>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })

  return {
    title: t('shop:checkout'),
    description: t('shop:checkout-description'),
  }
}
