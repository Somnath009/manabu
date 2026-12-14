import { guide } from '../content/sources.json'
export type Point = [number, number]
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
export function sample(line: Point[]) {
  const sums = [0]
  for (let i = 1; i < line.length; i++)
    sums.push(sums[i - 1] + distance(line[i - 1], line[i]))
  return Array.from({ length: 21 }, (_, i) => {
    const at = (i * sums[sums.length - 1]) / 20
    const j = sums.findIndex((s) => s >= at)
    if (j < 1) return line[0]
    const t = (at - sums[j - 1]) / (sums[j] - sums[j - 1])
    return line[j].map((x, k) => t * x + (1 - t) * line[j - 1][k]) as Point
  })
}
export function compare(ink: Point[][], paths: Point[][]) {
  if (ink.length !== paths.length)
    return 'Try ' + paths.length + ' strokes. You drew ' + ink.length + '.'
  for (let i = 0; i < ink.length; i++) {
    const a = sample(ink[i]),
      b = sample(paths[i]),
      n = 'Stroke ' + (i + 1)
    if (distance(a[0], b[0]) > 19)
      return n + ' starts a little off. Check its number and direction.'
    if (
      distance(a[20], b[20]) > 19 ||
      a.reduce((s, p, j) => s + distance(p, b[j]), 0) / 21 > 13
    )
      return n + ' needs another look. Follow the moving tip.'
  }
  return ''
}
export function parsePaths(svg: string, count: number) {
  const paths = Array.from(
    svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g),
    (m) => m[1],
  )
  if (
    paths.length !== count ||
    paths.some(
      (p) => p.length > 4000 || !/^M[0-9MmLlHhVvCcSsQqTtAaZz.,+\s-]+$/.test(p),
    )
  )
    throw Error('Unexpected stroke data')
  return paths
}
const loaded = new Map<string, string[]>()
export async function guides(char: string, count: number) {
  const key = char.codePointAt(0)!.toString(16).padStart(5, '0')
  const url =
    'https://raw.githubusercontent.com/KanjiVG/kanjivg/' +
    guide.release +
    '/kanji/' +
    key +
    '.svg'
  const existing = loaded.get(url)
  if (existing) return existing
  const result = await fetch(url, { signal: AbortSignal.timeout(9000) })
  if (!result.ok) throw Error('No data')
  const svg = await result.text()
  const data = parsePaths(svg, count)
  loaded.set(url, data)
  return data
}
