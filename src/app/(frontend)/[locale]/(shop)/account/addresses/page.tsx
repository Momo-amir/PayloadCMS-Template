import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { getSessionUser } from '@site/components/auth/getSessionUser'
import { AccountShell } from '@site/components/auth/AccountShell'
import { LOGIN_PATH, withRedirect } from '@site/components/auth/paths'
import { addressesAccountLink } from '@site/components/commerce/accountLinks'
import { AddressListing } from '@site/components/commerce/addresses/AddressListing.client'
import { CreateAddressModal } from '@site/components/commerce/addresses/CreateAddressModal.client'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: TypedLocale }>
}

export default async function AddressesPage({ params }: Args) {
  const { locale } = await params
  if (!(await getSessionUser())) redirect(withRedirect(LOGIN_PATH, addressesAccountLink.href))

  const t = await getTranslations()

  return (
    <AccountShell locale={locale}>
      <div className="rounded-lg border border-border bg-surface p-8">
        <h1 className="mb-8 text-3xl font-medium text-primary">{t('shop:addresses')}</h1>
        <div className="mb-8">
          <AddressListing />
        </div>
        <CreateAddressModal />
      </div>
    </AccountShell>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })

  return { title: t('shop:addresses'), robots: { index: false } }
}
