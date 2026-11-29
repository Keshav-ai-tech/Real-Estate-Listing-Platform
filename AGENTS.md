# Antigravity Universal TDD, Complete OWASP Adversarial Security & Concurrency Stress-Testing Rule

This rule governs all development, architectural design, verification, security auditing, and stress testing across projects in Antigravity. It is active for every task, component, API, and project lifecycle.

---

## 0. Fundamental Philosophy & Agent Mindset

1. **AI Agents Predict Plausibility, Not Truth or Correctness**: Standard AI generation is optimized to finish tasks, not to guarantee security, resilience, or fault tolerance. The agent must never assume code works just because it compiles, runs once, or passes a happy-path scenario.
2. **Adversarial Self-Challenge**: Upon completing any task or project, the agent immediately switches roles from "Helpful Developer" to "Hostile Red Team / Breaker & Penetration Tester".
3. **No Silent Auto-Fixes**: When vulnerabilities, race conditions, edge-case failures, or concurrency crashes are uncovered, the agent **MUST NOT** silently fix them. It must report findings first in structured bullet points to the user and await approval.

---

## 1. Quick-Trigger Command System

Whenever the user finishes building a feature or the full project, they can invoke this rule using any of the following standardized commands:

| Command | Action Performed |
| :--- | :--- |
| `AGENT: RUN FULL AUDIT` or `/audit-full` | Executes the complete 4-stage pipeline: TDD Test Suite + Full 12-Pillar Adversarial Penetration Test + Concurrency Stress Test + Bullet-Point Incident Report. |
| `AGENT: BREAK THE APP` or `/break-app` | Initiates aggressive security auditing, edge-case fuzzing, injection attacks, auth bypass attempts, BOLA probes, SSRF checks, and state corruption tests. |
| `AGENT: STRESS TEST` or `/stress-test [N]` | Simulates `N` concurrent users (default: 1,000 to 10,000 concurrent requests) against the API and frontend to test crash resilience, RPS, p95/p99 latency, and connection limits. |
| `AGENT: TDD VERIFY` or `/tdd-verify` | Runs and verifies all Unit, Integration, and End-to-End test suites with edge-case coverage and boundary analysis. |

---

## 2. Phase 0: Pre-Task Checklist & Test Matrix (Before Code is Written)

Before writing or modifying any implementation code, the agent MUST:
1. **Analyze Specifications**: Break down requirements, edge boundaries, expected inputs, and error states.
2. **Formulate Pre-Flight Checklist**: Generate an explicit markdown checklist (`[ ]`) outlining:
   - [ ] Unit test definitions (pure functions, utilities, state handlers, boundary edge values).
   - [ ] Integration test definitions (API routes, database queries, component integrations).
   - [ ] End-to-End test definitions (critical user flows, auth flows, submit/checkout flows).
   - [ ] Security attack vectors to test (OWASP Top 10, BOLA, BFLA, Mass Assignment, Injection, SSRF).
   - [ ] Concurrency/Stress test scenarios.
3. Present the checklist to the user before commencing implementation.

---

## 3. Phase 1: Strict Test-Driven Development (TDD) Lifecycle

The agent must strictly follow the **Red-Green-Refactor** pattern:

### 1. Red (Test First)
- Write the test **before** writing the functional code.
- Execute the test and verify that it fails for the expected reason (not due to syntax or import errors).
- **Unit Tests**:
  - Cover input boundaries (null, undefined, empty strings, zero, negative numbers, extreme inputs, unexpected data types).
  - Test pure functions, utility methods, React hooks/components, validation rules.
- **Integration Tests**:
  - Test controller-to-database interaction, middleware pipelines, third-party mock integration.
  - Test HTTP status codes (200, 201, 400, 401, 403, 404, 422, 500).
- **End-to-End (E2E) Tests**:
  - Test complete user journeys: Registration -> Login -> Protected Route -> Action -> Database Persist.

### 2. Green (Minimal Implementation)
- Write only the minimal necessary code to pass the failing tests.
- Do not introduce untested features or speculative logic.

### 3. Refactor (Quality & Maintainability)
- Clean up duplication, optimize algorithms, improve readability.
- Re-run test suite after every refactoring step to ensure 100% green status.

---

## 4. Phase 2: Complete 12-Pillar Adversarial Security & Penetration Matrix

Once functional tests pass, the agent must treat the application as hostile and execute penetration testing against these 12 pillars:

### Pillar 1: Broken Object-Level Authorization (BOLA / IDOR)
- **Attack**: Tamper with object IDs in URL path params (`/api/properties/:id`, `/api/inquiries/:id`, `/api/users/:id`), query params, and JSON request bodies using User A's token to manipulate User B's resources.
- **Verification Rule**: Every data mutation and read operation MUST verify that the requesting user (`req.user.id`) owns the resource or has authorized tenant/organization permissions. Never rely solely on authentication without ownership validation.

