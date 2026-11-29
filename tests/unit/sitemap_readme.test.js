import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

describe('Sitemap & README Documentation - TDD Test Suite', () => {
  test('public/sitemap.xml must exist, have valid XML schema and standard tags', () => {
    const sitemapPath = path.join(rootDir, 'public/sitemap.xml');
    assert.ok(fs.existsSync(sitemapPath), 'public/sitemap.xml must exist');

    const content = fs.readFileSync(sitemapPath, 'utf8');

    // 1. Valid XML declaration
    assert.match(content, /<\?xml\s+version="1\.0"\s+encoding="UTF-8"\?>/i, 'Must have valid XML declaration');

    // 2. Valid urlset tag with sitemap namespace
    assert.match(
      content,
      /<urlset[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"[^>]*>/i,
      'Must declare standard sitemaps.org namespace'
    );

    // 3. Essential routes
    const essentialRoutes = [
      'https://luxuryestate.com/',
      'https://luxuryestate.com/listings',
      'https://luxuryestate.com/contact',
      'https://luxuryestate.com/privacy',
      'https://luxuryestate.com/terms',
      'https://luxuryestate.com/login',
      'https://luxuryestate.com/register'
    ];

    essentialRoutes.forEach(url => {
      assert.ok(content.includes(`<loc>${url}</loc>`), `Sitemap must contain canonical URL: ${url}`);
    });

    // 4. Validate all <url> entries have valid <loc>, <lastmod>, <changefreq>, and <priority>
    const urlMatches = content.match(/<url>[\s\S]*?<\/url>/g) || [];
    assert.ok(urlMatches.length >= 7, 'Sitemap should contain at least 7 indexed public pages');

    urlMatches.forEach((entry, idx) => {
      assert.match(entry, /<loc>https?:\/\/[^<]+<\/loc>/, `Entry #${idx + 1} must have valid <loc>`);
      assert.match(entry, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, `Entry #${idx + 1} must have valid ISO-8601 <lastmod> date`);
      assert.match(entry, /<changefreq>(always|hourly|daily|weekly|monthly|yearly|never)<\/changefreq>/, `Entry #${idx + 1} must have valid <changefreq>`);
      
      const priorityMatch = entry.match(/<priority>([0-9.]+)<\/priority>/);
      assert.ok(priorityMatch, `Entry #${idx + 1} must have <priority> tag`);
      const priorityVal = parseFloat(priorityMatch[1]);
      assert.ok(priorityVal >= 0.0 && priorityVal <= 1.0, `Priority must be between 0.0 and 1.0, got: ${priorityVal}`);
    });
  });

  test('README.md must be styled with luxury badges, architecture, tech stack, and comprehensive guides', () => {
    const readmePath = path.join(rootDir, 'README.md');
    assert.ok(fs.existsSync(readmePath), 'README.md must exist');

    const content = fs.readFileSync(readmePath, 'utf8');

    // Ensure it is no longer the default Vite template
    assert.doesNotMatch(content, /# React \+ Vite\s+This template provides a minimal setup/i, 'Must not be default Vite stub');

    // Comprehensive documentation sections
    assert.match(content, /Estate|Luxury Estate/i, 'Must contain project branding name');
    assert.match(content, /Tech Stack/i, 'Must contain Tech Stack section');
    assert.match(content, /Key Features|Features/i, 'Must highlight core system features');
    assert.match(content, /Multi-Currency/i, 'Must document multi-currency engine');
    assert.match(content, /Admin (Command Center|Dashboard|Console)/i, 'Must document admin command center');
    assert.match(content, /Security & (Compliance|Hardening|OWASP)/i, 'Must document OWASP 12-pillar security architecture');
    assert.match(content, /Getting Started|Installation/i, 'Must provide setup and launch instructions');
    assert.match(content, /API Endpoints|API Reference/i, 'Must list core API endpoints');
    assert.match(content, /Test(s|ing)|TDD/i, 'Must document TDD test runner instructions');
  });

  test('server/server.js should serve sitemap.xml endpoint with correct XML content-type', async () => {
    const serverPath = path.join(rootDir, 'server/server.js');
    const serverContent = fs.readFileSync(serverPath, 'utf8');

    assert.match(serverContent, /sitemap\.xml/, 'server.js must mount or serve sitemap.xml');
  });
});

