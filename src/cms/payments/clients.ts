import type { PaymentAdapterClient } from '@payloadcms/plugin-ecommerce/types'

export const quickpayAdapterClient: PaymentAdapterClient = {
  name: 'quickpay',
  initiatePayment: true,
  confirmOrder: true,
}

export const invoiceAdapterClient: PaymentAdapterClient = {
  name: 'invoice',
  initiatePayment: true,
  confirmOrder: true,
}
