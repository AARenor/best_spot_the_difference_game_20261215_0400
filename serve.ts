// Tiny static server for the game as it is handed in.
// Node 22 runs this file as it is: `node serve.ts` (or `node serve.ts --port 8099`).
// Only the standard library is used, and only `game/` is ever served.

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Everything is served out of the repository's game/ folder, next to this file.
const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));

// `--port N` changes the port; anything unusable falls back to 8080.
function readPort(): number {
  const argv = process.argv.slice(2);
  const at = argv.indexOf('--port');
  const raw = at >= 0 ? argv[at + 1] : (argv.find((a) => a.startsWith('--port='))?.slice('--port='.length) ?? '8080');
  const port = Number.parseInt(raw ?? '', 10);
  // Keep it inside the valid TCP port range.
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : 8080;
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
};

const server = createServer((req, res) => {
  let pathname: string;
  try {
    pathname = decodeURIComponent((req.url ?? '/').split('?')[0]);
  } catch {
    res.writeHead(400, { 'cache-control': 'no-store' }).end('Bad request');
    return;
  }

  // A directory-looking request resolves to its index.html.
  if (pathname.endsWith('/')) pathname += 'index.html';

  // Normalise the request into a relative path, then resolve it under game/.
  // A leading ".." survives, so a walk above game/ stays visible for the check below.
  const file = resolve(join(root, normalize('./' + pathname)));

  // Refuse anything that resolves outside the served folder.
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403, { 'cache-control': 'no-store' }).end('Forbidden');
    return;
  }

  let size: number;
  try {
    const stat = statSync(file);
    if (!stat.isFile()) throw new Error('not a file');
    size = stat.size;
  } catch {
    res.writeHead(404, { 'cache-control': 'no-store' }).end('Not found');
    return;
  }

  res.writeHead(200, {
    'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'content-length': size,
    'cache-control': 'no-store',
  });

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  createReadStream(file).on('error', () => res.destroy()).pipe(res);
});

const port = readPort();
server.listen(port, () => {
  console.log(`Spice Row is served at http://localhost:${port} (game/ as it is handed in)`);
});
