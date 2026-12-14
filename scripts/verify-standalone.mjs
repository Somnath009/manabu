import { readFileSync, readdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'
const html = readFileSync('preview/Manabu.html', 'utf8')
const module = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1]
const loader = html.match(
  /<script id="manabu-assets">([\s\S]*?)<\/script>/,
)?.[1]
assert(module && loader)
execFileSync(process.execPath, ['--input-type=module', '--check'], {
  input: module,
})
const scope = { URL, Blob, atob }
runInNewContext(loader, scope)
let count = 0
for (const dir of ['books', 'pictures']) {
  for (const file of readdirSync('public/' + dir).filter((f) =>
    /\.(webp|pdf)$/.test(f),
  )) {
    const key = '/' + dir + '/' + file
    const content = readFileSync('public' + key)
    if (key.endsWith('.pdf'))
      assert.equal(content.subarray(0, 5).toString(), '%PDF-')
    else assert.equal(content.toString('ascii', 8, 12), 'WEBP')
    assert(module.includes(dir === 'pictures' ? '/pictures/' : key))
    const url = scope.manabuAsset(key)
    assert.equal(scope.manabuAsset(key), url)
    const result = await fetch(url)
    assert.equal(
      result.headers.get('Content-Type'),
      key.endsWith('.pdf') ? 'application/pdf' : 'image/webp',
    )
    assert(
      Buffer.from(await result.arrayBuffer()).equals(
        readFileSync('public' + key),
      ),
      key,
    )
    URL.revokeObjectURL(url)
    count++
  }
}
assert.equal(count, 166)
console.log(
  'Standalone module syntax and all ' + count + ' embedded files verified.',
)
