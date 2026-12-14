import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createServer } from 'vite'

const escapeXml = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const escapeHtml = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

function renderNoscript(seo) {
  const ns = seo.noscript
  if (!ns) return ''
  const items = ns.items?.length
    ? `<ul>${ns.items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`
    : ''
  const links = ns.links?.length
    ? `<nav aria-label="Related links"><ul>${ns.links
        .map(
          (l) =>
            `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`,
        )
        .join('')}</ul></nav>`
    : ''
  return `<noscript><main><h1>${escapeHtml(ns.heading)}</h1><p>${escapeHtml(ns.summary)}</p>${items}${links}</main></noscript>`
}

function injectHead(template, seo, siteUrl) {
  let html = template
  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(seo.title)}</title>`,
  )
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
  )
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
  )
  if (seo.canonical) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    )
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="en"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="en" href="${escapeHtml(seo.canonical)}" />`,
    )
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="x-default" href="${escapeHtml(seo.canonical)}" />`,
    )
  } else {
    html = html
      .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, '')
      .replace(/\s*<link\s+rel="alternate"\s+hreflang="en"\s+href="[^"]*"\s*\/>/, '')
      .replace(/\s*<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/, '')
  }

  const ogUrl = seo.canonical ?? `${siteUrl}/`
  const shareTitle = seo.ogTitle ?? seo.title
  html = html
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${escapeHtml(ogUrl)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(shareTitle)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:url" content="${escapeHtml(ogUrl)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(shareTitle)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    )

  const ldJson = JSON.stringify(seo.jsonLd).replaceAll('</script', '<\\/script')
  html = html.replace(
    /<script type="application\/ld\+json" id="manabu-seo-ld">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="manabu-seo-ld">${ldJson}</script>`,
  )

  const noscript = renderNoscript(seo)
  if (noscript) {
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, noscript)
  }
  return html
}

const prerender = process.argv.includes('--prerender')
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const { lessons, catalogue, courseOrder, keyOf } = await vite.ssrLoadModule(
    '/src/content/course.ts',
  )
  const { stories, talks } = await vite.ssrLoadModule('/src/content/field.ts')
  const { resolveSeo, SITE_URL } = await vite.ssrLoadModule('/src/engine/seo.ts')

  const urls = [
    '/',
    '/learn',
    ...courseOrder
      .filter((c) => c !== 'hiragana')
      .map((c) => `/learn?course=${c}`),
    '/charts',
    '/charts?course=katakana',
    '/charts?course=kanji',
    '/practice',
    '/write',
    '/pictures',
    '/pictures?deck=kanji',
    '/library',
    ...courseOrder
      .filter((c) => c !== 'hiragana')
      .map((c) => `/library?course=${c}`),
    '/read',
    '/talk',
    '/exam',
    '/videos',
    ...courseOrder.map((c) => `/videos?course=${c}`),
    '/roadmap',
    '/resources',
    '/cafe',
    '/install',
    '/about',
    ...lessons.map(
      (l) =>
        `/learn/${encodeURIComponent(l.course)}/${encodeURIComponent(l.slug)}`,
    ),
    ...stories.map((_, idx) => `/read/${idx}`),
    ...talks.map((_, idx) => `/talk/${idx}`),
    ...catalogue.map((i) => `/library/${encodeURIComponent(i.id)}`),
  ]

  const uniqueUrls = [...new Set(urls)]
  const sitemapXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    uniqueUrls
      .map((path) => `  <url><loc>${escapeXml(SITE_URL + path)}</loc></url>`)
      .join('\n') +
    '\n</urlset>\n'

  writeFileSync('public/sitemap.xml', sitemapXml, 'utf8')
  if (existsSync('dist')) {
    writeFileSync('dist/sitemap.xml', sitemapXml, 'utf8')
  }
  console.log(`Generated sitemap.xml with ${uniqueUrls.length} URLs.`)

  if (prerender) {
    if (!existsSync('dist/index.html')) {
      throw new Error('dist/index.html not found. Run vite build first.')
    }
    const template = readFileSync('dist/index.html', 'utf8')
    const staticRoutes = [
      '/learn',
      '/charts',
      '/practice',
      '/write',
      '/pictures',
      '/library',
      '/read',
      '/talk',
      '/exam',
      '/videos',
      '/roadmap',
      '/resources',
      '/cafe',
      '/install',
      '/about',
      '/settings',
      '/explore',
      ...lessons
        .map((l) => `/learn/${keyOf(l)}`)
        .filter((route) => !/[^\x20-\x7E]/.test(route)),
      ...stories.map((_, idx) => `/read/${idx}`),
      ...talks.map((_, idx) => `/talk/${idx}`),
    ]

    for (const route of staticRoutes) {
      const seo = resolveSeo(route, '')
      const html = injectHead(template, seo, SITE_URL)
      const outPath = join('dist', route.slice(1) + '.html')
      mkdirSync(dirname(outPath), { recursive: true })
      writeFileSync(outPath, html, 'utf8')
    }
    console.log(`Pre-rendered ${staticRoutes.length} HTML routes into dist/.`)
  }
} finally {
  await vite.close()
}
