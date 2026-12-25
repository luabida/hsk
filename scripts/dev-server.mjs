#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE_RELOAD_PATH = '/__live-reload';
const LIVE_RELOAD_SCRIPT_PATH = '/__live-reload.js';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage: node scripts/dev-server.mjs [options]

Options:
  -p, --port <number>   Port to listen on (default: 8000 or $PORT)
      --host <address>  Host to bind (default: 127.0.0.1 or $HOST)
      --strict-port     Exit instead of trying the next free port
      --no-live-reload  Disable automatic page reloads
      --no-open         Do not open the browser automatically
  -h, --help            Show this help`);
  process.exit(0);
}

let port = Number(process.env.PORT || 8000);
let host = process.env.HOST || '127.0.0.1';
let liveReload = true;
let strictPort = false;
let autoOpen = !process.env.CI;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--port' || arg === '-p') {
    port = Number(args[++i]);
  } else if (arg.startsWith('--port=')) {
    port = Number(arg.slice('--port='.length));
  } else if (arg === '--host') {
    host = args[++i] || host;
  } else if (arg.startsWith('--host=')) {
    host = arg.slice('--host='.length) || host;
  } else if (arg === '--strict-port') {
    strictPort = true;
  } else if (arg === '--no-live-reload') {
    liveReload = false;
  } else if (arg === '--no-open') {
    autoOpen = false;
  } else {
    console.error(`Unknown option: ${arg}`);
    process.exit(1);
  }
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`Invalid port: ${port}`);
  process.exit(1);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.apkg': 'application/octet-stream',
  '.zip': 'application/zip',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

const baseHeaders = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
};

const reloadClient = `(() => {
  if (!('EventSource' in window)) return;
  const source = new EventSource(${JSON.stringify(LIVE_RELOAD_PATH)});
  let opened = false;
  source.addEventListener('open', () => {
    if (opened) location.reload();
    opened = true;
  });
  source.addEventListener('reload', (event) => {
    let payload = {};
    try { payload = JSON.parse(event.data || '{}'); } catch (err) {}
    if (payload.cssOnly) {
      for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
        const url = new URL(link.href, location.href);
        url.searchParams.set('__refresh', String(Date.now()));
        link.href = url.href;
      }
      return;
    }
    location.reload();
  });
})();
`;

const clients = new Set();

function sendText(res, status, text, extraHeaders = {}) {
  const body = Buffer.from(text, 'utf8');
  res.writeHead(status, {
    ...baseHeaders,
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    ...extraHeaders,
  });
  res.end(body);
}

function isIgnored(rel) {
  return rel.split('/').some((part) => {
    return (
      !part ||
      part === 'node_modules' ||
      part === '.git' ||
      part === '.DS_Store' ||
      part.startsWith('.#') ||
      part.endsWith('~') ||
      part.endsWith('.swp') ||
      part.endsWith('.swx') ||
      part.endsWith('.tmp')
    );
  });
}

function injectLiveReload(html) {
  const tag = `<script src="${LIVE_RELOAD_SCRIPT_PATH}"></script>`;
  if (html.includes(tag)) return html;
  const index = html.toLowerCase().lastIndexOf('</body>');
  if (index === -1) return html + '\n' + tag + '\n';
  return html.slice(0, index) + tag + '\n' + html.slice(index);
}

function broadcastReload(files) {
  const payload = {
    cssOnly: files.every((file) => /\.css$/i.test(file)),
    files,
    time: Date.now(),
  };
  const message = `event: reload\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of clients) {
    try {
      client.write(message);
    } catch (err) {
      clients.delete(client);
    }
  }
}

