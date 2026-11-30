import type { PaymentAdapter } from '@payloadcms/plugin-ecommerce/types'
import type { GroupField } from 'payload'

import type { Transaction } from '@/payload-types'
import {
  assertPurchaserOwnsTransaction,
  buildOrderData,
  getPurchaser,
  getRelationshipID,
  localizedPath,
  resolveLocale,
  toTransactionItems,
} from '../shared'
import { createQuickPayPayment, createQuickPayPaymentLink, getQuickPayPayment } from './api'
import { quickpayCallbackEndpoint } from './callback'
import {
  assertPaymentMatchesTransaction,
  buildQuickPayOrderID,
  findApprovedAuthorization,
} from './settlement'

export type QuickPayAdapterArgs = {
  allowTestMode: boolean
  apiKey?: string
  autoCapture: boolean
  callbackBaseURL?: string
  orderPrefix: string
  privateKey?: string
  publicURL?: string
}

const quickpayGroup: GroupField = {
  name: 'quickpay',
  type: 'group',
  admin: { condition: (data) => data?.paymentMethod === 'quickpay' },
  fields: [
    { name: 'paymentID', type: 'text', index: true, admin: { readOnly: true } },
    { name: 'orderID', type: 'text', admin: { readOnly: true } },
  ],
}

const withoutTrailingSlash = (url: string) => url.replace(/\/+$/, '')

export const quickpayAdapter = (args: QuickPayAdapterArgs): PaymentAdapter => {
  const { allowTestMode, autoCapture, orderPrefix, privateKey } = args

  const requireConfig = () => {
    if (!args.apiKey || !args.privateKey || !args.publicURL) {
      throw new Error('QuickPay needs an API key, a private key and the public site URL.')
    }
    return {
      apiKey: args.apiKey,
      callbackBaseURL: withoutTrailingSlash(args.callbackBaseURL || args.publicURL),
      publicURL: withoutTrailingSlash(args.publicURL),
    }
  }

  return {
    name: 'quickpay',
    label: 'QuickPay',
    group: quickpayGroup,
    endpoints: [quickpayCallbackEndpoint({ allowTestMode, privateKey })],

    initiatePayment: async ({ data, req, transactionsSlug }) => {
      const { apiKey, callbackBaseURL, publicURL } = requireConfig()
      const { billingAddress, cart, currency, customerEmail, shippingAddress } = data
      const amount = cart.subtotal

      if (!cart.items?.length) throw new Error('The cart is empty.')
      if (!amount || amount <= 0) throw new Error('The cart total must be above zero.')

      const transaction = (await req.payload.create({
        collection: transactionsSlug as 'transactions',
        data: {
          ...getPurchaser(req, customerEmail),
          amount,
          billingAddress,
          cart: cart.id as number,
          currency: currency as Transaction['currency'],
          items: toTransactionItems(cart.items),
          paymentMethod: 'quickpay',
          shippingAddress: shippingAddress ? { ...shippingAddress } : undefined,
          status: 'pending',
        },
        req,
      })) as Transaction

      try {
        const orderID = buildQuickPayOrderID(orderPrefix, transaction.id)
        const payment = await createQuickPayPayment(apiKey, {
          currency,
          orderID,
          transactionID: String(transaction.id),
        })

        const locale = resolveLocale(req.data?.locale)
        const siteURL = `${publicURL}${localizedPath(locale, '')}`
        const paymentURL = await createQuickPayPaymentLink(apiKey, payment.id, {
          amount,
          autoCapture,
          callbackURL: `${callbackBaseURL}/api/payments/quickpay/callback`,
          cancelURL: `${siteURL}/checkout`,
          continueURL: `${siteURL}/checkout/confirm-order?paymentID=${payment.id}`,
          language: locale,
        })

        await req.payload.update({
          id: transaction.id,
          collection: 'transactions',
          data: { quickpay: { orderID, paymentID: String(payment.id) } },
          req,
        })

        return { message: 'QuickPay payment link created.', paymentURL }
      } catch (error) {
        await req.payload.update({
          id: transaction.id,
          collection: 'transactions',
          data: { status: 'failed' },
          req,
        })
        throw error
      }
    },

    confirmOrder: async ({ data, finalizeOrder, req }) => {
      const { apiKey } = requireConfig()
      const paymentID = data.paymentID
      if (typeof paymentID !== 'string' || !/^\d+$/.test(paymentID)) {
        throw new Error('A QuickPay payment ID is required.')
      }

      const result = await req.payload.find({
        collection: 'transactions',
        depth: 0,
        limit: 2,
        pagination: false,
        req,
        where: { 'quickpay.paymentID': { equals: paymentID } },
      })
      const transaction = result.docs.length === 1 ? result.docs[0] : undefined
      if (!transaction) throw new Error(`No transaction for QuickPay payment ${paymentID}.`)

      if (getRelationshipID(data.cartID) !== getRelationshipID(transaction.cart)) {
        throw new Error('The cart does not match the transaction.')
      }
      assertPurchaserOwnsTransaction(req, transaction, data.customerEmail)

      const payment = await getQuickPayPayment(apiKey, paymentID)
      const authorization = findApprovedAuthorization(payment)
      if (!authorization) throw new Error(`QuickPay payment ${paymentID} is not authorized yet.`)
      assertPaymentMatchesTransaction(payment, authorization, transaction)

      const order = await finalizeOrder({
        orderData: buildOrderData(transaction),
        transactionID: transaction.id,
      })

      return {
        message: 'Order confirmed.',
        orderID: order.id as number,
        transactionID: transaction.id,
        ...(typeof order.accessToken === 'string' ? { accessToken: order.accessToken } : {}),
      }
    },
  }
}
