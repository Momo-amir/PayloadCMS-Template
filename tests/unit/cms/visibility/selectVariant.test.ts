import { describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'
import { selectVariant } from '@/cms/visibility/selectVariant'

const customer = { id: 1, roles: ['customer'] } as User
const forEveryone = { audience: 'everyone', id: 'everyone' }
const forMembers = { audience: 'loggedIn', id: 'members' }
const forGuests = { audience: 'loggedOut', id: 'guests' }

describe('selectVariant', () => {
  it('returns the variant for the audience of the viewer', () => {
    const variants = [forMembers, forGuests]
    expect(selectVariant(variants, { user: customer })).toBe(forMembers)
    expect(selectVariant(variants, { user: null })).toBe(forGuests)
  })

  it('prefers a specific audience over "everyone", whatever the order is', () => {
    expect(selectVariant([forEveryone, forMembers], { user: customer })).toBe(forMembers)
    expect(selectVariant([forMembers, forEveryone], { user: customer })).toBe(forMembers)
  })

  it('falls back to the "everyone" variant', () => {
    expect(selectVariant([forEveryone, forMembers], { user: null })).toBe(forEveryone)
  })

  it('returns nothing when no variant matches', () => {
    expect(selectVariant([forMembers], { user: null })).toBeUndefined()
    expect(selectVariant(undefined, { user: null })).toBeUndefined()
  })

  it('ignores a variant whose audience does not exist', () => {
    const removed = { audience: 'removedAudience', id: 'removed' }
    expect(selectVariant([removed], { user: customer })).toBeUndefined()
  })

  it('uses the first variant when two specific variants match', () => {
    const second = { audience: 'loggedIn', id: 'second' }
    expect(selectVariant([forMembers, second], { user: customer })).toBe(forMembers)
  })
})
