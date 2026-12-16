#!/usr/bin/env node
/**
 * Lightweight integrity check for the static homepage.
 * Verifies local references, the single HTML entry, and the absence of remote assets.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const errors = [];

function read(relativePath) {
  return readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function report(message) {
  errors.push(message);
}

function isRemoteOrSpecial(reference) {
  return (
    reference === '' ||
    reference.startsWith('#') ||
    reference.startsWith('data:') ||
    reference.startsWith('mailto:') ||
    reference.startsWith('tel:') ||
    /^[a-z][a-z0-9+.-]*:/i.test(reference)
  );
}

const html = read('index.html');
const css = read('assets/css/styles.css');
const js = read('assets/js/app.js');

// 1. One page entry only.
function findHtmlFiles(directory) {
  const result = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (['assets', 'scripts', 'node_modules', 'dist', '.vercel', '.git'].includes(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...findHtmlFiles(full));
    else if (entry.name.toLowerCase().endsWith('.html')) result.push(full);
  }
  return result;
}
const htmlFiles = findHtmlFiles(ROOT);
if (htmlFiles.length !== 1 || path.basename(htmlFiles[0]) !== 'index.html') {
  report(`应当只有 index.html 一个页面入口，实际为：${htmlFiles.join(', ')}`);
}

// 2. Every local reference resolves to a real file.
const references = [];
for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
  const reference = match[1].split('#')[0].split('?')[0];
  if (!isRemoteOrSpecial(reference)) references.push({ from: 'index.html', reference });
  if (/^https?:\/\//i.test(match[1])) {
    report(`index.html 含有外部引用：${match[1]}`);
  }
}
for (const match of html.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
  if (!isRemoteOrSpecial(match[2])) references.push({ from: 'index.html', reference: match[2] });
}
for (const match of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
  if (!isRemoteOrSpecial(match[2])) {
    references.push({ from: 'assets/css/styles.css', reference: match[2] });
  }
}
for (const item of references) {
  const base = path.dirname(path.join(ROOT, item.from));
  const candidate = path.resolve(base, item.reference);
  if (!candidate.startsWith(ROOT)) {
    report(`引用越出站点目录：${item.from} → ${item.reference}`);
  } else if (!existsSync(candidate) || !statSync(candidate).isFile()) {
    report(`找不到本地资源：${item.from} → ${item.reference}`);
  }
}

// 3. No remote assets or runtime network calls in the browser files.
for (const [name, text] of [
  ['index.html', html],
  ['assets/css/styles.css', css],
  ['assets/js/app.js', js],
]) {
  if (/https?:\/\//i.test(text.replace(/<!--[\s\S]*?-->/g, ''))) {
    report(`${name} 出现外部 URL。`);
  }
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon\s*\(|process\.env|DATABASE_URL/i.test(text)) {
    report(`${name} 出现运行时网络或后端依赖。`);
  }
}
for (const forbidden of ['node_modules', '.next', 'prisma', 'drizzle', '.env']) {
  if (existsSync(path.join(ROOT, forbidden))) {
    report(`不应包含外部依赖或运行时目录：${forbidden}`);
  }
}

// 4. HTML ids must be unique.
const ids = new Map();
for (const match of html.matchAll(/\bid="([^"]+)"/g)) {
  ids.set(match[1], (ids.get(match[1]) || 0) + 1);
}
for (const [id, count] of ids) {
  if (count > 1) report(`HTML id 重复：${id}（${count} 次）`);
}

// 5. Structural checks for the single-page scope.
const requiredIds = ['main', 'zodiac-gallery', 'stats', 'features', 'gallery-dialog', 'theme-toggle', 'lang-toggle', 'mobile-toggle'];
for (const id of requiredIds) {
  if (!ids.has(id)) report(`缺少页面结构节点：#${id}`);
}
if (/<form\b/i.test(html)) report('不应保留表单或提交入口。');
if (!/<html\b[^>]*lang="en"/i.test(html) || !/<html\b[^>]*class="dark"/i.test(html)) {
  report('默认语言应为英文，默认主题应为深色。');
}

// 6. Vercel runs the zero-dependency static build and serves only dist/.
const vercelConfigPath = path.join(ROOT, 'vercel.json');
if (!existsSync(vercelConfigPath)) {
  report('缺少 Vercel 配置文件：vercel.json');
} else {
  try {
    const vercelConfig = JSON.parse(readFileSync(vercelConfigPath, 'utf8'));
    if (vercelConfig.framework !== null) report('vercel.json 的 framework 应显式为 null（Other）。');
    if (vercelConfig.buildCommand !== 'node scripts/build.mjs') {
      report('vercel.json 的 buildCommand 应为 node scripts/build.mjs。');
    }
    if (vercelConfig.outputDirectory !== 'dist') report('vercel.json 的 outputDirectory 应为 dist。');
    if (vercelConfig.installCommand !== '') report('vercel.json 的 installCommand 应为空，以跳过依赖安装。');
    if (!existsSync(path.join(ROOT, 'scripts', 'build.mjs'))) report('缺少静态构建脚本：scripts/build.mjs');
  } catch (error) {
    report(`vercel.json 不是有效 JSON：${error.message}`);
  }
}

if (errors.length > 0) {
  console.error('检查未通过：');
  for (const error of errors) console.error(` - ${error}`);
  process.exitCode = 1;
} else {
  const galleryCount = (html.match(/class="gallery-card"/g) || []).length;
  const featureCount = (html.match(/class="accordion-item/g) || []).length;
  console.log('检查通过。');
  console.log(` - 页面入口：1 个（index.html）`);
  console.log(` - 本地资源引用：${references.length} 个，全部存在`);
  console.log(` - 外部 URL / 浏览器端网络调用：0 个`);
  console.log(` - 作品：${galleryCount} 件；特色手风琴：${featureCount} 项`);
  console.log(' - 不含数据库、环境变量、支付、订阅或后端接口依赖');
  console.log(' - Vercel：静态构建 node scripts/build.mjs → dist');
}
