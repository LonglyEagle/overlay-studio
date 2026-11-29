import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import test from 'node:test'
import {argument,buildDemoRenderPlan} from '../scripts/render-public-previews.mjs'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const records=[]
for(const kind of ['video-templates','ppt-templates'])for(const name of (await readdir(resolve(root,'templates',kind))).sort())records.push(JSON.parse(await readFile(resolve(root,'templates',kind,name),'utf8')))

test('preview script reads its own command line arguments',()=>{
 assert.equal(argument('templates','/fallback',['node','script']),'/fallback')
 assert.equal(argument('templates','/fallback',['node','script','--templates','/tmp/x']),'/tmp/x')
 assert.throws(()=>argument('templates','/fallback',['node','script','--templates','--fps','10']))
})

test('public preview plans render every complete sanitized demo project',()=>{
 assert.equal(records.length,6)
 for(const record of records){
  const plan=buildDemoRenderPlan(record)
  assert.equal(plan.id,record.id)
  assert.equal(plan.project,record.referenceProject)
  assert.equal(plan.duration,Math.max(...record.referenceProject.canvasLayers.map(layer=>layer.end)))
  assert.equal(plan.renderer,'renderFull/browser')
  assert.ok(plan.coverTime>=0&&plan.coverTime<plan.duration)
  assert.equal(plan.targetWidth%2,0)
  assert.equal(plan.targetHeight%2,0)
  assert.ok(plan.scenes.every((scene,index)=>scene.end>scene.start&&scene.end<=plan.duration+.001&&(index===0||(plan.isPpt?scene.start===plan.scenes[index-1].end:scene.start>=plan.scenes[index-1].start))))
 }
})
