import { describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'
import { canViewDocument } from '@/cms/visibility/canViewDocument'

const userWithRoles = (roles: User['roles']) => ({ id: 1, roles }) as User
const customer = userWithRoles(['customer'])

describe('canViewDocument', () => {
  it('lets everyone read a public document', () => {
    expect(canViewDocument({ contentAccess: 'everyone' }, { user: null })).toBe(true)
    expect(canViewDocument({}, { user: null })).toBe(true)
    expect(canViewDocument(null, { user: null })).toBe(true)
  })

  it('closes a login-required document for a guest', () => {
    expect(canViewDocument({ contentAccess: 'loggedIn' }, { user: null })).toBe(false)
  })

  it('opens a login-required document for a customer', () => {
    expect(canViewDocument({ contentAccess: 'loggedIn' }, { user: customer })).toBe(true)
  })

  it('opens every document for an editor', () => {
    const editor = userWithRoles(['editor'])
    expect(canViewDocument({ contentAccess: 'removedAudience' }, { user: editor })).toBe(true)
  })

  it('closes a document whose audience does not exist', () => {
    expect(canViewDocument({ contentAccess: 'removedAudience' }, { user: customer })).toBe(false)
    expect(canViewDocument({ contentAccess: 'loggedOut' }, { user: null })).toBe(false)
  })
})
