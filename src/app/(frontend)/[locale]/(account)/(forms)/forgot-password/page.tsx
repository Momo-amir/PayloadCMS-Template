import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { notFound } from 'next/navigation'

import { ForgotPasswordForm } from '@site/components/auth/ForgotPasswordForm.client'
import { getLoginConfig } from '@site/components/auth/getLoginConfig'

type Args = {
  params: Promise<{ locale: TypedLocale }>
}

export default async function ForgotPasswordPage({ params }: Args) {
  const { locale } = await params
  const config = await getLoginConfig(locale)
  if (config.showForgotPassword === false) notFound()

  return <ForgotPasswordForm config={config} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const config = await getLoginConfig(locale)

  return { title: config.forgotTitle || 'Forgot Password' }
}
