import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const read = (name) => readFileSync('preview/' + name, 'utf8')
let html = read('index.html').replace(
  /<link [^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/,
  (_, url) => '<style>' + read(url) + '</style>',
)
html = html.replace(
  /<script [^>]*src="\/(assets\/[^"]+.js)"[^>]*><\/script>/,
  (_, url) =>
    '<script type="module">' +
    read(url).replaceAll('</script', '<\\/script') +
    '</script>',
)
for (const [file, type] of [
  ['mark.svg', 'svg+xml'],
  ['apple-touch-icon.png', 'png'],
  ['fuji.webp', 'webp'],
  ['journey.webp', 'webp'],
]) {
  html = html.replaceAll(
    '/' + file,
    'data:image/' +
      type +
      ';base64,' +
      readFileSync('public/' + file).toString('base64'),
  )
}
// Keep the two manuals and the cards available on file:// without a server.
// Decode binary data only when a page first requests that asset.
const data = {}
for (const dir of ['books', 'pictures']) {
  for (const name of readdirSync('public/' + dir).sort()) {
    if (!/\.(webp|pdf)$/.test(name)) continue
    const path = '/' + dir + '/' + name
    data[path] = readFileSync('public' + path).toString('base64')
  }
}
const loader = `<script id="manabu-assets">
(()=>{
 const bytes=${JSON.stringify(data)}
 const urls=new Map()
 globalThis.manabuAsset=path=>{
   if(urls.has(path)) return urls.get(path)
   if(!Object.hasOwn(bytes,path)) return path
   const source=bytes[path], parts=[]
   for(let offset=0;offset<source.length;offset+=65536){
     const raw=atob(source.slice(offset,offset+65536))
     const block=new Uint8Array(raw.length)
     for(let n=0;n<raw.length;n++)block[n]=raw.charCodeAt(n)
     parts.push(block)
   }
   const type=path.endsWith('.pdf')?'application/pdf':'image/webp'
   const url=URL.createObjectURL(new Blob(parts,{type}))
   urls.set(path,url)
   delete bytes[path]
   return url
 }
})()
</script>`
html = html.replace('</body>', () => loader + '</body>')
writeFileSync('preview/Manabu.html', html)
