import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../../server/server.js';

describe('API Integration Tests (TDD & Route Verification)', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app).listen(0, '127.0.0.1', () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
    setTimeout(() => process.exit(0), 100);
  });

  async function fetchJson(endpoint, options = {}) {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(options.headers || {})
      },
      ...options
    });
    const body = await res.json().catch(() => null);
    return { status: res.status, headers: res.headers, body };
  }

  test('GET /api should return 200 with service welcome message', async () => {
    const { status, body, headers } = await fetchJson('/api');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.message, 'Welcome to the Estate API Service');
    // Verify Security Headers
    assert.equal(headers.get('x-frame-options'), 'DENY');
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.ok(headers.get('content-security-policy'), 'CSP header must be present');
  });

  test('GET / should return 200 with service welcome message', async () => {
    const { status, body } = await fetchJson('/');
    assert.equal(status, 200);
    assert.equal(body.success, true);
  });

  test('GET /api/auth/logout should return 200 and set-cookie clearing the session token', async () => {
    const { status, body, headers } = await fetchJson('/api/auth/logout');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.message, 'User logged out successfully');
    const cookie = headers.get('set-cookie');
    assert.ok(cookie && cookie.includes('token=none'), 'Must issue token=none cookie on logout');
  });

  test('POST /api/auth/login without body should return 400 Bad Request or validation error', async () => {
    const { status, body } = await fetchJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({})
    });
    // Should gracefully reject with 400 validation error, not 500
    assert.ok(status === 400 || status === 422, `Expected 400/422 but got status ${status}`);
    assert.equal(body.success, false);
  });

  test('GET /api/favorites without token should return 401 Unauthorized', async () => {
    const { status, body } = await fetchJson('/api/favorites');
    assert.equal(status, 401);
    assert.equal(body.success, false);
  });

  test('POST /api/newsletter with invalid email should return 400 Bad Request', async () => {
    const { status, body } = await fetchJson('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email: 'not-an-email' })
    });
    assert.equal(status, 400);
    assert.equal(body.success, false);
  });

  test('GET /api/properties should return 200 with Cache-Control headers', async () => {
    const { status, body, headers } = await fetchJson('/api/properties?limit=5');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.ok(headers.get('cache-control')?.includes('max-age=60'), 'Properties API must specify Cache-Control header');
  });

  test('GET /api/settings should return 200 with Cache-Control headers', async () => {
    const { status, body, headers } = await fetchJson('/api/settings');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.ok(headers.get('cache-control')?.includes('max-age=300'), 'Settings API must specify Cache-Control header');
  });
});
