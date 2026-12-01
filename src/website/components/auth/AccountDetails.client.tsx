'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

import type { LoginConfig, User } from '@/payload-types'

import { useAuth } from '@/providers/Auth'
import { useToast } from '@/providers/Toast'
import { useTrackClick } from '@/cms/hooks/useAnalytics'
import { getClientSideURL } from '@/cms/utilities/getURL'
import { Button } from '@/website/components/elements/button'
import { Input } from '@/website/components/elements/input'
import { Label } from '@/website/components/elements/label'
import { Modal } from '@/website/components/elements/modal'
import { FormError } from './FormError'
import { FormItem } from './FormItem'
import { label } from './label'

type Props = {
  config?: Partial<LoginConfig> | null
}

export const AccountDetails: React.FC<Props> = ({ config }) => {
  const { user } = useAuth()
  const [openModal, setOpenModal] = useState<'profile' | 'password' | null>(null)
  const closeModal = useCallback(() => setOpenModal(null), [])

  if (!user) return <div aria-busy="true" />

  const profileLabel = label(config?.profileSectionLabel, 'Profile')
  const passwordLabel = label(config?.passwordSectionLabel, 'Change password')

  return (
    <div className="rounded-lg border border-border bg-surface p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <dl className="flex flex-col gap-4">
          <div>
            <dt className="text-sm text-primary/60">{label(config?.nameLabel, 'Name')}</dt>
            <dd className="text-primary">{user.name || '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-primary/60">{label(config?.emailLabel, 'Email')}</dt>
            <dd className="text-primary">{user.email}</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <Button onClick={() => setOpenModal('profile')} variant="outline">
            {profileLabel}
          </Button>
          <Button onClick={() => setOpenModal('password')} variant="outline">
            {passwordLabel}
          </Button>
        </div>
      </div>

      <Modal onClose={closeModal} open={openModal === 'profile'} title={profileLabel}>
        <ProfileForm config={config} onSaved={closeModal} user={user} />
      </Modal>
      <Modal onClose={closeModal} open={openModal === 'password'} title={passwordLabel}>
        <PasswordForm config={config} onSaved={closeModal} user={user} />
      </Modal>
    </div>
  )
}

const ProfileForm: React.FC<{
  config?: Partial<LoginConfig> | null
  onSaved: () => void
  user: User
}> = ({ config, onSaved, user }) => {
  const { setUser } = useAuth()
  const toast = useToast()
  const trackSaveProfile = useTrackClick('Save profile', 'Account Details')
  const [loading, setLoading] = useState(false)
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<{ name: string; email: string }>({
    defaultValues: { name: user.name || '', email: user.email },
  })

  useEffect(() => {
    reset({ name: user.name || '', email: user.email })
  }, [user.id, user.name, user.email, reset])

  const onSubmit = handleSubmit(async (data) => {
    trackSaveProfile()
    setLoading(true)
    const response = await fetch(`${getClientSideURL()}/api/users/${user.id}`, {
      body: JSON.stringify({ name: data.name, email: data.email }),
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      method: 'PATCH',
    })
    setLoading(false)
    if (!response.ok) {
      toast.add({
        title: label(config?.profileSectionLabel, 'Profile'),
        description: 'There was an error updating your profile. Please try again.',
        type: 'error',
      })
      return
    }
    const { doc } = await response.json()
    setUser(doc)
    onSaved()
    toast.add({
      title: label(config?.profileSectionLabel, 'Profile'),
      description: label(config?.profileSuccessMessage, 'Profile updated.'),
      type: 'success',
    })
  })

  return (
    <form onSubmit={onSubmit}>
      <div className="mb-8 flex flex-col gap-8">
        <FormItem>
          <Label htmlFor="account-name">{label(config?.nameLabel, 'Name')}</Label>
          <Input
            id="account-name"
            type="text"
            {...register('name', { required: 'Name is required.' })}
          />
          {errors.name && <FormError message={errors.name.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="account-email">{label(config?.emailLabel, 'Email')}</Label>
          <Input
            id="account-email"
            type="email"
            {...register('email', { required: 'Email is required.' })}
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>
      </div>

      <Button className="w-full" disabled={loading} size="lg" type="submit" variant="default">
        {loading ? 'Processing' : label(config?.profileSubmitLabel, 'Save changes')}
      </Button>
    </form>
  )
}

const PasswordForm: React.FC<{
  config?: Partial<LoginConfig> | null
  onSaved: () => void
  user: User
}> = ({ config, onSaved, user }) => {
  const { login } = useAuth()
  const toast = useToast()
  const trackUpdatePassword = useTrackClick('Update password', 'Account Details')
  const [loading, setLoading] = useState(false)
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm<{ currentPassword: string; password: string; passwordConfirm: string }>()
  const passwordValue = watch('password', '')

  const onSubmit = handleSubmit(async (data) => {
    trackUpdatePassword()
    setLoading(true)
    try {
      // Payload's update endpoint does not verify the old password, so re-authenticate first.
      await login({ email: user.email, password: data.currentPassword })
    } catch (_error) {
      setLoading(false)
      toast.add({
        title: label(config?.passwordSectionLabel, 'Change password'),
        description: 'The current password is incorrect.',
        type: 'error',
      })
      return
    }
    const response = await fetch(`${getClientSideURL()}/api/users/${user.id}`, {
      body: JSON.stringify({ password: data.password }),
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      method: 'PATCH',
    })
    setLoading(false)
    if (!response.ok) {
      toast.add({
        title: label(config?.passwordSectionLabel, 'Change password'),
        description: 'There was an error updating your password. Please try again.',
        type: 'error',
      })
      return
    }
    reset()
    onSaved()
    toast.add({
      title: label(config?.passwordSectionLabel, 'Change password'),
      description: label(config?.passwordSuccessMessage, 'Password updated.'),
      type: 'success',
    })
  })

  return (
    <form onSubmit={onSubmit}>
      <div className="mb-8 flex flex-col gap-8">
        <FormItem>
          <Label htmlFor="account-current-password">
            {label(config?.currentPasswordLabel, 'Current password')}
          </Label>
          <Input
            id="account-current-password"
            type="password"
            autoComplete="current-password"
            {...register('currentPassword', {
              required: 'Please provide your current password.',
            })}
          />
          {errors.currentPassword && <FormError message={errors.currentPassword.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="account-new-password">
            {label(config?.newPasswordLabel, 'New password')}
          </Label>
          <Input
            id="account-new-password"
            type="password"
            autoComplete="new-password"
            {...register('password', { required: 'Please provide a new password.' })}
          />
          {errors.password && <FormError message={errors.password.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="account-password-confirm">
            {label(config?.passwordConfirmLabel, 'Confirm password')}
          </Label>
          <Input
            id="account-password-confirm"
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

      <Button className="w-full" disabled={loading} size="lg" type="submit" variant="default">
        {loading ? 'Processing' : label(config?.passwordSubmitLabel, 'Update password')}
      </Button>
    </form>
  )
}
