import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
  const routes = [
    { path: '/', canonical: 'https://ascww.org/', alternateAr: 'https://ascww.org/', alternateEn: 'https://ascww.org/en/' },
    { path: '/en/', canonical: 'https://ascww.org/en/', alternateAr: 'https://ascww.org/', alternateEn: 'https://ascww.org/en/' },
    { path: '/tenders', canonical: 'https://ascww.org/tenders', alternateAr: 'https://ascww.org/tenders', alternateEn: 'https://ascww.org/en/tenders' },
    { path: '/en/tenders', canonical: 'https://ascww.org/en/tenders', alternateAr: 'https://ascww.org/tenders', alternateEn: 'https://ascww.org/en/tenders' },
  ];

  for (const { path, canonical, alternateAr, alternateEn } of routes) {
    const { html, statusCode } = await renderSsr(path, path === '/tenders' ? { tracking: 'excluded-from-canonical' } : {});
    assert.equal(statusCode, 200, path);
    assert.equal((html.match(/<link[^>]+rel="canonical"/g) || []).length, 1, path);
    assert.equal((html.match(/<link[^>]+hreflang=/g) || []).length, 3, path);
    assert.match(html, new RegExp(`<html[^>]*lang="${path.startsWith('/en') ? 'en' : 'ar'}"[^>]*dir="${path.startsWith('/en') ? 'ltr' : 'rtl'}`));
    assert.match(html, new RegExp(`<link data-rh="true" rel="canonical" href="${canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    assert.match(html, new RegExp(`hreflang="ar" href="${alternateAr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    assert.match(html, new RegExp(`hreflang="en" href="${alternateEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    assert.match(html, new RegExp(`hreflang="x-default" href="${alternateAr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    assert.match(html, /<link data-rh="true" rel="alternate" hreflang=/);
    assert.doesNotMatch(html, /preview\.example\.vercel\.app/);
  }
});

test('SSR tags owned by Helmet are marked for client reconciliation', async () => {
  const { html } = await renderSsr('/tenders');

  for (const tag of html.match(/<(?:link|meta|script)\b[^>]*>/g) || []) {
    if (/rel="canonical"|rel="alternate"|name="description"|name="robots"|property="og:|name="twitter:|type="application\/ld\+json"/.test(tag)) {
      assert.match(tag, /\bdata-rh="true"/, tag);
    }
  }
});

test('the static document does not add a competing canonical', async () => {
  const indexHtml = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(indexHtml, /<link[^>]+rel=["']canonical["']/i);
});

test('SSR omits hreflang for central-laboratory documents without an English translation', async () => {
  const { html } = await renderSsr('/laboratories-sector/central-lab/overview');

  assert.match(html, /<link data-rh="true" rel="canonical" href="https:\/\/ascww\.org\/laboratories-sector\/central-lab\/overview" \/>/);
  assert.doesNotMatch(html, /hreflang=/);
});

test('SSR strips query parameters from canonical URLs', async () => {
  const { html } = await renderSsr('/tenders?campaign=spring');

  assert.match(html, /<link data-rh="true" rel="canonical" href="https:\/\/ascww\.org\/tenders" \/>/);
  assert.doesNotMatch(html, /canonical[^>]+campaign=/);
});

test('SSR does not assign archive hreflang to a dynamic record page', async () => {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false });
  try {
    const { html } = await renderSsr('/en/news', { type: 'news', id: '123' });
    assert.match(html, /<link data-rh="true" rel="canonical" href="https:\/\/ascww\.org\/en\/news\/123" \/>/);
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
