import React from 'react'

import { cn } from '@/cms/utilities/ui'

export function Grid(props: React.ComponentProps<'div'>) {
  const { children, className } = props
  return (
    <div {...props} className={cn('grid grid-flow-row gap-4', className)}>
      {children}
    </div>
  )
}
