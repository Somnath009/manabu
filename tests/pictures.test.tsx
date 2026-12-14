import { it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import { books, pictures, pictureUrl } from '../src/content/pictures'
import { lessons, catalogue } from '../src/content/course'
import { picks, minna, beginner } from '../src/content/resources'
import { videoInfo } from '../src/components/VideoPlayer'
import { Resources, Roadmap } from '../src/pages/Guides'
import Pictures from '../src/pages/Pictures'
it('has an illustration, a source page, a word and a bilingual example for every card', () => {
  expect(pictures.filter((c) => c.book === 'kanji')).toHaveLength(110)
  expect(pictures.filter((c) => c.book === 'vocabulary')).toHaveLength(54)
  expect(new Set(pictures.map((c) => c.id)).size).toBe(164)
  for (const p of pictures) {
    expect(p.page).toBeGreaterThan(0)
    expect(p.page).toBeLessThanOrEqual(books[p.book].pages)
    expect(p.word).toContain(p.face)
    expect(p.reading).toMatch(/^[ぁ-んァ-ヶー]+$/)
    expect(p.translation.length).toBeGreaterThan(4)
    expect(p.example).toContain(p.face)
    expect(p.meaning.length).toBeGreaterThan(0)
    expect(p.image).toBe('/pictures/' + p.id + '.webp')
    expect(
      new Set(
        pictures
          .filter((x) => x.book === p.book && x.topic === p.topic)
          .map((x) => x.word),
      ).size,
    ).toBeGreaterThanOrEqual(4)
    if (p.book === 'vocabulary')
      expect(catalogue.some((x) => x.id === 'word-' + p.reading)).toBe(true)
  }
})
it('opens each picture link on its own card without exposing the Japanese answer', () => {
  for (const p of pictures) {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[pictureUrl(p)]}>
        <Pictures />
      </MemoryRouter>,
    )
    if (p.face !== '今') expect(html).toContain(p.image)
    else expect(html).toContain('calendar-cue')
    expect(html).not.toContain('class="picture-answer"')
    expect(html).toContain('Playback speed')
  }
})
it('provides both book downloads, their chapter links and the requested playlist', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <Resources />
    </MemoryRouter>,
  )
  for (const b of Object.values(books)) {
    expect(html).toContain('download="' + b.path.slice(7) + '"')
    expect(html).toContain(b.path + '#page=' + b.pages)
  }
  expect(videoInfo(minna.url)?.list).toBe('PLeYdnJmvMOJzhM3BDFROvegNBIOpTpJ73')
  expect(videoInfo(beginner.url)?.list).toBe(
    'PLd5-Wp_4tLqZor0fbsXtP7t6npWeE-2IU',
  )
  for (const link of picks) expect(html).toContain(link.title)
  expect(html.match(/हिन्दी/g)).toHaveLength(1)
})
it('offers a six-stop map with independent destinations and 800 vocabulary items', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <Roadmap />
    </MemoryRouter>,
  )
  expect(html.match(/class="trail-stop"/g)).toHaveLength(6)
  expect(html).toContain('topic=Drinks')
  expect(html).toContain('topic=Nature')
  expect(
    lessons.filter((l) => l.course === 'vocabulary').flatMap((l) => l.items),
  ).toHaveLength(800)
  expect(lessons).toHaveLength(248)
})
import readings from '../src/content/readings.json'
import { Sentence } from '../src/components/Sentence'
it('covers the kanji groups in every new example with contextual furigana', () => {
  const examples = [
    ...pictures,
    ...catalogue.filter((i) => i.id.startsWith('word-')),
  ]
  for (const { example } of examples) {
    const groups = example.match(/[一-龯々]+/g)
    if (!groups) continue
    const kana = readings[example as keyof typeof readings]
    expect(kana, example).toHaveLength(groups.length)
    expect(kana.join('')).toMatch(/^[ぁ-ん]+$/)
    expect(renderToStaticMarkup(<Sentence text={example} />)).toContain(
      '<rt>' + kana[0] + '</rt>',
    )
  }
})

it('opens both picture books in a stable daily order with a different card tomorrow', () => {
  vi.useFakeTimers()
  try {
    for (const url of [
      '/pictures',
      '/pictures?deck=kanji',
      '/pictures?deck=kanji&topic=Nature',
    ]) {
      function opening(day: number, hour: number) {
        vi.setSystemTime(new Date(2026, 11, day, hour))
        const html = renderToStaticMarkup(
          <MemoryRouter initialEntries={[url]}>
            <Pictures />
          </MemoryRouter>,
        )
        return html.match(/\/pictures\/[\w-]+\.webp|calendar-cue/)?.[0]
      }
      const first = opening(13, 0)
      expect(first).toBeDefined()
      expect(opening(13, 23)).toBe(first)
      expect(opening(14, 0)).not.toBe(first)
    }
  } finally {
    vi.useRealTimers()
  }
})
