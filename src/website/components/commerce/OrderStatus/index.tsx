import type { OrderStatus as StatusOptions } from '@/payload-types'

import React from 'react'
import { useTranslations } from 'next-intl'

import { cn } from '@/cms/utilities/ui'

type Props = {
  className?: string
  status: StatusOptions
}

const statusLabelKeys = {
  processing: 'shop:order-status-processing',
  completed: 'shop:order-status-completed',
  cancelled: 'shop:order-status-cancelled',
  refunded: 'shop:order-status-refunded',
} as const

export const OrderStatus: React.FC<Props> = ({ className, status }) => {
  const t = useTranslations()

  return (
    <div
      className={cn(
        'w-fit rounded px-2 py-0 font-mono text-xs uppercase tracking-widest text-primary',
        className,
        {
          'bg-primary/10': status === 'processing',
          'bg-success text-base': status === 'completed',
        },
      )}
    >
      {status && t(statusLabelKeys[status])}
    </div>
  )
}
