export const titleLabelKeys = {
  'Mr.': 'shop:address-title-mr',
  'Mrs.': 'shop:address-title-mrs',
  'Ms.': 'shop:address-title-ms',
  'Dr.': 'shop:address-title-dr',
  'Prof.': 'shop:address-title-prof',
  'Mx.': 'shop:address-title-mx',
  Other: 'shop:address-title-other',
} as const

export type AddressTitle = keyof typeof titleLabelKeys

export const titles = Object.keys(titleLabelKeys) as AddressTitle[]

export const isAddressTitle = (value: string): value is AddressTitle => value in titleLabelKeys
