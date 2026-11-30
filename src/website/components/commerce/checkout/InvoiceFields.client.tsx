'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import { FormItem } from '@site/components/commerce/forms/FormItem'
import { Input } from '@site/components/elements/input'
import { Label } from '@site/components/elements/label'

export type InvoiceDetails = {
  companyName: string
  cvr: string
  ean: string
  reference: string
}

type Props = {
  disabled: boolean
  onChange: (value: InvoiceDetails) => void
  value: InvoiceDetails
}

const fields: {
  name: keyof InvoiceDetails
  labelKey:
    'shop:invoice-company-name' | 'shop:invoice-cvr' | 'shop:invoice-ean' | 'shop:invoice-reference'
  required: boolean
  inputMode?: 'numeric'
}[] = [
  { name: 'companyName', labelKey: 'shop:invoice-company-name', required: true },
  { name: 'cvr', labelKey: 'shop:invoice-cvr', required: true, inputMode: 'numeric' },
  { name: 'ean', labelKey: 'shop:invoice-ean', required: false, inputMode: 'numeric' },
  { name: 'reference', labelKey: 'shop:invoice-reference', required: false },
]

export const InvoiceFields: React.FC<Props> = ({ disabled, onChange, value }) => {
  const t = useTranslations()

  return (
    <div className="grid gap-4 rounded-lg bg-surface p-4 text-primary md:grid-cols-2">
      {fields.map((field) => (
        <FormItem key={field.name}>
          <Label htmlFor={`invoice-${field.name}`}>
            {t(field.labelKey)}
            {field.required && ' *'}
          </Label>
          <Input
            disabled={disabled}
            id={`invoice-${field.name}`}
            inputMode={field.inputMode}
            onChange={(event) => onChange({ ...value, [field.name]: event.target.value })}
            required={field.required}
            value={value[field.name]}
          />
        </FormItem>
      ))}
    </div>
  )
}
