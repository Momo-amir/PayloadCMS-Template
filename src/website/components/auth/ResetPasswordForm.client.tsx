'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'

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
import { ACCOUNT_PATH, FORGOT_PASSWORD_PATH } from './paths'

type Props = {
  config?: Partial<LoginConfig> | null
  token?: string
}

export const ResetPasswordForm: React.FC<Props> = ({ config, token }) => {
  const { resetPassword } = useAuth()
  const router = useRouter()
  const toast = useToast()
  const trackResetPassword = useTrackClick('Set new password', 'Reset Password Form')
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    watch,
  } = useForm<{ password: string; passwordConfirm: string }>()
  const passwordValue = watch('password', '')

  const onSubmit = handleSubmit(async (data) => {
    if (!token) return
    trackResetPassword()
    try {
      await resetPassword({ ...data, token })
      toast.add({ description: 'Your password has been changed.', type: 'success' })
      router.push(ACCOUNT_PATH)
    } catch (_error) {
      toast.add({
        description: 'The reset link is invalid or has expired. Please request a new one.',
        type: 'error',
      })
    }
  })

  return (
    <>
      <h1 className="mb-6 text-3xl font-medium text-primary">
        {label(config?.forgotSubmitLabel, 'Reset Password')}
      </h1>

      {!token && (
        <p className="mb-8 text-primary/70">
          The reset link is not complete. Please request a new one.
        </p>
      )}

      {token && (
        <form onSubmit={onSubmit}>
          <div className="mb-8 flex flex-col gap-8">
            <FormItem>
              <Label htmlFor="password">{label(config?.newPasswordLabel, 'New password')}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register('password', { required: 'Please provide a new password.' })}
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
                  required: 'Please confirm your new password.',
                  validate: (value) => value === passwordValue || 'The passwords do not match.',
                })}
              />
              {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
            </FormItem>
          </div>

          <Button
            className="w-full"
            disabled={isSubmitting}
            size="lg"
            type="submit"
            variant="default"
          >
            {isSubmitting ? 'Processing' : label(config?.forgotSubmitLabel, 'Reset Password')}
          </Button>
        </form>
      )}

      <p className="mt-6 text-end text-primary/70">
        <AuthLink href={FORGOT_PASSWORD_PATH}>
          {label(config?.forgotPasswordLabel, 'Forgot your password?')}
        </AuthLink>
      </p>
    </>
  )
}
