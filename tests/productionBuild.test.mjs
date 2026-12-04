import fs from 'node:fs';
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'vite';
import { runValidation } from '../scripts/validate-data.mjs';
import { verifyBuildOutput } from '../scripts/verify-build.mjs';
import { resolveFromRoot } from '../scripts/utils/fsHelpers.mjs';

const TEST_OUT_DIR = '.cache/test-dist';

describe('production validation and Vite build', () => {
  after(() => {
    fs.rmSync(resolveFromRoot('.cache'), { recursive: true, force: true });
  });

  it('passes full config, lockfile, PWA, and curriculum data validation', () => {
    assert.doesNotThrow(() => runValidation());
  });

  it('builds a clean production bundle and passes all production artifact checks', async () => {
    await build({
      root: resolveFromRoot('.'),
      logLevel: 'silent',
      build: {
        outDir: TEST_OUT_DIR,
        emptyOutDir: true,
      },
    });

    const summary = verifyBuildOutput(TEST_OUT_DIR);
    assert.ok(summary.length >= 4, 'Expected JS, CSS, vendor, and curriculum chunks');
    assert.ok(
      summary.some((item) => item.file.startsWith('assets/vendor-react-')),
      'Expected vendor-react split chunk'
    );
    assert.ok(
      summary.some((item) => item.file.startsWith('assets/react-')),
      'Expected lazy react dataset chunk'
    );
    assert.ok(
      summary.some((item) => item.file.startsWith('assets/node-')),
      'Expected lazy node dataset chunk'
    );
  });
});
