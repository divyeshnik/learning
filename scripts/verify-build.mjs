import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  formatBytes,
  pathExists,
  readText,
  resolveFromRoot,
} from './utils/fsHelpers.mjs';

const MAX_CSS_BYTES = 120 * 1024;
const MAX_APP_JS_BYTES = 350 * 1024;
const MAX_DATA_JS_BYTES = 1024 * 1024;

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function listFilesRecursive(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

export function verifyBuildOutput(outDir = 'dist') {
  const normalizedOutDir = outDir.replace(/\/+$/, '');
  assert(
    pathExists(normalizedOutDir),
    `${normalizedOutDir}/ directory does not exist. Run "npm run build" first.`
  );
  assert(
    pathExists(`${normalizedOutDir}/index.html`),
    `${normalizedOutDir}/index.html is missing.`
  );

  const html = readText(`${normalizedOutDir}/index.html`);
  assert(
    html.includes('<div id="root"></div>'),
    `${normalizedOutDir}/index.html missing #root mount node.`
  );
  assert(
    !html.includes('/src/main.jsx'),
    `${normalizedOutDir}/index.html still references raw /src/main.jsx instead of built bundle.`
  );

  const assetRefs = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
  assert(
    assetRefs.some((ref) => ref.startsWith('/assets/') && ref.endsWith('.js')),
    `No built JS bundle referenced in ${normalizedOutDir}/index.html.`
  );
  assert(
    assetRefs.some((ref) => ref.startsWith('/assets/') && ref.endsWith('.css')),
    `No built CSS bundle referenced in ${normalizedOutDir}/index.html.`
  );

  for (const ref of assetRefs) {
    const distRel = `${normalizedOutDir}${ref}`;
    assert(pathExists(distRel), `Referenced asset "${ref}" not found at ${distRel}.`);
  }

  for (const requiredRel of [
    'sw.js',
    'manifest.webmanifest',
    'icons/icon.svg',
    'icons/icon-maskable.svg',
  ]) {
    const target = `${normalizedOutDir}/${requiredRel}`;
    assert(pathExists(target), `Required production file missing: ${target}`);
  }

  const absOutDir = resolveFromRoot(normalizedOutDir);
  const distFiles = listFilesRecursive(absOutDir);
  const assetSummary = [];

  for (const absFile of distFiles) {
    const rel = path.relative(absOutDir, absFile).replace(/\\/g, '/');
    const size = fs.statSync(absFile).size;
    assert(size > 0, `Built file ${normalizedOutDir}/${rel} is empty (0 bytes).`);
    assert(
      !rel.endsWith('.map'),
      `Source map leaked into production build: ${normalizedOutDir}/${rel}`
    );

    if (rel.startsWith('assets/')) {
      const name = path.basename(rel);
      if (name.endsWith('.css')) {
        assert(
          size <= MAX_CSS_BYTES,
          `CSS bundle ${normalizedOutDir}/${rel} (${formatBytes(size)}) exceeds ${formatBytes(MAX_CSS_BYTES)} budget.`
        );
      } else if (name.endsWith('.js')) {
        const isDatasetChunk = /^(react|node)-/.test(name);
        const limit = isDatasetChunk ? MAX_DATA_JS_BYTES : MAX_APP_JS_BYTES;
        assert(
          size <= limit,
          `JS bundle ${normalizedOutDir}/${rel} (${formatBytes(size)}) exceeds ${formatBytes(limit)} budget.`
        );
      }
      assetSummary.push({ file: rel, size: formatBytes(size) });
    }
  }

  console.log(`[check:build] OK: Production ${normalizedOutDir}/ verified:`);
  for (const item of assetSummary.sort((a, b) => a.file.localeCompare(b.file))) {
    console.log(`  - ${item.file} (${item.size})`);
  }

  return assetSummary;
}

const isMain =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  try {
    verifyBuildOutput();
  } catch (err) {
    console.error(`[check:build] FAILED: ${err.message}`);
    process.exit(1);
  }
}
