'use client'

import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { useAuth } from '@/providers/Auth'
import { LOGIN_PATH } from './paths'

export const LogoutPage: React.FC = () => {
  const { logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // The logout request fails for a user who is already logged out. The result is the same.
    void logout()
      .catch(() => undefined)
      .then(() => router.replace(`${LOGIN_PATH}?loggedOut=true`))
  }, [logout, router])

  return (
    <div className="text-primary">
      <h1 className="mb-4 text-2xl font-medium">Logging you out...</h1>
      <p>Please wait while we end your session.</p>
    </div>
  )
}
