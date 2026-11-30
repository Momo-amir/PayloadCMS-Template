'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { IconLoader2 } from '@tabler/icons-react'
import { useTranslations } from 'next-intl'

import { useTrackEvent } from '@/cms/hooks/useAnalytics'
import {
  forgetCheckoutEmail,
  orderConfirmationPath,
  recallCheckoutEmail,
} from '@site/components/commerce/checkout/orderConfirmation'

const RETRY_DELAY_MS = 3000
const MAX_ATTEMPTS = 20

export const ConfirmOrder: React.FC = () => {
  const { confirmOrder } = usePayments()
  const { cart, clearCart } = useCart()
  const trackPurchase = useTrackEvent('purchase')
  const t = useTranslations()

  const searchParams = useSearchParams()
  const router = useRouter()
  const isConfirming = useRef(false)
  const [isStillPending, setStillPending] = useState(false)

  const paymentID = searchParams.get('paymentID')

  useEffect(() => {
    if (!paymentID) {
      router.push('/')
      return
    }
    if (!cart?.items?.length || isConfirming.current) return
    isConfirming.current = true

    const email = recallCheckoutEmail()
    const orderTotal = cart.subtotal ?? 0
    const itemCount = cart.items.length

    // QuickPay may tell our server about the payment after the buyer is back, so retry for a while.
    const attemptConfirmation = async (attempt: number): Promise<void> => {
      try {
        const confirmation = (await confirmOrder('quickpay', {
          additionalData: { paymentID, ...(email ? { customerEmail: email } : {}) },
        })) as Record<string, unknown>

        trackPurchase({
          order_id: confirmation.orderID,
          order_total: orderTotal,
          item_count: itemCount,
        })
        forgetCheckoutEmail()
        await clearCart()
        router.push(orderConfirmationPath(confirmation, email))
      } catch {
        if (attempt >= MAX_ATTEMPTS) {
          setStillPending(true)
          return
        }
        setTimeout(() => void attemptConfirmation(attempt + 1), RETRY_DELAY_MS)
      }
    }

    void attemptConfirmation(1)
  }, [cart, clearCart, confirmOrder, paymentID, router, trackPurchase])

  if (isStillPending) {
    return (
      <div className="flex w-full flex-col items-center justify-start gap-4 text-center text-primary">
        <h1 className="text-2xl">{t('shop:payment-still-processing')}</h1>
        <p>{t('shop:receipt-by-email')}</p>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col items-center justify-start gap-4 text-center">
      <h1 className="text-2xl text-primary">{t('shop:confirming-payment')}</h1>
      <IconLoader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
}
