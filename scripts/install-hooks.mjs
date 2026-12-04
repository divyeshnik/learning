import fs from 'node:fs';
import { pathExists, resolveFromRoot, runCommand } from './utils/fsHelpers.mjs';

const HOOK_FILES = ['.githooks/pre-commit', '.githooks/pre-push'];

for (const relPath of HOOK_FILES) {
  if (pathExists(relPath)) {
    fs.chmodSync(resolveFromRoot(relPath), 0o755);
  }
}

const result = runCommand('git', ['config', 'core.hooksPath', '.githooks']);
if (result.error) {
  console.error(`[hooks:install] Failed: ${result.error.message}`);
  process.exit(1);
}
if (result.status !== 0) {
  process.exit(result.status || 1);
}

console.log('[hooks:install] OK: Configured Git hooks path to .githooks.');
