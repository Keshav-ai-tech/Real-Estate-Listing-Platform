const { isSafePublicUrl } = require('./urlValidator');

/**
 * Validates and sanitizes an external social or website URL.
 * Strictly enforces http: or https: protocols and blocks SSRF vectors (localhost, loopback, private ranges).
 * Rejects malicious schemes like javascript:, data:, vbscript:, file:.
 *
 * @param {string} rawUrl - Untrusted input URL
 * @returns {string} Sanitized URL or empty string if invalid/dangerous
 */
function sanitizeSocialUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Prohibit dangerous schemes explicitly
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return '';
  }

  // Must start with http:// or https://
  if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
    return '';
  }

  // SSRF check: reject loopback, internal IPs, cloud metadata
  const check = isSafePublicUrl(trimmed);
  if (!check || !check.safe) {
    return '';
  }

  return trimmed;
}

/**
 * Normalizes a raw handle or username into a canonical public URL.
 * e.g., '@alexandra' or 'alexandra' -> 'https://instagram.com/alexandra'
 *
 * @param {string} platform - 'instagram' | 'twitter' | 'linkedin' | 'facebook' | 'youtube'
 * @param {string} input - Raw input or handle
 * @returns {string} Formatted canonical URL
 */
function normalizeSocialHandle(platform, input) {
  if (!input || typeof input !== 'string') return '';
  let trimmed = input.trim();
  if (!trimmed) return '';

  // If already a valid URL
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return sanitizeSocialUrl(trimmed);
  }

  // Strip leading @
  const cleanHandle = trimmed.replace(/^@+/, '').trim();
  if (!cleanHandle) return '';

  switch (platform.toLowerCase()) {
    case 'instagram':
      return `https://instagram.com/${encodeURIComponent(cleanHandle)}`;
    case 'twitter':
    case 'x':
      return `https://x.com/${encodeURIComponent(cleanHandle)}`;
    case 'linkedin':
      if (cleanHandle.startsWith('in/')) {
        return `https://www.linkedin.com/${cleanHandle}`;
      }
      return `https://www.linkedin.com/in/${encodeURIComponent(cleanHandle)}`;
    case 'facebook':
      return `https://facebook.com/${encodeURIComponent(cleanHandle)}`;
    case 'youtube':
      if (cleanHandle.startsWith('@')) {
        return `https://youtube.com/${cleanHandle}`;
      }
      return `https://youtube.com/@${encodeURIComponent(cleanHandle)}`;
    default:
      return '';
  }
}

/**
 * Whitelists and sanitizes social media fields from an untrusted request payload.
 * Prevents Mass Assignment, Prototype Pollution, and Stored XSS.
 *
 * @param {object} payload - Raw request body
 * @returns {object} Whitelisted and sanitized social object
 */
function sanitizeSocialPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return {
      website: '',
      portfolio: '',
      socialMedia: {
        instagram: '',
        twitter: '',
        linkedin: '',
        facebook: '',
        youtube: ''
      }
    };
  }

  const result = {
    website: '',
    portfolio: '',
    socialMedia: {
      instagram: '',
      twitter: '',
      linkedin: '',
      facebook: '',
      youtube: ''
    }
  };

  // 1. Website
  if (typeof payload.website === 'string' && payload.website.trim()) {
    let site = payload.website.trim();
    if (!site.startsWith('http://') && !site.startsWith('https://')) {
      site = 'https://' + site;
    }
    result.website = sanitizeSocialUrl(site);
  }

  // 2. Portfolio
  if (typeof payload.portfolio === 'string' && payload.portfolio.trim()) {
    let port = payload.portfolio.trim();
    if (!port.startsWith('http://') && !port.startsWith('https://')) {
      port = 'https://' + port;
    }
    result.portfolio = sanitizeSocialUrl(port);
  }

  // 3. Social Media handles / URLs
  const rawSocial = payload.socialMedia || payload.social || {};
  if (rawSocial && typeof rawSocial === 'object') {
    if (rawSocial.instagram) {
      result.socialMedia.instagram = normalizeSocialHandle('instagram', String(rawSocial.instagram));
    }
    if (rawSocial.twitter || rawSocial.x) {
      result.socialMedia.twitter = normalizeSocialHandle('twitter', String(rawSocial.twitter || rawSocial.x));
    }
    if (rawSocial.linkedin) {
      result.socialMedia.linkedin = normalizeSocialHandle('linkedin', String(rawSocial.linkedin));
    }
    if (rawSocial.facebook) {
      result.socialMedia.facebook = normalizeSocialHandle('facebook', String(rawSocial.facebook));
    }
    if (rawSocial.youtube) {
      result.socialMedia.youtube = normalizeSocialHandle('youtube', String(rawSocial.youtube));
    }
  }

  // Also support top-level individual fields like req.body.instagram or req.body.twitter
  if (!result.socialMedia.instagram && payload.instagram) {
    result.socialMedia.instagram = normalizeSocialHandle('instagram', String(payload.instagram));
  }
  if (!result.socialMedia.twitter && (payload.twitter || payload.x)) {
    result.socialMedia.twitter = normalizeSocialHandle('twitter', String(payload.twitter || payload.x));
  }
  if (!result.socialMedia.linkedin && payload.linkedin) {
    result.socialMedia.linkedin = normalizeSocialHandle('linkedin', String(payload.linkedin));
  }
  if (!result.socialMedia.facebook && payload.facebook) {
    result.socialMedia.facebook = normalizeSocialHandle('facebook', String(payload.facebook));
  }
  if (!result.socialMedia.youtube && payload.youtube) {
    result.socialMedia.youtube = normalizeSocialHandle('youtube', String(payload.youtube));
  }

  return result;
}

module.exports = {
  sanitizeSocialUrl,
  normalizeSocialHandle,
  sanitizeSocialPayload
};
