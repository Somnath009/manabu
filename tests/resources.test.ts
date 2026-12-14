import { it, expect, vi } from 'vitest'
import { materials, hindi, hiragana } from '../src/content/resources'
import { characters, joyo, kanjiSets } from '../src/content/reference'
import { clipFor, splitSounds } from '../src/content/sounds'
import { lessons } from '../src/content/course'
it('links all lessons to videos and keeps the two recommended resources', () => {
  for (const l of lessons) {
    const links = materials(l)
    expect(links.length, l.title).toBeGreaterThan(0)
    expect(links[0].url, l.title).toMatch(
      /youtube\.com\/watch\?v=[\w-]{11}|youtu\.be\/[\w-]{11}/,
    )
    for (const link of links) expect(new URL(link.url).protocol).toBe('https:')
  }
  expect(hindi.url).toContain('PLJnmf2_AZvXu2jgbP2yGstNvJksFZfCYx')
  expect(hiragana.url).toContain('6p9Il_j0zjc')
})
it('matches the ten kana row chapters in each script', () => {
  for (const course of ['hiragana', 'katakana']) {
    const times = lessons
      .filter((l) => l.course === course)
      .slice(0, 10)
      .map((l) => new URL(materials(l)[0].url).searchParams.get('t'))
    expect(new Set(times).size).toBe(10)
    expect(times.every((t) => t && /^\d+s$/.test(t))).toBe(true)
  }
})
it('has all school grades and no duplicated Joyo characters', () => {
  expect([...joyo]).toHaveLength(2136)
  expect(new Set(joyo).size).toBe(2136)
  expect([1, 2, 3, 4, 5, 6, 7].map((i) => characters(2, i)[0].length)).toEqual([
    80, 160, 200, 202, 193, 191, 1110,
  ])
  kanjiSets
    .slice(8)
    .forEach((_, i) =>
      expect(characters(2, i + 8)[0].length).toBeGreaterThan(45),
    )
})
it('covers equivalent basic, marked and blended kana across both scripts', () => {
  for (const [i, expected] of [46, 25, 33, 104].entries()) {
    const a = characters(0, i).flat(),
      b = characters(1, i).flat()
    expect(new Set(a.map((k) => k.front)).size).toBe(expected)
    expect(new Set(b.map((k) => k.front)).size).toBe(expected)
    a.forEach((e, k) => {
      expect(clipFor(e.front)).toMatch(/\.mp3$/)
      expect(clipFor(e.front)).toBe(clipFor(b[k].front))
    })
  }
  expect(clipFor('ねこ')).toBeUndefined()
  expect(splitSounds('おちゃ')).toEqual(['お', 'ちゃ'])
})

import { playerEvents, videoInfo } from '../src/components/VideoPlayer'
it('keeps short YouTube links, chapter offsets and playlists distinct from reading links', () => {
  expect(videoInfo(hiragana.url)?.id).toBe('6p9Il_j0zjc')
  expect(videoInfo(hindi.url)?.list).toBe('PLJnmf2_AZvXu2jgbP2yGstNvJksFZfCYx')
  expect(videoInfo(materials(lessons[0])[0].url)?.start).toBe(123)
  expect(videoInfo('https://example.com/?v=example')).toBeUndefined()
})
it('starts a fresh YouTube video at normal speed and leaves all later rate changes to YouTube', () => {
  const ready = vi.fn()
  const target = { setPlaybackRate: vi.fn() }
  const events = playerEvents(ready, vi.fn())
  events.onReady({ target })
  expect(ready).toHaveBeenCalledOnce()
  expect(target.setPlaybackRate).toHaveBeenCalledExactlyOnceWith(1)
  expect(events).not.toHaveProperty('onStateChange')
  expect(events).not.toHaveProperty('onPlaybackRateChange')
})
