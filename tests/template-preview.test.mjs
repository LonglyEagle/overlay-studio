import assert from 'node:assert/strict'
import test from 'node:test'
import {isVideoUrl,templateDuration,templateSamples} from '../src/templatePreview.ts'

test('only real video urls can back a whole-film preview',()=>{
 assert.equal(isVideoUrl('/library/video-previews/oral/abc/preview.mp4'),true)
 assert.equal(isVideoUrl('/library/x/preview.webm'),true)
 assert.equal(isVideoUrl('/library/x/preview.mov'),true)
 assert.equal(isVideoUrl('/library/x/preview.mp4?v=2'),true)
 assert.equal(isVideoUrl('/__studio/library/file?slug=ai-vendor-questions&version=1.0.0&file=media%2F2e4453b0.mp4'),true)
 assert.equal(isVideoUrl('/__studio/library/file?slug=ai-vendor-questions&version=1.0.0&file=media%2F2e4453b0.jpg'),false)
 assert.equal(isVideoUrl('/library/x/cover.jpg'),false)
 assert.equal(isVideoUrl('/library/x/preview'),false)
 assert.equal(isVideoUrl(null),false)
 assert.equal(isVideoUrl(42),false)
})

test('film duration covers the whole reference project',()=>{
 const record=(referenceProject)=>({recipe:{motions:[]},referenceProject})
 assert.equal(templateDuration(record({duration:119.5,canvasLayers:[{end:10},{end:30,story:{scenes:[{start:30,end:118}]}}]})),119.5)
 assert.equal(templateDuration(record({canvasLayers:[{end:8},{end:42}]})),42)
 assert.equal(templateDuration(record({canvasLayers:[{end:5,story:{scenes:[{start:5,end:64}]}}]})),64)
 assert.equal(templateDuration(record({})),0)
})

test('motion samples still pick one short window per distinct motion',()=>{
 const record={recipe:{motions:[]},referenceProject:{canvasLayers:[
  {visible:true,type:'card',start:0,end:5,script:{value:'trio',title:'三点'}},
  {visible:true,type:'card',start:5,end:10,script:{value:'fan',title:'扇形'}},
 ]}}
 const samples=templateSamples(record)
 assert.equal(samples.length,2)
 assert.deepEqual(samples.map(sample=>sample.label),['三点','扇形'])
 assert.ok(samples.every(sample=>sample.end-sample.start<=3.6))
})
