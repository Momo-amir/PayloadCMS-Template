import type { Endpoint, PayloadRequest } from 'payload'
import { commitTransaction, initTransaction, killTransaction } from 'payload'

import type { Transaction } from '@/payload-types'
import type { QuickPayPayment } from './api'
import { buildOrderData } from '../shared'
import { isValidQuickPayChecksum } from './checksum'
import {
  assertPaymentMatchesTransaction,
  findApprovedAuthorization,
  isRejectedPayment,
} from './settlement'

type CallbackArgs = {
  allowTestMode: boolean
  privateKey?: string
}

const findTransactionByPaymentID = async (req: PayloadRequest, paymentID: number) => {
  const result = await req.payload.find({
    collection: 'transactions',
    depth: 0,
    limit: 2,
    pagination: false,
    req,
    where: { 'quickpay.paymentID': { equals: String(paymentID) } },
  })
  return result.docs.length === 1 ? result.docs[0] : undefined
}

// Mirrors the plugin's finalizeOrder, which is not exported, so an order is created even when
// the buyer never returns from the payment window (for example after MobilePay).
const settleTransaction = async (req: PayloadRequest, transaction: Transaction) => {
  const claimed = await req.payload.db.updateOne({
    collection: 'transactions',
    data: { status: 'processing' },
    options: { atomic: true },
    req,
    where: {
      and: [
        { id: { equals: transaction.id } },
        { status: { equals: 'pending' } },
        { order: { exists: false } },
      ],
    },
  })
  if (!claimed) return

  const order = await req.payload.create({
    collection: 'orders',
    data: { ...buildOrderData(transaction), transactions: [transaction.id] },
    req,
  })

  const cartID = typeof transaction.cart === 'object' ? transaction.cart?.id : transaction.cart
  if (cartID) {
    await req.payload.update({
      id: cartID,
      collection: 'carts',
      data: { purchasedAt: new Date().toISOString() },
      req,
    })
  }

  await req.payload.update({
    id: transaction.id,
    collection: 'transactions',
    data: { order: order.id, status: 'succeeded' },
    req,
  })
}

const markTransactionFailed = (req: PayloadRequest, transaction: Transaction) =>
  req.payload.db.updateOne({
    collection: 'transactions',
    data: { status: 'failed' },
    req,
    where: { and: [{ id: { equals: transaction.id } }, { status: { equals: 'pending' } }] },
  })

export const quickpayCallbackEndpoint = ({
  allowTestMode,
  privateKey,
}: CallbackArgs): Endpoint => ({
  path: '/callback',
  method: 'post',
  handler: async (req) => {
    if (!privateKey) {
      req.payload.logger.error('QuickPay callback received, but QUICKPAY_PRIVATE_KEY is not set.')
      return Response.json({ message: 'QuickPay is not configured.' }, { status: 503 })
    }
    if (!req.text) {
      return Response.json({ message: 'Request body is not readable.' }, { status: 400 })
    }

    const rawBody = await req.text()
    if (
      !isValidQuickPayChecksum(rawBody, req.headers.get('quickpay-checksum-sha256'), privateKey)
    ) {
      req.payload.logger.warn('QuickPay callback rejected: invalid checksum.')
      return Response.json({ message: 'Invalid checksum.' }, { status: 401 })
    }

    const payment = JSON.parse(rawBody) as QuickPayPayment

    if (payment.test_mode && !allowTestMode) {
      req.payload.logger.warn(`QuickPay callback for test payment ${payment.id} ignored.`)
      return Response.json({ message: 'Test payments are not accepted.' })
    }

    const transaction = await findTransactionByPaymentID(req, payment.id)
    if (!transaction) {
      req.payload.logger.warn(`QuickPay callback for unknown payment ${payment.id} ignored.`)
      return Response.json({ message: 'Unknown payment.' })
    }

    const authorization = findApprovedAuthorization(payment)
    if (!authorization) {
      if (isRejectedPayment(payment)) await markTransactionFailed(req, transaction)
      return Response.json({ message: 'Payment is not authorized.' })
    }

    const shouldCommit = await initTransaction(req)
    try {
      assertPaymentMatchesTransaction(payment, authorization, transaction)
      await settleTransaction(req, transaction)
      if (shouldCommit) await commitTransaction(req)
      return Response.json({ message: 'Payment settled.' })
    } catch (error) {
      if (shouldCommit) await killTransaction(req)
      req.payload.logger.error({
        err: error,
        msg: `QuickPay callback for payment ${payment.id} failed.`,
      })
      return Response.json({ message: 'Settlement failed.' }, { status: 500 })
    }
  },
})
