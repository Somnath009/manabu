import { expect, it } from 'vitest'
import { lessons } from '../src/content/course'
import { fresh, steps } from '../src/engine/memory'
it('takes the vowel learner through writing and application before the quiz', () => {
  const plan = steps(lessons[0].items)
  expect(plan.map((s) => s.type).slice(0, 3)).toEqual([
    'discover',
    'write',
    'apply',
  ])
  expect(plan.length).toBe(20)
  expect(steps(lessons[0].items, true).length).toBe(5)
})
it('has only session preferences and no learner record', () => {
  expect(Object.keys(fresh())).toEqual(['prefs'])
})
import { kana, catalogue } from '../src/content/course'
import { compare, parsePaths, type Point } from '../src/engine/ink'
it('has two complete basic charts, valid examples and unique ids', () => {
  for (const script of ['hiragana', 'katakana']) {
    const items = kana
      .filter((l) => l.course === script)
      .flatMap((l) => l.items)
    expect(new Set(items.map((i) => i.front)).size).toBe(46)
    for (const i of items) {
      expect(i.example).toContain(i.front)
      expect(i.strokes).toBeGreaterThan(0)
      expect(i.note).toBeTruthy()
    }
  }
  expect(new Set(catalogue.map((i) => i.id)).size).toBe(catalogue.length)
})
it('accepts pen variation but detects backwards and missing strokes', () => {
  const line: Point[] = [
    [1, 10],
    [50, 50],
    [95, 90],
  ]
  expect(
    compare(
      [
        [
          [3, 12],
          [96, 90],
        ],
      ],
      [line],
    ),
  ).toBe('')
  expect(compare([line.toReversed()], [line])).toMatch(/starts/)
  expect(compare([], [line])).toMatch(/strokes/)
  expect(parsePaths('<path id="a" d="M1,2c2 3,4 5,6 7"/>', 1)).toHaveLength(1)
  expect(() => parsePaths('<path d="javascript:alert"/>', 1)).toThrow()
})
it('keeps each stage ordered and separates common kana readings by script', () => {
  expect(
    new Set(kana.slice(0, 10).flatMap((l) => l.items.map((i) => i.answer))),
  ).toEqual(
    new Set(kana.slice(10).flatMap((l) => l.items.map((i) => i.answer))),
  )
  expect(catalogue.find((i) => i.front === 'き')?.strokes).toBe(4)
  const characters = catalogue.filter((i) => i.kanji)
  expect(characters.length).toBe(120)
  for (const c of characters) {
    if (c.kanji?.on) expect(c.example.startsWith(c.front)).toBe(true)
    else expect(c.reading).toEqual(c.kanji?.kana)
    expect(c.kanji?.compound).toContain(c.front)
    expect(c.speech).toBeTruthy()
  }
})
