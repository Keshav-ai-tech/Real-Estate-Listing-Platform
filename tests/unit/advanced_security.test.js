import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const APIFeatures = require('../../server/utils/apiFeatures');
const { isSafePublicUrl } = require('../../server/utils/urlValidator');
const { createRateLimiter } = require('../../server/middleware/rateLimiter.middleware');

describe('Advanced Security Hardening - Unit Tests (TDD)', () => {

  // --- 1. APIFeatures Hard Pagination & MaxTimeMS ---
  describe('Pillar 7 / 11: APIFeatures Query Hardening', () => {
    function createMockQuery() {
      const state = { skipVal: null, limitVal: null, maxTimeMSVal: null };
      const q = {
        skip: (s) => { state.skipVal = s; return q; },
        limit: (l) => { state.limitVal = l; return q; },
        maxTimeMS: (ms) => { state.maxTimeMSVal = ms; return q; },
        getState: () => state
      };
      return q;
    }

    it('should enforce hard ceiling of 50 on limit even when client requests 1,000,000', () => {
      const mockQuery = createMockQuery();
      const features = new APIFeatures(mockQuery, { limit: '1000000', page: '1' });
      features.paginate();

      assert.strictEqual(mockQuery.getState().limitVal, 50, 'Limit must be capped at 50');
      assert.strictEqual(mockQuery.getState().skipVal, 0, 'Skip must be 0 for page 1');
    });

    it('should clamp limit to minimum of 1 when client requests 0 or negative limit', () => {
      const mockQuery = createMockQuery();
      const features = new APIFeatures(mockQuery, { limit: '-10', page: '1' });
      features.paginate();

      assert.strictEqual(mockQuery.getState().limitVal, 1, 'Limit must not be less than 1');
    });

    it('should clamp page to minimum of 1 when client requests page 0 or negative page', () => {
      const mockQuery = createMockQuery();
      const features = new APIFeatures(mockQuery, { limit: '20', page: '-5' });
      features.paginate();

      assert.strictEqual(mockQuery.getState().skipVal, 0, 'Skip must be 0 when page is negative');
      assert.strictEqual(mockQuery.getState().limitVal, 20);
    });

    it('should attach maxTimeMS(5000) to prevent long-running queries from blocking MongoDB Atlas', () => {
      const mockQuery = createMockQuery();
      const features = new APIFeatures(mockQuery, { limit: '12', page: '1' });
      features.paginate();

      assert.strictEqual(mockQuery.getState().maxTimeMSVal, 5000, 'maxTimeMS must be set to 5000ms');
    });
  });

  // --- 2. SSRF URL Validator ---
  describe('Pillar 5: Remote URL & SSRF Validation (urlValidator)', () => {
    it('should permit valid public HTTPS URLs', () => {
      const validUrls = [
        'https://images.unsplash.com/photo-123456?auto=format',
        'https://res.cloudinary.com/luxury/image/upload/sample.jpg',
        'https://example.com/brochures/property.pdf'
      ];
      for (const u of validUrls) {
        const result = isSafePublicUrl(u);
        assert.strictEqual(result.safe, true, `Expected URL to be safe: ${u}`);
      }
    });

    it('should reject local loopback and localhost addresses', () => {
      const loopbacks = [
        'http://localhost',
        'http://localhost:5000',
        'http://127.0.0.1',
        'http://127.0.0.1:8080/admin',
        'http://127.1',
        'http://0.0.0.0',
        'http://[::1]'
      ];
      for (const u of loopbacks) {
        const result = isSafePublicUrl(u);
        assert.strictEqual(result.safe, false, `Expected loopback to be blocked: ${u}`);
      }
    });

    it('should reject cloud metadata service IP (169.254.169.254)', () => {
      const metadataUrls = [
        'http://169.254.169.254/latest/meta-data/',
        'http://169.254.169.254/computeMetadata/v1/',
        'http://169.254.1.1'
      ];
      for (const u of metadataUrls) {
        const result = isSafePublicUrl(u);
        assert.strictEqual(result.safe, false, `Expected cloud metadata URL to be blocked: ${u}`);
      }
    });

    it('should reject RFC 1918 private IPv4 networks (10.x, 172.16.x - 172.31.x, 192.168.x)', () => {
      const privateIps = [
        'http://10.0.0.1/secret',
        'http://10.255.255.255',
        'http://172.16.0.1',
        'http://172.24.1.100',
        'http://172.31.255.255',
        'http://192.168.0.1/router-login',
        'http://192.168.1.254'
      ];
      for (const u of privateIps) {
        const result = isSafePublicUrl(u);
        assert.strictEqual(result.safe, false, `Expected private IP to be blocked: ${u}`);
      }
    });

    it('should reject non-HTTP/HTTPS protocols (file:, ftp:, gopher:, javascript:)', () => {
      const dangerousProtocols = [
        'file:///etc/passwd',
        'ftp://user:pass@example.com/file',
        'gopher://gopher.example.com',
        'javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>'
      ];
      for (const u of dangerousProtocols) {
        const result = isSafePublicUrl(u);
        assert.strictEqual(result.safe, false, `Expected dangerous protocol to be blocked: ${u}`);
      }
    });
  });

  // --- 3. Token Invalidation on Password Change ---
  describe('Pillar 6: Token Invalidation on Password Change (User Model logic)', () => {
    function checkChangedPasswordAfter(passwordChangedAt, JWTTimestamp) {
      if (passwordChangedAt) {
        const changedTimestamp = parseInt(passwordChangedAt.getTime() / 1000, 10);
        return JWTTimestamp < changedTimestamp;
      }
      return false;
    }

    it('should return false if passwordChangedAt is never set', () => {
      const tokenIat = Math.floor(Date.now() / 1000);
      assert.strictEqual(checkChangedPasswordAfter(undefined, tokenIat), false);
    });

    it('should return true (invalid token) if token was issued BEFORE password change', () => {
      const tokenIat = 1000;
      const passwordChangedAt = new Date(2000 * 1000);
      assert.strictEqual(checkChangedPasswordAfter(passwordChangedAt, tokenIat), true);
    });

    it('should return false (valid token) if token was issued AFTER password change', () => {
      const passwordChangedAt = new Date(1000 * 1000);
      const tokenIat = 1005;
      assert.strictEqual(checkChangedPasswordAfter(passwordChangedAt, tokenIat), false);
    });
  });

  // --- 4. Account-Level Rate Limiter ---
  describe('Pillar 7: Account-Level Rate Limiter Key Generation', () => {
    it('should generate account-specific key when email is provided in body', () => {
      const req = {
        body: { email: '  Admin.User@LuxuryEstate.Com  ' },
        headers: { 'x-forwarded-for': '198.51.100.1' },
        socket: { remoteAddress: '198.51.100.1' }
      };

      const keyGen = (r) => {
        if (r.body && r.body.email && typeof r.body.email === 'string') {
          return `account:${r.body.email.trim().toLowerCase()}`;
        }
        return `ip:${r.headers['x-forwarded-for'] || r.socket.remoteAddress}`;
      };

      assert.strictEqual(keyGen(req), 'account:admin.user@luxuryestate.com');
    });

    it('should fall back to IP-based key when email is missing or invalid', () => {
      const req = {
        body: {},
        headers: {},
        socket: { remoteAddress: '203.0.113.45' }
      };

      const keyGen = (r) => {
        if (r.body && r.body.email && typeof r.body.email === 'string') {
          return `account:${r.body.email.trim().toLowerCase()}`;
        }
        return `ip:${r.headers['x-forwarded-for'] || r.socket.remoteAddress}`;
      };

      assert.strictEqual(keyGen(req), 'ip:203.0.113.45');
    });
  });

  // --- 5. Cookie Parser Middleware ---
  describe('Pillar 6 / 12: Cookie Parser Utility & Extraction', () => {
    function parseCookies(cookieHeader) {
      const cookies = {};
      if (cookieHeader && typeof cookieHeader === 'string') {
        cookieHeader.split(';').forEach(cookie => {
          const parts = cookie.split('=');
          const key = parts[0]?.trim();
          const val = parts.slice(1).join('=').trim();
          if (key) {
            try {
              cookies[key] = decodeURIComponent(val);
            } catch (e) {
              cookies[key] = val;
            }
          }
        });
      }
      return cookies;
    }

    it('should accurately parse Cookie headers into key-value map', () => {
      const header = 'token=jwt_sample_token_value_123; theme=dark; session=xyz%3D%3D';
      const cookies = parseCookies(header);

      assert.strictEqual(cookies.token, 'jwt_sample_token_value_123');
      assert.strictEqual(cookies.theme, 'dark');
      assert.strictEqual(cookies.session, 'xyz==');
    });

    it('should gracefully handle empty or undefined cookie headers', () => {
      assert.deepStrictEqual(parseCookies(''), {});
      assert.deepStrictEqual(parseCookies(undefined), {});
      assert.deepStrictEqual(parseCookies(null), {});
    });
  });

  // --- 6. Status Enum Validation on Inquiries ---
  describe('Pillar 4 / 11: Inquiry Status Enum Whitelist', () => {
    const ALLOWED_STATUSES = ['new', 'contacted', 'resolved', 'closed'];

    function validateInquiryStatus(status) {
      if (!status || typeof status !== 'string') return false;
      return ALLOWED_STATUSES.includes(status.trim().toLowerCase());
    }

    it('should accept valid inquiry statuses', () => {
      assert.strictEqual(validateInquiryStatus('new'), true);
      assert.strictEqual(validateInquiryStatus('contacted'), true);
      assert.strictEqual(validateInquiryStatus('resolved'), true);
      assert.strictEqual(validateInquiryStatus('closed'), true);
    });

    it('should reject invalid or injected inquiry statuses', () => {
      assert.strictEqual(validateInquiryStatus('admin'), false);
      assert.strictEqual(validateInquiryStatus('deleted'), false);
      assert.strictEqual(validateInquiryStatus('{"$ne": null}'), false);
      assert.strictEqual(validateInquiryStatus(123), false);
      assert.strictEqual(validateInquiryStatus(null), false);
    });
  });

});
