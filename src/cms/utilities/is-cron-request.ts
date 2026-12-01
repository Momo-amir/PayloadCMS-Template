export const isCronRequest = (headers: Headers): boolean => {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret) return false

  return headers.get('authorization') === `Bearer ${cronSecret}`
}
