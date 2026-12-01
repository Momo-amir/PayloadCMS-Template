'use client'
import type { Address, Product } from '@/payload-types'

type GalleryItem = NonNullable<Product['gallery']>[number]
type VariantOption = { id?: number | string; label?: string } | number | string

import React, { useCallback, useEffect, useState } from 'react'
import { useAddresses, useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { useAuth } from '@/providers/Auth'
import { TrackImpression } from '@/cms/components/Analytics/TrackImpression'
import { useTrackEvent } from '@/cms/hooks/useAnalytics'
import { AddressItem } from '@site/components/commerce/addresses/AddressItem.client'
import { CreateAddressModal } from '@site/components/commerce/addresses/CreateAddressModal.client'
import { CheckoutAddresses } from '@site/components/commerce/checkout/CheckoutAddresses.client'
import { InvoiceFields, type InvoiceDetails } from '@site/components/commerce/checkout/InvoiceFields.client'
import { orderConfirmationPath, rememberCheckoutEmail } from '@site/components/commerce/checkout/orderConfirmation'
import { FormItem } from '@site/components/commerce/forms/FormItem'
import { LoadingSpinner } from '@site/components/commerce/LoadingSpinner'
import { Message } from '@site/components/commerce/Message'
import { Price } from '@site/components/commerce/Price.client'
import { Button } from '@site/components/elements/button'
import { Checkbox } from '@site/components/elements/checkbox'
import { Input } from '@site/components/elements/input'
import { Label } from '@site/components/elements/label'
import { Media } from '@site/components/Media'

export const CheckoutPage: React.FC<{ loginPath: string; shopPath: string }> = ({
  loginPath,
  shopPath,
}) => {
  const { logout, user } = useAuth()
  const pathname = usePathname()
  const loginHref = (view?: 'create') => {
    const query = new URLSearchParams({ ...(view ? { view } : {}), redirect: pathname })
    return `${loginPath}?${query.toString()}`
  }
  const router = useRouter()
  const locale = useLocale()
  const t = useTranslations()
  const { cart, clearCart } = useCart()
  const { confirmOrder, initiatePayment, paymentMethods } = usePayments()
  const { addresses } = useAddresses()

  const trackBeginCheckout = useTrackEvent('begin_checkout')
  const trackPurchase = useTrackEvent('purchase')

  const [error, setError] = useState<null | string>(null)
  const [email, setEmail] = useState('')
  const [emailEditable, setEmailEditable] = useState(true)
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0]?.name ?? '')
  const [invoice, setInvoice] = useState<InvoiceDetails>({
    companyName: '',
    cvr: '',
    ean: '',
    reference: '',
  })
  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>()
  const [billingAddress, setBillingAddress] = useState<Partial<Address>>()
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)
  const [isProcessingPayment, setProcessingPayment] = useState(false)

  const cartIsEmpty = !cart || !cart.items || !cart.items.length

  const canPlaceOrder = Boolean(
    (email || user) &&
      billingAddress &&
      (billingAddressSameAsShipping || shippingAddress) &&
      paymentMethod &&
      (paymentMethod !== 'invoice' || (invoice.companyName && invoice.cvr)),
  )

  useEffect(() => {
    if (cartIsEmpty) return
    trackBeginCheckout({
      cart_total: cart?.subtotal ?? 0,
      item_count: cart?.items?.length ?? 0,
    })
  }, [cartIsEmpty, cart?.subtotal, cart?.items?.length, trackBeginCheckout])

  useEffect(() => {
    if (!shippingAddress) {
      if (addresses && addresses.length > 0) {
        const defaultAddress = addresses[0]
        if (defaultAddress) {
          setBillingAddress(defaultAddress)
        }
      }
    }
  }, [addresses, shippingAddress])

  useEffect(() => {
    return () => {
      setShippingAddress(undefined)
      setBillingAddress(undefined)
      setBillingAddressSameAsShipping(true)
      setEmail('')
      setEmailEditable(true)
    }
  }, [])

  const placeOrder = useCallback(async () => {
    setError(null)
    setProcessingPayment(true)

    try {
      const customerData = email ? { customerEmail: email } : {}
      const paymentResult = (await initiatePayment(paymentMethod, {
        additionalData: {
          ...customerData,
          billingAddress,
          locale,
          shippingAddress: billingAddressSameAsShipping ? billingAddress : shippingAddress,
          ...(paymentMethod === 'invoice' ? { invoice } : {}),
        },
      })) as Record<string, unknown>

      if (typeof paymentResult.paymentURL === 'string') {
        rememberCheckoutEmail(email)
        window.location.assign(paymentResult.paymentURL)
        return
      }

      const confirmation = (await confirmOrder(paymentMethod, {
        additionalData: { ...customerData, transactionID: paymentResult.transactionID },
      })) as Record<string, unknown>

      trackPurchase({
        order_id: confirmation.orderID,
        order_total: cart?.subtotal ?? 0,
        item_count: cart?.items?.length ?? 0,
      })
      await clearCart()
      router.push(orderConfirmationPath(confirmation, email))
    } catch {
      const errorMessage = t('shop:order-error')
      setError(errorMessage)
      toast.error(errorMessage)
      setProcessingPayment(false)
    }
  }, [
    billingAddress,
    billingAddressSameAsShipping,
    cart?.items?.length,
    cart?.subtotal,
    clearCart,
    confirmOrder,
    email,
    initiatePayment,
    invoice,
    locale,
    paymentMethod,
    router,
    shippingAddress,
    t,
    trackPurchase,
  ])

  if (cartIsEmpty && isProcessingPayment) {
    return (
      <div className="w-full items-center justify-center py-12">
        <div className="mb-8 max-w-none self-center text-center text-primary">
          <p>{t('shop:processing-payment')}</p>
        </div>
        <LoadingSpinner />
      </div>
    )
  }

  if (cartIsEmpty) {
    return (
      <div className="w-full items-center py-12 text-primary">
        <p>{t('shop:cart-empty')}</p>
        <Link className="underline" href={shopPath}>
          {t('shop:continue-shopping')}
        </Link>
      </div>
    )
  }

  return (
    <TrackImpression
      className="my-8 flex grow flex-col items-stretch justify-stretch gap-10 md:flex-row md:gap-6 lg:gap-8"
      componentName="Checkout"
      componentType="checkout"
    >
      <div className="flex basis-full flex-col justify-stretch gap-8 lg:basis-2/3">
        <h2 className="text-3xl font-medium text-primary">{t('shop:contact')}</h2>
        {!user && (
          <div className="flex w-full items-center rounded-lg bg-accentthree p-4">
            <div className="text-primary">
              <Button asChild className="text-inherit no-underline" variant="outline">
                <Link href={loginHref()}>{t('shop:log-in')}</Link>
              </Button>
              <p className="mt-0">
                <span className="mx-2">{t('shop:or')}</span>
                <Link className="underline" href={loginHref('create')}>
                  {t('shop:create-an-account-inline')}
                </Link>
              </p>
            </div>
          </div>
        )}
        {user ? (
          <div className="rounded-lg bg-surface p-4 text-primary">
            <div>
              <p>{user.email}</p>{' '}
              <p>
                {t('shop:not-you')}{' '}
                <button className="underline" onClick={() => void logout()} type="button">
                  {t('shop:log-out')}
                </button>
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-accentthree p-4 text-primary">
            <div>
              <p className="mb-4">{t('shop:guest-intro')}</p>

              <FormItem className="mb-6">
                <Label htmlFor="email">{t('shop:email-address')}</Label>
                <Input
                  disabled={!emailEditable}
                  id="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                />
              </FormItem>

              <Button
                disabled={!email || !emailEditable}
                onClick={(event) => {
                  event.preventDefault()
                  setEmailEditable(false)
                }}
                variant="default"
              >
                {t('shop:continue-as-guest')}
              </Button>
            </div>
          </div>
        )}

        <h2 className="text-3xl font-medium text-primary">{t('shop:address')}</h2>

        {billingAddress ? (
          <div>
            <AddressItem
              actions={
                <Button
                  disabled={isProcessingPayment}
                  onClick={(event) => {
                    event.preventDefault()
                    setBillingAddress(undefined)
                  }}
                  variant="outline"
                >
                  {t('shop:remove')}
                </Button>
              }
              address={billingAddress}
            />
          </div>
        ) : user ? (
          <CheckoutAddresses heading={t('shop:billing-address')} setAddress={setBillingAddress} />
        ) : (
          <CreateAddressModal
            callback={(address) => {
              setBillingAddress(address)
            }}
            disabled={!email || Boolean(emailEditable)}
            skipSubmission={true}
          />
        )}

        <div className="flex items-center gap-4">
          <Checkbox
            checked={billingAddressSameAsShipping}
            disabled={isProcessingPayment || (!user && (!email || Boolean(emailEditable)))}
            id="shippingTheSameAsBilling"
            onCheckedChange={(state) => {
              setBillingAddressSameAsShipping(state as boolean)
            }}
          />
          <Label htmlFor="shippingTheSameAsBilling">{t('shop:shipping-same-as-billing')}</Label>
        </div>

        {!billingAddressSameAsShipping && (
          <>
            {shippingAddress ? (
              <div>
                <AddressItem
                  actions={
                    <Button
                      disabled={isProcessingPayment}
                      onClick={(event) => {
                        event.preventDefault()
                        setShippingAddress(undefined)
                      }}
                      variant="outline"
                    >
                      {t('shop:remove')}
                    </Button>
                  }
                  address={shippingAddress}
                />
              </div>
            ) : user ? (
              <CheckoutAddresses
                description={t('shop:select-shipping-address')}
                heading={t('shop:shipping-address')}
                setAddress={setShippingAddress}
              />
            ) : (
              <CreateAddressModal
                callback={(address) => {
                  setShippingAddress(address)
                }}
                disabled={!email || Boolean(emailEditable)}
                skipSubmission={true}
              />
            )}
          </>
        )}

        <h2 className="text-3xl font-medium text-primary">{t('shop:payment')}</h2>

        <fieldset className="flex flex-col gap-3" disabled={isProcessingPayment}>
          <legend className="sr-only">{t('shop:payment-method')}</legend>
          {paymentMethods.map((method) => (
            <label className="flex items-center gap-3 text-primary" key={method.name}>
              <input
                checked={paymentMethod === method.name}
                name="paymentMethod"
                onChange={() => setPaymentMethod(method.name)}
                type="radio"
                value={method.name}
              />
              {t(`shop:payment-method-${method.name}`)}
            </label>
          ))}
        </fieldset>

        {paymentMethod === 'invoice' && (
          <InvoiceFields disabled={isProcessingPayment} onChange={setInvoice} value={invoice} />
        )}

        {error && <Message error={error} />}

        <Button
          className="self-start"
          disabled={!canPlaceOrder || isProcessingPayment}
          onClick={(event) => {
            event.preventDefault()
            void placeOrder()
          }}
        >
          {paymentMethod === 'quickpay' ? t('shop:go-to-payment') : t('shop:place-order')}
        </Button>
      </div>

      {!cartIsEmpty && (
        <div className="flex basis-full flex-col gap-8 rounded-lg border-none bg-primary/5 p-8 lg:basis-1/3 lg:pl-8">
          <h2 className="text-3xl font-medium text-primary">{t('shop:your-cart')}</h2>
          {cart?.items?.map((item, index) => {
            if (typeof item.product === 'object' && item.product) {
              const {
                product,
                product: { gallery, meta, title },
                quantity,
                variant,
              } = item

              if (!quantity) return null

              let image = gallery?.[0]?.image || meta?.image
              let price = product?.priceInDKK

              const isVariant = Boolean(variant) && typeof variant === 'object'

              if (isVariant) {
                price = variant?.priceInDKK

                const imageVariant = product.gallery?.find((galleryItem: GalleryItem) => {
                  if (!galleryItem.variantOption) return false
                  const variantOptionID =
                    typeof galleryItem.variantOption === 'object'
                      ? galleryItem.variantOption.id
                      : galleryItem.variantOption

                  const hasMatch = variant?.options?.some((option: VariantOption) => {
                    if (typeof option === 'object') return option.id === variantOptionID
                    return option === variantOptionID
                  })

                  return hasMatch
                })

                if (imageVariant && typeof imageVariant.image !== 'string') {
                  image = imageVariant.image
                }
              }

              return (
                <div className="flex items-start gap-4" key={index}>
                  <div className="flex h-20 w-20 items-stretch justify-stretch rounded-lg border border-border p-2">
                    <div className="relative h-full w-full">
                      {image && typeof image !== 'string' && (
                        <Media fill imgClassName="rounded-lg" resource={image} />
                      )}
                    </div>
                  </div>
                  <div className="flex grow items-center justify-between text-primary">
                    <div className="flex flex-col gap-1">
                      <p className="text-lg font-medium">{title}</p>
                      {variant && typeof variant === 'object' && (
                        <p className="font-mono text-sm tracking-widest text-primary/50">
                          {variant.options
                            ?.map((option: VariantOption) => {
                              if (typeof option === 'object') return option.label
                              return null
                            })
                            .join(', ')}
                        </p>
                      )}
                      <div>
                        {'x'}
                        {quantity}
                      </div>
                    </div>

                    {typeof price === 'number' && <Price amount={price} />}
                  </div>
                </div>
              )
            }
            return null
          })}
          <hr className="border-border" />
          <div className="flex items-center justify-between gap-2 text-primary">
            <span className="uppercase">{t('shop:total')}</span>{' '}
            <Price amount={cart.subtotal || 0} className="text-3xl font-medium" />
          </div>
        </div>
      )}
    </TrackImpression>
  )
}
