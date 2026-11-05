export const SUPPORTED_CURRENCIES = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    rate: 1.0,
    locale: 'en-US',
    flag: '🇺🇸'
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    rate: 83.5,
    locale: 'en-IN',
    flag: '🇮🇳'
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    rate: 0.92,
    locale: 'de-DE',
    flag: '🇪🇺'
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    rate: 0.79,
    locale: 'en-GB',
    flag: '🇬🇧'
  },
  AED: {
    code: 'AED',
    symbol: 'AED',
    name: 'UAE Dirham',
    rate: 3.67,
    locale: 'en-AE',
    flag: '🇦🇪'
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    name: 'Canadian Dollar',
    rate: 1.36,
    locale: 'en-CA',
    flag: '🇨🇦'
  },
  AUD: {
    code: 'AUD',
    symbol: 'AU$',
    name: 'Australian Dollar',
    rate: 1.52,
    locale: 'en-AU',
    flag: '🇦🇺'
  }
};

export function getCurrencyInfo(code) {
  return SUPPORTED_CURRENCIES[code] || SUPPORTED_CURRENCIES.USD;
}

export function convertAmount(amountInUSD, currencyCode = 'USD') {
  if (amountInUSD === undefined || amountInUSD === null || isNaN(amountInUSD)) return 0;
  const cur = getCurrencyInfo(currencyCode);
  return Number(amountInUSD) * cur.rate;
}

export function convertToUSD(amountInCurrency, currencyCode = 'USD') {
  if (amountInCurrency === undefined || amountInCurrency === null || isNaN(amountInCurrency)) return 0;
  const cur = getCurrencyInfo(currencyCode);
  return Number(amountInCurrency) / cur.rate;
}

export function formatPriceValue(amountInUSD, type = 'sale', currencyCode = 'USD') {
  if (amountInUSD === undefined || amountInUSD === null || isNaN(amountInUSD)) {
    const cur = getCurrencyInfo(currencyCode);
    return `${cur.symbol}0`;
  }

  const cur = getCurrencyInfo(currencyCode);
  const converted = Math.round(Number(amountInUSD) * cur.rate);

  let formatted;
  try {
    formatted = new Intl.NumberFormat(cur.locale, {
      style: 'currency',
      currency: cur.code,
      maximumFractionDigits: 0
    }).format(converted);
  } catch {
    formatted = `${cur.symbol}${converted.toLocaleString()}`;
  }

  return type === 'rent' ? `${formatted}/mo` : formatted;
}

export function formatPriceCompactValue(amountInUSD, currencyCode = 'USD') {
  if (amountInUSD === undefined || amountInUSD === null || isNaN(amountInUSD)) {
    const cur = getCurrencyInfo(currencyCode);
    return `${cur.symbol}0`;
  }

  const cur = getCurrencyInfo(currencyCode);
  const val = Number(amountInUSD) * cur.rate;
  const sym = cur.symbol;

  if (cur.code === 'INR') {
    // 1 Crore = 10,000,000
    if (val >= 10000000) {
      const cr = val / 10000000;
      return `${sym}${cr % 1 === 0 ? cr : cr.toFixed(2)} Cr`;
    }
    // 1 Lakh = 100,000
    if (val >= 100000) {
      const l = val / 100000;
      return `${sym}${l % 1 === 0 ? l : l.toFixed(1)} L`;
    }
    if (val >= 1000) {
      const k = val / 1000;
      return `${sym}${k % 1 === 0 ? k : k.toFixed(0)}k`;
    }
    return `${sym}${Math.round(val)}`;
  }

  // Default compact formatting for USD, EUR, GBP, AED, CAD, AUD
  if (val >= 1000000) {
    const m = val / 1000000;
    return `${sym}${m % 1 === 0 ? m : m.toFixed(1)}M`;
  }
  if (val >= 1000) {
    const k = val / 1000;
    return `${sym}${k % 1 === 0 ? k : k.toFixed(0)}k`;
  }
  return `${sym}${Math.round(val)}`;
}

