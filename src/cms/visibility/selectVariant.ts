import { audiences, DEFAULT_AUDIENCE } from './audiences'
import type { Viewer } from './audiences'

type Variant = { audience?: string | null }

const matchesViewer = (variant: Variant, viewer: Viewer): boolean =>
  Boolean(audiences.find(({ value }) => value === variant.audience)?.includes(viewer))

// A variant for a specific audience wins over the "everyone" variant, whatever their order is.
export const selectVariant = <VariantType extends Variant>(
  variants: VariantType[] | null | undefined,
  viewer: Viewer,
): VariantType | undefined => {
  const matchingVariants = (variants ?? []).filter((variant) => matchesViewer(variant, viewer))

  return (
    matchingVariants.find(({ audience }) => audience !== DEFAULT_AUDIENCE) ?? matchingVariants[0]
  )
}
