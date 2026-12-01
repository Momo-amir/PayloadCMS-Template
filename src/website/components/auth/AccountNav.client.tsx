'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { cn } from '@/cms/utilities/ui'
import { accountLinks } from './accountLinks'
import { ACCOUNT_PATH, LOGOUT_PATH } from './paths'

type Props = {
  accountLabel: string
  logoutLabel: string
}

const linkClassName = (isActive: boolean) =>
  cn('rounded px-2 py-1 hover:text-primary', isActive ? 'text-primary' : 'text-primary/50')

export const AccountNav: React.FC<Props> = ({ accountLabel, logoutLabel }) => {
  const pathname = usePathname()
  const t = useTranslations()

  return (
    <nav className="flex flex-row flex-wrap gap-2 md:w-56 md:shrink-0 md:flex-col">
      <Link className={linkClassName(pathname.endsWith(ACCOUNT_PATH))} href={ACCOUNT_PATH}>
        {accountLabel}
      </Link>
      {accountLinks.map((accountLink) => (
        <Link
          className={linkClassName(pathname.includes(accountLink.href))}
          href={accountLink.href}
          key={accountLink.href}
        >
          {t(accountLink.messageKey)}
        </Link>
      ))}
      <hr className="hidden w-full border-border md:block" />
      <Link className={linkClassName(false)} href={LOGOUT_PATH}>
        {logoutLabel}
      </Link>
    </nav>
  )
}
