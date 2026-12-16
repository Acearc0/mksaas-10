#!/usr/bin/env node
/**
 * Zero-dependency static build for Vercel (and any other static host).
 *
 * Source layout:  index.html, favicon.ico, assets/, scripts/, server.mjs, ...
 * Build output:   dist/index.html, dist/favicon.ico, dist/assets/**
 *
 * The local Node server, project documentation, check scripts, the reference
 * screenshot and package metadata are deliberately NOT copied into dist.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'dist');
const PUBLIC_ENTRIES = ['index.html', 'favicon.ico', 'assets'];

if (path.dirname(OUT) !== ROOT || path.basename(OUT) !== 'dist') {
  throw new Error(`拒绝写入非预期构建目录：${OUT}`);
}

for (const entry of PUBLIC_ENTRIES) {
  if (!existsSync(path.join(ROOT, entry))) {
    throw new Error(`缺少待构建的静态资源：${entry}`);
  }
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const entry of PUBLIC_ENTRIES) {
  cpSync(path.join(ROOT, entry), path.join(OUT, entry), { recursive: true });
}

function listFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full));
    else files.push(full);
  }
  return files;
}

const outputFiles = listFiles(OUT);
const totalBytes = outputFiles.reduce((total, file) => total + statSync(file).size, 0);
const toPosix = (file) => path.relative(OUT, file).split(path.sep).join('/');

console.log(`Vercel 静态构建完成：${OUT}`);
console.log(` - 入口：${toPosix(path.join(OUT, 'index.html'))}`);
console.log(` - 文件数：${outputFiles.length}`);
console.log(` - 总体积：${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(' - 仅包含首页、favicon 与 assets；不包含服务端脚本、文档或参考截图。');
