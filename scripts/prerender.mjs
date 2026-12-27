/**
 * Läuft nach dem Build und schreibt für jede Seite fertiges HTML mit eigenem Titel,
 * Sprachverweisen und strukturierten Daten. Die Seitenliste kommt aus src/lib/seo.ts.
 * Solange in src/config/site.json Pflichtangaben fehlen, bekommt jede Seite noindex.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const { render, PAGES, llmsText, site, missingSetup } = await import(
  pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href
);
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const siteUrl = site.siteUrl.replace(/\/$/, '');
const live = missingSetup.length === 0;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** hreflang-Paare: Deutsch ist die Standardsprache. */
function alternates(page) {
  if (!page.alternate) return [];
  const de = page.language === 'de' ? page.path : page.alternate;
  const en = page.language === 'en' ? page.path : page.alternate;
  return [['de', de], ['en', en], ['x-default', de]];
}

async function html(page) {
  const tags = [
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="robots" content="${live && !page.noindex ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex'}" />`,
    ...(siteUrl && !page.noindex
      ? [
          `<link rel="canonical" href="${siteUrl}${page.path}" />`,
          ...alternates(page).map(([lang, path]) => `<link rel="alternate" hreflang="${lang}" href="${siteUrl}${path}" />`),
          `<meta property="og:url" content="${siteUrl}${page.path}" />`,
        ]
      : []),
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:locale" content="${page.language === 'en' ? 'en_GB' : 'de_AT'}" />`,
    `<meta property="og:site_name" content="${esc(site.brand)}" />`,
    `<meta property="og:image" content="${siteUrl}/og.png" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    ...(page.jsonLd ?? []).map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`),
  ].filter(Boolean);
  const body = await render(page.path);
  return template
    .replace('/site.webmanifest', page.path === '/fahrer' ? '/fahrer.webmanifest' : '/site.webmanifest')
    .replace('<html lang="de">', `<html lang="${page.language}">`)
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(page.title)}</title>`)
    .replace('<!--seo-->', () => tags.join('\n    '))
    .replace('<div id="root"></div>', () => `<div id="root"${page.path === '/404' ? ' data-fallback="1"' : ''}>${body}</div>`);
}

for (const page of PAGES) {
  const file = join(dist, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, await html(page));
}
writeFileSync(
  join(dist, '404.html'),
  await html({ path: '/404', language: 'de', title: `Seite nicht gefunden | ${site.brand}`, description: '', noindex: true }),
);

const robots = ['User-agent: *', 'Allow: /'];
if (live) {
  writeFileSync(join(dist, 'llms.txt'), llmsText());
  robots.push(`Sitemap: ${siteUrl}/sitemap.xml`);
  const urls = PAGES.filter((page) => !page.noindex).map(
    (page) =>
      `  <url><loc>${siteUrl}${page.path}</loc>${alternates(page)
        .map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${siteUrl}${path}"/>`)
        .join('')}</url>`,
  );
  writeFileSync(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
  );
} else {
  console.warn(`\nNoch nicht bereit: in src/config/site.json fehlt ${missingSetup.join(', ')}. Alle Seiten sind noindex.\n`);
}
writeFileSync(join(dist, 'robots.txt'), `${robots.join('\n')}\n`);
console.log(`${PAGES.length} Seiten geschrieben.`);
