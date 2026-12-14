import { expect, it } from 'vitest'
import { buildPaper, plain, spoken, stories, talks } from '../src/content/field'
import { catalogue, keyOf, lessons, findItem } from '../src/content/course'
import { joyo } from '../src/content/reference'
const urls = new Set(lessons.map((l) => '/learn/' + keyOf(l)))
it('connects all 30 readings to live lessons and vocabulary', () => {
  expect(stories).toHaveLength(30)
  for (const story of stories) {
    expect(urls.has('/learn/grammar/' + story.unit), story.title).toBe(true)
    for (const word of story.words)
      expect(findItem('word-' + word), word).toBeTruthy()
    for (const [jp, en] of story.lines) {
      expect(en).toBeTruthy()
      expect(spoken(jp)).not.toMatch(/[一-龯\[\]]/)
      expect(plain(jp)).not.toMatch(/[\[\]]/)
    }
    expect(story.questions).toHaveLength(2)
  }
})
it('teaches each character through a real example word', () => {
  const entries = catalogue.filter((i) => i.kanji)
  expect(new Set(entries.map((i) => i.front)).size).toBe(120)
  for (const i of entries) {
    expect(joyo).toContain(i.front)
    expect(i.kanji?.compound).toContain(i.front)
    if (!i.kanji?.on) expect(i.example, i.front).toContain(i.front)
    expect(i.strokes).toBeGreaterThan(0)
  }
})
it('offers five complete sets with valid links, explanations and distinct options', () => {
  expect(talks).toHaveLength(25)
  const prompts = new Set<string>()
  for (let n = 0; n < 5; n++) {
    const paper = buildPaper(n)
    expect(paper.map((rows) => rows.length)).toEqual([25, 22, 15])
    for (const q of paper.flat()) {
      expect(new Set([q.answer, ...q.others]).size, q.prompt).toBe(
        1 + q.others.length,
      )
      expect(q.why.length).toBeGreaterThan(12)
      if (q.review?.startsWith('/learn'))
        expect(urls.has(q.review), q.review).toBe(true)
      if (q.review?.startsWith('/library'))
        expect(findItem(q.review.slice(9))).toBeTruthy()
      prompts.add([q.prompt, q.passage, q.sound].join(' '))
    }
    for (const q of paper[2]) expect(q.sound).toBeTruthy()
  }
  expect(prompts.size).toBe(310)
})
