'use client'

import React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

import { withRedirect } from './paths'

export const AuthLink: React.FC<{ href: string; children: React.ReactNode }> = ({
  href,
  children,
}) => {
  const searchParams = useSearchParams()

  return (
    <Link
      className="underline hover:text-primary"
      href={withRedirect(href, searchParams.get('redirect'))}
    >
      {children}
    </Link>
  )
}
