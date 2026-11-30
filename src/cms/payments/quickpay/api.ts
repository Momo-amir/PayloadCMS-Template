const QUICKPAY_API_URL = 'https://api.quickpay.net'

export type QuickPayOperation = {
  id: number
  type: string
  amount: number
  pending: boolean
  qp_status_code: string
  qp_status_msg?: string
}

export type QuickPayPayment = {
  id: number
  order_id: string
  accepted: boolean
  currency: string
  state: string
  test_mode: boolean
  operations: QuickPayOperation[]
}

export type CreatePaymentLinkArgs = {
  amount: number
  autoCapture: boolean
  callbackURL: string
  cancelURL: string
  continueURL: string
  language: string
}

const request = async <T>(
  apiKey: string,
  method: string,
  path: string,
  body?: unknown,
): Promise<T> => {
  const response = await fetch(`${QUICKPAY_API_URL}${path}`, {
    method,
    headers: {
      'Accept-Version': 'v10',
      Accept: 'application/json',
      Authorization: `Basic ${Buffer.from(`:${apiKey}`).toString('base64')}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    throw new Error(
      `QuickPay ${method} ${path} failed with ${response.status}: ${await response.text()}`,
    )
  }

  return (await response.json()) as T
}

export const createQuickPayPayment = (
  apiKey: string,
  args: { currency: string; orderID: string; transactionID: string },
) =>
  request<QuickPayPayment>(apiKey, 'POST', '/payments', {
    currency: args.currency,
    order_id: args.orderID,
    variables: { transactionID: args.transactionID },
  })

export const createQuickPayPaymentLink = async (
  apiKey: string,
  paymentID: number,
  args: CreatePaymentLinkArgs,
) => {
  const link = await request<{ url: string }>(apiKey, 'PUT', `/payments/${paymentID}/link`, {
    amount: args.amount,
    auto_capture: args.autoCapture,
    callback_url: args.callbackURL,
    cancel_url: args.cancelURL,
    continue_url: args.continueURL,
    language: args.language,
  })
  return link.url
}

export const getQuickPayPayment = (apiKey: string, paymentID: number | string) =>
  request<QuickPayPayment>(apiKey, 'GET', `/payments/${paymentID}`)
