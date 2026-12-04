import fs from 'node:fs';
import { checkGitHygiene } from './check-git-hygiene.mjs';
import { runValidation } from './validate-data.mjs';
import { verifyBuildOutput } from './verify-build.mjs';
import { pathExists, resolveFromRoot, runCommand } from './utils/fsHelpers.mjs';

const args = new Set(process.argv.slice(2));
const skipGit = args.has('--skip-git');
const skipBuild = args.has('--skip-build');

function runStep(label, fn) {
  console.log(`\n=== ${label} ===`);
  fn();
}

function runSubprocessStep(label, command, commandArgs) {
  console.log(`\n=== ${label} ===`);
  const result = runCommand(command, commandArgs);
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`Step "${label}" exited with code ${result.status}.`);
  }
}

function main() {
  if (!skipGit) {
    runStep('1. Git & GitHub Hygiene Check', checkGitHygiene);
  }

  runStep('2. Config, Lockfile, PWA & Curriculum Data Validation', runValidation);

  const testFiles = fs
    .readdirSync(resolveFromRoot('tests'))
    .filter((name) => name.endsWith('.test.mjs'))
    .sort()
    .map((name) => `tests/${name}`);

  if (testFiles.length === 0) {
    throw new Error('No test files found in tests/.');
  }

  runSubprocessStep('3. Automated Test Suite', process.execPath, [
    '--test',
    ...testFiles,
  ]);

  if (!skipBuild) {
    const viteEntry = resolveFromRoot('node_modules/vite/bin/vite.js');
    if (!pathExists('node_modules/vite/bin/vite.js')) {
      throw new Error(
        'node_modules/vite/bin/vite.js is missing. Run "npm ci --include=dev" first.'
      );
    }

    fs.rmSync(resolveFromRoot('dist'), { recursive: true, force: true });
    runSubprocessStep('4. Clean Production Build (vite build)', process.execPath, [
      viteEntry,
      'build',
    ]);

    runStep('5. Production Build Verification', verifyBuildOutput);
  }

  console.log('\nALL PRODUCTION & GITHUB PRE-CHECKS PASSED.');
}

try {
  main();
} catch (err) {
  console.error(`\n[precheck] FAILED: ${err.message}`);
  process.exit(1);
}
