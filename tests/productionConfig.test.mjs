import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pathExists, readJson, readText } from '../scripts/utils/fsHelpers.mjs';

describe('production deployment configuration', () => {
  it('declares vite and required production scripts in package.json and lockfile', () => {
    const pkg = readJson('package.json');
    const lock = readJson('package-lock.json');

    assert.equal(pkg.scripts?.build, 'vite build');
    assert.ok(pkg.scripts?.test, 'Missing test script');
    assert.ok(pkg.scripts?.precheck, 'Missing precheck script');
    assert.ok(
      pkg.devDependencies?.vite || pkg.dependencies?.vite,
      'vite must be declared in package.json to prevent BUILD_UTILS_SPAWN_127'
    );

    const rootEntry = lock.packages?.[''];
    assert.ok(rootEntry, 'Missing root lockfile entry');
    assert.equal(rootEntry.devDependencies?.vite, pkg.devDependencies?.vite);
    assert.ok(lock.packages?.['node_modules/vite'], 'Missing vite in lockfile');
    assert.notEqual(lock.packages?.['node_modules/vite']?.peer, true);
  });

  it('configures Vercel SPA routing and caching headers', () => {
    const vercel = readJson('vercel.json');
    assert.equal(vercel.outputDirectory, 'dist');
    assert.ok(
      Array.isArray(vercel.rewrites) &&
        vercel.rewrites.some((rule) => rule.destination === '/index.html')
    );
    assert.ok(
      Array.isArray(vercel.headers) &&
        vercel.headers.some((h) => h.source === '/sw.js')
    );
  });

  it('provides valid PWA manifest, icons, and safe service worker', () => {
    const manifest = readJson('public/manifest.webmanifest');
    assert.equal(manifest.start_url, '/');
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
    for (const icon of manifest.icons) {
      assert.ok(pathExists(`public${icon.src}`), `Missing icon public${icon.src}`);
    }

    const sw = readText('public/sw.js');
    assert.ok(sw.includes("url.pathname === '/sw.js'"));
    assert.ok(sw.includes('isCacheableBasicResponse'));
  });

  it('provides .gitignore covering dependencies, build artifacts, and env files', () => {
    assert.ok(pathExists('.gitignore'));
    const gitignore = readText('.gitignore');
    for (const entry of ['node_modules/', 'dist/', '.env', '.vite/', '.vercel/']) {
      assert.ok(gitignore.includes(entry), `.gitignore missing ${entry}`);
    }
  });
});
