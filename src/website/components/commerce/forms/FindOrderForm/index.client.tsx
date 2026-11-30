'use client'

import { FormError } from '@site/components/commerce/forms/FormError'
import { FormItem } from '@site/components/commerce/forms/FormItem'
import { Button } from '@site/components/elements/button'
import { Input } from '@site/components/elements/input'
import { Label } from '@site/components/elements/label'
import { useAuth } from '@/providers/Auth'
import React, { Fragment, useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocale, useTranslations } from 'next-intl'
import { sendOrderAccessEmail } from './sendOrderAccessEmail'

type FormData = {
  email: string
  orderID: string
}

type Props = {
  initialEmail?: string
}

export const FindOrderForm: React.FC<Props> = ({ initialEmail }) => {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const locale = useLocale()
  const t = useTranslations()

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<FormData>({
    defaultValues: {
      email: initialEmail || user?.email,
    },
  })

  const onSubmit = useCallback(
    async (data: FormData) => {
      setIsSubmitting(true)
      setSubmitError(null)

      try {
        const result = await sendOrderAccessEmail({
          email: data.email,
          orderID: data.orderID,
          locale,
        })

        if (result.success) {
          setSuccess(true)
        } else {
          setSubmitError(result.error || t('shop:generic-error'))
        }
      } catch {
        setSubmitError(t('shop:generic-error'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [locale, t],
  )

  if (success) {
    return (
      <Fragment>
        <h1 className="text-xl mb-4">{t('shop:check-your-email')}</h1>
        <div className="text-primary/70">
          <p>{t('shop:find-order-success')}</p>
        </div>
      </Fragment>
    )
  }

  return (
    <Fragment>
      <h1 className="text-xl mb-4">{t('shop:find-my-order')}</h1>
      <div className="mb-8 text-primary/70">
        <p>{t('shop:find-order-intro')}</p>
      </div>
      <form className="max-w-lg flex flex-col gap-8" onSubmit={handleSubmit(onSubmit)}>
        <FormItem>
          <Label htmlFor="email" className="mb-2">
            {t('shop:email-address')}
          </Label>
          <Input
            id="email"
            {...register('email', { required: t('shop:email-required') })}
            type="email"
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>
        <FormItem>
          <Label htmlFor="orderID" className="mb-2">
            {t('shop:order-id')}
          </Label>
          <Input
            id="orderID"
            {...register('orderID', {
              required: t('shop:order-id-required'),
            })}
            type="text"
          />
          {errors.orderID && <FormError message={errors.orderID.message} />}
        </FormItem>
        {submitError && <FormError message={submitError} />}
        <Button type="submit" className="self-start" variant="default" disabled={isSubmitting}>
          {isSubmitting ? t('shop:sending') : t('shop:find-order')}
        </Button>
      </form>
    </Fragment>
  )
}
