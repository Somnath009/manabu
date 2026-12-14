import { catalogue, type Item } from '../content/course'
import { basic, voiced, combinations, toHira } from '../content/sounds'
import { spellings } from '../content/spellings'
import type { Picture } from '../content/pictures'

const sounds = new Map(
  [...basic, ...voiced, ...combinations].flat().map((s) => [s.front, s.answer]),
)
for (const [kana, latin] of Object.entries({
  てぃ: 'ti',
  ふぁ: 'fa',
  ふぃ: 'fi',
  ふぇ: 'fe',
  ふぉ: 'fo',
  でぃ: 'di',
  しぇ: 'she',
  ちぇ: 'che',
  じぇ: 'je',
}))
  sounds.set(kana, latin)

export function romanise(value: string) {
  const chars = toHira(value.normalize('NFKC'))
  let out = '',
    double = false
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i]
    if (c === 'っ') {
      double = true
      continue
    }
    if (c === 'ー') {
      out += out.match(/[aeiou]$/)?.[0] ?? ''
      continue
    }
    const pair = sounds.get(chars.slice(i, i + 2))
    if (pair && i + 1 < chars.length) i++
    const part = pair ?? sounds.get(c) ?? c
    if (double) out += part.startsWith('ch') ? 't' : part[0]
    double = false
    out += part
  }
  return out
}
const fold = (text: string) =>
  toHira(text.normalize('NFKC').toLowerCase().trim())
    .replace(/[’']/g, '')
    .replace(/\s+/g, ' ')
const short = (s: string) =>
  s
    .replace(/ā/g, 'a')
    .replace(/ē/g, 'e')
    .replace(/ī/g, 'i')
    .replace(/ō/g, 'o')
    .replace(/ū/g, 'u')
    .replace(/ou|oo/g, 'o')
    .replace(/uu/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/ii/g, 'i')
    .replace(/ee/g, 'e')

function terms(reading: string, ...fields: string[]) {
  const latin = romanise(reading)
  return [latin, short(latin), ...fields, reading].map(fold)
}
const indexed = new Map(
  catalogue.map((item) => {
    const word = item.id.startsWith('word-')
    const primary = terms(
      item.front,
      item.answer,
      item.reading,
      romanise(item.reading),
      word ? item.spelling || spellings[item.front] || '' : '',
      item.kanji?.compound ?? '',
      item.kanji?.kana ?? '',
    )
    return [
      item,
      { primary, context: [fold(item.example), fold(item.meaning)] },
    ]
  }),
)
// Prefer a headword over an incidental match in an example.
export function searchRank(item: Item, query: string) {
  const q = fold(query)
  if (!q) return 0
  const { primary, context } = indexed.get(item)!
  if (primary.includes(q)) return 0
  if (primary[1] === short(q)) return 1
  if (primary.some((t) => t.includes(q))) return 2
  return context.some((t) => t.includes(q)) ? 3 : Infinity
}
export function pictureMatches(p: Picture, query: string) {
  const q = fold(query)
  const fields = terms(p.reading, p.face, p.word, p.meaning, p.topic)
  return fields.some((t) => t.includes(q)) || fields[1] === short(q)
}
