import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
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
