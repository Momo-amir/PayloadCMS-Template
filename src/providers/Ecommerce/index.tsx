'use client'

import React from 'react'
import { EcommerceProvider as PluginEcommerceProvider } from '@payloadcms/plugin-ecommerce/client/react'

import { invoiceAdapterClient, quickpayAdapterClient } from '@/cms/payments/clients'
import { currenciesConfig } from '@/cms/payments/currencies'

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
      {children}
    </PluginEcommerceProvider>
  )
}
