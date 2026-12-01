const CHECKOUT_EMAIL_KEY = 'checkout-email'

// A guest must send the email again on return from QuickPay, and the URL must not carry it.
export const rememberCheckoutEmail = (email: string): void => {
  try {
    if (email) sessionStorage.setItem(CHECKOUT_EMAIL_KEY, email)
  } catch {
    // Without storage, the guest gets the receipt by email instead.
  }
}

export const recallCheckoutEmail = (): string => {
  try {
    return sessionStorage.getItem(CHECKOUT_EMAIL_KEY) ?? ''
  } catch {
    return ''
  }
}

export const forgetCheckoutEmail = (): void => {
  try {
    sessionStorage.removeItem(CHECKOUT_EMAIL_KEY)
  } catch {
    // Blocked storage means that the email was never stored.
  }
}

export const orderConfirmationPath = (
  confirmation: Record<string, unknown>,
  email: string,
): string => {
  const queryParams = new URLSearchParams()
  if (email) queryParams.set('email', email)
  if (typeof confirmation.accessToken === 'string') {
    queryParams.set('accessToken', confirmation.accessToken)
  }

  const queryString = queryParams.toString()
  return `/orders/${confirmation.orderID}${queryString ? `?${queryString}` : ''}`
}
