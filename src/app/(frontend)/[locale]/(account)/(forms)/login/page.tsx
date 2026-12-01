import type { Metadata } from 'next'
import type { TypedLocale } from 'payload'

import React from 'react'
import { redirect } from 'next/navigation'

import { LoginForm } from '@site/components/auth/LoginForm.client'
import { Message } from '@site/components/auth/Message'
import { getLoginConfig } from '@site/components/auth/getLoginConfig'
import { getSessionUser } from '@site/components/auth/getSessionUser'
import { ACCOUNT_PATH, toSafeRedirectPath } from '@site/components/auth/paths'

type Args = {
  params: Promise<{ locale: TypedLocale }>
  searchParams: Promise<{ loggedOut?: string; redirect?: string }>
}

export default async function LoginPage({ params, searchParams }: Args) {
  const { locale } = await params
  const { loggedOut, redirect: redirectPath } = await searchParams

  if (await getSessionUser()) redirect(toSafeRedirectPath(redirectPath, ACCOUNT_PATH))

  const config = await getLoginConfig(locale)

  return (
    <>
      {loggedOut && <Message success="You are now logged out." />}
      <LoginForm config={config} />
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const config = await getLoginConfig(locale)

  return { title: config.title || 'Log in' }
}
