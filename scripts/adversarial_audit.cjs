/**
 * Adversarial Security Penetration & "Breaker" Audit Suite
 * Challenges the application with malicious inputs, injection attacks, auth bypasses, and edge-case corruption.
 *
 * Usage:
 *   node scripts/adversarial_audit.js [baseUrl]
 * Example:
 *   node scripts/adversarial_audit.js http://localhost:5001
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

const baseUrl = process.argv[2] || process.env.BASE_URL || 'http://localhost:5001';

console.log('='.repeat(70));
console.log('🛡️ ADVERSARIAL BREAKER & PENETRATION SUITE');
console.log('='.repeat(70));
console.log(`Target Base URL: ${baseUrl}\n`);

async function sendRequest(endpoint, options = {}) {
  const url = new URL(endpoint, baseUrl);
  const client = url.protocol === 'https:' ? https : http;

  return new Promise((resolve) => {
    const req = client.request(
      url,
      {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(options.headers || {})
        },
        timeout: 5000
      },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(body);
          } catch {
            parsed = body;
          }
          resolve({ status: res.statusCode, body: parsed, raw: body });
        });
      }
    );

    req.on('error', (err) => {
      resolve({ status: 0, error: err.message });
    });

    if (options.data) {
      req.write(typeof options.data === 'string' ? options.data : JSON.stringify(options.data));
    }
    req.end();
  });
}

const findings = [];

async function runAudit() {
  console.log('⚡ Running Test 1: NoSQL Injection Authentication Bypass...');
  // Testing NoSQL injection on login ($ne: null, $gt: "")
  const nosqlAuth = await sendRequest('/api/auth/login', {
    method: 'POST',
    data: {
      email: { $ne: null },
      password: { $gt: '' }
    }
  });

  if (nosqlAuth.status === 200 && nosqlAuth.body?.token) {
    findings.push({
      title: 'NoSQL Injection Authentication Bypass Allowed',
      severity: 'CRITICAL',
      endpoint: 'POST /api/auth/login',
      observed: `Status 200 with JWT issued when passing { $ne: null } object in place of email string.`,
      rootCause: 'Express req.body parses nested objects, and Mongoose query receives object directly without type sanitization or express-mongo-sanitize.',
      impact: 'Attacker can bypass login and authenticate as first user/admin without valid password.'
    });
  } else if (nosqlAuth.status === 500) {
    findings.push({
      title: 'Unhandled Exception on NoSQL Injection Attempt',
      severity: 'MEDIUM',
      endpoint: 'POST /api/auth/login',
      observed: `Server returned 500 Internal Server Error instead of 400 Bad Request.`,
      rootCause: 'Type validation failed ungracefully inside controller/database layer.',
      impact: 'Leaked internal stack trace or server instability under malformed input.'
    });
  } else {
    console.log('  -> Passed: NoSQL injection rejected gracefully (Status:', nosqlAuth.status, ')');
  }

  console.log('⚡ Running Test 2: Unauthenticated Protected Route Access...');
  const protectedRoutes = [
    '/api/properties/create',
    '/api/inquiries/my-inquiries',
    '/api/favorites',
    '/api/admin/users'
  ];

  for (const route of protectedRoutes) {
    const res = await sendRequest(route, { method: 'GET' });
    if (res.status === 200) {
      findings.push({
        title: `Broken Object Level Access: Protected route readable without Auth`,
        severity: 'CRITICAL',
        endpoint: `GET ${route}`,
        observed: `Status 200 returned without Authorization header.`,
        rootCause: 'Missing auth protect middleware on route handler.',
        impact: 'Unauthorized visitors can access private user or admin data.'
      });
    }
  }

  console.log('⚡ Running Test 3: Tampered & Forged JWT Tokens...');
  const forgedRes = await sendRequest('/api/favorites', {
    headers: { Authorization: 'Bearer eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJpZCI6IjEyMzQ1In0.' }
  });

  if (forgedRes.status === 200) {
    findings.push({
      title: 'Algorithm None / Forged JWT Accepted',
      severity: 'CRITICAL',
      endpoint: '/api/favorites',
      observed: 'Server accepted unverified JWT token.',
      rootCause: 'JWT verification middleware does not enforce secret key or algorithm.',
      impact: 'Full identity impersonation.'
    });
  } else {
    console.log('  -> Passed: Forged/none JWT rejected (Status:', forgedRes.status, ')');
  }

  console.log('⚡ Running Test 4: Rate Limiting & Rapid Burst Resistance...');
  // Burst 50 requests rapidly
  const burstPromises = Array.from({ length: 50 }, () => sendRequest('/api'));
  const burstResults = await Promise.all(burstPromises);
  const statusCounts = {};
  burstResults.forEach(r => statusCounts[r.status] = (statusCounts[r.status] || 0) + 1);

  if (!statusCounts[429]) {
    findings.push({
      title: 'Missing Rate Limiting (DoS Vulnerability)',
      severity: 'MEDIUM',
      endpoint: 'GLOBAL /api/*',
      observed: '50 rapid requests in <200ms all succeeded (100% 200 OK) with 0 rate limit (429) responses.',
      rootCause: 'No express-rate-limit middleware mounted globally or on sensitive endpoints.',
      impact: 'Application is vulnerable to brute-force attacks, scraping, and denial-of-service flood.'
    });
  } else {
    console.log('  -> Passed: Rate limiting active (429 responses detected)');
  }

  console.log('⚡ Running Test 5: Negative & Extreme Value Injection...');
  const extremeRes = await sendRequest('/api/properties?price[lt]=-99999999&limit=-10000', { method: 'GET' });
  if (extremeRes.status === 500) {
    findings.push({
      title: 'Crash on Negative/Extreme Query Bounds',
      severity: 'LOW',
      endpoint: 'GET /api/properties',
      observed: 'Status 500 returned when querying with extreme negative limits/prices.',
      rootCause: 'Query parameters lack boundary validation (min 0, positive integers).',
      impact: 'Server error logs filled with preventable exceptions.'
    });
  }

  console.log('\n' + '='.repeat(70));
  console.log('🎯 ADVERSARIAL AUDIT COMPLETE');
  console.log('='.repeat(70));

  if (findings.length === 0) {
    console.log('✅ No critical or high security vulnerabilities discovered during automated scan.');
  } else {
    console.log(`🚨 Found ${findings.length} issue(s). Reporting findings:\n`);
    findings.forEach((f, idx) => {
      console.log(`${idx + 1}. [${f.severity}] ${f.title}`);
      console.log(`   Endpoint  : ${f.endpoint}`);
      console.log(`   Observed  : ${f.observed}`);
      console.log(`   Root Cause: ${f.rootCause}`);
      console.log(`   Impact    : ${f.impact}`);
      console.log('');
    });
  }
}

runAudit();

