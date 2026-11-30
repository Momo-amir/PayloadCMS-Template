import { createHmac, timingSafeEqual } from 'node:crypto'

// QuickPay signs the raw request body with the account private key, not the API user key.
export const isValidQuickPayChecksum = (
  rawBody: string,
  checksumHeader: string | null,
  privateKey: string,
): boolean => {
  if (!checksumHeader) return false

  const expected = createHmac('sha256', privateKey).update(rawBody).digest('hex')
  const expectedBuffer = Buffer.from(expected, 'utf8')
  const receivedBuffer = Buffer.from(checksumHeader.trim().toLowerCase(), 'utf8')

  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  )
}
