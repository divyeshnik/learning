import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { pathExists, readText, resolveFromRoot, runCommand } from './utils/fsHelpers.mjs';

const REQUIRED_IGNORES = ['node_modules', 'dist', '.env', '.vite', '.vercel'];
const FORBIDDEN_TRACKED_PATHS = ['node_modules', 'dist', '.env', '.vite', '.vercel'];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

export function checkGitHygiene() {
  assert(pathExists('.gitignore'), '.gitignore is missing at repository root.');

  const gitignore = readText('.gitignore');
  for (const pattern of REQUIRED_IGNORES) {
    assert(
      gitignore.includes(pattern),
      `.gitignore must include "${pattern}" so build/secret files are not committed.`
    );
  }

  const rootEntries = fs.readdirSync(resolveFromRoot('.'));
  const secretFiles = rootEntries.filter(
    (name) => name === '.env' || (name.startsWith('.env.') && name !== '.env.example')
  );
  assert(
    secretFiles.length === 0,
    `Unexpected env files in workspace root: ${secretFiles.join(', ')}`
  );

  if (pathExists('.git')) {
    const tracked = runCommand('git', ['ls-files', ...FORBIDDEN_TRACKED_PATHS], {
      capture: true,
    });
    if (tracked.error) {
      console.warn(`[check:git] Skipping git ls-files check (${tracked.error.message}).`);
      return;
    }
    assert(
      tracked.status === 0,
      `git ls-files failed: ${(tracked.stderr || '').trim()}`
    );

    const trackedList = tracked.stdout
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (trackedList.length > 0) {
      const sample = trackedList.slice(0, 5).join(', ');
      throw new Error(
        `Found ${trackedList.length} ignored/build files still tracked in Git (${sample}). Run: git rm -r --cached node_modules dist`
      );
    }
  }

  console.log('[check:git] OK: .gitignore and Git tracking hygiene verified.');
}

const isMain =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  try {
    checkGitHygiene();
  } catch (err) {
    console.error(`[check:git] FAILED: ${err.message}`);
    process.exit(1);
  }
}
