import React from 'react'

import { ShopProvider } from './Ecommerce/ShopProvider'

type FeatureProvider = React.FC<{ children: React.ReactNode }>

// Optional features register their providers here, so the scaffolder can remove one by its entry.
const featureProviders: FeatureProvider[] = [ShopProvider]

export const FeatureProviders: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  featureProviders.reduceRight<React.ReactNode>(
    (wrapped, Provider) => <Provider>{wrapped}</Provider>,
    children,
  )
