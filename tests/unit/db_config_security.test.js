import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');
const require = createRequire(import.meta.url);

describe('Database Config Secret Hygiene - Unit Tests (TDD)', () => {
  test('server/config/db.js must not contain hardcoded MongoDB credentials or Atlas URI', () => {
    const dbConfigPath = path.join(rootDir, 'server/config/db.js');
    const content = fs.readFileSync(dbConfigPath, 'utf8');

    assert.doesNotMatch(
      content,
      /mongodb(\+srv)?:\/\/[^'"`\s]+:[^'"`\s]+@/i,
      'db.js must not embed MongoDB username/password credentials'
    );
    assert.doesNotMatch(
      content,
      /DEFAULT_MONGO_URI/,
      'db.js must not define a hardcoded DEFAULT_MONGO_URI fallback'
    );
    assert.doesNotMatch(
      content,
      /admin@123|admin@estate\.com/i,
      'db.js must not hardcode default administrator credentials'
    );
    assert.doesNotMatch(
      content,
      /password:\s*['"][^'"]+['"]/,
      'db.js must not contain hardcoded password literals'
    );
  });

  test('connectDB should throw a clear error when MONGO_URI is missing', async () => {
    const originalMongoUri = process.env.MONGO_URI;
    delete process.env.MONGO_URI;

    try {
      const connectDB = require('../../server/config/db.js');
      await assert.rejects(
        () => connectDB(),
        /MONGO_URI/i,
        'connectDB must reject with a descriptive MONGO_URI error when unset'
      );
    } finally {
      if (originalMongoUri !== undefined) {
        process.env.MONGO_URI = originalMongoUri;
      }
    }
  });
});
