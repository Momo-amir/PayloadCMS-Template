import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'

import type { Transaction } from '@/payload-types'
import type { QuickPayOperation, QuickPayPayment } from '@/cms/payments/quickpay/api'
import { isValidQuickPayChecksum } from '@/cms/payments/quickpay/checksum'
import {
  assertPaymentMatchesTransaction,
  buildQuickPayOrderID,
  findApprovedAuthorization,
  isRejectedPayment,
} from '@/cms/payments/quickpay/settlement'

const PRIVATE_KEY = 'test-private-key'

const authorize = (overrides: Partial<QuickPayOperation> = {}): QuickPayOperation => ({
  id: 1,
  type: 'authorize',
  amount: 12500,
  pending: false,
  qp_status_code: '20000',
  ...overrides,
})

const payment = (overrides: Partial<QuickPayPayment> = {}): QuickPayPayment => ({
  id: 42,
  order_id: 'kp0007',
  accepted: true,
  currency: 'DKK',
  state: 'new',
  test_mode: true,
  operations: [authorize()],
  ...overrides,
})

const transaction = {
  id: 7,
  amount: 12500,
  currency: 'DKK',
  quickpay: { orderID: 'kp0007', paymentID: '42' },
} as Transaction

describe('isValidQuickPayChecksum', () => {
  const body = JSON.stringify({ id: 42, accepted: true })
  const signature = createHmac('sha256', PRIVATE_KEY).update(body).digest('hex')

  it('accepts the HMAC of the raw body', () => {
    expect(isValidQuickPayChecksum(body, signature, PRIVATE_KEY)).toBe(true)
  })

  it('rejects a changed body, a wrong key and a missing header', () => {
    expect(isValidQuickPayChecksum(`${body} `, signature, PRIVATE_KEY)).toBe(false)
    expect(isValidQuickPayChecksum(body, signature, 'other-key')).toBe(false)
    expect(isValidQuickPayChecksum(body, null, PRIVATE_KEY)).toBe(false)
  })
})

describe('buildQuickPayOrderID', () => {
  it('pads the transaction ID behind the prefix', () => {
    expect(buildQuickPayOrderID('kp', 7)).toBe('kp0007')
    expect(buildQuickPayOrderID('kp', 123456)).toBe('kp123456')
  })

  it('rejects IDs that QuickPay does not accept', () => {
    expect(() => buildQuickPayOrderID('kp-', 7)).toThrow()
    expect(() => buildQuickPayOrderID('averyveryverylongprefix', 7)).toThrow()
  })
})

describe('findApprovedAuthorization', () => {
  it('returns the approved authorize operation', () => {
    expect(findApprovedAuthorization(payment())?.amount).toBe(12500)
  })

  it('ignores payments that are not accepted, pending or declined', () => {
    expect(findApprovedAuthorization(payment({ accepted: false }))).toBeUndefined()
    expect(findApprovedAuthorization(payment({ operations: [authorize({ pending: true })] }))).toBeUndefined()
    expect(
      findApprovedAuthorization(payment({ operations: [authorize({ qp_status_code: '40000' })] })),
    ).toBeUndefined()
  })

  it('uses the latest authorize operation', () => {
    const retried = payment({
      operations: [authorize({ id: 1, qp_status_code: '40000' }), authorize({ id: 2 })],
    })
    expect(findApprovedAuthorization(retried)?.id).toBe(2)
  })
})

describe('isRejectedPayment', () => {
  it('is true only for a finished, declined authorization', () => {
    expect(isRejectedPayment(payment({ operations: [authorize({ qp_status_code: '40000' })] }))).toBe(true)
    expect(isRejectedPayment(payment())).toBe(false)
    expect(isRejectedPayment(payment({ operations: [] }))).toBe(false)
  })
})

describe('assertPaymentMatchesTransaction', () => {
  it('passes when order ID, currency and amount match', () => {
    expect(() => assertPaymentMatchesTransaction(payment(), authorize(), transaction)).not.toThrow()
  })

  it('throws on a different order ID, currency or amount', () => {
    expect(() =>
      assertPaymentMatchesTransaction(payment({ order_id: 'kp0008' }), authorize(), transaction),
    ).toThrow('order ID')
    expect(() =>
      assertPaymentMatchesTransaction(payment({ currency: 'EUR' }), authorize(), transaction),
    ).toThrow('currency')
    expect(() =>
      assertPaymentMatchesTransaction(payment(), authorize({ amount: 100 }), transaction),
    ).toThrow('amount')
  })
})
