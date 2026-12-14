import { it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { lessons } from '../src/content/course'
import { scenes, levels } from '../src/content/scenes'
import {
  choiceCount,
  practicePool,
  tiles,
  normalise,
} from '../src/engine/practice'
import { Scenarios } from '../src/pages/Scenarios'
import { Quiz } from '../src/pages/Lesson'
it('keeps selected prompts, distinct alternatives and the right number of options for all levels', () => {
  for (const unit of lessons)
    for (const level of levels) {
      const pool = practicePool(unit, level)
      if (level === 'Beginner') expect(pool).toBe(unit.items)
      expect(pool.slice(0, unit.items.length)).toEqual(unit.items)
      for (const key of ['answer', 'front', 'reading'] as const) {
        expect(new Set(pool.map((i) => i[key])).size, unit.title + key).toBe(
          pool.length,
        )
      }
      for (const reverse of [false, true]) {
        const html = renderToStaticMarkup(
          <Quiz
            item={unit.items[0]}
            pool={pool}
            reverse={reverse}
            count={choiceCount[level]}
            onAnswer={() => {}}
          />,
        )
        expect(html.match(/<button/g)?.length).toBe(
          Math.min(choiceCount[level], pool.length),
        )
      }
    }
})
it('all word and grammar puzzles retain every required tile, including duplicates', () => {
  for (const unit of lessons.filter((l) =>
    ['grammar', 'vocabulary'].includes(l.course),
  )) {
    for (const level of levels) {
      const pool = practicePool(unit, level)
      for (const item of unit.items) {
        const original = item.parts ?? [...item.front]
        const { pieces, required } = tiles(
          item,
          pool,
          unit.course === 'grammar',
          level,
        )
        expect(required).toBe(original.length)
        for (const s of original) {
          const index = pieces.indexOf(s)
          expect(index).toBeGreaterThanOrEqual(0)
          pieces.splice(index, 1)
        }
        expect(pieces).toHaveLength(
          { Beginner: 0, Intermediate: 1, Advanced: 3 }[level],
        )
      }
    }
  }
})
it('normalizes half-width Japanese, spaces and punctuation for typed answers while preserving small kana', () => {
  expect(normalise(' ﾊﾞｽ　です。')).toBe('バスです')
  expect(normalise('きって')).not.toBe(normalise('きつて'))
  expect(normalise('コーヒー')).not.toBe(normalise('コヒ'))
})
it.each(levels)(
  'offers eight distinct %s situations and hides transcripts in listening mode',
  (level) => {
    const entries = scenes[level]
    expect(new Set(entries.map((item) => item.line)).size).toBe(8)
    for (const item of entries) {
      expect(new Set([item.answer, ...item.others]).size).toBe(
        level === 'Beginner' ? 3 : 4,
      )
      expect(item.why.length).toBeGreaterThan(30)
      if (level === 'Advanced') expect(item.question).toMatch(/[一-龯]/)
    }
    const hidden = renderToStaticMarkup(
      <Scenarios level={level} listen exit={() => {}} />,
    )
    const visible = renderToStaticMarkup(
      <Scenarios level={level} listen={false} exit={() => {}} />,
    )
    expect(hidden).toContain('transcript')
    expect(entries.some((e) => hidden.includes(e.line))).toBe(false)
    expect(entries.some((e) => visible.includes(e.line))).toBe(true)
  },
)