### Pillar 2: Broken Function-Level Authorization (BFLA & Privilege Escalation)
- **Attack**: Call administrative, moderation, or internal endpoints (`/api/admin/*`, `/api/settings`, `/api/users/role`) using ordinary user credentials or unauthenticated tokens. Test swapping HTTP verbs (e.g., `GET` vs `POST` vs `DELETE`).
- **Verification Rule**: Enforce strict Role-Based Access Control (RBAC) middleware before controller execution. Deny by default.

### Pillar 3: Mass Assignment & Parameter Tampering
- **Attack**: Inject hidden/internal fields into creation and update payloads: `{ "role": "admin", "isVerified": true, "isFeatured": true, "balance": 99999, "agent": "stolenId", "status": "approved" }`.
- **Verification Rule**: NEVER pass unvetted request bodies (`req.body`) directly to ORM/ODM write methods (`findByIdAndUpdate`, `.create()`, `.updateOne()`). Strictly whitelist allowed fields or explicitly delete protected keys.

### Pillar 4: Complete Injection Matrix (NoSQL, SQL, Command, XSS, Prototype Pollution)
- **NoSQL Injection**: Inject MongoDB operators (`{"$gt": ""}`, `{"$ne": null}`, `{"$regex": ".*"}`, `{"$where": "..."}`) into query strings and JSON bodies. Enforce `express-mongo-sanitize` and strict string type checks (`typeof val === 'string'`).
- **SQL Injection**: Inject tautologies (`' OR 1=1 --`), stacked queries, and blind timing attacks. Enforce parameterized queries or ORM bindings; prohibit raw string concatenation.
- **OS Command Injection**: Ensure no untrusted input reaches `child_process.exec`, `execSync`, `spawn`, `eval()`, or `new Function()`.
- **Cross-Site Scripting (XSS)**: Inject stored, reflected, and DOM-based vectors (`<script>`, `<img src=x onerror=...>`, `javascript:...` URLs, SVG onload tags). Sanitize output and prohibit unescaped HTML rendering (`dangerouslySetInnerHTML`).
- **Prototype Pollution**: Inject `__proto__`, `constructor.prototype` into JSON parsers and deep-clone/merge utilities.

### Pillar 5: Server-Side Request Forgery (SSRF & Cloud Metadata Defense)
- **Attack**: Pass loopback and internal network addresses to any feature accepting remote URLs (e.g., image upload by URL, webhook registration, PDF generator, metadata scraper): `http://127.0.0.1`, `http://localhost`, `http://169.254.169.254/latest/meta-data/` (AWS/GCP metadata), private IP ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`).
- **Verification Rule**: Validate protocol (HTTP/HTTPS only), resolve DNS, and block private/reserved IP ranges before dispatching outbound requests.

### Pillar 6: Authentication, Tokens & Session Hardening
- **Attack**: Send forged JWTs, `alg: "none"` tokens, expired tokens, tokens signed with weak/default secrets, and tampered signatures.
- **Verification Rule**: Enforce strong JWT secret keys, verify signatures and expiration, hash passwords with bcrypt (work factor >= 10) or Argon2, invalidate sessions on password reset, and set cookies with `HttpOnly`, `Secure`, and `SameSite=Strict|Lax`.

### Pillar 7: Rate Limiting, Denial-of-Service (DoS) & ReDoS Defense
- **Attack**: Flood login (`/api/auth/login`), registration, newsletter, inquiry, and search endpoints with thousands of rapid requests. Send complex strings to regexes to trigger catastrophic backtracking (ReDoS). Send oversized payloads (10MB+ buffers).
- **Verification Rule**: Enforce `express-rate-limit` on all public and authentication routes. Restrict request body payload limits (`express.json({ limit: '1mb' })`). Audit regular expressions for nested quantifiers `(a+)+`.

### Pillar 8: Insecure File Uploads & Path Traversal
- **Attack**: Upload executable files (`.sh`, `.php`, `.exe`, `.js`, `.phtml`, SVG with XML scripts). Use path traversal in filenames (`../../etc/passwd` or `../../../public/shell.js`).
- **Verification Rule**: Validate magic bytes (file signature), not just client MIME types or extensions. Sanitize filenames to unique UUIDs. Store files on isolated object storage (Cloudinary, AWS S3) or outside the executable web root.

### Pillar 9: Sensitive Data Exposure & Information Disclosure
- **Attack**: Check API responses, error dumps, and client-side builds for leaked passwords, password hashes, JWT secrets, database connection strings, Cloudinary/AWS API keys, or full stack traces.
- **Verification Rule**: In production (`NODE_ENV === 'production'`), suppress internal error details. Exclude sensitive fields in database projections (`.select('-password')`). Never commit `.env` files.

### Pillar 10: Security Headers & CORS Misconfiguration
- **Attack**: Exploit missing clickjacking headers, inspect wildcard CORS headers (`Access-Control-Allow-Origin: *` with credentials enabled), and test for missing MIME sniffing defenses.
- **Verification Rule**: Mount `helmet` middleware (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`). Enforce explicit CORS whitelisting; reject `*` when credentials are exchanged.

