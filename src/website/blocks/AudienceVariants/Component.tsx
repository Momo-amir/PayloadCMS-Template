import React from 'react'
import type { TypedLocale } from 'payload'

import { TrackImpression } from '@/cms/components/Analytics/TrackImpression'
import { selectVariant } from '@/cms/visibility/selectVariant'
import { getSessionUser } from '@/website/components/auth/getSessionUser'
import { getChildComponents } from './fields'

type ChildBlock = { blockType: string; id?: string | null } & Record<string, unknown>

type Props = {
  variants?: { audience?: string | null; content?: ChildBlock[] | null }[] | null
  locale?: TypedLocale
  pageSlug?: string
  searchParams?: { [key: string]: string | string[] | undefined }
}

export const AudienceVariants: React.FC<Props> = async ({
  variants,
  locale,
  pageSlug,
  searchParams,
}) => {
  const content = selectVariant(variants, { user: await getSessionUser() })?.content
  if (!content?.length) return null

  const childComponents = getChildComponents()

  return (
    <TrackImpression componentName="Audience Variants Block" componentType="audience-variants">
      <div className="flex flex-col gap-16">
        {content.map((child, index) => {
          const Child = childComponents[child.blockType]
          if (!Child) return null

          return (
            <Child
              {...child}
              disableInnerContainer
              key={child.id ?? index}
              locale={locale}
              pageSlug={pageSlug}
              searchParams={searchParams}
            />
          )
        })}
      </div>
    </TrackImpression>
  )
}
