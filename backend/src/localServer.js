import http from 'node:http';
import { URL } from 'node:url';
import { env } from './config/env.js';
import { handler } from './handlers/apiLambda.js';
import { repo } from './repositories/index.js';

const server = http.createServer(async (req, res) => {
  const chunks = [];
  let totalBytes = 0;
  const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5 MB safety limit

  req.on('data', (chunk) => {
    totalBytes += chunk.length;
    if (totalBytes <= MAX_BODY_BYTES) {
      chunks.push(chunk);
    }
  });

  req.on('end', async () => {
    if (totalBytes > MAX_BODY_BYTES) {
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Payload too large (max 5 MB).' }));
      return;
    }

    const parsedUrl = new URL(req.url || '/', `http://localhost:${env.port}`);
    const queryStringParameters = {};
    for (const [k, v] of parsedUrl.searchParams.entries()) {
      queryStringParameters[k] = v;
    }

    const event = {
      httpMethod: req.method,
      path: parsedUrl.pathname,
      rawPath: parsedUrl.pathname,
      headers: req.headers,
      queryStringParameters,
      body: chunks.length ? Buffer.concat(chunks).toString('utf8') : null,
      isBase64Encoded: false,
    };

    const result = await handler(event);
    res.writeHead(result.statusCode, result.headers || {});
    res.end(result.body || '');
  });
});

server.listen(env.port, () => {
  console.log(
    `[BlanketRun API] Local server listening on http://localhost:${env.port} (storage: ${repo.mode})`
  );
});
