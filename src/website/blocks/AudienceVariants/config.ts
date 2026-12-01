import type { Field } from 'payload'

import { audienceField } from '@/cms/visibility/audienceField'
import { ComponentBlock } from '@/website/types/ComponentBlock'
import { AccordionBlock } from '../Accordion/config'
import { ArchiveBlock } from '../Archive/config'
import { CallToActionBlock } from '../CallToAction/config'
import { CardBlock } from '../Card/config'
import { CardCarouselBlock } from '../CardCarousel/config'
import { ContentBlock } from '../Content/config'
import { EmbedBlock } from '../Embed/config'
import { FormBlock } from '../Form/config'
import { MediaBlock } from '../Media/config'
import { MediaGalleryBlock } from '../MediaGallery/config'
import { PriceCardsBlock } from '../PriceCards/config'
import { PromoStripBlock } from '../PromoStrip/config'
import { TwoColumnBlock } from '../TwoColumn/config'
import { AudienceVariants as AudienceVariantsBlockComponent } from './Component'

const contentField: Field = {
  name: 'content',
  type: 'blocks',
  label: { en: 'Content', da: 'Indhold' },
  blocks: [
    AccordionBlock,
    ArchiveBlock,
    CallToActionBlock,
    CardBlock,
    CardCarouselBlock,
    ContentBlock,
    EmbedBlock,
    FormBlock,
    MediaBlock,
    MediaGalleryBlock,
    PriceCardsBlock,
    PromoStripBlock,
    TwoColumnBlock,
  ],
}

export const AudienceVariantsBlock: ComponentBlock = {
  slug: 'audienceVariantsBlock',
  dbName: 'audVariants',
  component: AudienceVariantsBlockComponent,
  imageURL: '/assets/block-icons/audience-variants.svg',
  interfaceName: 'AudienceVariantsBlock',
  showOnPage: true,
  labels: {
    singular: { en: 'Audience Variants', da: 'Målgruppevarianter' },
    plural: { en: 'Audience Variants', da: 'Målgruppevarianter' },
  },
  fields: [
    {
      name: 'variants',
      type: 'array',
      label: { en: 'Variants', da: 'Varianter' },
      labels: {
        singular: { en: 'Variant', da: 'Variant' },
        plural: { en: 'Variants', da: 'Varianter' },
      },
      admin: {
        description: {
          en: 'The visitor sees one variant. A variant for a specific audience wins over "Everyone".',
          da: 'Den besøgende ser én variant. En variant til en bestemt målgruppe går forud for "Alle".',
        },
      },
      fields: [audienceField, contentField],
    },
  ],
}
