import assert from 'node:assert/strict';
import test from 'node:test';
import ssrHandler from '../api/ssr.js';
import { buildSitemapResponse } from '../api/sitemap.js';

const renderSsr = async (routeBase, query = {}) => {
  const headers = {};
  let html = '';
  let statusCode = 0;
  const response = {
    setHeader(name, value) {
      headers[name] = value;
    },
    status(code) {
      statusCode = code;
      return this;
    },
    send(body) {
      html = body;
      return this;
    },
  };

  await ssrHandler({
    query: { type: 'home', routeBase, ...query },
    headers: { host: 'preview.example.vercel.app', 'x-forwarded-host': 'preview.example.vercel.app' },
  }, response);
  return { headers, html, statusCode };
};

test('SSR emits official self-canonical and reciprocal alternates in initial HTML', async () => {
  const arabic = await renderSsr('/tenders', { tracking: 'excluded-from-canonical' });
  const english = await renderSsr('/en/tenders');

  assert.equal(arabic.statusCode, 200);
  assert.match(arabic.html, /<html[^>]*lang="ar"[^>]*dir="rtl"/);
  assert.match(arabic.html, /<link rel="canonical" href="https:\/\/ascww\.org\/tenders" \/>/);
  assert.match(arabic.html, /hreflang="ar" href="https:\/\/ascww\.org\/tenders"/);
  assert.match(arabic.html, /hreflang="en" href="https:\/\/ascww\.org\/en\/tenders"/);
  assert.match(arabic.html, /hreflang="x-default" href="https:\/\/ascww\.org\/tenders"/);
  assert.doesNotMatch(arabic.html, /preview\.example\.vercel\.app/);

  assert.match(english.html, /<html[^>]*lang="en"[^>]*dir="ltr"/);
  assert.match(english.html, /<link rel="canonical" href="https:\/\/ascww\.org\/en\/tenders" \/>/);
  assert.match(english.html, /hreflang="ar" href="https:\/\/ascww\.org\/tenders"/);
  assert.match(english.html, /hreflang="en" href="https:\/\/ascww\.org\/en\/tenders"/);
  assert.match(english.html, /hreflang="x-default" href="https:\/\/ascww\.org\/tenders"/);
});

test('SSR omits hreflang for central-laboratory documents without an English translation', async () => {
  const { html } = await renderSsr('/laboratories-sector/central-lab/overview');

  assert.match(html, /<link rel="canonical" href="https:\/\/ascww\.org\/laboratories-sector\/central-lab\/overview" \/>/);
  assert.doesNotMatch(html, /hreflang=/);
});

test('SSR strips query parameters from canonical URLs', async () => {
  const { html } = await renderSsr('/tenders?campaign=spring');

  assert.match(html, /<link rel="canonical" href="https:\/\/ascww\.org\/tenders" \/>/);
  assert.doesNotMatch(html, /canonical[^>]+campaign=/);
});

test('SSR does not assign archive hreflang to a dynamic record page', async () => {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false });
  try {
    const { html } = await renderSsr('/en/news', { type: 'news', id: '123' });
    assert.match(html, /<link rel="canonical" href="https:\/\/ascww\.org\/en\/news\/123" \/>/);
    assert.doesNotMatch(html, /hreflang=/);
  } finally {
    globalThis.fetch = previousFetch;
  }
});

test('static sitemap includes language pairs and leaves untranslated documents Arabic-only', async () => {
  const result = await buildSitemapResponse({
    apiBase: 'https://backend.ascww.org/api',
    fetchImpl: async () => ({ ok: true, json: async () => [] }),
  });

  assert.equal(result.status, 200);
  assert.equal((result.body.match(/<url>/g) || []).length, 102);
  assert.match(result.body, /<loc>https:\/\/ascww\.org\/en\/tenders<\/loc><xhtml:link rel="alternate" hreflang="ar" href="https:\/\/ascww\.org\/tenders"/);
  assert.match(result.body, /<loc>https:\/\/ascww\.org\/laboratories-sector\/central-lab\/overview<\/loc><\/url>/);
  assert.doesNotMatch(result.body, /<loc>https:\/\/ascww\.org\/en\/laboratories-sector\/central-lab\/overview<\/loc>/);
});

test('dynamic sitemap records do not get unverified English alternates', async () => {
  const result = await buildSitemapResponse({
    apiBase: 'https://backend.ascww.org/api',
    fetchImpl: async (url) => ({
      ok: true,
      json: async () => (String(url).endsWith('/news') ? [{ id: 123, active: 1 }] : []),
    }),
  });
  const newsEntry = result.body
    .split('<url>')
    .find((entry) => entry.includes('<loc>https://ascww.org/news/123</loc>'))
    ?.split('</url>')[0] || '';

  assert.equal(result.status, 200);
  assert.match(newsEntry, /<loc>https:\/\/ascww\.org\/news\/123<\/loc>/);
  assert.doesNotMatch(newsEntry, /hreflang=/);
});
