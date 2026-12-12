/** Foo Bar: a small list you can add to. The page and the API are this one process. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8787);
const items = [];

const page = fs.readFileSync(path.join(root, 'public', 'index.html'));

function send(res, status, body, type) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${port}`);
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    return send(res, 200, page, 'text/html; charset=utf-8');
  }
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res, 200, JSON.stringify({ ok: true, name: 'foo-bar' }), 'application/json');
  }
  if (req.method === 'GET' && url.pathname === '/api/items') {
    return send(res, 200, JSON.stringify({ items }), 'application/json');
  }
  if (req.method === 'POST' && url.pathname === '/api/items') {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return send(res, 400, JSON.stringify({ error: 'Bad JSON' }), 'application/json'); }
      const text = String(body.text ?? '').trim();
      if (!text) return send(res, 400, JSON.stringify({ error: 'Type something first' }), 'application/json');
      const item = { id: items.length + 1, text, at: new Date().toISOString() };
      items.push(item);
      return send(res, 201, JSON.stringify(item), 'application/json');
    });
    return undefined;
  }
  return send(res, 404, JSON.stringify({ error: 'Not found' }), 'application/json');
});

server.listen(port, '127.0.0.1', () => {
  console.log(`foo-bar http://127.0.0.1:${port}/`);
});
