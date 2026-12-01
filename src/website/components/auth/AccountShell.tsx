import React from 'react'
import type { TypedLocale } from 'payload'

import { AccountNav } from './AccountNav.client'
import { getLoginConfig } from './getLoginConfig'

type Props = {
  children: React.ReactNode
  locale?: TypedLocale
}

export const AccountShell: React.FC<Props> = async ({ children, locale }) => {
  const config = await getLoginConfig(locale)

  return (
    <div className="container my-16 flex flex-col gap-8 md:flex-row">
      <AccountNav
        accountLabel={config.accountTitle || 'Your account'}
        logoutLabel={config.logoutLabel || 'Log out'}
      />
      <div className="flex grow flex-col gap-8">{children}</div>
    </div>
  )
}
