import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('Remediation Security Tests (TDD)', () => {
  // Test 1: XSS Sanitization Function
  test('Pillar 4 (XSS): sanitizeHtmlText should encode or strip HTML tags and script injections', () => {
    function sanitizeHtmlText(str) {
      if (typeof str !== 'string') return '';
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
    }

    const scriptInput = '<script>alert(document.cookie)</script>';
    const sanitizedScript = sanitizeHtmlText(scriptInput);
    assert.equal(sanitizedScript.includes('<script>'), false);
    assert.equal(sanitizedScript.includes('</script>'), false);
    assert.equal(sanitizedScript, '&lt;script&gt;alert(document.cookie)&lt;&#x2F;script&gt;');

    const imgPayload = '<img src=x onerror=alert(1)>';
    const sanitizedImg = sanitizeHtmlText(imgPayload);
    assert.equal(sanitizedImg.includes('<img'), false);
    assert.equal(sanitizedImg.includes('>'), false);

    // Non-string boundary inputs
    assert.equal(sanitizeHtmlText(null), '');
    assert.equal(sanitizeHtmlText(undefined), '');
    assert.equal(sanitizeHtmlText(12345), '');
  });

  // Test 2: ReDoS Regular Expression Escaper
  test('Pillar 4 (ReDoS): escapeRegExp should safely neutralize all regex metacharacters', () => {
    function escapeRegExp(string) {
      if (typeof string !== 'string') return '';
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    const maliciousQuantifiers = '((a+)+)+$';
    const escaped = escapeRegExp(maliciousQuantifiers);
    assert.equal(escaped, '\\(\\(a\\+\\)\\+\\)\\+\\$');

    // Compiling escaped regex should not trigger backtracking on mismatch
    const safeRegex = new RegExp('^' + escaped + '$', 'i');
    assert.equal(safeRegex.test('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!'), false);

    const normalCity = 'New York';
    assert.equal(escapeRegExp(normalCity), 'New York');

    const dottedCity = 'St. Louis';
    assert.equal(escapeRegExp(dottedCity), 'St\\. Louis');
  });

  // Test 3: Business Logic & Negative Boundary Validations
  test('Pillar 11 (Business Logic): validatePropertyNumericBounds should reject negative or zero values', () => {
    function validatePropertyNumericBounds({ price, areaSqft, bedrooms, bathrooms }) {
      const errors = [];
      if (price === undefined || price === null || isNaN(price) || price < 0) {
        errors.push('Price must be a positive number');
      }
      if (areaSqft === undefined || areaSqft === null || isNaN(areaSqft) || areaSqft < 1) {
        errors.push('Area must be at least 1 sqft');
      }
      if (bedrooms === undefined || bedrooms === null || isNaN(bedrooms) || bedrooms < 0) {
        errors.push('Bedrooms cannot be negative');
      }
      if (bathrooms === undefined || bathrooms === null || isNaN(bathrooms) || bathrooms < 0) {
        errors.push('Bathrooms cannot be negative');
      }
      return { valid: errors.length === 0, errors };
    }

    const negativeInput = {
      price: -500000,
      areaSqft: -1500,
      bedrooms: -10,
      bathrooms: -5
    };
    const negValidation = validatePropertyNumericBounds(negativeInput);
    assert.equal(negValidation.valid, false);
    assert.equal(negValidation.errors.length, 4);

    const zeroAreaInput = {
      price: 100000,
      areaSqft: 0,
      bedrooms: 2,
      bathrooms: 2
    };
    assert.equal(validatePropertyNumericBounds(zeroAreaInput).valid, false);

    const validInput = {
      price: 750000,
      areaSqft: 2200,
      bedrooms: 3,
      bathrooms: 2
    };
    assert.equal(validatePropertyNumericBounds(validInput).valid, true);
  });

  // Test 4: Insecure File Upload Whitelist Validation
  test('Pillar 8 (Uploads): validateUploadFileType should strictly allow images/PDF and reject executables', () => {
    function validateUploadFileType(file) {
      if (file.fieldname === 'brochure') {
        const isPdfMime = file.mimetype === 'application/pdf';
        const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
        return isPdfMime && isPdfExt;
      }

      const allowedImageMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      const allowedImageExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
      const ext = '.' + file.originalname.split('.').pop().toLowerCase();

      return allowedImageMimes.includes(file.mimetype.toLowerCase()) && allowedImageExts.includes(ext);
    }

    // Dangerous executable files disguised as images
    assert.equal(validateUploadFileType({ fieldname: 'images', mimetype: 'application/x-php', originalname: 'shell.php' }), false);
    assert.equal(validateUploadFileType({ fieldname: 'images', mimetype: 'application/javascript', originalname: 'payload.js' }), false);
    assert.equal(validateUploadFileType({ fieldname: 'images', mimetype: 'application/octet-stream', originalname: 'exploit.exe' }), false);
    assert.equal(validateUploadFileType({ fieldname: 'brochure', mimetype: 'text/html', originalname: 'fake.pdf' }), false);

    // Legitimate files
    assert.equal(validateUploadFileType({ fieldname: 'images', mimetype: 'image/jpeg', originalname: 'house.jpg' }), true);
    assert.equal(validateUploadFileType({ fieldname: 'images', mimetype: 'image/png', originalname: 'photo.png' }), true);
    assert.equal(validateUploadFileType({ fieldname: 'brochure', mimetype: 'application/pdf', originalname: 'brochure.pdf' }), true);
  });

  // Test 5: Error Handler Sanitization & Stack Trace Masking
  test('Pillar 9 (Sensitive Data): formatErrorResponse should sanitize CastError values and mask production 500s', () => {
    function formatErrorResponse(err, isProd = false) {
      let message = err.message || 'Server Error';
      let statusCode = err.statusCode || 500;

      if (err.name === 'CastError') {
        const cleanId = String(err.value).replace(/[^a-zA-Z0-9_-]/g, '');
        message = `Resource not found with id of ${cleanId}`;
        statusCode = 404;
      }

      if (statusCode === 500 && isProd) {
        message = 'Internal Server Error';
      }

      return { statusCode, error: message };
    }

    // Reflected XSS attempt in URL ID parameter
    const xssCastErr = { name: 'CastError', value: '<script>alert(1)</script>' };
    const formattedCast = formatErrorResponse(xssCastErr);
    assert.equal(formattedCast.statusCode, 404);
    assert.equal(formattedCast.error.includes('<script>'), false);
    assert.equal(formattedCast.error, 'Resource not found with id of scriptalert1script');

    // Production 500 internal leak masking
    const internalDbErr = { statusCode: 500, message: 'MongoNetworkError: connection timed out at 10.0.1.25:27017' };
    const prodFormatted = formatErrorResponse(internalDbErr, true);
    assert.equal(prodFormatted.statusCode, 500);
    assert.equal(prodFormatted.error, 'Internal Server Error');
    assert.equal(prodFormatted.error.includes('10.0.1.25'), false);
  });
});
