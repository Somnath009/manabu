import { kana } from './kana'
export const katakana = (s: string) =>
  Array.from(s, (c) =>
    /[ぁ-ゖ]/.test(c) ? String.fromCodePoint(c.codePointAt(0)! + 96) : c,
  ).join('')
export const toHira = (s: string) =>
  Array.from(s, (c) =>
    /[ァ-ヶ]/.test(c) ? String.fromCodePoint(c.codePointAt(0)! - 96) : c,
  ).join('')
export type Sound = { front: string; answer: string; group: string }
const rows = [
  ['がぎぐげご', 'ga gi gu ge go'],
  ['ざじずぜぞ', 'za ji zu ze zo'],
  ['だぢづでど', 'da ji zu de do'],
  ['ばびぶべぼ', 'ba bi bu be bo'],
  ['ぱぴぷぺぽ', 'pa pi pu pe po'],
]
export const voiced = rows.map(([row, sounds], n) =>
  [...row].map((front, i) => ({
    front,
    answer: sounds.split(' ')[i],
    group: n === 4 ? 'handakuon' : 'dakuon',
  })),
)
export const combinations = [...'きしちにひみりぎじびぴ'].map((c, i) =>
  [...'ゃゅょ'].map((v, j) => ({
    front: c + v,
    answer:
      ['ky', 'sh', 'ch', 'ny', 'hy', 'my', 'ry', 'gy', 'j', 'by', 'py'][i] +
      'auo'[j],
    group: 'yoon',
  })),
)
export const basic = kana
  .slice(0, 10)
  .map((l) =>
    l.items.map((i) => ({ front: i.front, answer: i.answer, group: 'seion' })),
  )
const sounds = new Map(
  [...basic, ...voiced, ...combinations].flat().map((i) => [i.front, i]),
)
export const clipRoot =
  'https://huggingface.co/datasets/arsalan-anwari/kana-sounds/resolve/main/audio/'
export function clipFor(text: string) {
  const key = toHira(text)
  const sound = sounds.get(key)
  if (!sound) return
  const name =
    key === 'ぢ'
      ? 'di'
      : key === 'づ'
        ? 'du'
        : sound.answer
            .replace(/^sh([auo])/, 'sy$1')
            .replace(/^ch([auo])/, 'cy$1')
            .replace(/^j([auo])/, 'jy$1')
  return clipRoot + sound.group + '/' + name + '.mp3'
}
export function splitSounds(s: string) {
  const parts: string[] = []
  for (const c of s) {
    if (/[ゃゅょャュョぁぃぅぇぉァィゥェォー]/.test(c) && parts.length)
      parts[parts.length - 1] += c
    else if (/[ぁ-んァ-ン]/.test(c)) parts.push(c)
  }
  return parts
}
