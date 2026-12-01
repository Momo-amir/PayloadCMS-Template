import React from 'react'
import Link from 'next/link'
import type { TypedLocale } from 'payload'

import { canViewDocument } from '@/cms/visibility/canViewDocument'
import type { GatedDocument } from '@/cms/visibility/canViewDocument'
import { Button } from '@/website/components/elements/button'
import { getLoginConfig } from './getLoginConfig'
import { getSessionUser } from './getSessionUser'
import { LOGIN_PATH, withRedirect } from './paths'

type Props = {
  children: React.ReactNode
  document: GatedDocument
  locale?: TypedLocale
  redirectPath: string
}

export const GatedContent: React.FC<Props> = async ({
  children,
  document,
  locale,
  redirectPath,
}) => {
  if (canViewDocument(document, { user: await getSessionUser() })) return <>{children}</>

  const config = await getLoginConfig(locale)

  return (
    <section className="container my-16 max-w-lg">
      <div className="rounded-lg border border-border bg-surface p-8">
        <p className="mb-6 text-primary">
          {config.loggedOutMessage || 'You need to sign in to view this content.'}
        </p>
        <Button asChild variant="default">
          <Link href={withRedirect(LOGIN_PATH, redirectPath)}>
            {config.signInLabel || 'Sign in'}
          </Link>
        </Button>
      </div>
    </section>
  )
}
