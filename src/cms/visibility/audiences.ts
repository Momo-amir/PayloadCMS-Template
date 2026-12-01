import type { User } from '@/payload-types'

export type Viewer = { user?: User | null }

export type Audience = {
  value: string
  label: { en: string; da: string }
  includes: (viewer: Viewer) => boolean
}

const everyone: Audience = {
  value: 'everyone',
  label: { en: 'Everyone', da: 'Alle' },
  includes: () => true,
}

const loggedOut: Audience = {
  value: 'loggedOut',
  label: { en: 'Logged-out visitors only', da: 'Kun ikke-loggede besøgende' },
  includes: ({ user }) => !user,
}

const loggedIn: Audience = {
  value: 'loggedIn',
  label: { en: 'Logged-in users only', da: 'Kun loggede brugere' },
  includes: ({ user }) => Boolean(user),
}

export const DEFAULT_AUDIENCE = everyone.value

// A project adds an audience here, for example subscribers. The variant block uses this list.
export const audiences: Audience[] = [everyone, loggedOut, loggedIn]

// The audiences that a whole page or post can require. A project adds its audiences here too.
export const documentAudiences: Audience[] = [everyone, loggedIn]
