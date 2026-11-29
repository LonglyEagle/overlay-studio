import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,readdir,stat} from 'node:fs/promises'
import test from 'node:test'

test('public build includes sanitized production rules',async()=>{
 const rules=JSON.parse(await readFile(new URL('../docs/production-rules.json',import.meta.url),'utf8'))
 assert.equal(rules.version,1)
 assert.ok(Array.isArray(rules.rules)&&rules.rules.length>0)
 assert.doesNotMatch(JSON.stringify(rules),/\/__studio\/media\/|sk-[a-z0-9]/i)
})

test('public entry does not reference the unpublished AI video lab',async()=>{
 const main=await readFile(new URL('../src/main.tsx',import.meta.url),'utf8')
 assert.doesNotMatch(main,/AiVideoLab|aiVideo/)
})

test('public export server has no omitted provider imports',async()=>{
 const server=await readFile(new URL('../scripts/export-server.mjs',import.meta.url),'utf8')
 assert.doesNotMatch(server,/jingVideo|baiduVideo|generationRoute|jing-video|baidu-video|generation-server/)
})

test('public source contains no fixed private media identifiers',async()=>{
 const root=new URL('../src/',import.meta.url)
 const files=await readdir(root,{recursive:true})
 for(const file of files.filter(file=>/\.(?:ts|tsx|mjs)$/.test(file))){
  const source=await readFile(new URL(file,root),'utf8')
  assert.doesNotMatch(source,/\/__studio\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,file)
 }
})

test('public UI uses only generic studio branding',async()=>{
 const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8')
 assert.doesNotMatch(app,/MOTION[ .-]?COLUMN|@MOTION\.COLUMN|ALEX MORI|>MC<|>AM</i)
 assert.match(app,/OVERLAY STUDIO/i)
})

test('checked-in source manifest matches the public tag and payload hashes',async()=>{
 const root=new URL('../',import.meta.url)
 const manifest=JSON.parse(await readFile(new URL('source-manifest.json',root),'utf8'))
 const pkg=JSON.parse(await readFile(new URL('package.json',root),'utf8'))
 assert.equal(manifest.tag,`v${pkg.version}`)
 for(const [relative,record] of Object.entries(manifest.files)){
  const data=await readFile(new URL(relative,root))
  assert.equal((await stat(new URL(relative,root))).size,record.bytes,relative)
  assert.equal(createHash('sha256').update(data).digest('hex'),record.sha256,relative)
 }
})

test('public source contains no original personal tenure or spending facts',async()=>{
 const root=new URL('../src/',import.meta.url)
 const files=await readdir(root,{recursive:true})
 for(const file of files.filter(file=>/\.(?:ts|tsx|mjs)$/.test(file))){
  const source=await readFile(new URL(file,root),'utf8')
  assert.doesNotMatch(source,/三年多|两年多|耗两年多|投入几百万元|才看清需求/,file)
 }
})

test('public demo software showcases use generic labels',async()=>{
 const files=['aiSuiteMotion.ts','AiShowcaseScenes.tsx','ReferenceShowcaseScenes.tsx','ReferencePackCard.tsx','referencePackMotion.ts']
 for(const file of files){
  const source=await readFile(new URL(`../src/${file}`,import.meta.url),'utf8')
  assert.doesNotMatch(source,/ChatGPT|Claude|Google Gemini|Cursor|DeepSeek|Perplexity|通义千问|Kimi|GitHub Copilot|豆包|即梦AI|可灵AI|Suno|Windsurf|Hugging Face|Anthropic|ElevenLabs|Notion AI|Mistral AI|LM Studio|Fish Audio/,file)
 }
 const suite=await readFile(new URL('../src/aiSuiteMotion.ts',import.meta.url),'utf8')
 assert.match(suite,/通用工具 01/)
 assert.match(suite,/selected:'通用工具 01'/)
})
