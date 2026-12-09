import assert from 'node:assert/strict'
import test from 'node:test'
import {argument,buildDemoRenderPlan} from '../scripts/render-public-previews.mjs'

const canvas={width:1080,height:1920}

test('preview script reads its own command line arguments',()=>{
 assert.equal(argument('templates','/fallback',['node','script']),'/fallback')
 assert.equal(argument('templates','/fallback',['node','script','--templates','/tmp/x']),'/tmp/x')
 assert.throws(()=>argument('templates','/fallback',['node','script','--templates','--fps','10']))
})

test('video preview plan covers the whole timeline with an even output size',()=>{
 const record={
  format:'overlay-video-template',version:1,id:'oral-demo',
  referenceProject:{canvas,canvasLayers:[
   {id:'l1',start:0,end:2},
   {id:'l2',start:2,end:5},
   {id:'l3',start:4,end:8,script:{title:'最长的一个段落，用来选封面'}},
  ]},
 }
 const plan=buildDemoRenderPlan(record)
 assert.equal(plan.id,'oral-demo')
 assert.equal(plan.duration,8)
 assert.equal(plan.renderer,'renderFull/browser')
 assert.equal(plan.previewRelative,'library/video-previews/oral/oral-demo/preview.mp4')
 assert.ok(plan.coverTime>=0&&plan.coverTime<plan.duration)
 assert.equal(plan.targetWidth%2,0)
 assert.equal(plan.targetHeight%2,0)
 assert.ok(plan.scenes.every((scene,index)=>scene.end>scene.start&&scene.end<=plan.duration+.001&&(index===0||scene.start>=plan.scenes[index-1].start)))
})

test('ppt preview plan keeps contiguous scenes and a png cover',()=>{
 const record={
  format:'overlay-ppt-reference-template',version:1,id:'ppt-demo',
  scenes:[{key:'hero',start:0,end:3},{key:'steps',start:3,end:6}],
  referenceProject:{canvas,canvasLayers:[{id:'hero',start:0,end:3},{id:'steps',start:3,end:6}]},
 }
 const plan=buildDemoRenderPlan(record)
 assert.equal(plan.isPpt,true)
 assert.equal(plan.coverRelative,'library/ppt-previews/ppt-demo/cover.png')
 assert.equal(plan.targetWidth,540)
 assert.equal(plan.scenes.length,plan.project.canvasLayers.length)
 assert.ok(plan.sceneOutputs.every((scene,index)=>index===0||scene.start===plan.sceneOutputs[index-1].end))
})

test('preview plan rejects a record without a demo project',()=>{
 assert.throws(()=>buildDemoRenderPlan({format:'overlay-video-template',version:1,id:'empty'}),/缺少演示工程/)
})
