import { checkRole } from '@/cms/access/checkRole'
import { DEFAULT_AUDIENCE, documentAudiences } from './audiences'
import type { Viewer } from './audiences'

export type GatedDocument = { contentAccess?: string | null }

export const canViewDocument = (
  document: GatedDocument | null | undefined,
  viewer: Viewer,
): boolean => {
  if (checkRole(['admin', 'editor'], viewer.user)) return true

  const contentAccess = document?.contentAccess ?? DEFAULT_AUDIENCE
  const audience = documentAudiences.find(({ value }) => value === contentAccess)

  // A document with an audience that no longer exists stays closed.
  return audience ? audience.includes(viewer) : false
}
