import type { ComponentBlock } from '@/website/types/ComponentBlock'
import { AudienceVariantsBlock } from './config'

type BlocksHolder = { fields?: ComponentBlock['fields'] }

// The child components come from the config, so a child that the scaffolder removes also stops rendering.
function collectChildBlocks(holder: BlocksHolder, found = new Map<string, ComponentBlock>()) {
  for (const field of holder.fields ?? []) {
    if (!('type' in field)) continue
    if (field.type === 'blocks') {
      for (const child of field.blocks as ComponentBlock[]) found.set(child.slug, child)
    }
    if (field.type === 'array') collectChildBlocks(field as BlocksHolder, found)
  }
  return found
}

// Computed lazily (not at module load) to avoid a circular-import init cycle with ./config.
let childComponents: Record<string, ComponentBlock['component']> | null = null

export function getChildComponents(): Record<string, ComponentBlock['component']> {
  if (!childComponents) {
    childComponents = Object.fromEntries(
      [...collectChildBlocks(AudienceVariantsBlock).values()].map((child) => [
        child.slug,
        child.component,
      ]),
    )
  }
  return childComponents
}
