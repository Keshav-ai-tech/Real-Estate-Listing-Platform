import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');
const require = createRequire(import.meta.url);

describe('Admin Login Rate Limit & 24-Hour Lockout - Unit Tests (TDD)', () => {
  it('should enforce MAX_ADMIN_FAILED_ATTEMPTS = 5 and ADMIN_LOCKOUT_DURATION_MS = 24 hours', () => {
    const {
      MAX_ADMIN_FAILED_ATTEMPTS,
      ADMIN_LOCKOUT_DURATION_MS
    } = require('../../server/utils/adminLockout');

    assert.strictEqual(MAX_ADMIN_FAILED_ATTEMPTS, 5);
    assert.strictEqual(ADMIN_LOCKOUT_DURATION_MS, 24 * 60 * 60 * 1000);
  });

  it('should allow attempts 1 through 4 without locking and trigger a 1-day lockout on the 5th failed attempt', () => {
    const {
      applyFailedAdminAttempt,
      isAdminAccountLocked,
      ADMIN_LOCKOUT_DURATION_MS
    } = require('../../server/utils/adminLockout');

    const baseTime = 1_700_000_000_000;
    let state = { role: 'admin', failedLoginAttempts: 0, lockUntil: null };

    // Attempts 1 to 4: increment counter, not locked yet
    for (let attempt = 1; attempt <= 4; attempt++) {
      state = { ...state, ...applyFailedAdminAttempt(state, baseTime + attempt * 1000) };
      assert.strictEqual(state.failedLoginAttempts, attempt);
      assert.strictEqual(state.lockUntil, null);
      assert.strictEqual(isAdminAccountLocked(state, baseTime + attempt * 1000), false);
    }

    // 5th incorrect attempt: lock for exactly 24 hours
    const fifthTime = baseTime + 5000;
    state = { ...state, ...applyFailedAdminAttempt(state, fifthTime) };
    assert.strictEqual(state.failedLoginAttempts, 5);
    assert.ok(state.lockUntil instanceof Date);
    assert.strictEqual(state.lockUntil.getTime(), fifthTime + ADMIN_LOCKOUT_DURATION_MS);
    assert.strictEqual(isAdminAccountLocked(state, fifthTime), true);
    assert.strictEqual(isAdminAccountLocked(state, fifthTime + 12 * 60 * 60 * 1000), true);
  });

  it('should permit another 5 attempts after 1 day (24 hours) has elapsed', () => {
    const {
      applyFailedAdminAttempt,
      isAdminAccountLocked,
      ADMIN_LOCKOUT_DURATION_MS
    } = require('../../server/utils/adminLockout');

    const lockStart = 1_700_000_000_000;
    let state = {
      role: 'admin',
      failedLoginAttempts: 5,
      lockUntil: new Date(lockStart + ADMIN_LOCKOUT_DURATION_MS)
    };

    // Just before 24 hours: still locked
    assert.strictEqual(isAdminAccountLocked(state, lockStart + ADMIN_LOCKOUT_DURATION_MS - 1), true);

    // At/after 24 hours: lockout expires and next wrong attempt starts a fresh 5-attempt window at 1
    const afterOneDay = lockStart + ADMIN_LOCKOUT_DURATION_MS + 1000;
    assert.strictEqual(isAdminAccountLocked(state, afterOneDay), false);

    state = { ...state, ...applyFailedAdminAttempt(state, afterOneDay) };
    assert.strictEqual(state.failedLoginAttempts, 1, 'Counter must reset to 1 after 24h expiry');
    assert.strictEqual(state.lockUntil, null, 'Expired lockUntil must clear for new 5-attempt window');
    assert.strictEqual(isAdminAccountLocked(state, afterOneDay), false);
  });

  it('should never apply admin lockout state to buyer or agent accounts', () => {
    const { isAdminAccountLocked } = require('../../server/utils/adminLockout');

    const buyer = { role: 'buyer', failedLoginAttempts: 10, lockUntil: new Date(Date.now() + 86400000) };
    const agent = { role: 'agent', failedLoginAttempts: 10, lockUntil: new Date(Date.now() + 86400000) };

    assert.strictEqual(isAdminAccountLocked(buyer, Date.now()), false);
    assert.strictEqual(isAdminAccountLocked(agent, Date.now()), false);
  });

  it('should compute Retry-After seconds accurately and enforce minimum 1 second when locked', () => {
    const { getLockoutRetryAfterSeconds } = require('../../server/utils/adminLockout');

    const now = 1_700_000_000_000;
    const lockUntil = new Date(now + 3600 * 1000);
    assert.strictEqual(getLockoutRetryAfterSeconds(lockUntil, now), 3600);
    assert.strictEqual(getLockoutRetryAfterSeconds(new Date(now + 100), now), 1);
    assert.strictEqual(getLockoutRetryAfterSeconds(null, now), 0);
  });

  it('User schema should define failedLoginAttempts and lockUntil fields, and auth.controller.js should enforce admin lockout', () => {
    const User = require('../../server/models/User');
    assert.ok(User.schema.path('failedLoginAttempts'), 'User schema must include failedLoginAttempts');
    assert.ok(User.schema.path('lockUntil'), 'User schema must include lockUntil');

    const authControllerSrc = fs.readFileSync(
      path.join(rootDir, 'server/controllers/auth.controller.js'),
      'utf8'
    );
    assert.match(authControllerSrc, /isAdminAccountLocked/, 'auth.controller.js must check admin lockout');
    assert.match(authControllerSrc, /recordFailedAdminLogin/, 'auth.controller.js must record failed admin logins');
    assert.match(authControllerSrc, /clearAdminLoginFailures/, 'auth.controller.js must clear failures on valid login');
    assert.match(authControllerSrc, /429/, 'auth.controller.js must return HTTP 429 on admin lockout');
  });

  it('auth.controller.login should enforce 5-attempt 24h lockout and unlock after 24 hours', async () => {
    const User = require('../../server/models/User');
    const authController = require('../../server/controllers/auth.controller');
    const { ADMIN_LOCKOUT_DURATION_MS } = require('../../server/utils/adminLockout');

    // In-memory store backing User static methods for deterministic controller testing
    const dbAdmin = {
      _id: 'admin_test_id_1',
      name: 'Test Admin',
      email: 'admin@test.local',
      role: 'admin',
      status: 'active',
      failedLoginAttempts: 0,
      lockUntil: null,
      matchPassword: async (pw) => pw === 'CorrectSecret123!',
      getSignedJwtToken: () => 'signed.jwt.token'
    };

    const origFindOne = User.findOne;
    const origFindOneAndUpdate = User.findOneAndUpdate;
    const origFindById = User.findById;
    const origUpdateOne = User.updateOne;

    User.findOne = () => ({
      select: async () => dbAdmin
    });
    User.findById = () => ({
      select: async () => dbAdmin
    });
    User.findOneAndUpdate = async (filter, update) => {
      if (filter.lockUntil?.$lte && (!dbAdmin.lockUntil || dbAdmin.lockUntil > filter.lockUntil.$lte)) {
        return null;
      }
      if (update.$set) {
        Object.assign(dbAdmin, update.$set);
      }
      if (update.$inc) {
        for (const [k, v] of Object.entries(update.$inc)) {
          dbAdmin[k] = (dbAdmin[k] || 0) + v;
        }
      }
      return dbAdmin;
    };
    User.updateOne = async (_filter, update) => {
      if (update.$set) {
        Object.assign(dbAdmin, update.$set);
      }
    };

    function createMockRes() {
      const resState = { statusCode: 200, headers: {}, body: null };
      const res = {
        setHeader: (k, v) => { resState.headers[k] = v; },
        status: (code) => { resState.statusCode = code; return res; },
        cookie: () => res,
        json: (payload) => { resState.body = payload; return res; }
      };
      return { res, resState };
    }

    try {
      // Attempts 1-4 with wrong password -> 401
      for (let i = 1; i <= 4; i++) {
        const { res, resState } = createMockRes();
        await authController.login(
          { body: { email: 'admin@test.local', password: 'WrongPassword' } },
          res,
          (err) => { throw err; }
        );
        assert.strictEqual(resState.statusCode, 401, `Attempt ${i} should return 401`);
        assert.strictEqual(dbAdmin.failedLoginAttempts, i);
        assert.strictEqual(dbAdmin.lockUntil, null);
      }

      // 5th wrong attempt -> 429 and 24-hour lockUntil set
      {
        const { res, resState } = createMockRes();
        await authController.login(
          { body: { email: 'admin@test.local', password: 'WrongPassword' } },
          res,
          (err) => { throw err; }
        );
        assert.strictEqual(resState.statusCode, 429, '5th wrong attempt must lock and return 429');
        assert.ok(Number(resState.headers['Retry-After']) >= 86390);
        assert.strictEqual(dbAdmin.failedLoginAttempts, 5);
        assert.ok(dbAdmin.lockUntil instanceof Date);
      }

      // 6th attempt even with CORRECT password while locked -> blocked with 429
      {
        const { res, resState } = createMockRes();
        await authController.login(
          { body: { email: 'admin@test.local', password: 'CorrectSecret123!' } },
          res,
          (err) => { throw err; }
        );
        assert.strictEqual(resState.statusCode, 429, 'Valid password must still be rejected during 24h lockout');
      }

      // Simulate 1 day (24 hours) passing -> next wrong attempt starts fresh window at 1 (401)
      dbAdmin.lockUntil = new Date(Date.now() - ADMIN_LOCKOUT_DURATION_MS - 1000);
      {
        const { res, resState } = createMockRes();
        await authController.login(
          { body: { email: 'admin@test.local', password: 'WrongPassword' } },
          res,
          (err) => { throw err; }
        );
        assert.strictEqual(resState.statusCode, 401, 'After 24h expiry, another 5-attempt cycle should be permitted');
        assert.strictEqual(dbAdmin.failedLoginAttempts, 1);
        assert.strictEqual(dbAdmin.lockUntil, null);
      }

      // Correct password after expiry clears failures -> 200
      {
        const { res, resState } = createMockRes();
        await authController.login(
          { body: { email: 'admin@test.local', password: 'CorrectSecret123!' } },
          res,
          (err) => { throw err; }
        );
        assert.strictEqual(resState.statusCode, 200);
        assert.strictEqual(dbAdmin.failedLoginAttempts, 0);
        assert.strictEqual(dbAdmin.lockUntil, null);
      }
    } finally {
      User.findOne = origFindOne;
      User.findOneAndUpdate = origFindOneAndUpdate;
      User.findById = origFindById;
      User.updateOne = origUpdateOne;
    }
  });
});