async function handleStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendText(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch (err) {
    return sendText(res, 400, 'Bad request');
  }
  if (decodedPath.includes('\0')) return sendText(res, 400, 'Bad request');

  let filePath = path.resolve(ROOT, '.' + decodedPath);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    return sendText(res, 403, 'Forbidden');
  }

  let stat;
  try {
    stat = await fsp.stat(filePath);
  } catch (err) {
    return sendText(res, 404, 'Not found');
  }

  if (stat.isDirectory()) {
    filePath = path.join(filePath, 'index.html');
    try {
      stat = await fsp.stat(filePath);
    } catch (err) {
      return sendText(res, 404, 'Not found');
    }
  }
  if (!stat.isFile()) return sendText(res, 404, 'Not found');

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  if (ext === '.html' || ext === '.htm') {
    const html = await fsp.readFile(filePath, 'utf8');
    const body = Buffer.from(liveReload ? injectLiveReload(html) : html, 'utf8');
    res.writeHead(200, {
      ...baseHeaders,
      'Content-Type': contentType,
      'Content-Length': body.length,
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }

  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
    if (!match || (match[1] === '' && match[2] === '') || stat.size === 0) {
      res.writeHead(416, {
        ...baseHeaders,
        'Content-Range': `bytes */${stat.size}`,
      });
      res.end();
      return;
    }

    let start;
    let end;
    if (match[1] === '') {
      const suffix = Number(match[2]);
      if (!Number.isFinite(suffix) || suffix <= 0) {
        res.writeHead(416, {
          ...baseHeaders,
          'Content-Range': `bytes */${stat.size}`,
        });
        res.end();
        return;
      }
      start = Math.max(stat.size - suffix, 0);
      end = stat.size - 1;
    } else {
      start = Number(match[1]);
      end = match[2] === '' ? stat.size - 1 : Number(match[2]);
    }

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start > end ||
      start >= stat.size
    ) {
      res.writeHead(416, {
        ...baseHeaders,
        'Content-Range': `bytes */${stat.size}`,
      });
      res.end();
      return;
    }
    end = Math.min(end, stat.size - 1);
    res.writeHead(206, {
      ...baseHeaders,
      'Content-Type': contentType,
      'Content-Length': end - start + 1,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const stream = fs.createReadStream(filePath, { start, end });
    stream.on('error', () => res.destroy());
    stream.pipe(res);
    return;
  }

  res.writeHead(200, {
    ...baseHeaders,
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const pathname = url.pathname;

    if (pathname === LIVE_RELOAD_SCRIPT_PATH && liveReload) {
      const body = Buffer.from(reloadClient, 'utf8');
      res.writeHead(200, {
        ...baseHeaders,
        'Content-Type': 'text/javascript; charset=utf-8',
        'Content-Length': body.length,
      });
      res.end(body);
      return;
    }

    if (pathname === LIVE_RELOAD_PATH && liveReload) {
      if (req.method !== 'GET') {
        return sendText(res, 405, 'Method not allowed', { Allow: 'GET' });
      }
      res.writeHead(200, {
        ...baseHeaders,
        'Content-Type': 'text/event-stream; charset=utf-8',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      res.write('retry: 500\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }

    await handleStatic(req, res, pathname);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      sendText(res, 500, 'Internal server error');
    } else {
      res.destroy();
    }
  }
});

let watcher = null;
let heartbeat = null;
let debounceTimer = null;
const pendingFiles = new Set();

function startWatcher() {
  watcher = fs.watch(ROOT, { recursive: true }, (eventType, filename) => {
    if (!filename) return;
    const rel = String(filename).replace(/\\/g, '/');
    if (isIgnored(rel)) return;
    if (rel === path.relative(ROOT, fileURLToPath(import.meta.url)).replace(/\\/g, '/')) return;
    if (rel === 'package.json') return;

    pendingFiles.add(rel);
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const files = Array.from(pendingFiles);
      pendingFiles.clear();
      if (!files.length) return;
      console.log(`[reload] ${files.join(', ')}`);
      broadcastReload(files);
    }, 80);
  });
  watcher.on('error', (err) => {
    console.error('File watcher error:', err.message);
  });

  heartbeat = setInterval(() => {
    for (const client of clients) {
      try {
        client.write(': ping\n\n');
      } catch (err) {
        clients.delete(client);
      }
    }
  }, 20000);
  heartbeat.unref();
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && !strictPort && port < 65535) {
    const busyPort = port;
    port += 1;
    console.warn(`Port ${busyPort} is already in use, trying ${port}...`);
    server.listen(port, host);
    return;
  }
  if (err.code === 'EADDRINUSE') {
    console.error(
      strictPort
        ? `Port ${port} is already in use.`
        : `No free port available from ${port}.`
    );
  } else {
    console.error(err.message);
  }
  process.exit(1);
});

function openBrowser(url) {
  let command;
  let commandArgs;
  if (process.platform === 'darwin') {
    command = 'open';
    commandArgs = [url];
  } else if (process.platform === 'win32') {
    command = 'cmd';
    commandArgs = ['/c', 'start', '', url];
  } else {
    command = 'xdg-open';
    commandArgs = [url];
  }

  try {
    const child = spawn(command, commandArgs, {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.on('error', () => {
      console.warn(`Could not open the browser automatically. Visit ${url}`);
    });
    child.unref();
  } catch (err) {
    console.warn(`Could not open the browser automatically. Visit ${url}`);
  }
}

server.listen(port, host, () => {
  const displayHost =
    host === '0.0.0.0' || host === '::'
      ? 'localhost'
      : host.includes(':')
        ? `[${host}]`
        : host;
  const url = `http://${displayHost}:${port}`;
  if (liveReload) startWatcher();
  console.log('');
  console.log(`  写字 dev server`);
  console.log(`  Local:  ${url}`);
  console.log(`  Live reload: ${liveReload ? 'on' : 'off'}`);
  console.log(`  Open browser: ${autoOpen ? 'on' : 'off'}`);
  console.log(`  Serving: ${ROOT}`);
  console.log('');
  if (autoOpen) openBrowser(url);
});

function shutdown() {
  clearTimeout(debounceTimer);
  if (heartbeat) clearInterval(heartbeat);
  if (watcher) watcher.close();
  for (const client of clients) {
    try {
      client.end();
    } catch (err) {}
  }
  clients.clear();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
