// Workbox and the explicit book download must share the same cache.
export const bookCache = 'manabu-books-v1'

export async function booksSaved(paths: string[]) {
  const cache = await caches.open(bookCache)
  const keys = await cache.keys()
  return paths.every((path) =>
    keys.some((request) => request.url === new URL(path, location.origin).href),
  )
}

export async function saveBooks(paths: string[]) {
  const cache = await caches.open(bookCache)
  for (const path of paths) {
    if (await cache.match(path)) continue
    const response = await fetch(path)
    if (
      response.status !== 200 ||
      !response.headers.get('content-type')?.includes('application/pdf')
    )
      throw new Error('Expected a complete PDF')
    await cache.put(path, response)
  }
}
