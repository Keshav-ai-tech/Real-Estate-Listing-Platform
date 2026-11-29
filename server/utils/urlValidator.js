/**
 * SSRF (Server-Side Request Forgery) & Remote URL Validation Utility
 * Defends against loopback probing, cloud metadata theft (AWS/GCP/Azure 169.254.169.254),
 * and intranet pivoting across RFC 1918 private IPv4 & IPv6 networks.
 */

function isSafePublicUrl(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') {
    return { safe: false, error: 'URL must be a non-empty string' };
  }

  let parsed;
  try {
    parsed = new URL(urlStr);
  } catch (e) {
    return { safe: false, error: 'Invalid URL format' };
  }

  // 1. Strict protocol whitelist (HTTP / HTTPS only)
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { safe: false, error: `Protocol '${parsed.protocol}' is forbidden. Only HTTP/HTTPS permitted.` };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');

  // 2. Loopback hostnames
  if (
    hostname === 'localhost' ||
    hostname === '0.0.0.0' ||
    hostname === '::1' ||
    hostname === '127.1' ||
    hostname === '127.0.1'
  ) {
    return { safe: false, error: 'Loopback and localhost destinations are prohibited' };
  }

  // 3. Decimal, hex, or octal single-number IP obfuscation (e.g., 2130706433 or 0x7f000001)
  if (/^(0x[0-9a-f]+|\d+)$/i.test(hostname)) {
    return { safe: false, error: 'Encoded integer and hex IP addresses are prohibited' };
  }

  // 4. IPv4 checks
  const ipv4Match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1, 5).map(Number);

    // Validate octet range 0-255
    if (octets.some(o => o < 0 || o > 255)) {
      return { safe: false, error: 'Invalid IPv4 octet value' };
    }

    const [o1, o2] = octets;

    // Loopback: 127.0.0.0/8 or 0.0.0.0/8
    if (o1 === 127 || o1 === 0) {
      return { safe: false, error: 'IPv4 loopback address is prohibited' };
    }

    // Cloud Metadata Service / Link-Local: 169.254.0.0/16
    if (o1 === 169 && o2 === 254) {
      return { safe: false, error: 'Link-local / cloud instance metadata (169.254.x.x) is prohibited' };
    }

    // RFC 1918 Private Class A: 10.0.0.0/8
    if (o1 === 10) {
      return { safe: false, error: 'Private network 10.0.0.0/8 address is prohibited' };
    }

    // RFC 1918 Private Class B: 172.16.0.0/12 (172.16.0.0 – 172.31.255.255)
    if (o1 === 172 && o2 >= 16 && o2 <= 31) {
      return { safe: false, error: 'Private network 172.16.0.0/12 address is prohibited' };
    }

    // RFC 1918 Private Class C: 192.168.0.0/16
    if (o1 === 192 && o2 === 168) {
      return { safe: false, error: 'Private network 192.168.0.0/16 address is prohibited' };
    }

    // Carrier-Grade NAT: 100.64.0.0/10 (100.64.0.0 – 100.127.255.255)
    if (o1 === 100 && o2 >= 64 && o2 <= 127) {
      return { safe: false, error: 'Carrier-grade NAT 100.64.0.0/10 address is prohibited' };
    }
  }

  // 5. IPv6 private/link-local/unique-local checks
  if (
    hostname.startsWith('fe80:') ||
    hostname.startsWith('fc00:') ||
    hostname.startsWith('fd00:') ||
    hostname.includes('::ffff:127.') ||
    hostname.includes('::ffff:169.254.') ||
    hostname.includes('::ffff:10.') ||
    hostname.includes('::ffff:192.168.')
  ) {
    return { safe: false, error: 'IPv6 private or embedded IPv4 loopback is prohibited' };
  }

  return { safe: true };
}

module.exports = {
  isSafePublicUrl
};

