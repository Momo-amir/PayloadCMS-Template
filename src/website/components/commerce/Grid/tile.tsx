import type { Media as MediaType } from '@/payload-types'

import React from 'react'

import { Media } from '@site/components/Media'
import { cn } from '@/cms/utilities/ui'
import { Price } from '../Price.client'

type LabelProps = {
  amount: number
  position?: 'bottom' | 'center'
  title: string
}

const Label: React.FC<LabelProps> = ({ amount, title }) => {
  return (
    <div className="absolute bottom-0 left-0 flex w-full px-4 pb-4 @container/label">
      <div className="flex items-end justify-between text-sm grow font-semibold">
        <h3 className="mr-4 font-mono line-clamp-2 border border-border p-2 px-3 leading-none tracking-tight rounded-full bg-base/70 text-primary backdrop-blur-md">
          {title}
        </h3>

        <Price
          amount={amount}
          className="flex-none rounded-full bg-accent p-2 text-primary"
          currencyCodeClassName="hidden @[275px]/label:inline"
        />
      </div>
    </div>
  )
}

type Props = {
  active?: boolean
  isInteractive?: boolean
  label?: LabelProps
  media: MediaType
}

export const GridTileImage: React.FC<Props> = ({
  active,
  isInteractive = true,
  label,
  ...props
}) => {
  return (
    <div
      className={cn(
        'group flex h-full w-full items-center justify-center overflow-hidden rounded-lg border bg-base hover:border-accent',
        {
          'border-2 border-accent': active,
          'border-border': !active,
          relative: label,
        },
      )}
    >
      {props.media ? (
        <Media
          className={cn('relative h-full w-full object-cover', {
            'transition duration-300 ease-in-out group-hover:scale-105': isInteractive,
          })}
          imgClassName="h-full w-full object-cover"
          resource={props.media}
        />
      ) : null}
      {label ? <Label amount={label.amount} position={label.position} title={label.title} /> : null}
    </div>
  )
}
