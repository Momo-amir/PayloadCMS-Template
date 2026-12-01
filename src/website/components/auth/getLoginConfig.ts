import type { TypedLocale } from 'payload'

import type { LoginConfig } from '@/payload-types'
import { getCachedGlobal } from '@/cms/utilities/getGlobals'

export const getLoginConfig = async (locale?: TypedLocale): Promise<LoginConfig> =>
  (await getCachedGlobal('login-config', 1, locale)()) as LoginConfig
