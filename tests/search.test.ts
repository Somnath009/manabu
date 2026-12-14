import { expect, it } from 'vitest'
import { catalogue, findItem } from '../src/content/course'
import { spellings } from '../src/content/spellings'
import { pictures } from '../src/content/pictures'
import { searchRank, romanise, pictureMatches } from '../src/engine/search'
it.each([
  ['おちゃ', ['ocha', 'お茶', 'おちゃ', ' オチャ ', 'tea', 'ＯＣＨＡ']],
  ['がっこう', ['gakkou', '学校', 'がっこう', 'gakkō', 'gakko']],
  ['コーヒー', ['koohii', 'kōhī', 'コーヒー', 'ｺｰﾋｰ', 'coffee']],
  ['こんにちは', ['konnichiwa', 'こんにちは']],
] as const)('finds %s across scripts', (term, queries) => {
  for (const q of queries) {
    const item = findItem('word-' + term)
    expect(searchRank(item, q), q).toBeLessThan(2)
    expect(
      catalogue.filter((i) => searchRank(i, q) < searchRank(item, q)),
      q,
    ).toEqual([])
  }
})
it('indexes all vocabulary readings and kanji aliases', () => {
  for (const i of catalogue.filter((i) => i.id.startsWith('word-'))) {
    const q = romanise(i.reading)
    expect(q, i.front).not.toMatch(/[ぁ-んァ-ン]/)
    expect(searchRank(i, q), q).toBe(0)
  }
  for (const [word, alias] of Object.entries(spellings))
    expect(searchRank(findItem('word-' + word), alias)).toBe(0)
})
it('finds tea in the picture deck by romanisation, kana or kanji', () => {
  const p = pictures.find((x) => x.word === 'お茶')!
  for (const q of ['ocha', 'おちゃ', 'お茶', 'tea'])
    expect(pictureMatches(p, q)).toBe(true)
})
