'use client'

import type { Product } from '@/payload-types'
import type { DefaultDocumentIDType } from 'payload'

import { useSearchParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

import { Media } from '@site/components/Media'
import { GridTileImage } from '../Grid/tile'

type Props = {
  gallery: NonNullable<Product['gallery']>
}

export const Gallery: React.FC<Props> = ({ gallery }) => {
  const searchParams = useSearchParams()
  const [current, setCurrent] = useState(0)
  const t = useTranslations()

  useEffect(() => {
    const values = Array.from(searchParams.values())

    if (values.length) {
      const index = gallery.findIndex((item) => {
        if (!item.variantOption) return false

        let variantID: DefaultDocumentIDType

        if (typeof item.variantOption === 'object') {
          variantID = item.variantOption.id
        } else variantID = item.variantOption

        return Boolean(values.find((value) => value === String(variantID)))
      })
      if (index !== -1) {
        setCurrent(index)
      }
    }
  }, [searchParams, gallery])

  return (
    <div>
      <div className="relative w-full overflow-hidden mb-8">
        <Media
          resource={gallery[current]?.image}
          className="w-full"
          imgClassName="w-full rounded-lg"
        />
      </div>

      <div className="flex w-full gap-3 overflow-x-auto">
        {gallery.map((item, index) => {
          if (typeof item.image !== 'object') return null

          return (
            <button
              type="button"
              className="basis-1/5 shrink-0 grow-0"
              key={`${item.image.id}-${index}`}
              onClick={() => setCurrent(index)}
              aria-label={t('shop:show-image', { number: index + 1 })}
            >
              <GridTileImage active={index === current} media={item.image} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
