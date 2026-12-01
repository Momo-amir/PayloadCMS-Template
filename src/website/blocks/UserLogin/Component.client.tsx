'use client'

import React from 'react'
import Link from 'next/link'

import type { LoginConfig } from '@/payload-types'

import { useAuth } from '@/providers/Auth'
import { useToast } from '@/providers/Toast'
import { useTrackClick } from '@/cms/hooks/useAnalytics'
import { TrackImpression } from '@/cms/components/Analytics/TrackImpression'
import { Button } from '@/website/components/elements/button'
import { LoginForm } from '@/website/components/auth/LoginForm.client'
import { label } from '@/website/components/auth/label'
import { ACCOUNT_PATH } from '@/website/components/auth/paths'

type Props = {
  config?: Partial<LoginConfig> | null
  title?: string
}

export const UserLoginClient: React.FC<Props> = ({ config, title }) => {
  const { user } = useAuth()

  return (
    <TrackImpression componentName="User Login Block" componentType="user-login" as="section">
      <div className="container my-16 max-w-lg">
        {user ? <AccountPanel config={config} /> : <LoginForm config={config} title={title} />}
      </div>
    </TrackImpression>
  )
}

const AccountPanel: React.FC<{ config?: Partial<LoginConfig> | null }> = ({ config }) => {
  const { logout } = useAuth()
  const toast = useToast()
  const trackViewAccount = useTrackClick('View account', 'User Login Block')

  const onLogout = async () => {
    try {
      await logout()
      toast.add({ description: 'You are now signed out.', type: 'success' })
    } catch (_error) {
      toast.add({ description: 'There was an error signing out. Please try again.', type: 'error' })
    }
  }

  return (
    <div className="rounded-lg border border-border bg-surface p-8">
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="default">
          <Link href={ACCOUNT_PATH} onClick={() => trackViewAccount(ACCOUNT_PATH)}>
            {label(config?.accountTitle, 'Your account')}
          </Link>
        </Button>
        <Button onClick={onLogout} variant="ghost">
          {label(config?.logoutLabel, 'Log out')}
        </Button>
      </div>
    </div>
  )
}
