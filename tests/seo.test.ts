import { describe, expect, it } from 'vitest'
import { SITE_URL, applySeo, resolveSeo } from '../src/engine/seo'
import { lessons, keyOf, catalogue } from '../src/content/course'
import { stories, talks } from '../src/content/field'
import robots from '../public/robots.txt?raw'
import sitemapXml from '../public/sitemap.xml?raw'

describe('SEO metadata & canonicalization', () => {
  it('resolves home and deduplicates stop query params and /explore alias', () => {
    const home = resolveSeo('/')
    expect(home.canonical).toBe(`${SITE_URL}/`)
    expect(home.robots).toContain('index, follow')
    expect(home.title).toBe('Manabu · Learn Japanese')
    expect(home.ogTitle).toBe(
      'Manabu · Learn Japanese — Hiragana, Katakana, Kanji & JLPT N5',
    )
    expect(home.description.length).toBeLessThanOrEqual(160)

    const stop = resolveSeo('/', '?stop=cafe')
    expect(stop.canonical).toBe(`${SITE_URL}/`)

    const alias = resolveSeo('/explore')
    expect(alias.canonical).toBe(`${SITE_URL}/`)
    expect(alias.robots).toBe('noindex, follow')
  })

  it('canonicalizes lesson study/test modes, write items, picture cards, and practice units', () => {
    expect(resolveSeo('/learn/hiragana/vowels', '?study=1').canonical).toBe(
      `${SITE_URL}/learn/hiragana/vowels`,
    )
    expect(resolveSeo('/learn/hiragana/vowels', '?test=1').canonical).toBe(
      `${SITE_URL}/learn/hiragana/vowels`,
    )
    expect(resolveSeo('/write', '?item=hiragana-a').canonical).toBe(
      `${SITE_URL}/write`,
    )
    expect(resolveSeo('/write', '?item=hiragana-a').title).toBe(
      'Manabu · write',
    )
    expect(resolveSeo('/write', '?item=hiragana-a').ogTitle).toContain('あ')
    expect(resolveSeo('/learn/hiragana/vowels').title).toBe('Manabu · learn')
    expect(resolveSeo('/learn/hiragana/vowels').ogTitle).toContain('Vowels')
    expect(resolveSeo('/charts').title).toBe('Manabu · charts')
    expect(
      resolveSeo('/pictures', '?deck=kanji&card=kanji-2-0').canonical,
    ).toBe(`${SITE_URL}/pictures?deck=kanji`)
    expect(resolveSeo('/practice', '?unit=vocabulary/greetings').canonical).toBe(
      `${SITE_URL}/practice`,
    )
  })

  it('marks /settings noindex,follow and 404 routes noindex,nofollow with no canonical', () => {
    const settings = resolveSeo('/settings')
    expect(settings.robots).toBe('noindex, follow')

    const missing = resolveSeo('/does-not-exist')
    expect(missing.robots).toBe('noindex, nofollow')
    expect(missing.canonical).toBeNull()
  })

  it('covers all lessons, stories, talks, and library entries cleanly', () => {
    for (const l of lessons) {
      const seo = resolveSeo('/learn/' + keyOf(l))
      expect(seo.canonical).toBe(
        `${SITE_URL}/learn/${encodeURIComponent(l.course)}/${encodeURIComponent(l.slug)}`,
      )
      expect(seo.description.length).toBeLessThanOrEqual(160)
      expect(seo.description.length).toBeGreaterThan(40)
    }
    for (let i = 0; i < stories.length; i++) {
      const seo = resolveSeo('/read/' + i)
      expect(seo.canonical).toBe(`${SITE_URL}/read/${i}`)
      expect(seo.ogType).toBe('article')
    }
    for (let i = 0; i < talks.length; i++) {
      const seo = resolveSeo('/talk/' + i)
      expect(seo.canonical).toBe(`${SITE_URL}/talk/${i}`)
    }
    for (const item of [
      catalogue[0],
      catalogue.find((i) => i.id === 'word-おちゃ')!,
      catalogue.find((i) => i.id.includes('|'))!,
    ]) {
      const seo = resolveSeo('/library/' + encodeURIComponent(item.id))
      expect(seo.canonical).toBe(
        `${SITE_URL}/library/${encodeURIComponent(item.id)}`,
      )
      expect(seo.title).toBe('Manabu · library')
      expect(seo.ogTitle).toContain(item.front)
      expect(seo.description.length).toBeLessThanOrEqual(160)
    }
  })

  it('validates robots.txt and every URL in sitemap.xml matches its self-canonical', () => {
    expect(robots).toContain('Allow: /')
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`)

    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
      m[1].replaceAll('&amp;', '&'),
    )
    expect(locs.length).toBe(
      32 + lessons.length + stories.length + talks.length + catalogue.length,
    )
    expect(new Set(locs).size).toBe(locs.length)

    for (const loc of locs) {
      const url = new URL(loc)
      const seo = resolveSeo(url.pathname, url.search)
      expect(seo.robots).toContain('index, follow')
      expect(seo.canonical).toBe(loc)
      expect(seo.description.length).toBeLessThanOrEqual(160)
      expect(seo.jsonLd['@context']).toBe('https://schema.org')
    }
  })

  it('updates DOM head tags via applySeo when document is present', () => {
    const heads: Record<string, string>[] = []
    const elements = new Map<string, ReturnType<typeof makeEl>>()
    const makeEl = (tag: string) => {
      const attrs: Record<string, string> = {}
      const el = {
        tagName: tag.toUpperCase(),
        id: '',
        attrs,
        textContent: '',
        removed: false,
        setAttribute(k: string, v: string) {
          attrs[k] = v
          if (k === 'id') el.id = v
        },
        getAttribute(k: string) {
          return attrs[k] ?? null
        },
        remove() {
          el.removed = true
        },
      }
      return el
    }
    const fakeDoc = {
      title: '',
      head: {
        querySelector(sel: string) {
          return elements.get(sel) ?? null
        },
        appendChild(el: ReturnType<typeof makeEl>) {
          if (el.id) elements.set('#' + el.id, el)
          if (el.getAttribute('name'))
            elements.set(`meta[name="${el.getAttribute('name')}"]`, el)
          if (el.getAttribute('property'))
            elements.set(`meta[property="${el.getAttribute('property')}"]`, el)
          if (el.getAttribute('rel')) {
            const hl = el.getAttribute('hreflang')
            const key = hl
              ? `link[rel="${el.getAttribute('rel')}"][hreflang="${hl}"]`
              : `link[rel="${el.getAttribute('rel')}"]`
            elements.set(key, el)
          }
          heads.push(el.attrs)
        },
      },
      createElement: makeEl,
      getElementById(id: string) {
        return elements.get('#' + id) ?? null
      },
    }
    const prev = globalThis.document
    globalThis.document = fakeDoc as unknown as Document
    try {
      const seo = applySeo('/learn/hiragana/vowels', '?study=1')
      expect(fakeDoc.title).toBe(seo.title)
      expect(elements.get('link[rel="canonical"]')?.attrs.href).toBe(
        `${SITE_URL}/learn/hiragana/vowels`,
      )
      expect(elements.get('#manabu-seo-ld')?.textContent).toContain(
        'LearningResource',
      )
      applySeo('/missing-page')
      expect(elements.get('link[rel="canonical"]')?.removed).toBe(true)
    } finally {
      globalThis.document = prev
    }
  })
})
