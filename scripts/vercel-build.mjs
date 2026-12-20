#!/usr/bin/env node
/**
 * Build entry point for Vercel.
 *
 *   node scripts/vercel-build.mjs
 *
 * 1. Builds the React client with Vite (production mode) -> dist/client
 * 2. Builds the NestJS API with SWC/Nest CLI through tsconfig.node.json -> dist/server, dist/shared
 * 3. Moves Vite's nested entry HTML (dist/client/client/index.html) to the static root
 *    so outputDirectory=dist/client serves it at /.
 *
 * Unlike scripts/build.sh this does not rely on bash, npx downloads, the Miaoda
 * CLI, dependency pruning or any platform-specific packaging step.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, NODE_ENV: 'production' };

function runCli(relativeScript, args) {
  const script = path.join(root, relativeScript);
  if (!existsSync(script)) {
    throw new Error('CLI script not found: ' + script + ' (did npm install run?)');
  }
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Always start from a clean dist for deterministic output.
rmSync(path.join(root, 'dist'), { recursive: true, force: true });

console.log('[vercel-build] Building client (Vite, production)...');
runCli('node_modules/vite/bin/vite.js', ['build', '--config', 'vite.config.ts']);

console.log('[vercel-build] Building server (Nest/SWC, production)...');
runCli('node_modules/@nestjs/cli/bin/nest.js', ['build']);

// Vite emits client/index.html as dist/client/client/index.html because the
// entry lives in the client/ subdirectory of this fullstack template.
const nestedHtml = path.join(root, 'dist', 'client', 'client', 'index.html');
const rootHtml = path.join(root, 'dist', 'client', 'index.html');
if (existsSync(nestedHtml)) {
  renameSync(nestedHtml, rootHtml);
  const nestedDir = path.dirname(nestedHtml);
  try {
    if (readdirSync(nestedDir).length === 0) rmSync(nestedDir, { recursive: true, force: true });
  } catch {
    /* non-fatal */
  }
}
if (!existsSync(rootHtml)) {
  throw new Error('Vercel build did not produce dist/client/index.html');
}
if (!existsSync(path.join(root, 'dist', 'server', 'bootstrap.js'))) {
  throw new Error('Vercel build did not produce dist/server/bootstrap.js');
}

// Never publish hidden source maps (the preset otherwise emits them).
function removeSourceMaps(dir) {
  if (!existsSync(dir)) return 0;
  let removed = 0;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) removed += removeSourceMaps(full);
    else if (full.endsWith('.map')) {
      rmSync(full);
      removed += 1;
    }
  }
  return removed;
}
const removed = removeSourceMaps(path.join(root, 'dist', 'client'));
if (removed > 0) console.log('[vercel-build] removed ' + removed + ' source map file(s)');

// Fail fast if a platform-injected external script ever comes back.
const html = readFileSync(rootHtml, 'utf8');
const forbidden = [
  'lf3-short.ibytedapm.com',
  'sf3-scmcdn-cn.feishucdn.com',
  'lf3-cdn-tos.bytescm.com',
  'miaoda.feishu.cn',
  'bytednsdoc.com',
];
const leaked = forbidden.filter((host) => html.includes(host));
if (leaked.length > 0) {
  throw new Error('Platform external resource leaked into index.html: ' + leaked.join(', '));
}
if (html.includes('{{')) {
  throw new Error('Unreplaced Handlebars placeholder remains in dist/client/index.html');
}
console.log('[vercel-build] done: dist/client (static) + dist/server (API function)');
