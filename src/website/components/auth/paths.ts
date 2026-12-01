export const LOGIN_PATH = '/login'
export const CREATE_ACCOUNT_PATH = '/create-account'
export const FORGOT_PASSWORD_PATH = '/forgot-password'
export const RESET_PASSWORD_PATH = '/reset-password'
export const LOGOUT_PATH = '/logout'
export const ACCOUNT_PATH = '/account'

// Only same-site paths are valid redirect targets. `//host` and `/\host` send the user to another site.
const isSameSitePath = (value: string): boolean =>
  value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')

export const toSafeRedirectPath = (value: string | null | undefined, fallback: string): string =>
  value && isSameSitePath(value) ? value : fallback

export const withRedirect = (path: string, redirectPath: string | null | undefined): string => {
  const safeRedirectPath = toSafeRedirectPath(redirectPath, '')
  if (!safeRedirectPath) return path

  return `${path}?${new URLSearchParams({ redirect: safeRedirectPath }).toString()}`
}
