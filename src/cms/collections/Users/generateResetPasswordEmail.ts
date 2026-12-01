import type { PayloadRequest } from 'payload'

import { getServerSideURL } from '@/cms/utilities/getURL'
import { RESET_PASSWORD_PATH } from '@/website/components/auth/paths'

type Args = {
  req?: PayloadRequest
  token?: string
}

export const generateResetPasswordEmail = async ({ req, token }: Args = {}): Promise<string> => {
  if (!req || !token) throw new Error('Password reset email requires a request and a token.')

  const query = new URLSearchParams({ token })
  const resetURL = `${getServerSideURL()}${RESET_PASSWORD_PATH}?${query.toString()}`

  return `${req.t('authentication:youAreReceivingResetPassword')} <a href="${resetURL}">${resetURL}</a> ${req.t('authentication:youDidNotRequestPassword')}`
}
