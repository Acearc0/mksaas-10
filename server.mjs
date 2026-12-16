#!/usr/bin/env node
/**
 * Zero-dependency static server for the LeTianArt single-page homepage.
 * Usage: node server.mjs [--port 4173] [--open]
 */
import { spawn } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PORT = 4173;
const PORT_ATTEMPTS = 12;

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function parseArgs(argv) {
  let port = Number(process.env.PORT) || DEFAULT_PORT;
  let open = false;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--open') {
      open = true;
    } else if (argument === '--port' || argument.startsWith('--port=')) {
      const raw = argument.includes('=') ? argument.split('=')[1] : argv[++index];
      const parsed = Number(raw);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
        throw new Error('端口必须是 1 到 65535 之间的整数。');
      }
      port = parsed;
    } else if (argument === '--help' || argument === '-h') {
      console.log('用法：node server.mjs [--port 4173] [--open]');
      process.exit(0);
    } else {
      throw new Error(`未知参数：${argument}`);
    }
  }

  return { port, open };
}

function sendText(response, status, message, extraHeaders = {}) {
  const body = Buffer.from(message, 'utf8');
  response.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  response.end(body);
}

function notFoundPage() {
  return [
    '<!DOCTYPE html>',
    '<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>页面不存在 · LeTianArt</title></head>',
    '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0d0d;color:#f5f5f5;font-family:system-ui,sans-serif;text-align:center">',
    '<main><p style="font-size:64px;font-weight:700;margin:0">404</p><p style="color:#a3a3a3">这个精简站点只保留了首页。</p>',
    '<p><a href="/" style="color:#5ee58a">返回首页</a></p></main></body></html>',
  ].join('');
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    sendText(response, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  } catch {
    sendText(response, 400, 'Bad Request');
    return;
  }

  // Only the homepage and its local assets exist. Unknown paths return a real 404.
  if (pathname === '/') pathname = '/index.html';
  if (pathname.includes('\0') || pathname.includes('\\')) {
    sendText(response, 400, 'Bad Request');
    return;
  }

  const candidate = path.resolve(ROOT, `.${pathname}`);
  const relative = path.relative(ROOT, candidate);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    sendText(response, 403, 'Forbidden');
    return;
  }

  // Base the public allow-list on the resolved, normalized relative path.
  // Only the homepage, its favicon, and files inside /assets are exposed.
  const publicPath = relative.split(path.sep).join('/');
  const isPage = publicPath === 'index.html';
  const isFavicon = publicPath === 'favicon.ico';
  const isAsset = publicPath.startsWith('assets/');
  if (!isPage && !isFavicon && !isAsset) {
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(notFoundPage());
    return;
  }

  const extension = path.extname(candidate).toLowerCase();
  if (!MIME_TYPES[extension]) {
    sendText(response, 404, 'Not Found');
    return;
  }

  let fileInfo;
  try {
    fileInfo = await stat(candidate);
  } catch {
    sendText(response, 404, 'Not Found');
    return;
  }

  if (!fileInfo.isFile()) {
    sendText(response, 404, 'Not Found');
    return;
  }

  const isHtml = extension === '.html';
  const headers = {
    'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
    'Content-Length': fileInfo.size,
    'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };

  response.writeHead(200, headers);
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(candidate).on('error', () => response.destroy()).pipe(response);
});

function listen(port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve(port);
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, '127.0.0.1');
  });
}

function openBrowser(url) {
  let command;
  let args;
  if (process.platform === 'win32') {
    command = process.env.ComSpec || 'cmd.exe';
    args = ['/d', '/c', 'start', '', url];
  } else if (process.platform === 'darwin') {
    command = 'open';
    args = [url];
  } else {
    command = 'xdg-open';
    args = [url];
  }
  try {
    const child = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true });
    child.on('error', () => {});
    child.unref();
  } catch {
    console.log(`请在浏览器中打开：${url}`);
  }
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
    return;
  }

  let boundPort = null;
  let lastError = null;
  for (let offset = 0; offset < PORT_ATTEMPTS; offset += 1) {
    try {
      boundPort = await listen(options.port + offset);
      break;
    } catch (error) {
      lastError = error;
      if (error.code !== 'EADDRINUSE') break;
    }
  }

  if (boundPort === null) {
    console.error(`无法启动本地服务：${lastError?.message ?? '端口不可用'}`);
    process.exitCode = 1;
    return;
  }

  const url = `http://127.0.0.1:${boundPort}`;
  console.log(`LeTianArt 单页站点已启动：${url}`);
  console.log('纯静态页面，不需要数据库、环境变量或外部服务。');
  console.log('按 Ctrl+C 停止服务。');
  if (options.open) openBrowser(url);
}

let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

main();
