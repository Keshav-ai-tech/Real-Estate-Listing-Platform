/**
 * High-Performance In-Memory Sliding Window Rate Limiter
 * Defends against brute-force attacks, credential stuffing, distributed botnets, and DoS floods.
 */

function defaultKeyGenerator(req) {
  return req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
}

function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = 'Too many requests, please try again later.',
  keyGenerator = defaultKeyGenerator
} = {}) {
  const requests = new Map();

  // Periodically clean up expired entries every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [key, data] of requests.entries()) {
      if (now - data.startTime > windowMs) {
        requests.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref();

  return (req, res, next) => {
    const key = keyGenerator(req);
    const now = Date.now();

    let record = requests.get(key);
    if (!record || now - record.startTime > windowMs) {
      record = { count: 1, startTime: now };
      requests.set(key, record);
      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', max - 1);
      return next();
    }

    record.count++;
    const remaining = Math.max(0, max - record.count);
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', remaining);

    if (record.count > max) {
      res.setHeader('Retry-After', Math.ceil((record.startTime + windowMs - now) / 1000));
      return res.status(429).json({
        success: false,
        error: message
      });
    }

    next();
  };
}

// Global API Limiter: 1000 requests per 15 minutes
const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: 'Too many requests from this IP address, please try again in a few minutes.'
});

// Sensitive Auth Limiter: 30 attempts per 15 minutes per IP
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many login or registration attempts. Please try again after 15 minutes.'
});

// Account-level Brute-Force Limiter: 10 attempts per 15 minutes per target email (defense against distributed botnets rotating IPs against a specific account)
const accountLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts for this account. Please wait 15 minutes or reset your password.',
  keyGenerator: (req) => {
    if (req.body && req.body.email && typeof req.body.email === 'string') {
      return `account:${req.body.email.trim().toLowerCase()}`;
    }
    return `ip:${defaultKeyGenerator(req)}`;
  }
});

module.exports = {
  createRateLimiter,
  defaultKeyGenerator,
  apiLimiter,
  authLimiter,
  accountLimiter
};
