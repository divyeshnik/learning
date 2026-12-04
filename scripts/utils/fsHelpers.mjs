import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '../..');

export function resolveFromRoot(...segments) {
  return path.resolve(ROOT_DIR, ...segments);
}

export function pathExists(relativePath) {
  return fs.existsSync(resolveFromRoot(relativePath));
}

export function readText(relativePath) {
  return fs.readFileSync(resolveFromRoot(relativePath), 'utf8');
}

export function readJson(relativePath) {
  const fullPath = resolveFromRoot(relativePath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${relativePath}: ${err.message}`);
  }
}

export function runCommand(command, args, options = {}) {
  return spawnSync(command, args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    stdio: options.capture ? 'pipe' : 'inherit',
    env: { ...process.env, ...options.env },
  });
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} kB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
