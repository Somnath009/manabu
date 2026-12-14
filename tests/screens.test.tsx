import { useApp } from '../src/engine/store'
import { it, expect } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import Home from '../src/pages/Home'
import Workspace from '../src/pages/Workspace'

import Lesson from '../src/pages/Lesson'
import { keyOf, lessons, catalogue } from '../src/content/course'
import { steps } from '../src/engine/memory'
function render(page: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[page]}>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/learn/:course/:lesson" element={<Lesson />} />
        <Route path="*" element={<Workspace />} />
      </Routes>
    </MemoryRouter>,
  )
}
it.each([
  ['/', 'Your journey'],
  ['/resources', 'Download PDF'],
  ['/roadmap', 'Learning roadmap'],
  ['/learn', 'Vowels'],
  ['/learn?course=grammar', 'First sentences'],
  ['/practice', 'Recognise'],
  ['/write', 'Writing pad'],
  ['/pictures', 'Picture cards'],
  ['/explore', 'Learning map'],
  ['/cafe', 'Choose your drink'],
  ['/charts', 'Flashcards'],
  ['/videos', 'Video lessons'],
  ['/library', 'あ'],
  ['/pictures?deck=kanji&card=kanji-2-0', 'kanji-2-0.webp'],
  ['/settings', 'Theme, playback speed and voice'],
  ['/about', 'KanjiVG'],
])('renders %s', (page, label) => {
  expect(render(page)).toContain(label)
})
it('renders a character, vocabulary entry and grammar pattern by ID', () => {
  for (const item of [
    catalogue[0],
    catalogue.find((i) => i.id === 'word-おちゃ')!,
    catalogue.at(-1)!,
  ]) {
    expect(render('/library/' + encodeURIComponent(item.id))).toContain(
      item.example,
    )
  }
})
it('renders the first activity and test-out of every unit', () => {
  for (const lesson of lessons) {
    const route = '/learn/' + keyOf(lesson)
    expect(render(route)).toContain(lesson.items[0].front)
    expect(render(route + '?test=1')).toContain(lesson.items[0].answer)
  }
})
it('validates every lesson and independent quiz', () => {
  expect(new Set(lessons.map(keyOf)).size).toBe(lessons.length)
  expect(
    catalogue.filter((i) => i.id.startsWith('word-')).length,
  ).toBeGreaterThanOrEqual(190)
  for (const l of lessons) {
    expect(new Set(l.items.map((i) => i.answer)).size).toBe(l.items.length)
    for (const item of l.items)
      for (const value of [
        item.front,
        item.answer,
        item.note,
        item.example,
        item.meaning,
        item.reading,
      ])
        expect(value.trim().length).toBeGreaterThan(0)
    expect(steps(l.items, true).map((row) => row.item)).toEqual(l.items)
  }
})
it('has direct study choices without saved state or progress controls', () => {
  for (const url of [
    '/',
    '/settings',
    '/learn',
    '/practice',
    '/library',
    '/learn/hiragana/vowels',
  ]) {
    expect(render(url)).not.toMatch(
      /Resume lesson|My progress|Save &amp; exit|Review queue|Export JSON|Saved words/i,
    )
  }
})
it('routes each illustrated destination to a real activity with no unlock condition', () => {
  for (const id of [
    'hiragana',
    'katakana',
    'vocabulary',
    'grammar',
    'kanji',
    'cafe',
  ]) {
    const html = render('/?stop=' + id)
    const unit = lessons.find((l) => l.course === id)
    expect(html).toContain(
      unit ? 'href="/learn/' + keyOf(unit) + '"' : 'href="/cafe"',
    )
    expect(html).toContain('/journey.webp')
  }
})
it('offers a full screen toggle, row selection and the complete everyday kanji index', () => {
  const html = render('/charts?course=katakana')
  expect(html).toContain('Full screen')
  expect(html).toContain('Select ka row')
  expect(html).toContain('ン')
  expect(render('/charts?course=kanji')).toContain('2,136 characters')
})
it('assessments do not highlight the answer or expose the study strip', () => {
  const test = render('/learn/hiragana/vowels?test=1')
  expect(test).not.toContain('step-select')
  expect(render('/learn/hiragana/vowels')).toContain('Playback speed')
})
it('offers a direct jump to study material and video for every unit', () => {
  for (const unit of lessons) {
    const html = render('/learn/' + keyOf(unit))
    expect(html).toContain('Watch this lesson')
    expect(html).toContain('Skip to ')
    expect(html).toContain('PLJnmf2_AZvXu2jgbP2yGstNvJksFZfCYx')
  }
})

