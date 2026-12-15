// The development server: serves game/ as static files so the game is played with no build step.
// Node 22, the standard library only.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, 'game');

const argPort = process.argv.indexOf('--port');
const PORT = argPort > -1 ? Number(process.argv[argPort + 1]) : Number(process.env.PORT ?? 8080);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

function reply(res, code, body, type) {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(body);
}

const server = createServer(async (req, res) => {
  let path: string;
  try {
    path = decodeURIComponent((req.url ?? '/').split('?')[0]);
  } catch {
    return reply(res, 400, 'Bad request', 'text/plain; charset=utf-8');
  }
  if (path.endsWith('/')) path += 'index.html';
  const file = resolve(join(ROOT, normalize(path)));
  // nothing outside game/ is ever served, however the path is spelled
  if (file !== ROOT && !file.startsWith(ROOT + '/')) return reply(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
  try {
    const body = await readFile(file);
    reply(res, 200, body, TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream');
  } catch {
    reply(res, 404, 'Not found', 'text/plain; charset=utf-8');
  }
});

server.listen(PORT, () => {
  console.log(`Paper Moon Cinema on http://localhost:${PORT}/`);
});
