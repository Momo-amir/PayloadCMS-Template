import { ComponentBlock } from '@/website/types/ComponentBlock'
import { OrderHistory } from './Component'

export const OrderHistoryBlock: ComponentBlock = {
  slug: 'orderHistoryBlock',
  component: OrderHistory,
  imageURL: '/assets/block-icons/order-history.svg',
  interfaceName: 'OrderHistoryBlock',
  showOnPage: true,
  labels: {
    singular: { en: 'Order History', da: 'Ordrehistorik' },
    plural: { en: 'Order Histories', da: 'Ordrehistorikker' },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', da: 'Titel' },
    },
  ],
}
