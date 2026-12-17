import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { inspectHomepage, INSPECTED_URL } from '../server/google-index-inspection.js';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const configuredEnv = {
  GSC_SERVICE_ACCOUNT_EMAIL: 'search-console@example.iam.gserviceaccount.com',
  GSC_PRIVATE_KEY: privateKey.export({ type: 'pkcs8', format: 'pem' }),
};

test('reports missing server credentials without making a network request', async () => {
  let fetchCalled = false;

  await assert.rejects(
    inspectHomepage({ env: {}, fetchImpl: async () => { fetchCalled = true; } }),
    (error) => error.code === 'not_configured' && error.status === 503,
  );
  assert.equal(fetchCalled, false);
});

test('returns only real homepage index status fields from Google', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    if (calls.length === 1) {
      return Response.json({ access_token: 'test-token' });
    }
    return Response.json({
      inspectionResult: {
        indexStatusResult: {
          verdict: 'PASS',
          coverageState: 'Submitted and indexed',
          indexingState: 'INDEXING_ALLOWED',
          pageFetchState: 'SUCCESSFUL',
          userCanonical: INSPECTED_URL,
          googleCanonical: INSPECTED_URL,
          sitemap: ['https://ascww.org/sitemap.xml'],
          lastCrawlTime: '2026-01-01T10:00:00Z',
        },
      },
    });
  };

  const result = await inspectHomepage({ env: configuredEnv, fetchImpl });
  const request = JSON.parse(calls[1].options.body);

  assert.equal(calls.length, 2);
  assert.equal(result.inspectedUrl, INSPECTED_URL);
  assert.equal(request.inspectionUrl, INSPECTED_URL);
  assert.equal(request.siteUrl, INSPECTED_URL);
  assert.equal(result.indexStatusResult.coverageState, 'Submitted and indexed');
  assert.equal(result.indexStatusResult.lastCrawlTime, '2026-01-01T10:00:00Z');
  assert.equal('notReturnedByGoogle' in result.indexStatusResult, false);
});

test('reports Google quota errors distinctly', async () => {
  let callCount = 0;
  const fetchImpl = async () => {
    callCount += 1;
    if (callCount === 1) return Response.json({ access_token: 'test-token' });
    return Response.json({
      error: { status: 'RESOURCE_EXHAUSTED' },
    }, { status: 429 });
  };

  await assert.rejects(
    inspectHomepage({ env: configuredEnv, fetchImpl }),
    (error) => error.code === 'quota_exceeded' && error.status === 429,
  );
});

test('reports Search Console property permission errors clearly', async () => {
  let callCount = 0;
  const fetchImpl = async () => {
    callCount += 1;
    if (callCount === 1) return Response.json({ access_token: 'test-token' });
    return Response.json({ error: { status: 'PERMISSION_DENIED' } }, { status: 403 });
  };

  await assert.rejects(
    inspectHomepage({ env: configuredEnv, fetchImpl }),
    (error) => error.code === 'property_access_denied' && error.status === 403,
  );
});
