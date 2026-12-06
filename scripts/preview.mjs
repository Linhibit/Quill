import { createReadStream } from 'node:fs';
import { access, stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';

const root = path.resolve('out');
const port = Number.parseInt(process.env.PORT ?? '4173', 10);
const shellPath = path.join(root, 'word', 'index.html');
const notFoundPath = path.join(root, '404.html');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function sendFile(req, res, filePath, status = 200) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(status, {
    'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    let pathname = decodeURIComponent(url.pathname);

    if (pathname.includes('\0')) {
      res.writeHead(400);
      res.end('Bad request');
      return;
    }

    // 防止路径穿越。
    const relative = pathname.replace(/^\/+/, '');
    let filePath = path.resolve(root, relative);
    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (pathname.endsWith('/')) {
      filePath = path.join(filePath, 'index.html');
    }

    if (await exists(filePath)) {
      const info = await stat(filePath);
      if (info.isFile()) {
        sendFile(req, res, filePath);
        return;
      }
    }

    // 模拟 Netlify 的 /word/* -> /word/index.html rewrite。
    if (pathname.startsWith('/word/') && (await exists(shellPath))) {
      sendFile(req, res, shellPath);
      return;
    }

    if (await exists(notFoundPath)) {
      sendFile(req, res, notFoundPath, 404);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (error) {
    console.error(error);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal server error');
  }
});

server.listen(port, () => {
  console.log(`Quill preview: http://localhost:${port}`);
});
