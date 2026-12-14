export type Cursor = { step: number; missed: string[]; test: boolean }
export const PASS_RATE = 0.8
export type Profile = {
  prefs: {
    dark: boolean
    slow: boolean
    speed?: number
    voice?: string
    audio: boolean
    romaji: boolean
    furigana: boolean
    reduced: boolean
  }
}
export const fresh = (): Profile => ({
  prefs: {
    dark: !!globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches,
    slow: false,
    audio: true,
    romaji: true,
    furigana: true,
    reduced: false,
  },
})
export function steps<T extends { strokes?: number }>(
  items: T[],
  test = false,
) {
  return [
    ...(test
      ? []
      : items.flatMap((item) =>
          (item.strokes ? ['discover', 'write', 'apply'] : ['discover']).map(
            (type) => ({ type, item }),
          ),
        )),
    ...items.map((item, i) => ({
      type: item.strokes && i % 2 ? 'recall' : 'recognition',
      item,
    })),
  ]
}
