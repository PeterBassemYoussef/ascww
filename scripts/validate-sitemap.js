import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sitemapPaths from '../src/constants/sitemap-routes.json' with { type: 'json' };
import localizedRoutePaths from '../src/constants/localized-route-paths.json' with { type: 'json' };

const projectDirectory = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sitemapPath = path.join(projectDirectory, 'public', 'sitemap.xml');
const maxUrls = 50_000;
const maxBytes = 50 * 1024 * 1024;
const localizedRouteSet = new Set(localizedRoutePaths);
const sitemapRouteSet = new Set(sitemapPaths);
const xml = fs.readFileSync(sitemapPath, 'utf8');
const rootMatch = xml.match(
  /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9" xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml">([\s\S]*)<\/urlset>\s*$/,
);

if (!rootMatch) {
  throw new Error('Sitemap is not a well-formed XML urlset.');
}

if (/<(?:changefreq|priority)\b/i.test(xml)) {
  throw new Error('Sitemap must not contain changefreq or priority.');
}

const body = rootMatch[1];
const urlBlocks = [...body.matchAll(/<url>([\s\S]*?)<\/url>/g)];
const remainingBody = body.replace(/<url>[\s\S]*?<\/url>/g, '').trim();
if (remainingBody) {
  throw new Error('Sitemap contains content outside URL entries.');
}

if (urlBlocks.length === 0 || urlBlocks.length > maxUrls) {
  throw new Error(`Sitemap URL count is outside the allowed range: ${urlBlocks.length}.`);
}

const urlEntries = urlBlocks.map(([, block]) => {
  const entryMatch = block.match(/^<loc>([\s\S]*?)<\/loc>((?:<xhtml:link\b[^>]*\/>)*)((?:<lastmod>([\s\S]*?)<\/lastmod>)?)$/);
  if (!entryMatch) {
    throw new Error(`Invalid sitemap URL entry: ${block}`);
  }

  const encodedLocation = entryMatch[1];
  if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(encodedLocation)) {
    throw new Error(`Invalid XML entity in sitemap URL: ${encodedLocation}`);
  }

  const location = encodedLocation
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
  const url = new URL(location);

  if (url.protocol !== 'https:' || url.host !== 'ascww.org') {
    throw new Error(`Non-canonical sitemap URL: ${location}`);
  }
  if (url.search || url.hash) {
    throw new Error(`Sitemap URL must not include a query or fragment: ${location}`);
  }
  if (url.pathname === '/services/search' || url.pathname === '/school-registration') {
    throw new Error(`Non-indexable route found in sitemap: ${location}`);
  }

  const alternateTags = [...entryMatch[2].matchAll(/<xhtml:link rel="alternate" hreflang="(ar|en|x-default)" href="([^"]+)" \/>/g)];
  if (alternateTags.map(([, language]) => language).join(',') !== (
    alternateTags.length ? 'ar,en,x-default' : ''
  )) {
    throw new Error(`Invalid hreflang entries for sitemap URL: ${location}`);
  }
  const alternates = alternateTags.map(([, language, encodedUrl]) => {
    if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(encodedUrl)) {
      throw new Error(`Invalid XML entity in hreflang URL: ${encodedUrl}`);
    }
    const alternateUrl = encodedUrl
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
    const parsedAlternate = new URL(alternateUrl);
    if (parsedAlternate.protocol !== 'https:' || parsedAlternate.host !== 'ascww.org' || parsedAlternate.search || parsedAlternate.hash) {
      throw new Error(`Invalid hreflang URL: ${alternateUrl}`);
    }
    return { language, url: alternateUrl };
  });
  const lastmod = entryMatch[4];
  if (lastmod && !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
    throw new Error(`Invalid lastmod date: ${lastmod}`);
  }

  return { location, alternates };
});

const urls = urlEntries.map(({ location }) => location);
if (new Set(urls).size !== urls.length) {
  throw new Error('Sitemap contains duplicate URLs.');
}

const urlsByPath = new Map(urlEntries.map((entry) => [new URL(entry.location).pathname, entry]));
for (const { location, alternates } of urlEntries) {
  const pathname = new URL(location).pathname;
  const unlocalizedPath = pathname === '/en' ? '/' : pathname.startsWith('/en/') ? pathname.slice(3) || '/' : pathname;
  const shouldHaveAlternates = localizedRouteSet.has(unlocalizedPath) && sitemapRouteSet.has(unlocalizedPath);
  if (!shouldHaveAlternates) {
    if (alternates.length) throw new Error(`Unexpected hreflang entries for unpaired URL: ${location}`);
    continue;
  }

  const englishPath = unlocalizedPath === '/' ? '/en/' : `/en${unlocalizedPath}`;
  const expectedAlternates = [
    { language: 'ar', url: `https://ascww.org${unlocalizedPath}` },
    { language: 'en', url: `https://ascww.org${englishPath}` },
    { language: 'x-default', url: `https://ascww.org${unlocalizedPath}` },
  ];
  if (JSON.stringify(alternates) !== JSON.stringify(expectedAlternates)) {
    throw new Error(`Missing or incorrect reciprocal hreflang entries for ${location}`);
  }

  const alternateEntry = urlsByPath.get(unlocalizedPath === '/' ? '/' : unlocalizedPath);
  const englishEntry = urlsByPath.get(englishPath);
  if (!alternateEntry || !englishEntry || !alternateEntry.alternates.length || !englishEntry.alternates.length) {
    throw new Error(`Missing reciprocal language URL for ${location}`);
  }
}

if (Buffer.byteLength(xml, 'utf8') > maxBytes) {
  throw new Error('Sitemap exceeds the 50 MB uncompressed limit.');
}

if (process.argv.includes('--check-urls')) {
  for (const location of urls) {
    const response = await fetch(location, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(15_000),
    });
    await response.body?.cancel();
    if (response.status !== 200) {
      throw new Error(`Expected HTTP 200 for ${location}; received ${response.status}.`);
    }
  }
  console.log(`HTTP check passed for all ${urls.length} sitemap URLs.`);
}

console.log(`Sitemap valid: ${urls.length} unique canonical URLs, reciprocal hreflang checked, ${Buffer.byteLength(xml, 'utf8')} bytes.`);
