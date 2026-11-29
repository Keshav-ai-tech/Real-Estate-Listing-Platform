import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

describe('Legal Pages Content & Routing - Unit Tests (TDD - Red Phase)', () => {
  test('PrivacyPolicy component and legal sections should exist and be comprehensive', async () => {
    const privacyPath = path.join(rootDir, 'src/pages/PrivacyPolicy.jsx');
    assert.ok(fs.existsSync(privacyPath), 'src/pages/PrivacyPolicy.jsx must exist');

    const content = fs.readFileSync(privacyPath, 'utf8');
    assert.match(content, /Privacy Policy/i, 'Must contain title Privacy Policy');
    assert.match(content, /Information We Collect/i, 'Must cover information collection');
    assert.match(content, /GDPR|CCPA/i, 'Must address global data privacy regulations');
    assert.match(content, /Confidentiality|Discretion/i, 'Must address luxury real estate discretion');
    assert.match(content, /Cookies/i, 'Must disclose cookie usage and preferences');
    assert.match(content, /Data Retention|Security/i, 'Must disclose data security standards');
    assert.match(content, /Terms of Service/i, 'Must provide cross-link to Terms of Service');
  });

  test('TermsOfService component and legal sections should exist and be comprehensive', async () => {
    const termsPath = path.join(rootDir, 'src/pages/TermsOfService.jsx');
    assert.ok(fs.existsSync(termsPath), 'src/pages/TermsOfService.jsx must exist');

    const content = fs.readFileSync(termsPath, 'utf8');
    assert.match(content, /Terms of Service/i, 'Must contain title Terms of Service');
    assert.match(content, /Property Listings|Listing Accuracy/i, 'Must govern listing representations');
    assert.match(content, /Intellectual Property|Photography/i, 'Must protect architectural media');
    assert.match(content, /Limitation of Liability/i, 'Must define liability limitations');
    assert.match(content, /Arbitration|Dispute Resolution/i, 'Must include dispute resolution mechanism');
    assert.match(content, /Privacy Policy/i, 'Must provide cross-link to Privacy Policy');
  });

  test('Footer should link to Privacy Policy and Terms of Service via proper client-side routes', () => {
    const footerPath = path.join(rootDir, 'src/components/layout/Footer.jsx');
    const footerContent = fs.readFileSync(footerPath, 'utf8');

    // Should NOT have dummy href="#" for legal links
    assert.doesNotMatch(
      footerContent,
      /<a href="#"[^>]*>Privacy Policy<\/a>/,
      'Footer must not contain href="#" for Privacy Policy'
    );
    assert.doesNotMatch(
      footerContent,
      /<a href="#"[^>]*>Terms of Service<\/a>/,
      'Footer must not contain href="#" for Terms of Service'
    );

    // Should link to /privacy and /terms
    assert.match(footerContent, /to="\/privacy"/, 'Footer must link to /privacy');
    assert.match(footerContent, /to="\/terms"/, 'Footer must link to /terms');
  });

  test('App.jsx should register routes for /privacy and /terms', () => {
    const appPath = path.join(rootDir, 'src/App.jsx');
    const appContent = fs.readFileSync(appPath, 'utf8');

    assert.match(appContent, /path="privacy"/, 'App.jsx must route privacy');
    assert.match(appContent, /path="terms"/, 'App.jsx must route terms');
  });
});

