import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import type { User } from '@/payload-types'

export const getSessionUser = async (): Promise<User | null> => {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await getHeaders() })

  return user
}
