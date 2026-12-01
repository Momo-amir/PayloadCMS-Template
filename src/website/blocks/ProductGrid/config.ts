import { ComponentBlock } from '@/website/types/ComponentBlock'
import { ProductGrid as ProductGridBlockComponent } from './Component'

export const ProductGridBlock: ComponentBlock = {
  slug: 'productGridBlock',
  dbName: 'productGrid',
  component: ProductGridBlockComponent,
  imageURL: '/assets/block-icons/card-grid.svg',
  interfaceName: 'ProductGridBlock',
  showOnPage: true,
  labels: {
    singular: { en: 'Product Grid', da: 'Produktgitter' },
    plural: { en: 'Product Grids', da: 'Produktgitre' },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', da: 'Titel' },
    },
  ],
}
