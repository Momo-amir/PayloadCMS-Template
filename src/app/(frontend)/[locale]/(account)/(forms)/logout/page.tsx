import type { Metadata } from 'next'

import React from 'react'

import { LogoutPage } from '@site/components/auth/LogoutPage.client'

export default function Logout() {
  return <LogoutPage />
}

export const metadata: Metadata = {
  title: 'Log out',
  robots: { index: false },
}
