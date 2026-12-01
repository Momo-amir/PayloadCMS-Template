'use client'

import React, { useEffect, useRef } from 'react'
import {
  EcommerceProvider as PluginEcommerceProvider,
  useEcommerce,
} from '@payloadcms/plugin-ecommerce/client/react'

import { useRouter } from 'next/navigation'

import { invoiceAdapterClient, quickpayAdapterClient } from '@/cms/payments/clients'
import { currenciesConfig } from '@/cms/payments/currencies'
import { useAuth } from '@/providers/Auth'

// AuthProvider logs in without a reload, so the shop must load the user, merge the guest cart and re-render server parts.
const ShopAuthSync: React.FC = () => {
  const { user } = useAuth()
  const { onLogin, onLogout } = useEcommerce()
  const router = useRouter()
  const syncedUserID = useRef<number | string | undefined | null>(null)

  useEffect(() => {
    if (user === undefined) return
    const userID = user?.id
    if (userID === syncedUserID.current) return

    const isFirstSync = syncedUserID.current === null
    syncedUserID.current = userID
    if (isFirstSync) {
      if (userID) void onLogin()
      return
    }

    if (userID) void onLogin()
    else onLogout()
    router.refresh()
  }, [user, onLogin, onLogout, router])

  return null
}

export const EcommerceProvider: React.FC<{
  children: React.ReactNode
  quickpayEnabled: boolean
}> = ({ children, quickpayEnabled }) => {
  const paymentMethods = quickpayEnabled
    ? [quickpayAdapterClient, invoiceAdapterClient]
    : [invoiceAdapterClient]

  return (
    <PluginEcommerceProvider
      currenciesConfig={currenciesConfig}
      enableVariants={true}
      api={{
        cartsFetchQuery: {
          depth: 2,
          populate: {
            products: {
              slug: true,
              title: true,
              gallery: true,
            },
            variants: {
              title: true,
            },
          },
        },
      }}
      paymentMethods={paymentMethods}
    >
      <ShopAuthSync />
      {children}
    </PluginEcommerceProvider>
  )
}
