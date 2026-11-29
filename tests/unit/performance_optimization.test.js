import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { CacheService } = require('../../server/utils/cache');
const { createCompressionMiddleware } = require('../../server/middleware/compression.middleware');

describe('Performance & Efficiency - Unit Tests (TDD)', () => {

  // --- 1. In-Memory Cache Service ---
  describe('Memory Cache Utility (TTL, Invalidation & Bounded Capacity)', () => {
    it('should store and retrieve data within TTL window', () => {
      const cache = new CacheService({ ttlMs: 1000, maxEntries: 10 });
      cache.set('key1', { count: 42 });

      const retrieved = cache.get('key1');
      assert.deepStrictEqual(retrieved, { count: 42 });
    });

    it('should return null for expired cache entries', async () => {
      const cache = new CacheService({ ttlMs: 20, maxEntries: 10 });
      cache.set('tempKey', 'tempValue');

      // Wait 30ms for TTL to expire
      await new Promise(resolve => setTimeout(resolve, 30));

      const retrieved = cache.get('tempKey');
      assert.strictEqual(retrieved, null, 'Expired entry must return null');
    });

    it('should invalidate entries matching a wildcard or prefix pattern', () => {
      const cache = new CacheService({ ttlMs: 10000, maxEntries: 50 });
      cache.set('properties:page1', [1, 2]);
      cache.set('properties:page2', [3, 4]);
      cache.set('agents:list', ['a', 'b']);

      cache.invalidatePattern(/^properties:/);

      assert.strictEqual(cache.get('properties:page1'), null);
      assert.strictEqual(cache.get('properties:page2'), null);
      assert.deepStrictEqual(cache.get('agents:list'), ['a', 'b'], 'Unrelated keys must remain');
    });

    it('should evict oldest entries when maxEntries capacity ceiling is reached (LRU Protection)', () => {
      const cache = new CacheService({ ttlMs: 10000, maxEntries: 3 });
      cache.set('k1', 1);
      cache.set('k2', 2);
      cache.set('k3', 3);
      cache.set('k4', 4); // Should evict k1

      assert.strictEqual(cache.get('k1'), null, 'Oldest entry k1 should have been evicted');
      assert.strictEqual(cache.get('k2'), 2);
      assert.strictEqual(cache.get('k4'), 4);
      assert.strictEqual(cache.size(), 3, 'Size must not exceed maxEntries cap');
    });
  });

  // --- 2. Response Compression Middleware ---
  describe('Response Compression Middleware (Built-in zlib)', () => {
    it('should compress payloads larger than 1KB with gzip when client supports gzip', (t, done) => {
      const compression = createCompressionMiddleware({ minSize: 1024 });

      const largePayload = JSON.stringify({ data: 'A'.repeat(2048) });
      const req = { headers: { 'accept-encoding': 'gzip, deflate, br' } };

      const headers = {};
      let sentBody = null;

      const res = {
        setHeader(name, val) { headers[name.toLowerCase()] = val; },
        getHeader(name) { return headers[name.toLowerCase()]; },
        removeHeader(name) { delete headers[name.toLowerCase()]; },
        send(body) {
          sentBody = body;
          // Compression should have run
          assert.strictEqual(headers['content-encoding'], 'gzip');
          assert.ok(Buffer.isBuffer(sentBody), 'Sent body must be a compressed buffer');
          assert.ok(sentBody.length < largePayload.length, 'Compressed size must be smaller than original');
          done();
        }
      };

      compression(req, res, () => {
        res.send(largePayload);
      });
    });

    it('should NOT compress payloads smaller than minSize threshold', (t, done) => {
      const compression = createCompressionMiddleware({ minSize: 1024 });

      const smallPayload = JSON.stringify({ success: true });
      const req = { headers: { 'accept-encoding': 'gzip' } };

      const headers = {};
      let sentBody = null;

      const res = {
        setHeader(name, val) { headers[name.toLowerCase()] = val; },
        getHeader(name) { return headers[name.toLowerCase()]; },
        removeHeader(name) { delete headers[name.toLowerCase()]; },
        send(body) {
          sentBody = body;
          assert.strictEqual(headers['content-encoding'], undefined, 'Small payload should not be compressed');
          assert.strictEqual(sentBody, smallPayload);
          done();
        }
      };

      compression(req, res, () => {
        res.send(smallPayload);
      });
    });

    it('should pass uncompressed if client does not specify gzip in Accept-Encoding', (t, done) => {
      const compression = createCompressionMiddleware({ minSize: 1024 });

      const largePayload = JSON.stringify({ data: 'B'.repeat(2048) });
      const req = { headers: { 'accept-encoding': 'identity' } };

      const headers = {};
      const res = {
        setHeader(name, val) { headers[name.toLowerCase()] = val; },
        getHeader(name) { return headers[name.toLowerCase()]; },
        removeHeader(name) { delete headers[name.toLowerCase()]; },
        send(body) {
          assert.strictEqual(headers['content-encoding'], undefined);
          done();
        }
      };

      compression(req, res, () => {
        res.send(largePayload);
      });
    });
  });

});

