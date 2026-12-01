import React from 'react'
import type { TypedLocale } from 'payload'

import { getLoginConfig } from '@/website/components/auth/getLoginConfig'
import { UserLoginClient } from './Component.client'

interface UserLoginProps {
  title?: string
  locale?: TypedLocale
}

export const UserLogin: React.FC<UserLoginProps> = async ({ title, locale }) => {
  const config = await getLoginConfig(locale)

  return <UserLoginClient config={config} title={title} />
}
