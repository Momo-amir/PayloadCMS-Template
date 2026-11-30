'use client'
import React from 'react'

import { Button } from '@site/components/elements/button'
import { IconShoppingCart } from '@tabler/icons-react'

export function OpenCartButton({
  className,
  quantity,
  ...rest
}: {
  className?: string
  quantity?: number
} & React.ComponentProps<typeof Button>) {
  return (
    <Button className={className} size="clear" variant="ghost" {...rest}>
      <IconShoppingCart stroke={2} />

      {quantity ? (
        <>
          <span>•</span>
          <span>{quantity}</span>
        </>
      ) : null}
    </Button>
  )
}
