'use client'
import type { Address } from '@/payload-types'

import React from 'react'
import { useTranslations } from 'next-intl'

import { CreateAddressModal } from '@site/components/commerce/addresses/CreateAddressModal.client'
import {
  isAddressTitle,
  titleLabelKeys,
} from '@site/components/commerce/forms/AddressForm/constants'

type Props = {
  address: Partial<Omit<Address, 'country'>> & { country?: string }
  actions?: React.ReactNode
  afterActions?: React.ReactNode
  beforeActions?: React.ReactNode
  hideActions?: boolean
}

export const AddressItem: React.FC<Props> = ({
  actions,
  address,
  afterActions,
  beforeActions,
  hideActions = false,
}) => {
  const t = useTranslations()

  if (!address) {
    return null
  }

  const title =
    address.title && isAddressTitle(address.title)
      ? t(titleLabelKeys[address.title])
      : address.title

  return (
    <div className="flex items-center">
      <div className="grow text-primary">
        <p className="font-medium">
          {title && <span>{title} </span>}
          {address.firstName} {address.lastName}
        </p>
        <p>{address.company && <span>{address.company} </span>}</p>
        <p>{address.phone && <span>{address.phone}</span>}</p>
        <p>
          {address.addressLine1}
          {address.addressLine2 && <>, {address.addressLine2}</>}
        </p>
        <p>
          {address.city}, {address.state} {address.postalCode}
        </p>
        <p>{address.country}</p>
      </div>

      {!hideActions && address.id && (
        <div className="flex shrink flex-col gap-2">
          {actions ? (
            actions
          ) : (
            <>
              {beforeActions}
              {address.id && (
                <CreateAddressModal
                  addressID={address.id}
                  buttonText={t('shop:edit')}
                  initialData={address}
                  modalTitle={t('shop:edit-address')}
                />
              )}
              {afterActions}
            </>
          )}
        </div>
      )}
    </div>
  )
}
