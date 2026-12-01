import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'
import type { CollectionConfig, Field, GlobalConfig, Plugin } from 'payload'

import { adminOnlyFieldAccess } from '@/cms/access/adminOnlyFieldAccess'
import { adminOrPublishedStatus } from '@/cms/access/adminOrPublishedStatus'
import { customerOnlyFieldAccess } from '@/cms/access/customerOnlyFieldAccess'
import { isAdmin } from '@/cms/access/isAdmin'
import { isDocumentOwner } from '@/cms/access/isDocumentOwner'
import { ProductsCollection } from '@/cms/collections/Products'
import { currenciesConfig } from '@/cms/payments/currencies'
import { invoiceAdapter } from '@/cms/payments/invoice'
import { isQuickPayConfigured } from '@/cms/payments/quickpay/config'
import { quickpayAdapter } from '@/cms/payments/quickpay'

const CUSTOMERS_SLUG = 'users'

const paymentMethods = [
  quickpayAdapter({
    allowTestMode: process.env.QUICKPAY_ALLOW_TEST_MODE === 'true',
    apiKey: process.env.QUICKPAY_API_KEY,
    // QuickPay allows an instant capture because the shop delivers digital products at once.
    autoCapture: process.env.QUICKPAY_AUTO_CAPTURE !== 'false',
    // Only the callback must be public, so a dev tunnel can serve it while the buyer stays on localhost.
    callbackBaseURL: process.env.QUICKPAY_CALLBACK_BASE_URL,
    orderPrefix: process.env.QUICKPAY_ORDER_PREFIX || 'kp',
    privateKey: process.env.QUICKPAY_PRIVATE_KEY,
    publicURL: process.env.NEXT_PUBLIC_SERVER_URL,
  }),
  invoiceAdapter(),
]

if (!isQuickPayConfigured()) {
  console.warn('QuickPay is off: set QUICKPAY_API_KEY and QUICKPAY_PRIVATE_KEY to turn it on.')
}

const ecommerce = ecommercePlugin({
  access: {
    adminOnlyFieldAccess,
    adminOrPublishedStatus,
    customerOnlyFieldAccess,
    isAdmin,
    isDocumentOwner,
  },
  currencies: currenciesConfig,
  customers: { slug: CUSTOMERS_SLUG },
  inventory: false,
  orders: {
    ordersCollectionOverride: ({ defaultCollection }) => ({
      ...defaultCollection,
      fields: [
        ...defaultCollection.fields,
        {
          name: 'accessToken',
          type: 'text',
          unique: true,
          index: true,
          admin: { position: 'sidebar', readOnly: true },
          hooks: {
            beforeValidate: [
              ({ operation, value }) =>
                operation === 'create' || !value ? crypto.randomUUID() : value,
            ],
          },
        },
      ],
    }),
  },
  payments: { paymentMethods },
  products: { productsCollectionOverride: ProductsCollection },
  transactions: {
    transactionsCollectionOverride: ({ defaultCollection }) => ({
      ...defaultCollection,
      fields: [
        ...defaultCollection.fields,
        { name: 'shippingAddress', type: 'json', admin: { readOnly: true } },
      ],
    }),
  },
})

const customerJoins: Field[] = [
  {
    name: 'cart',
    type: 'join',
    collection: 'carts',
    on: 'customer',
    admin: { allowCreate: false },
  },
  {
    name: 'orders',
    type: 'join',
    collection: 'orders',
    on: 'customer',
    admin: { allowCreate: false },
  },
  {
    name: 'addresses',
    type: 'join',
    collection: 'addresses',
    on: 'customer',
    admin: { allowCreate: false },
  },
]

const withCustomerJoins = (collection: CollectionConfig): CollectionConfig =>
  collection.slug === CUSTOMERS_SLUG
    ? { ...collection, fields: [...collection.fields, ...customerJoins] }
    : collection

const showCartField: Field = {
  name: 'showCart',
  type: 'checkbox',
  label: { en: 'Show cart', da: 'Vis kurv' },
  defaultValue: true,
  admin: {
    description: {
      en: 'Show the cart button in the header.',
      da: 'Vis kurv-knappen i headeren.',
    },
  },
}

const withHeaderCartToggle = (global: GlobalConfig): GlobalConfig => {
  if (global.slug !== 'header') return global

  const languageSwitcherIndex = global.fields.findIndex(
    (field) => 'name' in field && field.name === 'showLanguageSwitcher',
  )
  if (languageSwitcherIndex === -1) {
    throw new Error('The header global needs a showLanguageSwitcher field to place showCart after.')
  }

  const fields = [...global.fields]
  fields.splice(languageSwitcherIndex + 1, 0, showCartField)
  return { ...global, fields }
}

// One plugin call keeps the whole shop in this file, so the scaffolder can remove it in one step.
export const shopPlugin = (): Plugin => (incomingConfig) =>
  ecommerce({
    ...incomingConfig,
    collections: incomingConfig.collections?.map(withCustomerJoins),
    globals: incomingConfig.globals?.map(withHeaderCartToggle),
  })
