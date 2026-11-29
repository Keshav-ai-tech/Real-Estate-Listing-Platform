import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCurrencyInfo,
  convertAmount,
  convertToUSD,
  formatPriceValue,
  formatPriceCompactValue
} from '../../src/utils/currency.js';

describe('Currency Utility - Unit Tests (TDD)', () => {
  test('should return supported currency info for valid and fallback for unknown code', () => {
    const usd = getCurrencyInfo('USD');
    assert.equal(usd.code, 'USD');
    assert.equal(usd.rate, 1.0);

    const inr = getCurrencyInfo('INR');
    assert.equal(inr.code, 'INR');
    assert.equal(inr.symbol, '₹');

    // Fallback to USD on unknown code
    const unknown = getCurrencyInfo('XYZ');
    assert.equal(unknown.code, 'USD');
  });

  test('should handle edge boundaries for convertAmount (null, undefined, NaN, 0, negatives)', () => {
    assert.equal(convertAmount(null), 0);
    assert.equal(convertAmount(undefined), 0);
    assert.equal(convertAmount(NaN), 0);
    assert.equal(convertAmount(0), 0);
    assert.equal(convertAmount(100, 'USD'), 100);
    assert.equal(convertAmount(100, 'INR'), 8350);
    assert.equal(convertAmount(-50, 'USD'), -50);
  });

  test('should handle convertToUSD inverse conversion correctly', () => {
    assert.equal(convertToUSD(null), 0);
    assert.equal(convertToUSD(undefined), 0);
    assert.equal(convertToUSD(8350, 'INR'), 100);
  });

  test('should format price value correctly for sale and rent', () => {
    // Null / Undefined boundary
    assert.equal(formatPriceValue(null, 'sale', 'USD'), '$0');
    assert.equal(formatPriceValue(undefined, 'sale', 'INR'), '₹0');

    // Sale formatting
    const formattedSale = formatPriceValue(1000, 'sale', 'USD');
    assert.match(formattedSale, /\$1,000/);

    // Rent formatting
    const formattedRent = formatPriceValue(1500, 'rent', 'USD');
    assert.match(formattedRent, /\/mo/);
  });

  test('should format compact price correctly (Crores and Lakhs for INR, Millions for USD)', () => {
    // INR Crores (10,000,000 INR = ~119,760.48 USD)
    const usdForOneCr = 10000000 / 83.5;
    const compactCr = formatPriceCompactValue(usdForOneCr, 'INR');
    assert.equal(compactCr, '₹1 Cr');

    // INR Lakhs (100,000 INR = ~1197.60 USD)
    const usdForOneL = 100000 / 83.5;
    const compactL = formatPriceCompactValue(usdForOneL, 'INR');
    assert.equal(compactL, '₹1 L');

    // USD Millions
    const compactM = formatPriceCompactValue(1000000, 'USD');
    assert.equal(compactM, '$1M');

    // USD Thousands
    const compactK = formatPriceCompactValue(50000, 'USD');
    assert.equal(compactK, '$50k');
  });
});

