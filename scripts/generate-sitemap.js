import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sitemapPaths from '../src/constants/sitemap-routes.json' with { type: 'json' };
import localizedRoutePaths from '../src/constants/localized-route-paths.json' with { type: 'json' };

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.dirname(scriptDirectory);
const outputPath = path.join(projectDirectory, 'public', 'sitemap.xml');
const siteUrl = 'https://ascww.org';
const localizedRouteSet = new Set(localizedRoutePaths);
const SITEMAP_NAMESPACE = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const XHTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';

const xmlEscape = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const urls = [...new Set(sitemapPaths)].flatMap((route) => {
  const arabicUrl = `${siteUrl}${route}`;
  if (!localizedRouteSet.has(route)) return [{ location: arabicUrl, alternates: [] }];

  const englishUrl = `${siteUrl}${route === '/' ? '/en/' : `/en${route}`}`;
  const alternates = [
    { language: 'ar', url: arabicUrl },
    { language: 'en', url: englishUrl },
    { language: 'x-default', url: arabicUrl },
  ];
  return [
    { location: arabicUrl, alternates },
    { location: englishUrl, alternates },
  ];
});
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  `<urlset xmlns="${SITEMAP_NAMESPACE}" xmlns:xhtml="${XHTML_NAMESPACE}">`,
  ...urls.map(({ location, alternates }) => {
    const alternateTags = alternates
      .map(({ language, url }) => `<xhtml:link rel="alternate" hreflang="${language}" href="${xmlEscape(url)}" />`)
      .join('');
    return `  <url><loc>${xmlEscape(location)}</loc>${alternateTags}</url>`;
  }),
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(outputPath, xml, 'utf8');
console.log(`Generated ${outputPath} with ${urls.length} static URLs.`);
