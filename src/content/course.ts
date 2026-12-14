import { words, patterns, kanjiUnits } from './foundation'
import { introductory } from './kanji'
import { vocabulary, extras } from './units'
export type Item = {
  speech?: string
  spelling?: string
  kanji?: { on: string; compound: string; kana: string; gloss: string }
  parts?: string[]
  id: string
  front: string
  reading: string
  answer: string
  note: string
  example: string
  meaning: string
  strokes?: number
}
export type Lesson = {
  course: string
  slug: string
  title: string
  goal: string
  items: Item[]
}
export const keyOf = (l: Lesson) => l.course + '/' + l.slug
import { kana } from './kana'
export { kana, rowNames } from './kana'
export const lessons: Lesson[] = [
  ...kana.slice(0, 10),
  ...extras.slice(0, 2),
  ...kana.slice(10),
  ...extras.slice(2, 4),
  introductory,
  ...kanjiUnits,
  ...vocabulary,
  ...words,
  ...extras.slice(4),
  ...patterns,
]
export const courseOrder = [...new Set(lessons.map((l) => l.course))]
export const catalogue = lessons.flatMap((l) => l.items)
export const findItem = (id: string) => catalogue.find((it) => it.id === id)!
export const first = keyOf(lessons[0])
