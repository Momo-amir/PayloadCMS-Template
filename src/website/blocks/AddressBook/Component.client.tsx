'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import { useAuth } from '@/providers/Auth'
import { TrackImpression } from '@/cms/components/Analytics/TrackImpression'
import { AddressListing } from '@site/components/commerce/addresses/AddressListing.client'
import { CreateAddressModal } from '@site/components/commerce/addresses/CreateAddressModal.client'

interface AddressBookProps {
  title?: string | null
}

// Guests see nothing here, because the Account Details block on the same page shows the sign-in prompt.
export const AddressBook: React.FC<AddressBookProps> = ({ title }) => {
  const { user } = useAuth()
  const t = useTranslations()
  if (!user) return null

  return (
    <TrackImpression componentName="Address Book Block" componentType="address-book">
      <section className="container my-16">
        <div className="rounded-lg border border-border bg-surface p-8">
          <h2 className="mb-8 text-3xl font-medium text-primary">{title || t('shop:addresses')}</h2>
          <div className="mb-8">
            <AddressListing />
          </div>
          <CreateAddressModal />
        </div>
      </section>
    </TrackImpression>
  )
}
