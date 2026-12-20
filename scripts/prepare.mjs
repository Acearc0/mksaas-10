#!/usr/bin/env node
/**
 * Cross-platform replacement for the original POSIX-only prepare script:
 *   chmod +x .githooks/pre-commit 2>/dev/null; git config core.hooksPath .githooks 2>/dev/null || true
 *
 * Runs after `npm install` / `npm ci`. Never fails the install (e.g. on Vercel
 * where there may be no git metadata or on Windows where chmod is unavailable).
 */
import { chmodSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

try {
  const hook = path.join(root, '.githooks', 'pre-commit');
  if (existsSync(hook)) chmodSync(hook, 0o755);
} catch {
  /* non-fatal */
}
try {
  spawnSync('git', ['config', 'core.hooksPath', '.githooks'], {
    cwd: root,
    stdio: 'ignore',
    shell: process.platform === 'win32',
  });
} catch {
  /* non-fatal */
}
