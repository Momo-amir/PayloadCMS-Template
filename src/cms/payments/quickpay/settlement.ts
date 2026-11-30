import type { Transaction } from '@/payload-types'
import type { QuickPayOperation, QuickPayPayment } from './api'

const APPROVED_STATUS_CODE = '20000'
const ORDER_ID_PATTERN = /^[a-zA-Z0-9]{4,20}$/

export const buildQuickPayOrderID = (prefix: string, transactionID: number | string): string => {
  const orderID = `${prefix}${String(transactionID).padStart(4, '0')}`
  if (!ORDER_ID_PATTERN.test(orderID)) {
    throw new Error(`QuickPay order ID "${orderID}" must be 4-20 letters or digits.`)
  }
  return orderID
}

const findLatestAuthorization = (payment: QuickPayPayment): QuickPayOperation | undefined =>
  [...payment.operations].reverse().find((operation) => operation.type === 'authorize')

export const findApprovedAuthorization = (
  payment: QuickPayPayment,
): QuickPayOperation | undefined => {
  if (!payment.accepted) return undefined

  const authorization = findLatestAuthorization(payment)
  if (!authorization || authorization.pending) return undefined

  return authorization.qp_status_code === APPROVED_STATUS_CODE ? authorization : undefined
}

export const isRejectedPayment = (payment: QuickPayPayment): boolean => {
  const authorization = findLatestAuthorization(payment)
  return Boolean(
    authorization &&
    !authorization.pending &&
    authorization.qp_status_code !== APPROVED_STATUS_CODE,
  )
}

export const assertPaymentMatchesTransaction = (
  payment: QuickPayPayment,
  authorization: QuickPayOperation,
  transaction: Transaction,
): void => {
  if (payment.order_id !== transaction.quickpay?.orderID) {
    throw new Error('QuickPay order ID does not match the transaction.')
  }
  if (payment.currency.toUpperCase() !== transaction.currency) {
    throw new Error('QuickPay currency does not match the transaction.')
  }
  if (authorization.amount !== transaction.amount) {
    throw new Error('QuickPay authorized amount does not match the transaction.')
  }
}
