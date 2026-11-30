'use client'
import type { Address } from '@/payload-types'

import React, { useState } from 'react'
import { useAddresses } from '@payloadcms/plugin-ecommerce/client/react'
import { useTranslations } from 'next-intl'

import { cn } from '@/cms/utilities/ui'
import { Button } from '@site/components/elements/button'
import { AddressItem } from '@site/components/commerce/addresses/AddressItem.client'
import { CreateAddressModal } from '@site/components/commerce/addresses/CreateAddressModal.client'

type Props = {
  description?: string
  heading?: string
  selectedAddress?: Address
  setAddress: React.Dispatch<React.SetStateAction<Partial<Address> | undefined>>
  setSubmit?: React.Dispatch<React.SetStateAction<() => void | Promise<void>>>
}

export const CheckoutAddresses: React.FC<Props> = ({ setAddress, heading, description }) => {
  const { addresses } = useAddresses()
  const t = useTranslations()

  if (!addresses || addresses.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-primary/70">{t('shop:no-addresses-add')}</p>

        <CreateAddressModal />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h3 className="mb-2 text-xl font-medium text-primary">{heading ?? t('shop:addresses')}</h3>
        <p className="text-primary/60">{description ?? t('shop:select-addresses-intro')}</p>
      </div>
      <AddressesModal setAddress={setAddress} />
    </div>
  )
}

const AddressesModal: React.FC<Props> = ({ setAddress }) => {
  const [open, setOpen] = useState(false)
  const { addresses } = useAddresses()
  const t = useTranslations()

  const closeModal = () => setOpen(false)

  if (!addresses || addresses.length === 0) {
    return <p className="text-primary/70">{t('shop:no-addresses-add')}</p>
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outline">
        {t('shop:select-address')}
      </Button>

      <div
        aria-hidden={!open}
        className={cn(
          'fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 transition-opacity duration-300',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={closeModal}
      >
        <div
          className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-lg border border-border bg-base p-6"
          onClick={(event) => event.stopPropagation()}
        >
          <h2 className="mb-6 text-lg font-medium text-primary">{t('shop:select-address')}</h2>

          <div className="flex flex-col gap-12">
            <ul className="flex flex-col gap-8">
              {addresses.map((address) => (
                <li className="border-b border-border pb-8 last:border-none" key={address.id}>
                  <AddressItem
                    address={address}
                    beforeActions={
                      <Button
                        onClick={(event) => {
                          event.preventDefault()
                          setAddress(address)
                          closeModal()
                        }}
                      >
                        {t('shop:select')}
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>

            <CreateAddressModal />
          </div>
        </div>
      </div>
    </>
  )
}
