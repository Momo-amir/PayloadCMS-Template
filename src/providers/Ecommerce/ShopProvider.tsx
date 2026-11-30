import React from 'react'

import { isQuickPayConfigured } from '@/cms/payments/quickpay/config'
import { EcommerceProvider } from '.'

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <EcommerceProvider quickpayEnabled={isQuickPayConfigured()}>{children}</EcommerceProvider>
)
