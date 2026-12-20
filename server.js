/**
 * Minimal dependency-free static server for the built app (dist/).
 * The app itself is 100% client-side: all data lives in localStorage.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const DIST = resolve(process.cwd(), 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
  }

  let pathname = '/';
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    return send(res, 400, 'Bad Request');
  }

  const indexFile = join(DIST, 'index.html');
  let filePath = normalize(join(DIST, pathname));

  // Prevent path traversal outside the dist directory.
  if (filePath !== DIST && !filePath.startsWith(DIST + sep)) {
    return send(res, 403, 'Forbidden');
  }

  let stats = null;
  if (existsSync(filePath)) {
    try {
      stats = statSync(filePath);
    } catch {
      stats = null;
    }
  }

  // Unknown paths fall back to the SPA shell so client routes keep working.
  if (!stats || stats.isDirectory()) {
    filePath = indexFile;
    try {
      stats = statSync(filePath);
    } catch {
      return send(res, 503, 'Build output not found. Run "npm run build" first.');
    }
  }

  const ext = extname(filePath).toLowerCase();
  const isHashedAsset = pathname.startsWith('/assets/') && /\.[a-z0-9]+$/i.test(pathname);
  const cacheControl = isHashedAsset
    ? 'public, max-age=31536000, immutable'
    : 'no-cache, no-store, must-revalidate';

  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stats.size,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) send(res, 500, 'Internal Server Error');
    else res.end();
  });
  stream.pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Expense tracker static server listening on http://${HOST}:${PORT}`);
});
