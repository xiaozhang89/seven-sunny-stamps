import {build} from 'vite'
import react from '@vitejs/plugin-react'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const webp = async name=>'data:image/webp;base64,'+(await readFile('public/paint/'+name+'.webp')).toString('base64')
const panels=['sunrise','sunrise-wide','postage','outings','court','hall']
const art=Object.fromEntries(await Promise.all(panels.map(async name=>[name,await webp(name)])))
const inlineArt={
 name:'inline-illustrations',enforce:'pre',
 transform(code,file){
   if(!file.endsWith('/components/Painting.tsx'))return
   return code.replace(/export function paint\([\s\S]*?\n\}/,()=>'const art:Record<string,string>='+JSON.stringify(art)+';export const paint=(name:string)=>art[name]')
 }
}
const output=await build({configFile:false,logLevel:'error',base:'./',publicDir:false,plugins:[inlineArt,react()],
 build:{target:'es2019',write:false,assetsInlineLimit:1000000,cssCodeSplit:false,modulePreload:false,
 rolldownOptions:{input:'src/main.tsx',output:{codeSplitting:false}}}})
const js=output.output.filter(x=>x.type==='chunk'),css=output.output.filter(x=>x.type==='asset'&&x.fileName.endsWith('.css'))
if(js.length!==1||css.length!==1||!js[0].code.includes('data:image/webp'))throw Error('Incomplete bundle')
const notices=await Promise.all(['caveat','fraunces','lxgw-wenkai'].map(f=>readFile('public/licenses/'+f+'.txt','utf8')))
const html=(await readFile('index.html','utf8'))
 .replace(/^.*<link .*$/gm,'')
 .replace(/<div id="boot"[\s\S]*?<\/div>/,'')
 .replace('</head>',()=>'<style>'+css[0].source+'</style></head>')
 .replace('<script type="module" src="/src/main.tsx"></script>',()=>'<script type="module">'+js[0].code.replaceAll('</script','<\\/script')+'</script>')
 .replace('</body>',()=>'<script type="text/plain" id="font-licenses">'+notices.join('\n')+'</script></body>')
await mkdir('dist',{recursive:true})
await writeFile('dist/good-weather.html',html)
console.log('dist/good-weather.html',Buffer.byteLength(html))

