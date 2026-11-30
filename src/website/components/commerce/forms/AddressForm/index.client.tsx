'use client'
import type { Address, Config } from '@/payload-types'

import React, { useCallback } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  defaultCountries as supportedCountries,
  useAddresses,
} from '@payloadcms/plugin-ecommerce/client/react'
import { deepMergeSimple } from 'payload/shared'
import { useLocale, useTranslations } from 'next-intl'

import { FormError } from '@site/components/commerce/forms/FormError'
import { FormItem } from '@site/components/commerce/forms/FormItem'
import { Button } from '@site/components/elements/button'
import { Input } from '@site/components/elements/input'
import { Label } from '@site/components/elements/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@site/components/elements/select'
import { defaultCountryForLocale, PhoneInput } from '@site/components/elements/phone-input'

import { titleLabelKeys, titles } from './constants'

type AddressFormValues = {
  title?: string | null
  firstName?: string | null
  lastName?: string | null
  company?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  city?: string | null
  state?: string | null
  postalCode?: string | null
  country?: string | null
  phone?: string | null
}

type Props = {
  addressID?: Config['db']['defaultIDType']
  callback?: (data: Partial<Address>) => void
  initialData?: Omit<Address, 'country' | 'createdAt' | 'id' | 'updatedAt'> & { country?: string }
  skipSubmission?: boolean
}

export const AddressForm: React.FC<Props> = ({
  addressID,
  callback,
  initialData,
  skipSubmission,
}) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setValue,
  } = useForm<AddressFormValues>({
    defaultValues: initialData,
  })

  const { createAddress, updateAddress } = useAddresses()
  const t = useTranslations()
  const locale = useLocale()

  const onSubmit = useCallback(
    async (formValues: AddressFormValues) => {
      const newData = deepMergeSimple(initialData || {}, formValues)

      if (!skipSubmission) {
        if (addressID) {
          await updateAddress(addressID, newData)
        } else {
          await createAddress(newData)
        }
      }

      if (callback) {
        callback(newData)
      }
    },
    [initialData, skipSubmission, callback, addressID, updateAddress, createAddress],
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-8 flex flex-col gap-4">
        <div className="flex flex-col gap-4 md:flex-row">
          <FormItem className="shrink">
            <Label htmlFor="title">{t('shop:title')}</Label>

            <Select
              defaultValue={initialData?.title || ''}
              {...register('title')}
              onValueChange={(value) => {
                setValue('title', value, { shouldValidate: true })
              }}
            >
              <SelectTrigger id="title">
                <SelectValue placeholder={t('shop:title')} />
              </SelectTrigger>
              <SelectContent>
                {titles.map((title) => (
                  <SelectItem key={title} value={title}>
                    {t(titleLabelKeys[title])}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.title && <FormError message={errors.title.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="firstName">{t('shop:first-name')}*</Label>
            <Input
              autoComplete="given-name"
              id="firstName"
              {...register('firstName', { required: t('shop:first-name-required') })}
            />
            {errors.firstName && <FormError message={errors.firstName.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="lastName">{t('shop:last-name')}*</Label>
            <Input
              autoComplete="family-name"
              id="lastName"
              {...register('lastName', { required: t('shop:last-name-required') })}
            />
            {errors.lastName && <FormError message={errors.lastName.message} />}
          </FormItem>
        </div>

        <FormItem>
          <Label htmlFor="phone">{t('shop:phone')}</Label>
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <PhoneInput
                defaultCountry={defaultCountryForLocale(locale)}
                id="phone"
                value={value || undefined}
                onChange={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.phone && <FormError message={errors.phone.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="company">{t('shop:company')}</Label>
          <Input autoComplete="organization" id="company" {...register('company')} />
          {errors.company && <FormError message={errors.company.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="addressLine1">{t('shop:address-line-1')}*</Label>
          <Input
            autoComplete="address-line1"
            id="addressLine1"
            {...register('addressLine1', { required: t('shop:address-line-1-required') })}
          />
          {errors.addressLine1 && <FormError message={errors.addressLine1.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="addressLine2">{t('shop:address-line-2')}</Label>
          <Input autoComplete="address-line2" id="addressLine2" {...register('addressLine2')} />
          {errors.addressLine2 && <FormError message={errors.addressLine2.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="city">{t('shop:city')}*</Label>
          <Input
            autoComplete="address-level2"
            id="city"
            {...register('city', { required: t('shop:city-required') })}
          />
          {errors.city && <FormError message={errors.city.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="state">{t('shop:state')}</Label>
          <Input autoComplete="address-level1" id="state" {...register('state')} />
          {errors.state && <FormError message={errors.state.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="postalCode">{t('shop:postal-code')}*</Label>
          <Input
            id="postalCode"
            {...register('postalCode', { required: t('shop:postal-code-required') })}
          />
          {errors.postalCode && <FormError message={errors.postalCode.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="country">{t('shop:country')}*</Label>

          <Select
            defaultValue={initialData?.country || ''}
            required
            {...register('country', {
              required: t('shop:country-required'),
            })}
            onValueChange={(value) => {
              setValue('country', value, { shouldValidate: true })
            }}
          >
            <SelectTrigger className="w-full" id="country">
              <SelectValue placeholder={t('shop:country')} />
            </SelectTrigger>
            <SelectContent>
              {supportedCountries.map((country) => {
                const value = typeof country === 'string' ? country : country.value
                const label =
                  typeof country === 'string'
                    ? country
                    : typeof country.label === 'string'
                      ? country.label
                      : value

                return (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          {errors.country && <FormError message={errors.country.message} />}
        </FormItem>
      </div>

      <Button type="submit">{t('shop:submit')}</Button>
    </form>
  )
}
