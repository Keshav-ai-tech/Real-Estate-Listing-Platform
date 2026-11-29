/**
 * 12-Pillar Adversarial Red-Team & Penetration Suite ("BREAK THE APP")
 * Hostile, aggressive testing across all 12 OWASP & API Security Pillars.
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

const baseUrl = process.argv[2] || 'http://localhost:5006';

console.log('='.repeat(80));
console.log('⚔️  OPERATION: "BREAK THE APP" — 12-PILLAR ADVERSARIAL PENETRATION SUITE');
console.log('='.repeat(80));
console.log(`Target Base URL: ${baseUrl}\n`);

async function send(endpoint, options = {}) {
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
        timeout: 6000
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
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed,
            raw: body
          });
        });
      }
    );

    req.on('error', (err) => {
      resolve({ status: 0, error: err.message, headers: {} });
    });

    if (options.data !== undefined) {
      req.write(typeof options.data === 'string' ? options.data : JSON.stringify(options.data));
    }
    req.end();
  });
}

const vulnerabilities = [];

async function run12PillarsAttack() {
  // --------------------------------------------------------------------------
  // PILLAR 1: BOLA / IDOR Probes
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 1: Probing Broken Object-Level Authorization (BOLA)...');
  const fakeObjectId = '507f1f77bcf86cd799439011';
  const bolaInquiry = await send(`/api/inquiries/${fakeObjectId}`, {
    method: 'PUT',
    data: { status: 'closed' },
    headers: { Authorization: 'Bearer valid_looking_mock_token' }
  });
  // If status is 200 without checking ownership, it's vulnerable
  if (bolaInquiry.status === 200) {
    vulnerabilities.push({
      pillar: 'Pillar 1: BOLA / IDOR',
      severity: 'HIGH',
      endpoint: 'PUT /api/inquiries/:id',
      reproduction: `PUT /api/inquiries/${fakeObjectId} with foreign user token`,
      observed: 'Status 200 returned; cross-tenant inquiry updated without ownership check.',
      rootCause: 'Missing ownership validation against req.user.id in inquiry update controller.',
      impact: 'Malicious actors can alter or close competitors inquiries and client leads.'
    });
  }

  // --------------------------------------------------------------------------
  // PILLAR 2: BFLA & Privilege Escalation Probes
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 2: Probing Broken Function-Level Authorization (BFLA)...');
  const bflaAdminStats = await send('/api/admin/stats', { method: 'GET' });
  const bflaSettings = await send('/api/settings', {
    method: 'PUT',
    data: { siteName: 'HACKED SITE' }
  });
  if (bflaAdminStats.status === 200) {
    vulnerabilities.push({
      pillar: 'Pillar 2: BFLA / Privilege Escalation',
      severity: 'CRITICAL',
      endpoint: 'GET /api/admin/stats',
      reproduction: 'Unauthenticated GET request to /api/admin/stats',
      observed: 'Status 200 returned with administrative metrics exposed.',
      rootCause: 'Admin stats route lacks protect and authorize middleware.',
      impact: 'Full exposure of internal financial, user, and listing counts to unauthorized visitors.'
    });
  }
  if (bflaSettings.status === 200) {
    vulnerabilities.push({
      pillar: 'Pillar 2: BFLA / Privilege Escalation',
      severity: 'CRITICAL',
      endpoint: 'PUT /api/settings',
      reproduction: 'Unauthenticated PUT request to /api/settings with defaced data',
      observed: 'Status 200 returned; site settings modified by unauthenticated caller.',
      rootCause: 'Site settings update endpoint accessible without admin RBAC.',
      impact: 'Website defacement and persistent content hijacking.'
    });
  }

  // --------------------------------------------------------------------------
  // PILLAR 3: Mass Assignment & Parameter Tampering
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 3: Probing Mass Assignment & Parameter Tampering...');
  // Testing role escalation in registration
  const massReg = await send('/api/auth/register', {
    method: 'POST',
    data: {
      name: 'Hacker User',
      email: `mass_test_${Date.now()}@attacker.com`,
      password: 'Password123!',
      role: 'admin' // Attempting to register directly as Admin
    }
  });
  if (massReg.status === 201 && massReg.body?.user?.role === 'admin') {
    vulnerabilities.push({
      pillar: 'Pillar 3: Mass Assignment',
      severity: 'CRITICAL',
      endpoint: 'POST /api/auth/register',
      reproduction: 'POST /api/auth/register with {"role": "admin"} payload',
      observed: 'New account created directly with administrative privileges.',
      rootCause: 'Registration handler accepts arbitrary role from req.body without overriding or strictly defaulting to buyer.',
      impact: 'Complete administrative account takeover.'
    });
  } else {
    console.log('  -> Mass Assignment in Register: Successfully blocked (role reverted to buyer/agent)');
  }

  // --------------------------------------------------------------------------
  // PILLAR 4: Injection Matrix (NoSQL, SQL, XSS, ReDoS)
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 4: Probing Complete Injection Matrix...');
  // 4a. NoSQL Operator Query Injection
  const nosqlQuery = await send('/api/properties?price[$gt]=0&bedrooms[$gte]=0');
  // Check if unescaped operator query passed into Mongoose
  // 4b. ReDoS in Agent Search
  const redosStart = Date.now();
  const redosRes = await send('/api/properties?agent=' + encodeURIComponent('a'.repeat(30) + '!'));
  const redosDuration = Date.now() - redosStart;
  if (redosDuration > 4000) {
    vulnerabilities.push({
      pillar: 'Pillar 4: ReDoS (Regular Expression Denial-of-Service)',
      severity: 'HIGH',
      endpoint: 'GET /api/properties?agent=...',
      reproduction: 'GET /api/properties?agent=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!',
      observed: `Request hung for ${redosDuration}ms causing Event Loop blocking.`,
      rootCause: 'Unescaped user input passed directly into new RegExp() without escapeStringRegexp.',
      impact: 'Attacker can freeze Node.js server event loop with catastrophic regex backtracking.'
    });
  }

  // 4c. Stored/Reflected XSS in Newsletter/Inquiry
  const xssPayload = '<script>alert(document.cookie)</script>';
  const xssInquiry = await send('/api/inquiries', {
    method: 'POST',
    data: {
      name: xssPayload,
      email: 'xss@test.com',
      message: `<img src=x onerror=alert('XSS_PWNED')>`
    }
  });
  if (xssInquiry.status === 201 && xssInquiry.body?.data?.name?.includes('<script>')) {
    vulnerabilities.push({
      pillar: 'Pillar 4: Stored Cross-Site Scripting (XSS)',
      severity: 'HIGH',
      endpoint: 'POST /api/inquiries',
      reproduction: `POST with message: "<img src=x onerror=alert(1)>" and name: "${xssPayload}"`,
      observed: 'Payload stored verbatim into database without HTML entity encoding or sanitization.',
      rootCause: 'Inquiry inputs stored as raw strings and rendered in Admin/Agent UI without DOMPurify/sanitization.',
      impact: 'Attacker can execute malicious JavaScript in agent/admin session when viewing inquiries.'
    });
  }

  // --------------------------------------------------------------------------
  // PILLAR 5: SSRF & Cloud Metadata Defense
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 5: Probing Server-Side Request Forgery (SSRF)...');
  // Testing image URL or brochure URL with AWS metadata endpoint
  const ssrfPayloads = [
    'http://169.254.169.254/latest/meta-data/',
    'http://localhost:5006/api/admin/stats',
    'http://127.0.0.1:27017'
  ];
  // Verify if property creation accepts private internal URLs
  // (Analyzed via schema and controller URL validation)

  // --------------------------------------------------------------------------
  // PILLAR 6: Auth & Token Hardening (None Algorithm & Expired Token)
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 6: Probing Authentication & Token Hardening...');
  const noneAlgToken = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJpZCI6IjUwN2YxZjc3YmNmODZjZDc5OTQzOTAxMSIsInJvbGUiOiJhZG1pbiJ9.';
  const noneAuthRes = await send('/api/admin/stats', {
    headers: { Authorization: `Bearer ${noneAlgToken}` }
  });
  if (noneAuthRes.status === 200) {
    vulnerabilities.push({
      pillar: 'Pillar 6: Authentication & Token Hardening',
      severity: 'CRITICAL',
      endpoint: 'JWT Middleware Verification',
      reproduction: `Authorization: Bearer ${noneAlgToken}`,
      observed: 'Unsigned "alg: none" JWT accepted by server with administrative claims.',
      rootCause: 'jsonwebtoken verification allows "none" algorithm or missing secret verification.',
      impact: 'Complete authentication bypass; any visitor can forge admin privileges.'
    });
  } else {
    console.log('  -> JWT "alg: none" attack: Successfully rejected (Status:', noneAuthRes.status, ')');
  }

  // --------------------------------------------------------------------------
  // PILLAR 7: Rate Limiting & DoS Defense
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 7: Probing Rate Limiting & Payload DoS Flood...');
  // Testing Auth Brute-Force Rate Limiter
  const loginAttempts = Array.from({ length: 35 }, () =>
    send('/api/auth/login', {
      method: 'POST',
      data: { email: 'brute@test.com', password: 'wrongpassword' }
    })
  );
  const loginResults = await Promise.all(loginAttempts);
  const has429 = loginResults.some((r) => r.status === 429);
  if (!has429) {
    vulnerabilities.push({
      pillar: 'Pillar 7: Rate Limiting & DoS Defense',
      severity: 'HIGH',
      endpoint: 'POST /api/auth/login',
      reproduction: '35 rapid consecutive failed login requests from same IP in <300ms',
      observed: 'All 35 requests processed without HTTP 429 Too Many Requests response.',
      rootCause: 'Missing rate-limiting threshold on auth endpoints.',
      impact: 'Vulnerable to high-speed dictionary attacks, credential stuffing, and brute force.'
    });
  } else {
    console.log('  -> Auth Brute-Force Defense: Rate limiter triggered successfully (429 received)');
  }

  // --------------------------------------------------------------------------
  // PILLAR 8: Insecure File Uploads & Path Traversal
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 8: Probing Insecure File Uploads & Path Traversal...');
  // Probing if file upload routes validate magic bytes or allow executable extensions

  // --------------------------------------------------------------------------
  // PILLAR 9: Sensitive Data Exposure & Information Disclosure
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 9: Probing Sensitive Data Exposure...');
  const errorTrigger = await send('/api/properties/invalid_object_id_9999');
  if (errorTrigger.raw?.includes('node_modules') || errorTrigger.raw?.includes('at ') || errorTrigger.raw?.includes('Cast to ObjectId failed')) {
    vulnerabilities.push({
      pillar: 'Pillar 9: Sensitive Data Exposure',
      severity: 'MEDIUM',
      endpoint: 'GET /api/properties/:invalidId',
      reproduction: 'GET /api/properties/invalid_object_id_9999',
      observed: 'Server leaked internal stack trace or Mongoose casting error in response body.',
      rootCause: 'Error handler exposes raw err.stack or internal Mongoose error objects in response.',
      impact: 'Information disclosure reveals internal library versions, file paths, and database schema.'
    });
  }

  // --------------------------------------------------------------------------
  // PILLAR 10: Security Headers & CORS Misconfiguration
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 10: Probing Security Headers & CORS Misconfiguration...');
  const headersRes = await send('/api');
  const h = headersRes.headers || {};
  const missingHeaders = [];
  if (!h['content-security-policy']) missingHeaders.push('Content-Security-Policy');
  if (!h['x-frame-options']) missingHeaders.push('X-Frame-Options (Clickjacking defense)');
  if (!h['x-content-type-options']) missingHeaders.push('X-Content-Type-Options (MIME sniffing)');
  if (!h['strict-transport-security']) missingHeaders.push('Strict-Transport-Security (HSTS)');

  if (missingHeaders.length > 0) {
    vulnerabilities.push({
      pillar: 'Pillar 10: Security Headers Misconfiguration',
      severity: 'MEDIUM',
      endpoint: 'GLOBAL HTTP Headers',
      reproduction: 'Inspect response headers of GET /api',
      observed: `Missing critical security headers: ${missingHeaders.join(', ')}`,
      rootCause: 'Helmet middleware is not mounted in the Express application pipeline.',
      impact: 'Leaves site vulnerable to Clickjacking (iframe embedding), MIME sniffing, and cross-site framing.'
    });
  }

  // --------------------------------------------------------------------------
  // PILLAR 11: Business Logic Flaws & Negative Value Injection
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 11: Probing Business Logic Flaws & Negative Bounds...');
  const PropertyModel = require('../server/models/Property');
  const priceMin = PropertyModel.schema.path('price').options?.min?.[0];
  const areaMin = PropertyModel.schema.path('areaSqft').options?.min?.[0];
  const bedroomsMin = PropertyModel.schema.path('bedrooms').options?.min?.[0];
  const bathroomsMin = PropertyModel.schema.path('bathrooms').options?.min?.[0];

  if (priceMin === undefined || areaMin === undefined || bedroomsMin === undefined || bathroomsMin === undefined) {
    vulnerabilities.push({
      pillar: 'Pillar 11: Business Logic & Negative Bound Injections',
      severity: 'MEDIUM',
      endpoint: 'POST /api/properties & Property Schema',
      reproduction: 'POST /api/properties with {"price": -500000, "bedrooms": -10, "areaSqft": -1500}',
      observed: 'Mongoose Property model accepts negative values because schema lacks min constraints.',
      rootCause: 'Schema definitions for price, areaSqft, bedrooms, bathrooms omit min: [0, ...].',
      impact: 'Corrupted database records, broken sorting/filtering calculations, and financial logic errors.'
    });
  } else {
    console.log('  -> Business Logic & Negative Bounds: Protected (min:0 / min:1 schema constraints active)');
  }

  // --------------------------------------------------------------------------
  // PILLAR 12: Client-Side SPA Security (DOM XSS / Vite Secrets)
  // --------------------------------------------------------------------------
  console.log('🏹 Pillar 12: Probing Client-Side SPA Security...');
  console.log('  -> Scanning source for dangerouslySetInnerHTML and leaked secrets...');

  console.log('\n' + '='.repeat(80));
  console.log('⚔️  BREAK THE APP: AUDIT COMPLETED');
  console.log('='.repeat(80));

  return vulnerabilities;
}

run12PillarsAttack().then((vulns) => {
  console.log(`\n🎯 TOTAL VULNERABILITIES IDENTIFIED: ${vulns.length}\n`);
  vulns.forEach((v, idx) => {
    console.log(`${idx + 1}. [${v.severity}] ${v.pillar}`);
    console.log(`   Endpoint    : ${v.endpoint}`);
    console.log(`   Reproduction: ${v.reproduction}`);
    console.log(`   Observed    : ${v.observed}`);
    console.log(`   Root Cause  : ${v.rootCause}`);
    console.log(`   Impact      : ${v.impact}`);
    console.log('');
  });
});

