import { Suspense } from 'react'

import type { Props } from './Component.client'

import { RenderParamsComponent } from './Component.client'

export const RenderParams: React.FC<Props> = (props) => {
  return (
    <Suspense fallback={null}>
      <RenderParamsComponent {...props} />
    </Suspense>
  )
}