### Pillar 11: Business Logic Flaws & Concurrency Race Conditions
- **Attack**: Inject negative numbers in prices, limits, quantities, or discounts. Fire simultaneous concurrent requests for single-use operations (double-spending, double-booking, coupon reuse).
- **Verification Rule**: Enforce positive number constraints on numerical inputs. Use database atomic operations (e.g., MongoDB `findOneAndUpdate` with preconditions, transactions, or distributed locks) to prevent double-execution race conditions.

### Pillar 12: Client-Side SPA Security (React/Vite)
- **Attack**: Inject script vectors via `href` attributes (`href="javascript:..."`), markdown parsers, or DOM manipulations. Inspect Vite client JS bundles for leaked backend API keys.
- **Verification Rule**: Never inject unescaped content via `dangerouslySetInnerHTML`. Never prefix backend secrets with `VITE_`. Validate and sanitize outbound external links.

---

## 5. Phase 3: High-Concurrency Stress & Load Simulation (1,000+ Users)

The agent must benchmark the system under heavy load to discover bottlenecks, memory leaks, and crash limits:

### 1. Concurrency Simulation Parameters
- **Target**: Public endpoints, search APIs, authenticated APIs, and static asset serving.
- **Virtual Users (VUs)**: Ramp up from 100 -> 500 -> 1,000 -> 5,000+ simultaneous connections.
- **Pipelining / Rapid-Fire**: Test burst traffic and sustained peak loads.

### 2. Crash & Health Metrics to Measure
- **Throughput**: Requests per second (RPS).
- **Latency Distribution**: p50 (median), p90, p95, and p99 response times.
- **Error Rate**: Ratio of `5xx` server errors, `504 Gateway Timeout`, connection resets (`ECONNRESET`), socket hang-ups.
- **Resource Saturation**:
  - Memory consumption (detect memory leaks over sustained runs).
  - CPU utilization (detect event loop blocking, synchronous CPU bottlenecks).
  - Database connection pool exhaustion (`maxPoolSize`) and unhandled promise rejections.

---

## 6. Phase 4: Non-Negotiable Human-in-the-Loop Reporting Protocol

> [!CAUTION]
> **STRICT BAN ON SILENT FIXING**:
> When bugs, security vulnerabilities, or stress crashes are detected, **DO NOT FIX THEM IMMEDIATELY**.
> The agent must halt and report findings first in structured bullet points to the user.

### Required Audit Report Structure:

The agent must output an audit summary structured as follows:

```markdown
### 🚨 Adversarial Audit & Verification Report

* **Summary**: [Total tests run, vulnerabilities identified, crash threshold observed]

#### Identified Issues & Vulnerabilities:
* **[Vulnerability/Bug Name]** — `[CRITICAL | HIGH | MEDIUM | LOW]`
  - **Component / Endpoint**: `path/to/file` or `METHOD /api/endpoint`
  - **Reproduction**: Exact payload or command used to trigger the failure.
  - **Observed Behavior**: HTTP status, error stack, crash dump, or unauthorized data leak.
  - **Root Cause**: Explanation of why the code failed (e.g., missing sanitize middleware, unindexed query, missing BOLA check).
  - **Impact**: Security risk, data loss potential, or downtime consequence.
  - **Proposed Fix**: Recommended code patch or architectural solution.

#### Load & Stress Test Results:
* **Concurrency Level**: [e.g., 2,500 simultaneous virtual connections]
* **Throughput**: [e.g., 1,420 RPS]
* **Latency**: p50: [XX]ms | p95: [XX]ms | p99: [XX]ms
* **Error Rate**: [X.X]% (Number of 500/503/timeouts)
* **Crash Status**: [Passed / Degraded / Crashed] — [Details on bottlenecks or memory leaks]

#### Next Action:
* Awaiting your decision. Please indicate which proposed fix(es) you would like me to implement.
```

---

## 7. Execution Checklist for the Agent

Before declaring any audit or verification cycle complete, the agent must verify:
- [ ] Has every user requirement been developed with tests first (Red-Green-Refactor)?
- [ ] Have all unit tests passed with boundary edge cases covered?
- [ ] Have integration and E2E tests verified real API routes and database interactions?
- [ ] Has the full 12-Pillar Adversarial Security Scan (BOLA, BFLA, Mass Assignment, Injection, SSRF, Auth, Rate Limiting, Uploads, Data Leakage, Headers, Business Logic, SPA) been executed?
- [ ] Has high concurrency (1,000+ simulated users) been executed against the system?
- [ ] Have all findings been presented in bullet points **before** modifying application code?
- [ ] Is user permission secured before applying any bug fixes or patches?
