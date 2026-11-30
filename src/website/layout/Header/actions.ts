import type React from 'react'

import type { Header } from '@/payload-types'
import { HeaderCart } from '@site/components/commerce/Cart/HeaderCart.client'

export type HeaderAction = React.FC<{ data: Header }>

// Optional features add their header buttons here, so the scaffolder can remove one by its entry.
export const headerActions: HeaderAction[] = [HeaderCart]
