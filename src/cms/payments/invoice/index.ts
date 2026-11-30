import type { PaymentAdapter } from '@payloadcms/plugin-ecommerce/types'
import type { GroupField } from 'payload'

import type { Transaction } from '@/payload-types'
import {
  assertPurchaserOwnsTransaction,
  buildOrderData,
  getPurchaser,
  getRelationshipID,
  toTransactionItems,
} from '../shared'

type InvoiceDetails = {
  companyName: string
  cvr: string
  ean?: string
  reference?: string
}

const CVR_PATTERN = /^\d{8}$/
const EAN_PATTERN = /^\d{13}$/

const invoiceGroup: GroupField = {
  name: 'invoice',
  type: 'group',
  label: { en: 'Invoice', da: 'Faktura' },
  admin: { condition: (data) => data?.paymentMethod === 'invoice' },
  fields: [
    { name: 'companyName', type: 'text', label: { en: 'Company', da: 'Firma' } },
    { name: 'cvr', type: 'text', label: 'CVR' },
    { name: 'ean', type: 'text', label: 'EAN' },
    { name: 'reference', type: 'text', label: { en: 'Reference', da: 'Rekvisition' } },
    {
      name: 'paidAt',
      type: 'date',
      label: { en: 'Paid at', da: 'Betalt den' },
      admin: {
        description: {
          en: 'Set this when the invoice is paid.',
          da: 'Udfyld, når fakturaen er betalt.',
        },
      },
    },
  ],
}

const parseInvoiceDetails = (value: unknown): InvoiceDetails => {
  const details = (typeof value === 'object' && value !== null ? value : {}) as Record<
    string,
    unknown
  >
  const text = (key: string) => (typeof details[key] === 'string' ? details[key].trim() : '')

  const invoice = {
    companyName: text('companyName'),
    cvr: text('cvr').replace(/\s/g, ''),
    ean: text('ean').replace(/\s/g, ''),
    reference: text('reference'),
  }

  if (!invoice.companyName) throw new Error('A company name is required for invoice payment.')
  if (!CVR_PATTERN.test(invoice.cvr)) throw new Error('CVR must be 8 digits.')
  if (invoice.ean && !EAN_PATTERN.test(invoice.ean)) throw new Error('EAN must be 13 digits.')

  return invoice
}

export const invoiceAdapter = (): PaymentAdapter => ({
  name: 'invoice',
  label: 'Invoice',
  group: invoiceGroup,

  initiatePayment: async ({ data, req, transactionsSlug }) => {
    const { billingAddress, cart, currency, customerEmail, shippingAddress } = data
    if (!cart.items?.length) throw new Error('The cart is empty.')

    const transaction = (await req.payload.create({
      collection: transactionsSlug as 'transactions',
      data: {
        ...getPurchaser(req, customerEmail),
        amount: cart.subtotal,
        billingAddress,
        cart: cart.id as number,
        currency: currency as Transaction['currency'],
        invoice: parseInvoiceDetails(req.data?.invoice),
        items: toTransactionItems(cart.items),
        paymentMethod: 'invoice',
        shippingAddress: shippingAddress ? { ...shippingAddress } : undefined,
        status: 'pending',
      },
      req,
    })) as Transaction

    return { message: 'Invoice order created.', transactionID: transaction.id }
  },

  confirmOrder: async ({ data, finalizeOrder, req }) => {
    const transaction = await req.payload.findByID({
      id: Number(data.transactionID),
      collection: 'transactions',
      depth: 0,
      req,
    })

    if (transaction.paymentMethod !== 'invoice') {
      throw new Error('The transaction is not an invoice transaction.')
    }
    if (getRelationshipID(data.cartID) !== getRelationshipID(transaction.cart)) {
      throw new Error('The cart does not match the transaction.')
    }
    assertPurchaserOwnsTransaction(req, transaction, data.customerEmail)

    const order = await finalizeOrder({
      orderData: buildOrderData(transaction),
      transactionID: transaction.id,
    })

    return {
      message: 'Invoice order confirmed.',
      orderID: order.id as number,
      transactionID: transaction.id,
      ...(typeof order.accessToken === 'string' ? { accessToken: order.accessToken } : {}),
    }
  },
})
