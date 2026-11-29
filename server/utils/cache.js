/**
 * Bounded High-Performance In-Memory TTL Cache
 * Provides sub-millisecond retrieval for public read endpoints (properties, site settings)
 * with LRU eviction protection against memory saturation.
 */

class CacheService {
  constructor({ ttlMs = 60 * 1000, maxEntries = 500 } = {}) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.store = new Map();

    // Periodic cleanup of expired entries every 2 minutes
    setInterval(() => {
      const now = Date.now();
      for (const [key, item] of this.store.entries()) {
        if (now > item.expiresAt) {
          this.store.delete(key);
        }
      }
    }, 2 * 60 * 1000).unref();
  }

  get(key) {
    const item = this.store.get(key);
    if (!item) return null;

    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }

    // Refresh LRU order (delete & re-insert)
    this.store.delete(key);
    this.store.set(key, item);

    return item.data;
  }

  set(key, data, customTtl) {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      // Evict oldest entry (first key in Map)
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    const ttl = customTtl || this.ttlMs;
    this.store.set(key, {
      data,
      expiresAt: Date.now() + ttl
    });
  }

  invalidatePattern(pattern) {
    for (const key of this.store.keys()) {
      if (pattern instanceof RegExp ? pattern.test(key) : key.startsWith(pattern)) {
        this.store.delete(key);
      }
    }
  }

  clear() {
    this.store.clear();
  }

  size() {
    return this.store.size;
  }
}

// Global cache instances for properties and settings
const propertyCache = new CacheService({ ttlMs: 45 * 1000, maxEntries: 200 }); // 45s TTL
const settingsCache = new CacheService({ ttlMs: 5 * 60 * 1000, maxEntries: 50 }); // 5m TTL

module.exports = {
  CacheService,
  propertyCache,
  settingsCache
};

