/**
 * Serves a build with the answers of deploy/nginx.conf.template: the same headers, /config.js and fallback. The tests
 * then run under the security policy of production. Usage: tsx e2e/support/server.ts <folder> <port> <api address>
 */
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const [folder = 'dist', port = '4173', apiUrl = ''] = process.argv.slice(2);
const template = readFileSync('deploy/nginx.conf.template', 'utf8')
  .replaceAll('${API_URL}', apiUrl)
  .replaceAll('${MEDIA_URL}', '');

const headers = [...template.matchAll(/^ {2}add_header (\S+) (?:"([^"]*)"|(\S+)) always;$/gm)].map(
  ([, name = '', quoted, plain]) => [name, quoted ?? plain ?? ''] as const,
);
const config = /location = \/config\.js .*return 200 '(.*)';/.exec(template)?.[1];
const cacheRules = [...template.matchAll(/^ {2}(default|~\S+) "?([^";]+)"?;$/gm)].map(([, uri = '', policy = '']) => ({
  uri,
  policy,
}));
if (!headers.some(([name]) => name === 'Content-Security-Policy') || !config || cacheRules.length === 0)
  throw new Error('deploy/nginx.conf.template does not look as expected');

const cachePolicy = (path: string) =>
  (
    cacheRules.find(({ uri }) => uri.startsWith('~') && new RegExp(uri.slice(1)).test(path)) ??
    cacheRules.find(({ uri }) => uri === 'default')
  )?.policy ?? '';

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

createServer((request, response) => {
  void (async () => {
    const path = normalize(new URL(request.url ?? '/', 'http://localhost').pathname);
    for (const [name, value] of headers)
      response.setHeader(name, value === '$cache_policy' ? cachePolicy(path) : value);
    const send = (status: number, type: string, body: string | Buffer) => {
      response.writeHead(status, { 'content-type': type }).end(body);
    };
    if (path === '/config.js') {
      send(200, 'application/javascript', config);
      return;
    }
    if (path.startsWith('/offline/')) {
      send(404, 'text/plain', '');
      return;
    }
    const file = await readFile(join(folder, path)).catch(() => null);
    if (file) send(200, TYPES[extname(path)] ?? 'application/octet-stream', file);
    else if (path.startsWith('/assets/')) send(404, 'text/plain', '');
    else send(200, 'text/html', await readFile(join(folder, 'index.html')));
  })();
}).listen(Number(port));
