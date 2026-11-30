'use client'

import type { Product } from '@/payload-types'
import type { ReadonlyURLSearchParams } from 'next/navigation'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React from 'react'

import { Button } from '@site/components/elements/button'
import { cn } from '@/cms/utilities/ui'

const createUrl = (pathname: string, params: ReadonlyURLSearchParams | URLSearchParams) => {
  const paramsString = params.toString()
  const queryString = `${paramsString.length ? '?' : ''}${paramsString}`

  return `${pathname}${queryString}`
}

export function VariantSelector({ product }: { product: Product }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const variants = product.variants?.docs
  const variantTypes = product.variantTypes
  const hasVariants = Boolean(product.enableVariants && variants?.length && variantTypes?.length)

  if (!hasVariants) {
    return null
  }

  return variantTypes?.map((type) => {
    if (!type || typeof type !== 'object') {
      return <React.Fragment key="empty" />
    }

    const options = type.options?.docs

    if (!options || !Array.isArray(options) || !options.length) {
      return <React.Fragment key={type.id} />
    }

    return (
      <dl key={type.id}>
        <dt className="mb-4 text-sm">{type.label}</dt>
        <dd className="flex flex-wrap gap-3">
          <React.Fragment>
            {options?.map((option) => {
              if (!option || typeof option !== 'object') {
                return <React.Fragment key="empty-option" />
              }

              const optionID = option.id
              const optionKeyLowerCase = type.name

              const optionSearchParams = new URLSearchParams(searchParams.toString())

              optionSearchParams.delete('variant')
              optionSearchParams.delete('image')

              optionSearchParams.set(optionKeyLowerCase, String(optionID))

              const currentOptions = Array.from(optionSearchParams.values())

              if (variants) {
                const matchingVariant = variants
                  .filter((variant) => typeof variant === 'object')
                  .find((variant) => {
                    if (!variant.options || !Array.isArray(variant.options)) return false

                    return variant.options.every((variantOption) => {
                      if (typeof variantOption !== 'object')
                        return currentOptions.includes(String(variantOption))

                      return currentOptions.includes(String(variantOption.id))
                    })
                  })

                if (matchingVariant) {
                  optionSearchParams.set('variant', String(matchingVariant.id))
                }
              }

              const optionUrl = createUrl(pathname, optionSearchParams)

              const isActive = searchParams.get(optionKeyLowerCase) === String(optionID)

              return (
                <Button
                  variant="ghost"
                  className={cn('px-2', {
                    'bg-primary/5 text-primary': isActive,
                  })}
                  key={option.id}
                  onClick={() => {
                    router.replace(`${optionUrl}`, {
                      scroll: false,
                    })
                  }}
                  title={option.label}
                >
                  {option.label}
                </Button>
              )
            })}
          </React.Fragment>
        </dd>
      </dl>
    )
  })
}
