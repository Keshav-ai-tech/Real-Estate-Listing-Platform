import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import {
  SUPPORTED_CURRENCIES,
  getCurrencyInfo,
  convertAmount,
  convertToUSD,
  formatPriceValue,
  formatPriceCompactValue
} from '../utils/currency';

export { SUPPORTED_CURRENCIES, getCurrencyInfo };

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    try {
      const saved = localStorage.getItem('estate_currency');
      return saved && SUPPORTED_CURRENCIES[saved] ? saved : 'USD';
    } catch {
      return 'USD';
    }
  });

  const setCurrency = useCallback((code) => {
    if (SUPPORTED_CURRENCIES[code]) {
      setCurrencyState(code);
      try {
        localStorage.setItem('estate_currency', code);
      } catch (err) {
        console.warn('Failed to save currency to localStorage:', err);
      }
    }
  }, []);

  const currencyInfo = useMemo(() => {
    return getCurrencyInfo(currency);
  }, [currency]);

  // Convert USD price to current currency numeric value
  const convertPrice = useCallback((amountInUSD) => {
    return convertAmount(amountInUSD, currency);
  }, [currency]);

  // Convert current currency numeric value back to USD
  const toUSD = useCallback((amountInCurrency) => {
    return convertToUSD(amountInCurrency, currency);
  }, [currency]);

  // Format price in full readable currency style (e.g. ₹1,03,95,750 or $12,450,000)
  const formatPrice = useCallback((amountInUSD, type = 'sale') => {
    return formatPriceValue(amountInUSD, type, currency);
  }, [currency]);

  // Format compact price for map markers, badges, sliders (e.g. ₹12.5 Cr, ₹25 L, $12.5M)
  const formatPriceCompact = useCallback((amountInUSD) => {
    return formatPriceCompactValue(amountInUSD, currency);
  }, [currency]);

  const value = useMemo(() => ({
    currency,
    setCurrency,
    currencyInfo,
    supportedCurrencies: SUPPORTED_CURRENCIES,
    convertPrice,
    convertToUSD: toUSD,
    formatPrice,
    formatPriceCompact
  }), [currency, setCurrency, currencyInfo, convertPrice, toUSD, formatPrice, formatPriceCompact]);

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    // Graceful fallback if called outside CurrencyProvider
    const defaultInfo = SUPPORTED_CURRENCIES.USD;
    return {
      currency: 'USD',
      setCurrency: () => {},
      currencyInfo: defaultInfo,
      supportedCurrencies: SUPPORTED_CURRENCIES,
      convertPrice: (p) => Number(p || 0),
      convertToUSD: (p) => Number(p || 0),
      formatPrice: (p, type = 'sale') => formatPriceValue(p, type, 'USD'),
      formatPriceCompact: (p) => formatPriceCompactValue(p, 'USD')
    };
  }
  return context;
}
