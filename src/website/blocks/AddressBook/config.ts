import { ComponentBlock } from '@/website/types/ComponentBlock'
import { AddressBook } from './Component.client'

export const AddressBookBlock: ComponentBlock = {
  slug: 'addressBookBlock',
  component: AddressBook,
  imageURL: '/assets/block-icons/address-book.svg',
  interfaceName: 'AddressBookBlock',
  showOnPage: true,
  labels: {
    singular: { en: 'Address Book', da: 'Adressebog' },
    plural: { en: 'Address Books', da: 'Adressebøger' },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', da: 'Titel' },
    },
  ],
}
