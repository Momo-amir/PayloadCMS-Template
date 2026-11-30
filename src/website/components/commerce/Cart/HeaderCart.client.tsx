'use client'

import React from 'react'

import type { HeaderAction } from '@/website/layout/Header/actions'
import { CartModal } from './CartModal.client'

export const HeaderCart: HeaderAction = ({ data }) =>
  data.showCart === false ? null : <CartModal />
