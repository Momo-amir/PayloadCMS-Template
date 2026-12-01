'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { useRouter, useSearchParams } from 'next/navigation'

import type { LoginConfig } from '@/payload-types'

import { useAuth } from '@/providers/Auth'
import { useToast } from '@/providers/Toast'
import { useTrackClick } from '@/cms/hooks/useAnalytics'
import { Button } from '@/website/components/elements/button'
import { Input } from '@/website/components/elements/input'
import { Label } from '@/website/components/elements/label'
import { CMSLink } from '@/website/components/Link'
import { AuthLink } from './AuthLink.client'
import { FormError } from './FormError'
import { FormItem } from './FormItem'
import { label } from './label'
import {
  ACCOUNT_PATH,
  CREATE_ACCOUNT_PATH,
  FORGOT_PASSWORD_PATH,
  toSafeRedirectPath,
} from './paths'

type Props = {
  config?: Partial<LoginConfig> | null
  title?: string
}

export const LoginForm: React.FC<Props> = ({ config, title }) => {
  const { login } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const toast = useToast()
  const trackLogin = useTrackClick('Log in', 'Login Form')
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<{ email: string; password: string }>()

  const onSubmit = handleSubmit(async (data) => {
    trackLogin()
    try {
      await login(data)
      toast.add({ description: 'You are now signed in.', type: 'success' })
      router.push(toSafeRedirectPath(searchParams.get('redirect'), ACCOUNT_PATH))
    } catch (_error) {
      toast.add({ description: 'Invalid email or password. Please try again.', type: 'error' })
    }
  })

  return (
    <>
      <h1 className="mb-6 text-3xl font-medium text-primary">
        {title ?? label(config?.title, 'Log in')}
      </h1>
      {config?.intro && <p className="mb-8 text-primary">{config.intro}</p>}

      <form onSubmit={onSubmit}>
        <div className="flex flex-col gap-8">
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
              autoComplete="current-password"
              {...register('password', { required: 'Please provide a password.' })}
            />
            {errors.password && <FormError message={errors.password.message} />}
          </FormItem>

          <Button
            className="w-full"
            disabled={isSubmitting}
            size="lg"
            type="submit"
            variant="default"
          >
            {isSubmitting ? 'Processing' : label(config?.submitLabel, 'Continue')}
          </Button>

          <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 text-primary/70">
            {(config?.showForgotPassword ?? true) && (
              <AuthLink href={FORGOT_PASSWORD_PATH}>
                {label(config?.forgotPasswordLabel, 'Forgot your password?')}
              </AuthLink>
            )}
            {(config?.showCreateAccount ?? true) && (
              <AuthLink href={CREATE_ACCOUNT_PATH}>
                {label(config?.createAccountLabel, 'Create an account')}
              </AuthLink>
            )}
          </div>
        </div>

        {config?.extraLinks && config.extraLinks.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {config.extraLinks.map(({ link }, index) => (
              <CMSLink key={index} {...link} />
            ))}
          </div>
        )}
      </form>
    </>
  )
}
