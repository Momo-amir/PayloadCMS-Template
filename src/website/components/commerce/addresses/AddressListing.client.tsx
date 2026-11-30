'use client'

import React from 'react'
import { useAddresses } from '@payloadcms/plugin-ecommerce/client/react'
import { useTranslations } from 'next-intl'

import { AddressItem } from '@site/components/commerce/addresses/AddressItem.client'

export const AddressListing: React.FC = () => {
  const { addresses } = useAddresses()
  const t = useTranslations()

  if (!addresses || addresses.length === 0) {
    return <p className="text-primary/70">{t('shop:no-addresses')}</p>
  }

  return (
    <div>
      <ul className="flex flex-col gap-8">
        {addresses.map((address) => (
          <li className="border-b border-border pb-8 last:border-none" key={address.id}>
            <AddressItem address={address} />
          </li>
        ))}
      </ul>
    </div>
  )
}
