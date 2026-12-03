/**
 * Administrator Login Rate-Limiting & 24-Hour Lockout Utility
 * Enforces a strict maximum of 5 failed login attempts for administrator accounts,
 * triggering a 24-hour (1-day) lockout persisted in MongoDB. After 24 hours, a new
 * 5-attempt window is permitted automatically.
 */

const MAX_ADMIN_FAILED_ATTEMPTS = 5;
const ADMIN_LOCKOUT_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours (1 day)

/**
 * Checks whether an administrator account is currently locked out.
 */
function isAdminAccountLocked(user, now = Date.now()) {
  if (!user || user.role !== 'admin' || !user.lockUntil) {
    return false;
  }
  const lockTime = user.lockUntil instanceof Date
    ? user.lockUntil.getTime()
    : new Date(user.lockUntil).getTime();

  return Number.isFinite(lockTime) && lockTime > now;
}

/**
 * Returns remaining lockout duration in whole seconds (minimum 1 when actively locked).
 */
function getLockoutRetryAfterSeconds(lockUntil, now = Date.now()) {
  if (!lockUntil) return 0;
  const lockTime = lockUntil instanceof Date
    ? lockUntil.getTime()
    : new Date(lockUntil).getTime();

  if (!Number.isFinite(lockTime) || lockTime <= now) {
    return 0;
  }
  return Math.max(1, Math.ceil((lockTime - now) / 1000));
}

/**
 * Pure state transition for a failed admin login attempt.
 * Resets expired lockout windows so a fresh 5-attempt cycle starts after 24 hours.
 */
function applyFailedAdminAttempt(user, now = Date.now()) {
  const lockTime = user?.lockUntil
    ? new Date(user.lockUntil).getTime()
    : null;
  const hasExpiredLock = Number.isFinite(lockTime) && lockTime <= now;

  const previousAttempts = hasExpiredLock ? 0 : (user?.failedLoginAttempts || 0);
  const failedLoginAttempts = previousAttempts + 1;
  const lockUntil = failedLoginAttempts >= MAX_ADMIN_FAILED_ATTEMPTS
    ? new Date(now + ADMIN_LOCKOUT_DURATION_MS)
    : null;

  return {
    failedLoginAttempts,
    lockUntil,
    locked: Boolean(lockUntil)
  };
}

/**
 * Atomically records a failed administrator login in MongoDB and applies 24-hour lockout on the 5th failure.
 */
async function recordFailedAdminLogin(UserModel, user, now = Date.now()) {
  if (!user || user.role !== 'admin') {
    return { locked: false, failedLoginAttempts: 0, lockUntil: null };
  }

  const nowDate = new Date(now);
  let updated = null;

  // If a prior 24h lockout has expired, atomically start a fresh 5-attempt window at 1
  if (user.lockUntil && new Date(user.lockUntil).getTime() <= now) {
    updated = await UserModel.findOneAndUpdate(
      { _id: user._id, lockUntil: { $lte: nowDate } },
      { $set: { failedLoginAttempts: 1, lockUntil: null } },
      { new: true }
    );
  }

  // Otherwise atomically increment failedLoginAttempts unless already actively locked
  if (!updated) {
    updated = await UserModel.findOneAndUpdate(
      {
        _id: user._id,
        $or: [
          { lockUntil: null },
          { lockUntil: { $exists: false } },
          { lockUntil: { $lte: nowDate } }
        ]
      },
      { $inc: { failedLoginAttempts: 1 } },
      { new: true }
    );
  }

  // If already locked concurrently, fetch current state
  if (!updated) {
    updated = await UserModel.findById(user._id).select('role failedLoginAttempts lockUntil');
  }

  if (
    updated &&
    updated.failedLoginAttempts >= MAX_ADMIN_FAILED_ATTEMPTS &&
    !isAdminAccountLocked(updated, now)
  ) {
    const lockUntilDate = new Date(now + ADMIN_LOCKOUT_DURATION_MS);
    updated = await UserModel.findOneAndUpdate(
      {
        _id: user._id,
        failedLoginAttempts: { $gte: MAX_ADMIN_FAILED_ATTEMPTS },
        $or: [
          { lockUntil: null },
          { lockUntil: { $exists: false } },
          { lockUntil: { $lte: nowDate } }
        ]
      },
      { $set: { lockUntil: lockUntilDate } },
      { new: true }
    ) || updated;
  }

  return {
    locked: isAdminAccountLocked(updated, now),
    failedLoginAttempts: updated?.failedLoginAttempts || 0,
    lockUntil: updated?.lockUntil || null
  };
}

/**
 * Resets failed login attempt tracking after successful administrator authentication.
 */
async function clearAdminLoginFailures(UserModel, user) {
  if (!user || user.role !== 'admin') return;
  if ((user.failedLoginAttempts || 0) === 0 && !user.lockUntil) return;

  await UserModel.updateOne(
    { _id: user._id },
    { $set: { failedLoginAttempts: 0, lockUntil: null } }
  );
}

module.exports = {
  MAX_ADMIN_FAILED_ATTEMPTS,
  ADMIN_LOCKOUT_DURATION_MS,
  isAdminAccountLocked,
  getLockoutRetryAfterSeconds,
  applyFailedAdminAttempt,
  recordFailedAdminLogin,
  clearAdminLoginFailures
};
