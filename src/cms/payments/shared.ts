import type { PayloadRequest } from 'payload'

import type { Cart, Order, Transaction } from '@/payload-types'
import localization from '@/i18n/localization'

type CartItem = NonNullable<Cart['items']>[number]

export const getRelationshipID = (value: unknown): string | undefined => {
  const id = typeof value === 'object' && value !== null && 'id' in value ? value.id : value
  if (typeof id === 'number' && Number.isFinite(id)) return String(id)
  if (typeof id === 'string' && id.trim()) return id
  return undefined
}

export const normalizeEmail = (email: unknown): string =>
  typeof email === 'string' ? email.trim().toLowerCase() : ''

export const toTransactionItems = (items: CartItem[]): Transaction['items'] =>
  items.map(({ product, variant, ...customProperties }) => ({
    ...customProperties,
    product: Number(getRelationshipID(product)),
    ...(variant ? { variant: Number(getRelationshipID(variant)) } : {}),
  }))

export const getPurchaser = (req: PayloadRequest, customerEmail: string) =>
  req.user ? { customer: req.user.id as number } : { customerEmail: normalizeEmail(customerEmail) }

export const assertPurchaserOwnsTransaction = (
  req: PayloadRequest,
  transaction: Transaction,
  customerEmail: unknown,
): void => {
  const transactionCustomerID = getRelationshipID(transaction.customer)

  if (req.user) {
    if (transactionCustomerID !== getRelationshipID(req.user.id)) {
      throw new Error('The logged-in customer does not own this transaction.')
    }
    return
  }

  if (transactionCustomerID) {
    throw new Error('A guest cannot confirm a customer transaction.')
  }
  if (
    !normalizeEmail(customerEmail) ||
    normalizeEmail(customerEmail) !== normalizeEmail(transaction.customerEmail)
  ) {
    throw new Error('The guest email does not match the transaction.')
  }
}

export const resolveLocale = (value: unknown): string => {
  const supported = localization.locales.map((locale) => locale.code)
  return typeof value === 'string' && supported.includes(value) ? value : localization.defaultLocale
}

export const localizedPath = (locale: string, path: string): string =>
  locale === localization.defaultLocale ? path : `/${locale}${path}`

export const buildOrderData = (transaction: Transaction): Partial<Order> => {
  if (!transaction.items?.length) {
    throw new Error(`Transaction ${transaction.id} has no items.`)
  }

  const customer =
    typeof transaction.customer === 'object' ? transaction.customer?.id : transaction.customer

  return {
    amount: transaction.amount,
    currency: transaction.currency,
    items: transaction.items,
    shippingAddress: transaction.shippingAddress as Order['shippingAddress'],
    status: 'processing',
    ...(customer ? { customer } : { customerEmail: transaction.customerEmail }),
  }
}
