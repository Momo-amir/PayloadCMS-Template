import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { notFound, redirect } from 'next/navigation'

import { CreateAccountForm } from '@site/components/auth/CreateAccountForm.client'
import { getLoginConfig } from '@site/components/auth/getLoginConfig'
import { getSessionUser } from '@site/components/auth/getSessionUser'
import { ACCOUNT_PATH, toSafeRedirectPath } from '@site/components/auth/paths'

type Args = {
  params: Promise<{ locale: TypedLocale }>
  searchParams: Promise<{ redirect?: string }>
}

export default async function CreateAccountPage({ params, searchParams }: Args) {
  const { locale } = await params
  const { redirect: redirectPath } = await searchParams

  if (await getSessionUser()) redirect(toSafeRedirectPath(redirectPath, ACCOUNT_PATH))

  const config = await getLoginConfig(locale)
  if (config.showCreateAccount === false) notFound()

  return <CreateAccountForm config={config} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const config = await getLoginConfig(locale)

  return { title: config.createTitle || 'Create an account' }
}
