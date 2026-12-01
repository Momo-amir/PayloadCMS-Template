'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter, useSearchParams } from 'next/navigation'

import type { LoginConfig } from '@/payload-types'

import { useAuth } from '@/providers/Auth'
import { useToast } from '@/providers/Toast'
import { useTrackClick } from '@/cms/hooks/useAnalytics'
import { getClientSideURL } from '@/cms/utilities/getURL'
import { Button } from '@/website/components/elements/button'
import { Input } from '@/website/components/elements/input'
import { Label } from '@/website/components/elements/label'
import { Checkbox } from '@/website/components/elements/checkbox'
import { AuthLink } from './AuthLink.client'
import { FormError } from './FormError'
import { FormItem } from './FormItem'
import { label } from './label'
import { ACCOUNT_PATH, LOGIN_PATH, toSafeRedirectPath } from './paths'

type FormValues = {
  name: string
  email: string
  password: string
  passwordConfirm: string
  consent?: boolean
}

export const CreateAccountForm: React.FC<{ config?: Partial<LoginConfig> | null }> = ({
  config,
}) => {
  const { login } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const toast = useToast()
  const trackCreateAccount = useTrackClick('Create account', 'Create Account Form')
  const [loading, setLoading] = useState(false)
  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
  } = useForm<FormValues>()
  const passwordValue = watch('password', '')
  const requireConsent = Boolean(config?.requireConsent)

  const onSubmit = handleSubmit(async (data) => {
    trackCreateAccount()
    setLoading(true)
    const response = await fetch(`${getClientSideURL()}/api/users`, {
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
        passwordConfirm: data.passwordConfirm,
      }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })
    if (!response.ok) {
      setLoading(false)
      toast.add({ description: 'There was an error creating the account.', type: 'error' })
      return
    }
    try {
      await login({ email: data.email, password: data.password })
      toast.add({ description: 'Your account has been created.', type: 'success' })
      router.push(toSafeRedirectPath(searchParams.get('redirect'), ACCOUNT_PATH))
    } catch (_error) {
      setLoading(false)
      toast.add({
        description: 'Account created, but sign-in failed. Please log in.',
        type: 'error',
      })
    }
  })

  return (
    <>
      <h1 className="mb-6 text-3xl font-medium text-primary">
        {label(config?.createTitle, 'Create an account')}
      </h1>
      {config?.createIntro && <p className="mb-8 text-primary">{config.createIntro}</p>}

      <form onSubmit={onSubmit}>
        <div className="mb-8 flex flex-col gap-8">
          <FormItem>
            <Label htmlFor="name">{label(config?.nameLabel, 'Name')}</Label>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              {...register('name', { required: 'Name is required.' })}
            />
            {errors.name && <FormError message={errors.name.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="email">{label(config?.emailLabel, 'Email')}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email', { required: 'Email is required.' })}
            />
            {errors.email && <FormError message={errors.email.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="password">{label(config?.passwordLabel, 'Password')}</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              {...register('password', { required: 'Password is required.' })}
            />
            {errors.password && <FormError message={errors.password.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="passwordConfirm">
              {label(config?.passwordConfirmLabel, 'Confirm password')}
            </Label>
            <Input
              id="passwordConfirm"
              type="password"
              autoComplete="new-password"
              {...register('passwordConfirm', {
                required: 'Please confirm your password.',
                validate: (value) => value === passwordValue || 'The passwords do not match.',
              })}
            />
            {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
          </FormItem>

          {requireConsent && (
            <FormItem>
              <div className="flex items-center gap-2">
                <Checkbox id="consent" {...register('consent', { required: true })} />
                <Label htmlFor="consent">
                  {label(config?.consentLabel, 'I agree to the')}{' '}
                  <a className="underline" href={config?.consentLink || '/privacy-policy'}>
                    {label(config?.consentLinkLabel, 'privacy policy')}
                  </a>
                </Label>
              </div>
              {errors.consent && <FormError message="Please accept to continue." />}
            </FormItem>
          )}
        </div>

        <Button className="w-full" disabled={loading} size="lg" type="submit" variant="default">
          {loading ? 'Processing' : label(config?.createSubmitLabel, 'Create Account')}
        </Button>

        <p className="mt-6 text-end text-primary/70">
          <AuthLink href={LOGIN_PATH}>{label(config?.title, 'Log in')}</AuthLink>
        </p>
      </form>
    </>
  )
}