it('keeps playback controls off the map while retaining the sound previews', () => {
  for (const route of [
    '/',
    '/explore',
    '/?stop=katakana',
    '/?stop=kanji',
    '/?stop=vocabulary',
    '/?stop=grammar',
    '/?stop=cafe',
  ]) {
    const page = render(route)
    expect(page, route).toContain('class="sounds')
    expect(page, route).not.toContain('Playback speed')
    expect(page, route).not.toContain('0.82×')
  }
})
it('keeps speed beside study activities and out of the header and video page', () => {
  const label = 'aria-label="Playback speed"'
  for (const url of [
    '/learn/hiragana/vowels',
    '/charts',
    '/settings',
    '/cafe',
    '/write',
    '/library/' + catalogue[0].id,
  ]) {
    const page = render(url)
    expect(page.split('</header>')[0], url).not.toContain(label)
    expect(page, url).toContain(label)
  }
  for (const url of [
    '/videos',
    '/videos?course=hiragana',
    '/practice',
    '/progress',
    '/review',
    '/library',
  ]) {
    expect(render(url), url).not.toContain(label)
  }
})
it('keeps the café title and sample inside the home destination card', () => {
  const html = render('/?stop=cafe')
  expect(html).toContain('data-stop="cafe"')
  expect(html).toContain('<h2>Conversation</h2>')
  expect(html).toContain('おちゃをください。')
})
it('shows only one copy of the kana example in the library detail', () => {
  expect(
    render('/library/' + catalogue[0].id).split(
      '>' + catalogue[0].example + '<',
    ),
  ).toHaveLength(2)
})
it('renders every kana exactly once as a tile, with aligned gaps and a separate nasal sound', () => {
  for (const course of ['hiragana', 'katakana']) {
    const html = render('/charts?course=' + course)
    expect(html.match(/class="tile"/g)).toHaveLength(46)
    expect(html.match(/class="rest"/g)).toHaveLength(5)
    expect(html).toContain('series nasal')
    expect(html).toContain('Play all')
  }
})
it('previews the lesson chapter with a direct fallback and no embedded player before activation', () => {
  const html = render('/learn/hiragana/vowels')
  expect(html).toContain('From 2:03')
  expect(html).toContain('One sentence, three scripts')
  expect(html).toContain('i.ytimg.com')
  expect(html).not.toContain('<iframe')
})
it('groups shared vocabulary videos and keeps each relevant practice link', () => {
  const page = render('/videos?course=vocabulary')
  expect(
    page.match(/href="https:\/\/www.youtube.com\/watch\?v=m1W-1FUOffY"/g),
  ).toHaveLength(1)
  for (const l of lessons.filter((l) => l.course === 'vocabulary'))
    expect(
      page.includes('href="/learn/' + keyOf(l) + '"') ||
        page.includes('value="' + keyOf(l) + '"'),
    ).toBe(true)
  expect(page).toContain('PLeYdnJmvMOJzhM3BDFROvegNBIOpTpJ73')
})
it('links the expanded map to the selected stop with controls inside the dialog', () => {
  for (const course of [
    'hiragana',
    'katakana',
    'kanji',
    'vocabulary',
    'grammar',
    'cafe',
  ]) {
    const map = render('/?stop=' + course)
      .split('<dialog')[1]
      .split('</dialog>')[0]
    expect(map.match(/class="marker"/g)).toHaveLength(6)
    expect(map).toContain('Close map')
    expect(map).toContain('Next stop')
    expect(map).toContain(
      course === 'cafe' ? 'href="/cafe"' : 'href="/learn/' + course + '/',
    )
  }
})
it('keeps direct study and quiz links for every lesson across all subject pages', () => {
  for (const course of new Set(lessons.map((l) => l.course))) {
    const html = render('/learn?course=' + course)
    expect(html).toContain('Find a lesson')
    for (const unit of lessons.filter((l) => l.course === course)) {
      expect(html).toContain('/learn/' + keyOf(unit) + '?study=1')
      expect(html).toContain('/learn/' + keyOf(unit) + '?test=1')
    }
  }
})
it('provides all three difficulty levels, both scene formats and a creator link', () => {
  const html = render('/practice')
  for (const text of [
    'Beginner',
    'Intermediate',
    'Advanced',
    'Read &amp; play',
    'Listen first',
  ])
    expect(html).toContain(text)
  const about = render('/about')
  expect(about).toContain('Somnath Paul')
  expect(about).toContain('https://www.somnath.info/')
})

it('shows one speed control, a paper pad and the selected character example in the writing studio', () => {
  for (const item of [
    catalogue[0],
    catalogue.find((i) => i.front === 'キ')!,
    catalogue.find((i) => i.front === '山')!,
  ]) {
    const page = render('/write?item=' + encodeURIComponent(item.id))
    expect(page.match(/aria-label="Playback speed"/g)).toHaveLength(1)
    expect(page).toContain('aria-label="Writing mode"')
    expect(page).toContain('aria-label="Next character"')
    expect(page).toContain('aria-label="Previous character"')
    expect(page).toContain('aria-label="Guide opacity"')
    expect(page).toContain('aria-label="Print practice sheet"')
    expect(page).toContain(item.kanji?.compound ?? item.example)
    expect(page).toContain('Writing pad')
  }
})

