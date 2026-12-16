// The font is rebuilt from this edition's UI and sample copy only.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import subsetFont from 'subset-font'

const root=fileURLToPath(new URL('../',import.meta.url))
const src=path.join(root,'src')
const files=(await readdir(src,{recursive:true})).filter(f=>/\.(tsx?|css)$/.test(f)).sort()
const content=await Promise.all([path.join(root,'index.html'),...files.map(f=>path.join(src,f))].map(f=>readFile(f,'utf8')))
const chars=new Set(Array.from({length:95},(_,i)=>String.fromCharCode(i+32)))
for(const c of content.join('')+'，。、！？：；“”‘’（）《》…—·～「」『』【】')if(c.codePointAt(0)>127)chars.add(c)
const full=await readFile(path.join(root,'node_modules/@fontsource/lxgw-wenkai/files/lxgw-wenkai-latin-500-normal.woff2'))
const data=await subsetFont(full,[...chars].sort().join(''),{targetFormat:'woff2'})
await mkdir(path.join(src,'assets/fonts'),{recursive:true})
await writeFile(path.join(src,'assets/fonts/wenkai-sub.woff2'),data)
console.log('Web font ready:',data.length,'bytes')
