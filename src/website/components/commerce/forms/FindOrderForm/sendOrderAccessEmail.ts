'use server'

import configPromise from '@/payload.config'
import { getPayload } from 'payload'
import { getTranslations } from 'next-intl/server'
import { getServerSideURL } from '@/cms/utilities/getURL'

type SendOrderAccessEmailArgs = {
  email: string
  orderID: string
  locale: string
}

type SendOrderAccessEmailResult = {
  success: boolean
  error?: string
}

export async function sendOrderAccessEmail({
  email,
  orderID,
  locale,
}: SendOrderAccessEmailArgs): Promise<SendOrderAccessEmailResult> {
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations({ locale })

  try {
    const { docs: orders } = await payload.find({
      collection: 'orders',
      where: {
        and: [{ id: { equals: orderID } }, { customerEmail: { equals: email } }],
      },
      limit: 1,
      depth: 0,
    })

    const order = orders[0]

    if (!order || !order.accessToken) {
      return { success: true }
    }

    const serverURL = getServerSideURL()
    const orderURL = `${serverURL}/orders/${order.id}?email=${encodeURIComponent(email)}&accessToken=${order.accessToken}`

    const emailBody = `
        <h1>${t('shop:order-email-heading')}</h1>
        <p>${t('shop:order-email-intro')}</p>
        <p><a href="${orderURL}">${t('shop:order-email-link', { id: order.id })}</a></p>
        <p>${t('shop:order-email-copy-url')}</p>
        <p>${orderURL}</p>
        <p>${t('shop:order-email-access-note')}</p>
      `

    await payload.sendEmail({
      to: email,
      subject: t('shop:order-email-subject', { id: order.id }),
      html: emailBody,
    })

    return { success: true }
  } catch (error) {
    payload.logger.error({ msg: 'Failed to send order access email', err: error })
    return { success: true }
  }
}
