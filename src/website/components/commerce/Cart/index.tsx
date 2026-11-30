import type { Cart as CartType } from '@/payload-types'

import React from 'react'

import { CartModal } from './CartModal.client'

export type CartItem = NonNullable<CartType['items']>[number]

export function Cart() {
  return <CartModal />
}
