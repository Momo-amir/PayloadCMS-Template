import type { CollectionAfterReadHook } from 'payload'

import type { Page } from '@/payload-types'
import { checkRole } from '@/cms/access/checkRole'
import type { Viewer } from './audiences'
import { selectVariant } from './selectVariant'

type Layout = Page['layout']

const keepMatchingVariant = (blocks: Layout, viewer: Viewer): Layout =>
  blocks.map((block) => {
    if (block.blockType !== 'audienceVariantsBlock') return block

    const matchingVariant = selectVariant(block.variants, viewer)

    return { ...block, variants: matchingVariant ? [matchingVariant] : [] }
  })

// Server rendering selects the variant itself. This hook keeps the other variants out of the REST and GraphQL APIs.
export const hideUnmatchedVariants: CollectionAfterReadHook<Page> = ({ doc, req }) => {
  if (req.payloadAPI === 'local' || checkRole(['admin', 'editor'], req.user)) return doc

  const viewer = { user: req.user }

  // With `locale=all`, the layout is an object with one block list for each locale.
  if (!Array.isArray(doc.layout)) {
    const layoutByLocale = doc.layout as unknown as Record<string, Layout>
    const filteredByLocale = Object.fromEntries(
      Object.entries(layoutByLocale ?? {}).map(([locale, blocks]) => [
        locale,
        keepMatchingVariant(blocks, viewer),
      ]),
    )
    return { ...doc, layout: filteredByLocale as unknown as Layout }
  }

  return { ...doc, layout: keepMatchingVariant(doc.layout, viewer) }
}
