'use client'
import type { Address } from '@/payload-types'
import type { DefaultDocumentIDType } from 'payload'

import React, { useState } from 'react'
import { useTranslations } from 'next-intl'

import { cn } from '@/cms/utilities/ui'
import { AddressForm } from '@site/components/commerce/forms/AddressForm/index.client'
import { Button } from '@site/components/elements/button'

type Props = {
  addressID?: DefaultDocumentIDType
  buttonText?: string
  callback?: (address: Partial<Address>) => void
  disabled?: boolean
  initialData?: Partial<Omit<Address, 'country'>> & { country?: string }
  modalTitle?: string
  skipSubmission?: boolean
}

export const CreateAddressModal: React.FC<Props> = ({
  addressID,
  buttonText,
  callback,
  disabled,
  initialData,
  modalTitle,
  skipSubmission,
}) => {
  const [open, setOpen] = useState(false)
  const t = useTranslations()

  const closeModal = () => setOpen(false)

  const handleCallback = (data: Partial<Address>) => {
    closeModal()

    if (callback) {
      callback(data)
    }
  }

  return (
    <>
      <Button disabled={disabled} onClick={() => setOpen(true)} variant="outline">
        {buttonText ?? t('shop:add-address')}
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
          <div className="mb-6">
            <h2 className="text-lg font-medium text-primary">
              {modalTitle ?? t('shop:add-address')}
            </h2>
            <p className="text-sm text-primary/60">{t('shop:address-account-note')}</p>
          </div>

          <AddressForm
            addressID={addressID}
            callback={handleCallback}
            initialData={initialData}
            skipSubmission={skipSubmission}
          />
        </div>
      </div>
    </>
  )
}
