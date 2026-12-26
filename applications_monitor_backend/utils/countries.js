// Client regions, and the Gulf currencies that each map to one country.
export const GULF_COUNTRY_BY_CURRENCY = {
  AED: 'UAE',
  SAR: 'Saudi Arabia',
  QAR: 'Qatar',
  KWD: 'Kuwait',
  BHD: 'Bahrain',
  OMR: 'Oman',
};
export const GULF_CURRENCIES = Object.keys(GULF_COUNTRY_BY_CURRENCY);
export const CLIENT_COUNTRIES = ['USA', 'Canada', 'UK', 'Australia', 'Europe', ...Object.values(GULF_COUNTRY_BY_CURRENCY)];
