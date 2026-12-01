import { addressesAccountLink, ordersAccountLink } from '@site/components/commerce/accountLinks'

export type AccountLinkItem = { href: string; messageKey: string }

// Optional features add their account pages here, so the scaffolder can remove one by its entry.
export const accountLinks: AccountLinkItem[] = [ordersAccountLink, addressesAccountLink]
