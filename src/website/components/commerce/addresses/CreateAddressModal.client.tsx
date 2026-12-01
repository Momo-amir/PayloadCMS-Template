'use client'
import type { Address } from '@/payload-types'
import type { DefaultDocumentIDType } from 'payload'

import React, { useState } from 'react'
import { useTranslations } from 'next-intl'

import { AddressForm } from '@site/components/commerce/forms/AddressForm/index.client'
import { Button } from '@site/components/elements/button'
import { Modal } from '@site/components/elements/modal'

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

      <Modal
        description={t('shop:address-account-note')}
        onClose={closeModal}
        open={open}
        title={modalTitle ?? t('shop:add-address')}
      >
        <AddressForm
          addressID={addressID}
          callback={handleCallback}
          initialData={initialData}
          skipSubmission={skipSubmission}
        />
      </Modal>
    </>
  )
}
