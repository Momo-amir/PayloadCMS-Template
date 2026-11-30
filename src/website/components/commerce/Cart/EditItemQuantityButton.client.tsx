'use client'
import type { CartItem } from './index'

import React from 'react'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { IconMinus, IconPlus } from '@tabler/icons-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/cms/utilities/ui'

export function EditItemQuantityButton({ type, item }: { item: CartItem; type: 'minus' | 'plus' }) {
  const { decrementItem, incrementItem, isLoading } = useCart()
  const t = useTranslations()

  const disabled = !item.id

  return (
    <form>
      <button
        aria-label={type === 'plus' ? t('shop:increase-quantity') : t('shop:reduce-quantity')}
        className={cn(
          'ease flex h-full min-w-[36px] max-w-[36px] flex-none items-center justify-center rounded-full px-2 transition-all duration-200 hover:cursor-pointer hover:opacity-80',
          {
            'cursor-not-allowed': disabled || isLoading,
            'ml-auto': type === 'minus',
          },
        )}
        disabled={disabled || isLoading}
        onClick={(event: React.FormEvent<HTMLButtonElement>) => {
          event.preventDefault()

          if (item.id) {
            if (type === 'plus') {
              incrementItem(item.id)
            } else {
              decrementItem(item.id)
            }
          }
        }}
        type="button"
      >
        {type === 'plus' ? (
          <IconPlus className="h-4 w-4 text-primary/70" />
        ) : (
          <IconMinus className="h-4 w-4 text-primary/70" />
        )}
      </button>
    </form>
  )
}
