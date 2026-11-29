/**
 * High-Concurrency Stress & Load Testing Harness
 * Simulates thousands of concurrent virtual users against the target website/API
 * Measures throughput (RPS), latency percentiles (p50, p95, p99), error rates, and crash limits.
 *
 * Usage:
 *   node scripts/stress_test.js [targetUrl] [concurrency] [totalRequests]
 * Example:
 *   node scripts/stress_test.js http://localhost:5001/api/properties 1000 5000
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

const targetUrl = process.argv[2] || process.env.TEST_URL || 'http://localhost:5001/api';
const concurrency = parseInt(process.argv[3] || process.env.CONCURRENCY || '1000', 10);
const totalRequests = parseInt(process.argv[4] || process.env.TOTAL_REQUESTS || '3000', 10);

console.log('='.repeat(70));
console.log('🚀 HIGH-CONCURRENCY STRESS SIMULATOR (Thousands of Users)');
console.log('='.repeat(70));
console.log(`Target URL       : ${targetUrl}`);
console.log(`Concurrency (VUs): ${concurrency} simultaneous connections`);
console.log(`Total Requests   : ${totalRequests}`);
console.log('Starting stress attack...\n');

const parsedUrl = new URL(targetUrl);
const client = parsedUrl.protocol === 'https:' ? https : http;

const agent = new client.Agent({
  keepAlive: true,
  maxSockets: concurrency * 2,
  timeout: 10000
});

const stats = {
  started: Date.now(),
  completed: 0,
  successful: 0,
  clientErrors: 0, // 4xx
  serverErrors: 0, // 5xx
  connectionErrors: 0, // ECONNRESET, ETIMEDOUT, etc.
  latencies: [],
  statusCodes: {}
};

let active = 0;
let sent = 0;

function sendSingleRequest() {
  if (sent >= totalRequests) return;
  sent++;
  active++;

  const reqStart = Date.now();
  const req = client.request(
    {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      agent,
      headers: {
        'User-Agent': 'AntigravityStressBot/1.0',
        Accept: 'application/json, text/plain, */*'
      },
      timeout: 8000
    },
    (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        const latency = Date.now() - reqStart;
        stats.latencies.push(latency);
        stats.completed++;
        stats.statusCodes[res.statusCode] = (stats.statusCodes[res.statusCode] || 0) + 1;

        if (res.statusCode >= 200 && res.statusCode < 300) {
          stats.successful++;
        } else if (res.statusCode >= 400 && res.statusCode < 500) {
          stats.clientErrors++;
        } else if (res.statusCode >= 500) {
          stats.serverErrors++;
        }

        active--;
        dispatch();
      });
    }
  );

  req.on('error', (err) => {
    stats.completed++;
    stats.connectionErrors++;
    active--;
    dispatch();
  });

  req.on('timeout', () => {
    req.destroy(new Error('TIMEOUT'));
  });

  req.end();
}

function dispatch() {
  while (active < concurrency && sent < totalRequests) {
    sendSingleRequest();
  }

  if (stats.completed >= totalRequests) {
    printReport();
  }
}

function percentile(arr, p) {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.floor((p / 100) * sorted.length);
  return sorted[Math.min(idx, sorted.length - 1)];
}

function printReport() {
  const durationSec = (Date.now() - stats.started) / 1000;
  const rps = (stats.completed / (durationSec || 1)).toFixed(2);
  const avgLatency = (stats.latencies.reduce((a, b) => a + b, 0) / (stats.latencies.length || 1)).toFixed(2);

  console.log('\n' + '='.repeat(70));
  console.log('📊 HIGH-CONCURRENCY STRESS REPORT');
  console.log('='.repeat(70));
  console.log(`Duration          : ${durationSec.toFixed(2)} seconds`);
  console.log(`Throughput (RPS)  : ${rps} requests/sec`);
  console.log(`Completed Total   : ${stats.completed}`);
  console.log(`2xx Success       : ${stats.successful} (${((stats.successful / stats.completed) * 100).toFixed(1)}%)`);
  console.log(`4xx Client Errors : ${stats.clientErrors}`);
  console.log(`5xx Server Errors : ${stats.serverErrors}`);
  console.log(`Crashes / Drops   : ${stats.connectionErrors}`);
  console.log('\nStatus Code Breakdown:');
  console.dir(stats.statusCodes);

  console.log('\nLatency Distribution:');
  console.log(`  Min Latency     : ${Math.min(...stats.latencies, 0)} ms`);
  console.log(`  Avg Latency     : ${avgLatency} ms`);
  console.log(`  p50 (Median)    : ${percentile(stats.latencies, 50)} ms`);
  console.log(`  p90 Latency     : ${percentile(stats.latencies, 90)} ms`);
  console.log(`  p95 Latency     : ${percentile(stats.latencies, 95)} ms`);
  console.log(`  p99 Latency     : ${percentile(stats.latencies, 99)} ms`);
  console.log(`  Max Latency     : ${Math.max(...stats.latencies, 0)} ms`);

  const crashRate = ((stats.serverErrors + stats.connectionErrors) / stats.completed) * 100;
  console.log('\nCrash & Resilience Assessment:');
  if (crashRate > 20) {
    console.log(`🚨 CRITICAL: System crashed or dropped ${crashRate.toFixed(1)}% of requests under load.`);
  } else if (crashRate > 5) {
    console.log(`⚠️ WARNING: High error rate of ${crashRate.toFixed(1)}% under load.`);
  } else {
    console.log(`✅ STABLE: Under ${concurrency} virtual concurrent users, error rate was ${crashRate.toFixed(2)}%.`);
  }
  console.log('='.repeat(70));
  process.exit(crashRate > 20 ? 1 : 0);
}

// Start simulation
for (let i = 0; i < concurrency; i++) {
  dispatch();
}

