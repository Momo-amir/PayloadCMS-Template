import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { redirect } from 'next/navigation'

import { AccountShell } from '@site/components/auth/AccountShell'
import { AccountDetails } from '@site/components/auth/AccountDetails.client'
import { getLoginConfig } from '@site/components/auth/getLoginConfig'
import { getSessionUser } from '@site/components/auth/getSessionUser'
import { ACCOUNT_PATH, LOGIN_PATH, withRedirect } from '@site/components/auth/paths'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: TypedLocale }>
}

export default async function AccountPage({ params }: Args) {
  const { locale } = await params

  if (!(await getSessionUser())) redirect(withRedirect(LOGIN_PATH, ACCOUNT_PATH))

  const config = await getLoginConfig(locale)

  return (
    <AccountShell locale={locale}>
      <div>
        <h1 className="mb-2 text-3xl font-medium text-primary">
          {config.accountTitle || 'Your account'}
        </h1>
        {config.accountIntro && <p className="text-primary">{config.accountIntro}</p>}
      </div>

      <AccountDetails config={config} />
    </AccountShell>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const config = await getLoginConfig(locale)

  return { title: config.accountTitle || 'Your account', robots: { index: false } }
}
