'use client'

import React, { useEffect } from 'react'

import { cn } from '@/cms/utilities/ui'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
}

export const Modal: React.FC<Props> = ({ open, onClose, title, description, children }) => {
  useEffect(() => {
    if (!open) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', closeOnEscape)

    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open, onClose])

  return (
    <div
      aria-hidden={!open}
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 transition-opacity duration-300',
        open ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
      onClick={onClose}
    >
      <div
        aria-label={title}
        aria-modal="true"
        className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-lg border border-border bg-base p-6"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="mb-6">
          <h2 className="text-lg font-medium text-primary">{title}</h2>
          {description && <p className="text-sm text-primary/60">{description}</p>}
        </div>

        {children}
      </div>
    </div>
  )
}
