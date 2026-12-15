// Development server: game/ over http://localhost:8080, no build step, nothing outside game/.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, 'game');
const flag = process.argv.indexOf('--port');
const port = flag > 0 ? Number(process.argv[flag + 1]) : 8080;

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

function resolveRequest(url: string): string | null {
  const pathname = decodeURIComponent((url.split('?')[0] || '/'));
  const target = resolve(root, '.' + normalize(pathname.startsWith('/') ? pathname : `/${pathname}`));
  if (target !== root && !target.startsWith(root + sep)) return null;
  return pathname.endsWith('/') ? join(target, 'index.html') : target;
}

createServer(async (req, res) => {
  const file = resolveRequest(req.url || '/');
  if (!file) {
    res.writeHead(403, { 'content-type': 'text/plain' }).end('forbidden');
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain', 'cache-control': 'no-store' }).end('not found');
  }
}).listen(port, () => console.log(`Paper Moon Cinema on http://localhost:${port}/`));
