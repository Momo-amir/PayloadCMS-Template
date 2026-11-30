import type { CurrenciesConfig, Currency } from '@payloadcms/plugin-ecommerce/types'

export const DKK: Currency = {
  code: 'DKK',
  decimals: 2,
  label: 'Danske kroner',
  symbol: 'kr.',
  symbolDisplay: 'symbol',
}

export const currenciesConfig: CurrenciesConfig = {
  defaultCurrency: 'DKK',
  supportedCurrencies: [DKK],
}
