import { expect, it } from 'vitest'
import { dailyDeck, reshuffle } from '../src/engine/deck'
import { characters } from '../src/content/reference'
import { pictures } from '../src/content/pictures'

const id = (s: string) => s
const day = (n: number, hour = 0) => new Date(2026, 11, 31 + n, hour, 0)

it('keeps the same local day stable across midnight UTC and refreshes the opener at local midnight', () => {
  const cards = Object.freeze(['あ', 'え', 'つ', 'か', 'い'])
  const first = new Set()
  for (let d = 0; d < cards.length; d++) {
    const ordered = dailyDeck(cards, id, day(d))
    expect(ordered).toEqual(dailyDeck([...cards], id, day(d, 23)))
    expect(ordered[0]).not.toBe(dailyDeck(cards, id, day(d + 1))[0])
    first.add(ordered[0])
  }
  expect(first).toEqual(new Set(cards))
  expect(dailyDeck(cards, id, day(cards.length))[0]).toBe(
    dailyDeck(cards, id, day(0))[0],
  )
})
it('handles daylight-saving weekends, leap day, and tiny selections', () => {
  for (const date of [
    new Date(2026, 2, 8),
    new Date(2026, 10, 1),
    new Date(2028, 1, 29),
  ]) {
    const next = new Date(date)
    next.setDate(next.getDate() + 1)
    expect(dailyDeck(['a', 'b'], id, date)[0]).not.toBe(
      dailyDeck(['a', 'b'], id, next)[0],
    )
    expect(dailyDeck([], id, date)).toEqual([])
    expect(dailyDeck(['a'], id, date)).toEqual(['a'])
  }
})
it('never skips or duplicates a card in full charts, custom rows, book decks or individual topics', () => {
  const sets = [
    ...[0, 1, 2].map((i) =>
      characters(i, i === 2 ? 0 : 3)
        .flat()
        .map((c) => c.front),
    ),
    characters(1, 0)[1].map((c) => c.front),
    ...['vocabulary', 'kanji'].map((b) =>
      pictures.filter((p) => p.book === b).map((p) => p.id),
    ),
    ...Array.from(new Set(pictures.map((c) => c.topic)), (t) =>
      pictures.filter((c) => c.topic === t).map((c) => c.id),
    ),
  ]
  expect(sets[2]).toHaveLength(2136)
  for (const cards of sets) {
    const copy = cards.slice()
    const round = dailyDeck(cards, id, day(0))
    expect(cards).toEqual(copy)
    expect(round).toHaveLength(cards.length)
    expect(new Set(round)).toEqual(new Set(cards))
    expect(round[0]).not.toBe(dailyDeck(cards, id, day(1))[0])
    const fresh = reshuffle(round, round[0])
    expect(fresh[0]).not.toBe(round[0])
    expect(new Set(fresh)).toEqual(new Set(round))
  }
})
