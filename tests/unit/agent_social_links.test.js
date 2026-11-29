import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { sanitizeSocialUrl, normalizeSocialHandle, sanitizeSocialPayload } = require('../../server/utils/socialValidator');
const Agent = require('../../server/models/Agent');
const User = require('../../server/models/User');

describe('Agent Social Links & Profile Enhancements - Unit Tests (TDD)', () => {

  describe('Pillar 4 / 12: URL Sanitization & Protocol Defense (sanitizeSocialUrl)', () => {
    it('should permit valid public HTTPS and HTTP URLs', () => {
      assert.strictEqual(sanitizeSocialUrl('https://instagram.com/estate_agent'), 'https://instagram.com/estate_agent');
      assert.strictEqual(sanitizeSocialUrl('https://myportfolio.luxury/vance'), 'https://myportfolio.luxury/vance');
      assert.strictEqual(sanitizeSocialUrl('http://estatepartners.com'), 'http://estatepartners.com');
    });

    it('should reject and neutralize dangerous protocols (javascript:, data:, vbscript:, file:)', () => {
      assert.strictEqual(sanitizeSocialUrl('javascript:alert(document.cookie)'), '');
      assert.strictEqual(sanitizeSocialUrl('JAVASCRIPT:alert(1)'), '');
      assert.strictEqual(sanitizeSocialUrl('data:text/html,<script>alert(1)</script>'), '');
      assert.strictEqual(sanitizeSocialUrl('file:///etc/passwd'), '');
      assert.strictEqual(sanitizeSocialUrl('vbscript:msgbox("hacked")'), '');
    });

    it('should reject local loopback, private networks, and cloud metadata (SSRF defense)', () => {
      assert.strictEqual(sanitizeSocialUrl('http://localhost:3000'), '');
      assert.strictEqual(sanitizeSocialUrl('http://127.0.0.1:5000'), '');
      assert.strictEqual(sanitizeSocialUrl('http://169.254.169.254/latest/meta-data/'), '');
      assert.strictEqual(sanitizeSocialUrl('http://192.168.1.1/admin'), '');
      assert.strictEqual(sanitizeSocialUrl('http://10.0.0.1/secret'), '');
    });

    it('should trim whitespace and handle null, undefined, or non-string inputs safely', () => {
      assert.strictEqual(sanitizeSocialUrl('  https://instagram.com/agent  '), 'https://instagram.com/agent');
      assert.strictEqual(sanitizeSocialUrl(null), '');
      assert.strictEqual(sanitizeSocialUrl(undefined), '');
      assert.strictEqual(sanitizeSocialUrl(12345), '');
      assert.strictEqual(sanitizeSocialUrl({}), '');
    });
  });

  describe('Social Handle Normalizer (normalizeSocialHandle)', () => {
    it('should expand raw handles and @mentions into full canonical URLs for supported platforms', () => {
      assert.strictEqual(
        normalizeSocialHandle('instagram', '@alexandra_vance'),
        'https://instagram.com/alexandra_vance'
      );
      assert.strictEqual(
        normalizeSocialHandle('instagram', 'alexandra_vance'),
        'https://instagram.com/alexandra_vance'
      );
      assert.strictEqual(
        normalizeSocialHandle('twitter', '@marcus_realtor'),
        'https://x.com/marcus_realtor'
      );
      assert.strictEqual(
        normalizeSocialHandle('twitter', 'marcus_realtor'),
        'https://x.com/marcus_realtor'
      );
      assert.strictEqual(
        normalizeSocialHandle('linkedin', 'in/alexandra-vance'),
        'https://www.linkedin.com/in/alexandra-vance'
      );
    });

    it('should retain already-valid https URLs without duplicate prepending', () => {
      assert.strictEqual(
        normalizeSocialHandle('instagram', 'https://instagram.com/alexandra'),
        'https://instagram.com/alexandra'
      );
      assert.strictEqual(
        normalizeSocialHandle('twitter', 'https://x.com/marcus'),
        'https://x.com/marcus'
      );
    });
  });

  describe('Pillar 3: Mass Assignment Protection for Social Links (sanitizeSocialPayload)', () => {
    it('should extract only whitelisted keys and discard malicious or immutable properties', () => {
      const rawInput = {
        website: 'https://vanceestates.com',
        portfolio: 'https://vanceestates.com/portfolio',
        socialMedia: {
          instagram: '@alexandra',
          twitter: '@alexandra_x',
          linkedin: 'https://linkedin.com/in/alexandra',
          facebook: 'https://facebook.com/alexandra',
          youtube: 'https://youtube.com/@alexandra'
        },
        // Attacker injected keys
        role: 'admin',
        status: 'approved',
        __proto__: { polluted: true },
        isAdmin: true
      };

      const sanitized = sanitizeSocialPayload(rawInput);

      assert.strictEqual(sanitized.website, 'https://vanceestates.com');
      assert.strictEqual(sanitized.portfolio, 'https://vanceestates.com/portfolio');
      assert.strictEqual(sanitized.socialMedia.instagram, 'https://instagram.com/alexandra');
      assert.strictEqual(sanitized.socialMedia.twitter, 'https://x.com/alexandra_x');
      assert.strictEqual(sanitized.role, undefined, 'Must not allow role tampering');
      assert.strictEqual(sanitized.status, undefined, 'Must not allow status tampering');
      assert.strictEqual(sanitized.isAdmin, undefined, 'Must not allow isAdmin tampering');
    });
  });

  describe('Mongoose Schema Compatibility (Agent & User)', () => {
    it('Agent schema should have website, portfolio, and socialMedia paths defined', () => {
      const paths = Agent.schema.paths;
      assert.ok(paths['website'], 'Agent schema must define website');
      assert.ok(paths['portfolio'], 'Agent schema must define portfolio');
      assert.ok(paths['socialMedia.instagram'], 'Agent schema must define socialMedia.instagram');
      assert.ok(paths['socialMedia.twitter'], 'Agent schema must define socialMedia.twitter');
      assert.ok(paths['socialMedia.linkedin'], 'Agent schema must define socialMedia.linkedin');
    });

    it('User schema should also support website, portfolio, and socialMedia paths for profile synchronization', () => {
      const paths = User.schema.paths;
      assert.ok(paths['website'], 'User schema must define website');
      assert.ok(paths['portfolio'], 'User schema must define portfolio');
      assert.ok(paths['socialMedia.instagram'], 'User schema must define socialMedia.instagram');
      assert.ok(paths['socialMedia.twitter'], 'User schema must define socialMedia.twitter');
      assert.ok(paths['socialMedia.linkedin'], 'User schema must define socialMedia.linkedin');
    });
  });

});
