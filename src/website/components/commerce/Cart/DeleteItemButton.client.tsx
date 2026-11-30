'use client'
import type { CartItem } from './index'

import React from 'react'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { IconX } from '@tabler/icons-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/cms/utilities/ui'

export function DeleteItemButton({ item }: { item: CartItem }) {
  const { isLoading, removeItem } = useCart()
  const itemId = item.id
  const t = useTranslations()

  return (
    <form>
      <button
        aria-label={t('shop:remove-cart-item')}
        className={cn(
          'ease flex h-[17px] w-[17px] items-center justify-center rounded-full bg-border transition-all duration-200 hover:cursor-pointer',
          {
            'cursor-not-allowed px-0': !itemId || isLoading,
          },
        )}
        disabled={!itemId || isLoading}
        onClick={(event: React.FormEvent<HTMLButtonElement>) => {
          event.preventDefault()
          if (itemId) removeItem(itemId)
        }}
        type="button"
      >
        <IconX className="mx-px h-4 w-4 text-base" />
      </button>
    </form>
  )
}
