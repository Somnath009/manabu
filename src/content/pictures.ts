import raw from './pictures.txt?raw'
export const books = {
  vocabulary: {
    title: 'Basic Vocabulary',
    pages: 56,
    path: '/books/basic-vocabulary.pdf',
    size: '1.1 MB',
    description:
      'Meet the family, tell the time and name what you see at a market.',
  },
  kanji: {
    title: 'N5 Kanji with Pictures',
    pages: 12,
    path: '/books/picture-kanji.pdf',
    size: '20.9 MB',
    description:
      'Explore To Japan’s illustrated guide to characters, readings and useful words.',
  },
}
export type Deck = keyof typeof books
export const pictures = raw
  .trim()
  .split('#')
  .slice(1)
  .flatMap((section) => {
    const [header, ...rows] = section.trim().split('\n')
    const [book, num, topic] = header.split('|')
    const page = Number(num)
    return rows.map((row, i) => {
      const [face, reading, meaning, example, translation, word = face] =
        row.split('|')
      const id = [book, page, i].join('-')
      return {
        id,
        book: book as Deck,
        page,
        topic,
        face,
        word,
        reading,
        meaning,
        example,
        translation,
        image: '/pictures/' + id + '.webp',
      }
    })
  })
export type Picture = (typeof pictures)[number]
// The downloadable HTML supplies its own assets. Hosted pages use normal URLs.
export function asset(path: string) {
  const embedded = (globalThis as { manabuAsset?: (key: string) => string })
    .manabuAsset
  return embedded ? embedded(path) : path
}
export const pictureUrl = (p: Picture) =>
  '/pictures?deck=' + p.book + '&card=' + p.id
