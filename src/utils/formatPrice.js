import { formatPriceValue } from './currency';

export default function formatPrice(price, type = 'sale', currencyCode = null) {
  let code = currencyCode;
  if (!code && typeof window !== 'undefined' && window.localStorage) {
    try {
      code = localStorage.getItem('estate_currency');
    } catch {
      code = 'USD';
    }
  }
  return formatPriceValue(price, type, code || 'USD');
}