it('places Kanji third in Lessons and keeps each subject paired with its glyph', () => {
  const page = render('/learn?course=kanji')
  const picker = page.split('class="subject-picker">')[1].split('</div>')[0]
  expect(
    [...picker.matchAll(/<b lang="ja">(.+?)<\/b>(\w+)<\/button>/g)].map((m) =>
      m.slice(1),
    ),
  ).toEqual([
    ['あ', 'hiragana'],
    ['ア', 'katakana'],
    ['山', 'kanji'],
    ['言', 'vocabulary'],
    ['文', 'grammar'],
  ])
  expect(picker).toContain('aria-pressed="true"><b lang="ja">山</b>kanji')
  expect(page).toContain('Nature in five characters')
})
it('shares one speed control across the two Hiragana exercises', () => {
  const page = render('/learn?course=hiragana')
  const sections = page.split('class="hiragana-lab"')
  expect(sections).toHaveLength(2)
  const lab = sections[1]
  expect(lab.match(/aria-label="Playback speed"/g)).toHaveLength(1)
  for (const piece of [
    '山',
    'で',
    'コーヒー',
    'を',
    'のみます',
    'にほん',
    'さくら',
    'あいうえお',
  ]) {
    expect(lab).toContain('>' + piece + '</button>')
  }
  for (const label of [
    'Hear sentence',
    'Repeat 3×',
    'Hear together',
    'Beat by beat',
    'Beat 3 · ん',
    'Yama de kōhī o nomimasu.',
  ]) {
    expect(lab).toContain(label)
  }
  expect(page).toContain('id="try-it"')
  expect(render('/learn?course=katakana')).not.toContain('hiragana-lab')
})
it('links to the practice once from the vowel lesson and leaves it out of quizzes', () => {
  const page = render('/learn/hiragana/vowels')
  expect(page).toContain('href="/learn?course=hiragana#try-it"')
  expect(page).not.toContain('hiragana-lab')
  expect(render('/learn/hiragana/vowels?test=1')).not.toContain(
    'One sentence, three scripts',
  )
})
it('keeps visual beat practice available when pronunciation and romaji are off', () => {
  // React's server renderer reads the initial store snapshot.
  const initial = useApp.getInitialState().p
  const prefs = initial.prefs
  try {
    initial.prefs = { ...prefs, audio: false, romaji: false }
    const lab = render('/learn').split('class="hiragana-lab"')[1]
    expect(lab).not.toContain('Yama de')
    expect(lab).not.toContain('Hear sentence')
    expect(lab).not.toContain('Repeat 3×')
    expect(lab).not.toContain('Hear together')
    expect(lab).toContain('Beat by beat')
    expect(lab).toContain('Beat speed')
  } finally {
    initial.prefs = prefs
  }
})
it('routes through all five subjects and finishes at the café', () => {
  expect([...new Set(lessons.map((l) => l.course))]).toEqual([
    'hiragana',
    'katakana',
    'kanji',
    'vocabulary',
    'grammar',
  ])
  for (const [index, lesson] of lessons.entries()) {
    const html = render('/learn/' + keyOf(lesson))
    const next = lessons[index + 1]
    expect(html.match(/href="([^"]+)"[^>]*>Skip to /)?.[1]).toBe(
      next ? '/learn/' + keyOf(next) : '/cafe',
    )
  }
})
it('respects silent study and hidden romaji on the map, charts and practice screens', () => {
  const initial = useApp.getInitialState().p
  const prefs = initial.prefs
  try {
    initial.prefs = { ...prefs, romaji: false }
    for (const course of ['hiragana', 'katakana']) {
      const map = render('/?stop=' + course)
      expect(map).not.toContain('<small>a</small>')
      expect(map).toContain('aria-label="Hear ')
      const chart = render('/charts?course=' + course)
      expect(chart).not.toContain('Select ka row')
      expect(chart).not.toContain('<small>ka</small>')
      expect(chart).toContain('Show romaji')
    }
    initial.prefs = { ...prefs, romaji: false, audio: false }
    expect(render('/')).toContain('quiet-character')
    expect(render('/charts')).not.toMatch(/Play all|Playback speed|>Listen</)
    const vocab = lessons.find((l) => l.course === 'vocabulary')!
    const practice = render('/practice?unit=' + keyOf(vocab))
    expect(practice).not.toMatch(/Listen first|Choose what you hear|Dictation/)
    expect(practice).toContain('Build a word')
    expect(practice).toContain('Read &amp; play')
    expect(render('/cafe')).not.toContain('class="sounds')
    expect(render('/write')).toContain('Playback speed')
  } finally {
    initial.prefs = prefs
  }
})
it('connects the price and height senses in the right context', () => {
  const html = render('/library/word-たかい')
  expect(html).toContain('This bag is expensive.')
  expect(html).toContain('a tall building')
  expect(html).toContain('Practise the height example')
})
