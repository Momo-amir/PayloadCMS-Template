import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminFieldLevel } from '../../access/isAdmin'
import { isAdminOrSelf } from '../../access/isAdminOrSelf'
import { canEditUserRoles } from '../../access/canEditUserRoles'
import { ensureFirstUserIsAdmin } from '../../access/ensureFirstUserIsAdmin'
import { generateResetPasswordEmail } from './generateResetPasswordEmail'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: { en: 'User', da: 'Bruger' },
    plural: { en: 'Users', da: 'Brugere' },
  },
  auth: {
    depth: 0,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
    forgotPassword: {
      generateEmailHTML: generateResetPasswordEmail,
    },
  },
  admin: {
    useAsTitle: 'name',
  },
  access: {
    create: () => true,
    // Read: admins + editors can read all; others only themselves.
    read: ({ req }) => {
      if (!req.user) return false
      const roles = req.user.roles || []
      if (roles.includes('admin') || roles.includes('editor')) return true
      return { id: { equals: req.user.id } }
    },
    // Update: admins any; everyone else only themselves.
    update: isAdminOrSelf,
    // Delete: only admins (they may delete themselves if desired).
    delete: isAdmin,
    // Unlock (after failed-login lockout): admins only.
    unlock: isAdmin,
    // Admin UI visibility for this collection (and effectively ability to use the admin panel navigation).
    admin: ({ req }) => {
      const roles = req.user?.roles || []
      return roles.includes('admin') || roles.includes('editor')
    },
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },

    {
      name: 'roles',
      saveToJWT: true,
      type: 'select',
      hasMany: true,
      defaultValue: ['customer'],
      admin: {
        description: 'User roles. Only admins can edit roles (not their own).',
      },
      access: {
        create: isAdminFieldLevel, // admins setting roles on manual creation
        update: ({ req, doc }) => canEditUserRoles({ req, doc }),
      },
      hooks: {
        beforeChange: [ensureFirstUserIsAdmin],
      },
      options: [
        {
          label: 'Admin',
          value: 'admin',
        },
        {
          label: 'Editor',
          value: 'editor',
        },
        {
          label: 'User',
          value: 'user',
        },
        {
          label: 'Customer',
          value: 'customer',
        },
      ],
    },
  ],
}
