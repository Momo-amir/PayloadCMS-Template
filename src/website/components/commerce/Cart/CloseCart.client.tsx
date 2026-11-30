'use client'
import React from 'react'
import { IconX } from '@tabler/icons-react'

import { cn } from '@/cms/utilities/ui'

export function CloseCart({ className }: { className?: string }) {
  return (
    <div className="relative flex h-11 w-11 items-center justify-center rounded border border-border text-primary transition-colors">
      <IconX className={cn('h-6 transition-all ease-in-out hover:scale-110', className)} />
    </div>
  )
}
