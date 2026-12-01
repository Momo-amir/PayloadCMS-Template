'use client'

import type { User } from '@/payload-types'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

import { getClientSideURL } from '@/cms/utilities/getURL'

type AuthContext = {
  forgotPassword: (args: { email: string }) => Promise<void>
  login: (args: { email: string; password: string }) => Promise<User>
  logout: () => Promise<void>
  resetPassword: (args: {
    password: string
    passwordConfirm: string
    token: string
  }) => Promise<void>
  setUser: (user: User | null) => void
  // `undefined` while the session loads, `null` when no user is logged in.
  user?: User | null
}

const Context = createContext({} as AuthContext)

const requestUsersAPI = async (path: string, method: 'GET' | 'POST', body?: object) => {
  const response = await fetch(`${getClientSideURL()}/api/users${path}`, {
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    method,
  })
  if (!response.ok) throw new Error(`The request to ${path} failed (${response.status}).`)

  return response.json()
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()

  useEffect(() => {
    requestUsersAPI('/me', 'GET')
      .then(({ user: sessionUser }) => setUser(sessionUser ?? null))
      .catch(() => setUser(null))
  }, [])

  const login = useCallback<AuthContext['login']>(async (args) => {
    const { user: loggedInUser } = await requestUsersAPI('/login', 'POST', args)
    setUser(loggedInUser)

    return loggedInUser
  }, [])

  const logout = useCallback<AuthContext['logout']>(async () => {
    await requestUsersAPI('/logout', 'POST')
    setUser(null)
  }, [])

  const forgotPassword = useCallback<AuthContext['forgotPassword']>(async (args) => {
    await requestUsersAPI('/forgot-password', 'POST', args)
  }, [])

  const resetPassword = useCallback<AuthContext['resetPassword']>(async (args) => {
    const { user: resetUser } = await requestUsersAPI('/reset-password', 'POST', args)
    setUser(resetUser)
  }, [])

  return (
    <Context.Provider value={{ forgotPassword, login, logout, resetPassword, setUser, user }}>
      {children}
    </Context.Provider>
  )
}

export const useAuth = (): AuthContext => useContext(Context)
