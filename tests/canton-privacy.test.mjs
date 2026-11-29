import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'

const sources=await Promise.all([
 readFile(new URL('../src/CantoneseMotionV2.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/CantoneseMotion.tsx',import.meta.url),'utf8'),
])

test('Canton family uses neutral comparison and tenure labels',()=>{
 for(const source of sources){
  assert.match(source,/方案 A/)
  assert.match(source,/方案 B/)
  assert.match(source,/长期经验/)
  assert.match(source,/阶段经验/)
 }
})

test('Canton family contains no provider comparison or personal tenure facts',()=>{
 for(const source of sources){
  assert.doesNotMatch(source,/Claude|Opus|Qwen|千问|Anthropic/i)
  assert.doesNotMatch(source,/十几年|三年/)
  assert.doesNotMatch(source,/\/__studio\/media\//)
 }
})

test('Canton neutralization preserves choreography constants and palette',()=>{
 const [v2,legacy]=sources
 assert.match(v2,/viewBox="0 0 1080 1920"/)
 assert.match(v2,/t>=9\.267/)
 assert.match(v2,/p\(11\.75/)
 assert.match(v2,/show\(2\.783,40,0\)/)
 assert.match(legacy,/viewBox="0 0 1080 1920"/)
 assert.match(legacy,/t>=9\.267/)
 assert.match(legacy,/p\(11\.75/)
 assert.match(legacy,/3\.167,4/)
 for(const source of sources){
  assert.match(source,/paper:'#edf3fa',ink:'#171326',purple:'#9468f5',lime:'#d6ff69',pink:'#f18fc5',blue:'#514bec'/)
 }
})
