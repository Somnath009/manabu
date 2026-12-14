import { lessons, type Item, type Lesson } from '../content/course'
import type { Level } from '../content/scenes'
import { shuffle } from './deck'

export const choiceCount = { Beginner: 2, Intermediate: 4, Advanced: 6 }
// Stay within the selected script and avoid two indistinguishable options.
export function practicePool(unit: Lesson, level: Level) {
  const core = unit.items
  if (level === 'Beginner') return core
  const others = lessons
    .filter(
      (l) =>
        l.course === unit.course &&
        l !== unit &&
        !!l.items[0].strokes === !!core[0].strokes,
    )
    .flatMap((l) => l.items)
  const pool = [...core]
  const faces = new Set(core.map((i) => i.front)),
    answers = new Set(core.map((i) => i.answer)),
    readings = new Set(core.map((i) => i.reading))
  for (const item of others) {
    if (
      faces.has(item.front) ||
      answers.has(item.answer) ||
      readings.has(item.reading)
    )
      continue
    faces.add(item.front)
    answers.add(item.answer)
    readings.add(item.reading)
    pool.push(item)
  }
  return pool
}
export function tiles(
  item: Item,
  pool: Item[],
  sentence: boolean,
  level: Level,
) {
  const segments = (i: Item) => (sentence ? i.parts! : [...i.front])
  const actual = segments(item)
  const distractors = [...new Set(pool.flatMap(segments))].filter(
    (s) => !actual.includes(s) && !item.front.includes(s),
  )
  const extra = { Beginner: 0, Intermediate: 1, Advanced: 3 }[level]
  const pieces = shuffle([...actual, ...shuffle(distractors).slice(0, extra)])
  if (
    pieces.slice(0, actual.length).join('') === item.front &&
    pieces.length > 1
  )
    pieces.push(pieces.shift()!)
  return { pieces, required: actual.length }
}
export function normalise(text: string) {
  return text
    .normalize('NFKC')
    .trim()
    .replace(/[\s。、.?!！？]/g, '')
    .toLowerCase()
}
