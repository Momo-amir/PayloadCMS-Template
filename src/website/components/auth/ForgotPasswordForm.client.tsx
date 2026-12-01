'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'

import type { LoginConfig } from '@/payload-types'

import { useAuth } from '@/providers/Auth'
import { useToast } from '@/providers/Toast'
import { useTrackClick } from '@/cms/hooks/useAnalytics'
import { Button } from '@/website/components/elements/button'
import { Input } from '@/website/components/elements/input'
import { Label } from '@/website/components/elements/label'
import { AuthLink } from './AuthLink.client'
import { FormError } from './FormError'
import { FormItem } from './FormItem'
import { label } from './label'
import { LOGIN_PATH } from './paths'

export const ForgotPasswordForm: React.FC<{ config?: Partial<LoginConfig> | null }> = ({
  config,
}) => {
  const { forgotPassword } = useAuth()
  const toast = useToast()
  const trackForgotPassword = useTrackClick('Request password reset', 'Forgot Password Form')
  const [success, setSuccess] = useState(false)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<{ email: string }>()

  const onSubmit = handleSubmit(async (data) => {
    trackForgotPassword()
    try {
      await forgotPassword(data)
      setSuccess(true)
    } catch (_error) {
      toast.add({
        title: label(config?.forgotTitle, 'Forgot Password'),
        description: 'There was a problem sending the reset email. Please try again.',
        type: 'error',
      })
    }
  })

  if (success) {
    return (
      <>
        <h1 className="mb-4 text-3xl font-medium text-primary">
          {label(config?.forgotSuccessTitle, 'Request submitted')}
        </h1>
        <p className="text-primary/70">
          {label(
            config?.forgotSuccessMessage,
            'Check your email for a link that will allow you to securely reset your password.',
          )}
        </p>
      </>
    )
  }

  return (
    <>
      <h1 className="mb-6 text-3xl font-medium text-primary">
        {label(config?.forgotTitle, 'Forgot Password')}
      </h1>
      <p className="mb-8 text-primary/70">
        {label(
          config?.forgotIntro,
          'Please enter your email below. You will receive an email with instructions on how to reset your password.',
        )}
      </p>

      <form onSubmit={onSubmit}>
        <FormItem className="mb-8">
          <Label htmlFor="email">{label(config?.emailLabel, 'Email')}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email', { required: 'Please provide your email.' })}
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>

        <Button
          className="w-full"
          disabled={isSubmitting}
          size="lg"
          type="submit"
          variant="default"
        >
          {label(config?.forgotSubmitLabel, 'Reset Password')}
        </Button>
        <p className="mt-6 text-end text-primary/70">
          <AuthLink href={LOGIN_PATH}>{label(config?.title, 'Log in')}</AuthLink>
        </p>
      </form>
    </>
  )
}
