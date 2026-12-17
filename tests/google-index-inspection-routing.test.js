import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import googleIndexInspectionGuard from '../vercel-proxy.js';
import { isGoogleIndexInspectionPath } from '../server/google-index-inspection-path.js';

let deeplyEncodedInspectionName = [...'google-index-inspection']
  .map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`)
  .join('');
for (let depth = 0; depth < 36; depth += 1) {
  deeplyEncodedInspectionName = deeplyEncodedInspectionName.replace(/%/g, '%25');
}

const blockedPaths = [
  '/api/google-index-inspection',
  '/api/google-index-inspection?test=1',
  '/api/google-index-inspection/',
  '/api/google-index-inspection/?test=1',
  '/api/GOOGLE-INDEX-INSPECTION',
  '/API/Google-Index-Inspection',
  '/api/google-index-inspection/test',
  '/api/google-index-inspection//',
  '/api//google-index-inspection',
  '/api%2Fgoogle-index-inspection',
  '/api/google-index%2Dinspection',
  '/api/google-index-inspection%2Ftest',
  '/api/google-index-inspection%252Ftest',
  '/api/google-index-inspection/%2e%2e/google-index-inspection',
  '/api/google-index-inspection;param=1',
  '//api/google-index-inspection',
  `/api/${deeplyEncodedInspectionName}`,
];

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverPath = path.join(projectRoot, 'server.js');

const listenOnAvailablePort = async (server) => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server.address().port;
};

const reservePort = async () => {
  const server = net.createServer();
  const port = await listenOnAvailablePort(server);
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  return port;
};

const waitForServer = async (url, child) => {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) throw new Error('Local server exited before becoming ready.');

    try {
      const response = await fetch(url);
      if (response.status === 404) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  throw new Error('Local server did not become ready.');
};

const stopChild = async (child) => {
  if (child.exitCode !== null || child.signalCode !== null) return;

  const exited = once(child, 'exit');
  child.kill();
  await exited;
};

test('normalizes path aliases while leaving unrelated API paths alone', () => {
  for (const pathname of blockedPaths) {
    const pathOnly = pathname.split('?')[0];
    assert.equal(isGoogleIndexInspectionPath(pathOnly), true, pathname);
  }

  for (const pathname of [
    '/api/news',
    '/api/google-index-inspection-other',
    '/api/google-inspection',
    '/news/google-index-inspection',
  ]) {
    assert.equal(isGoogleIndexInspectionPath(pathname), false, pathname);
  }
});

test('Vercel guard returns 404 and allows unrelated API requests to continue', async () => {
  for (const pathname of blockedPaths) {
    const request = new Request(`https://ascww.org${pathname}`);
    const response = await googleIndexInspectionGuard(request);
    assert.equal(response.status, 404, pathname);
  }

  assert.equal(
    await googleIndexInspectionGuard(new Request('https://ascww.org/api/news')),
    undefined,
  );

  const vercelConfig = JSON.parse(await readFile(path.join(projectRoot, 'vercel.json'), 'utf8'));
  assert.equal(vercelConfig.proxy.entrypoint, 'vercel-proxy.js');
  for (const prefix of ['api', 'Api', 'aPi', 'apI', 'APi', 'ApI', 'aPI', 'API']) {
    assert.ok(vercelConfig.proxy.matcher.includes(`/${prefix}/:path*`));
  }
  assert.equal(
    vercelConfig.redirects?.some((redirect) => redirect.source.includes('google-index-inspection')) ?? false,
    false,
  );

  const bundleScript = await readFile(path.join(projectRoot, 'scripts', 'create-deploy-bundle.js'), 'utf8');
  assert.match(bundleScript, /copyIntoBundle\(path\.join\('server', 'google-index-inspection-path\.js'\)\)/);
});

test('Node server rejects every blocked method before the API proxy', async (t) => {
  const proxiedRequests = [];
  const mockBackend = http.createServer((req, res) => {
    proxiedRequests.push({ method: req.method, url: req.url });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ proxied: true, method: req.method, url: req.url }));
  });
  const mockPort = await listenOnAvailablePort(mockBackend);
  const serverPort = await reservePort();
  const serverBaseUrl = `http://127.0.0.1:${serverPort}`;
  const child = spawn(process.execPath, [serverPath], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(serverPort),
      BACKEND_BASE_URL: `http://127.0.0.1:${mockPort}`,
      GSC_SERVICE_ACCOUNT_EMAIL: '',
      GSC_PRIVATE_KEY: '',
    },
    stdio: 'ignore',
    windowsHide: true,
  });

  t.after(async () => {
    await stopChild(child);
    mockBackend.closeAllConnections();
    await new Promise((resolve, reject) => {
      mockBackend.close((error) => (error ? reject(error) : resolve()));
    });
  });

  await waitForServer(`${serverBaseUrl}/api/google-index-inspection`, child);

  for (const pathname of blockedPaths) {
    for (const method of ['GET', 'POST', 'OPTIONS']) {
      const response = await fetch(`${serverBaseUrl}${pathname}`, {
        method,
        ...(method === 'POST' ? { body: 'test-body' } : {}),
      });
      assert.equal(response.status, 404, `${method} ${pathname}`);
      await response.arrayBuffer();
    }
  }

  assert.deepEqual(proxiedRequests, []);

  for (const method of ['GET', 'POST', 'OPTIONS']) {
    const response = await fetch(`${serverBaseUrl}/api/normal-endpoint?probe=1`, {
      method,
      ...(method === 'POST' ? { body: 'normal-body' } : {}),
    });
    assert.equal(response.status, 200, `${method} normal API`);
    const payload = await response.json();
    assert.equal(payload.proxied, true);
    assert.equal(payload.method, method);
    assert.equal(payload.url, '/api/normal-endpoint?probe=1');
  }

  assert.deepEqual(
    proxiedRequests.map(({ method, url }) => ({ method, url })),
    ['GET', 'POST', 'OPTIONS'].map((method) => ({
      method,
      url: '/api/normal-endpoint?probe=1',
    })),
  );
});
