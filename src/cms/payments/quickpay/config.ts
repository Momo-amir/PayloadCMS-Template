export const isQuickPayConfigured = (): boolean =>
  Boolean(process.env.QUICKPAY_API_KEY && process.env.QUICKPAY_PRIVATE_KEY)
