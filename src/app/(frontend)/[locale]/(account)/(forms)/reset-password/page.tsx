import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'

import { ResetPasswordForm } from '@site/components/auth/ResetPasswordForm.client'
import { getLoginConfig } from '@site/components/auth/getLoginConfig'

type Args = {
  params: Promise<{ locale: TypedLocale }>
  searchParams: Promise<{ token?: string }>
}

export default async function ResetPasswordPage({ params, searchParams }: Args) {
  const { locale } = await params
  const { token } = await searchParams
  const config = await getLoginConfig(locale)

  return <ResetPasswordForm config={config} token={token} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const config = await getLoginConfig(locale)

  return { title: config.forgotSubmitLabel || 'Reset Password', robots: { index: false } }
}
