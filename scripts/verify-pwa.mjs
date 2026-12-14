// Exercise the generated Workbox routes without opening a browser or a server.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'
import { setImmediate as idle } from 'node:timers/promises'
const root = new URL('https://manabu.test/')
const read = (path) => readFileSync('dist/' + path)
const manifest = JSON.parse(read('manifest.webmanifest'))
assert.equal(manifest.display, 'standalone')
assert.equal(manifest.start_url, '/')
for (const icon of [
  ...manifest.icons,
  { src: '/apple-touch-icon.png', sizes: '180x180' },
]) {
  const bytes = read(icon.src)
  assert.equal(bytes.toString('ascii', 1, 4), 'PNG')
  assert.equal(
    [bytes.readUInt32BE(16), bytes.readUInt32BE(20)].join('x'),
    icon.sizes,
  )
}
assert(manifest.icons.some((i) => i.purpose === 'maskable'))
assert(read('index.html').toString().includes('viewport-fit=cover'))
const listeners = new Map()
const stores = new Map()
const key = (req) => new URL(req.url ?? req, root).href
const caches = {
  keys: async () => Array.from(stores.keys()),
  open: async (name) => {
    if (!stores.has(name)) stores.set(name, new Map())
    const data = stores.get(name)
    return {
      put: async (req, res) => data.set(key(req), res.clone()),
      match: async (req) => data.get(key(req))?.clone(),
      keys: async () => Array.from(data.keys(), (url) => new Request(url)),
      delete: async (req) => data.delete(key(req)),
    }
  },
  match: async (req, { cacheName } = {}) => {
    for (const [name, store] of stores)
      if ((!cacheName || cacheName === name) && store.has(key(req)))
        return store.get(key(req)).clone()
  },
}
class SWRequest extends Request {
  constructor(input, init) {
    super(typeof input === 'string' ? key(input) : input, init)
  }
}
class FetchEvent {}
let online = true
const context = createContext({
  URL,
  URLSearchParams,
  Request: SWRequest,
  Response,
  Headers,
  Blob,
  ReadableStream,
  FetchEvent,
  caches,
  console,
  setTimeout,
  clearTimeout,
  location: new URL('sw.js', root),
  registration: { scope: root.href },
  clients: { claim: async () => {} },
  skipWaiting: () => {},
  addEventListener: (type, fn) =>
    listeners.set(type, [...(listeners.get(type) ?? []), fn]),
  importScripts: (url) =>
    runInContext(read(new URL(url).pathname).toString(), context),
  fetch: async (req) => {
    assert(online, 'Unexpected network access while offline')
    const url = new URL(key(req))
    assert.equal(url.origin, root.origin)
    return new Response(read(url.pathname), {
      headers: {
        'content-type': url.pathname.endsWith('.pdf')
          ? 'application/pdf'
          : 'application/octet-stream',
      },
    })
  },
})
context.self = context
runInContext(read('sw.js').toString(), context)
await idle()
async function dispatch(type, request) {
  const waiting = []
  let response
  const event = Object.assign(new FetchEvent(), {
    type,
    request,
    waitUntil: (p) => waiting.push(p),
    respondWith: (r) => {
      response = r
    },
  })
  for (const fn of listeners.get(type) ?? []) fn(event)
  const result = await response
  for (const work of waiting) await work
  return result
}
async function open(path, nav = false, headers = {}) {
  const req = new SWRequest(path, { headers })
  if (nav) Object.defineProperty(req, 'mode', { value: 'navigate' })
  const res = await dispatch('fetch', req)
  assert(res, 'No route for ' + path)
  return Buffer.from(await res.arrayBuffer())
}
await dispatch('install')
await dispatch('activate')
const book = '/books/basic-vocabulary.pdf'
assert.equal(await caches.match(book), undefined)
assert.deepEqual(await open(book, true), read(book))
online = false
for (const url of [
  '/',
  '/write?item=hiragana-a',
  '/learn/hiragana/vowels',
  '/learn/grammar/ability',
  '/read/20',
  '/talk/6',
  '/exam',
  '/settings',
  '/install',
  ...manifest.shortcuts.map((s) => s.url),
]) {
  assert.deepEqual(await open(url, true), read('index.html'))
}
for (const dir of ['pictures', 'assets']) {
  const files = readdirSync('dist/' + dir)
  if (dir === 'pictures')
    assert.equal(files.filter((f) => f.endsWith('.webp')).length, 164)
  for (const name of files.filter((f) => /\.(webp|js|css)$/.test(f))) {
    const path = '/' + dir + '/' + name
    assert.deepEqual(await open(path), read(path))
  }
}
assert.deepEqual(await open(book, true), read(book))
assert.equal(
  (await open(book, false, { range: 'bytes=0-4' })).toString(),
  '%PDF-',
)
console.log(
  'PWA build verified. Offline routes, scripts, styles, 164 pictures, saved PDF, byte ranges and icon sizes passed.',
)
