import { afterEach, it, expect, vi } from 'vitest'
import { booksSaved, saveBooks } from '../src/engine/offline'
const paths = ['/books/basic-vocabulary.pdf', '/books/picture-kanji.pdf']
afterEach(() => vi.unstubAllGlobals())
function device() {
  const cached = new Map<string, Response>()
  const origin = 'https://manabu.test'
  vi.stubGlobal('location', { origin })
  vi.stubGlobal('caches', {
    open: async () => ({
      keys: async () =>
        Array.from(cached.keys(), (p) => new Request(origin + p)),
      match: async (path: string) => cached.get(path),
      put: async (path: string, response: Response) => {
        cached.set(path, response)
      },
    }),
  })
  return cached
}
it('saves both books, reuses full copies and resumes partial downloads', async () => {
  const cached = device()
  const download = vi.fn(
    async () =>
      new Response('pdf', { headers: { 'content-type': 'application/pdf' } }),
  )
  vi.stubGlobal('fetch', download)
  expect(await booksSaved(paths)).toBe(false)
  await saveBooks(paths.slice(0, 1))
  expect(await booksSaved(paths)).toBe(false)
  await saveBooks(paths)
  await saveBooks(paths)
  expect(download).toHaveBeenCalledTimes(2)
  expect(cached.size).toBe(2)
  expect(await booksSaved(paths)).toBe(true)
})
it.each([
  [200, 'text/html'],
  [206, 'application/pdf'],
  [404, 'text/plain'],
] as const)(
  'refuses a %i %s response for the book cache',
  async (status, type) => {
    const cached = device()
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response('bad', { status, headers: { 'content-type': type } }),
    )
    await expect(saveBooks(paths)).rejects.toThrow()
    expect(cached.size).toBe(0)
  },
)
