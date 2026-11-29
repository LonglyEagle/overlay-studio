import assert from 'node:assert/strict'
import test from 'node:test'
import * as templateApply from '../src/applyVideoTemplate.ts'
import {videoTemplateMotionKey} from '../src/videoTemplates.ts'

const {applyVideoTemplate}=templateApply
const syntheticId='00000000-0000-4000-8000-000000000001'
const captionStyle={enabled:false,fontFamily:'sans-serif',fontSize:44,color:'#ffffff',bottom:8,strokeWidth:4}
const cues=[
 {id:'cue-1',start:0,end:2,text:'开场介绍。'},
 {id:'cue-2',start:3.5,end:5.5,text:'重复整理资料。'},
 {id:'cue-3',start:7,end:9,text:'交付最终结果。'},
]
const current=()=>({
 draftMedia:{video:{url:'/library/current-generic.mp4'}},videoDuration:10,
 canvas:{width:1440,height:1080,aspectRatio:'4/3'},cues:structuredClone(cues),materials:[],canvasLayers:[],audioClips:[],
 captionStyle:structuredClone(captionStyle),presenter:{mode:'full',x:50,y:35,zoom:1,size:24},
})
const settings=(mode,withCrop=false)=>({mode,x:50,y:35,zoom:1,size:24,aboveEffects:true,...(withCrop?{sourceCrop:{x:.1,y:.1,width:.5,height:.5,sourceAspect:16/9}}:{})})
const enterprise=(chapter,value)=>({
 value,treatment:chapter==='motion-v2'?'paperpromo':'enterprise',
 enterprise:{
  chapter,layout:'wide',accent:'green',hold:true,
  sourceCrop:{x:.2,y:.2,width:.3,height:.3},
  assets:[
   {url:'/library/generic/screen.svg',label:'screen',start:0,crop:{x:.05,y:.05,width:.9,height:.9}},
   {url:'/__studio/media/00000000-0000-4000-8000-000000000002',label:'private',start:1},
   {url:'/library/../private.svg',label:'traversal',start:2},
  ],
  beats:[{text:'通用重点',at:.5}],
 },
})
const layer=(id,start,script,extra={})=>({
 id,type:'card',sceneId:'metric',visible:true,start,end:start+4,x:40,y:60,width:500,height:300,
 fontFamily:'PingFang SC, sans-serif',fontSize:48,textColor:'#14355C',script,...extra,
})
const reference=(layers)=>({
 version:7,canvas:{width:1440,height:1080,aspectRatio:'4/3'},canvasLayers:layers,
 layouts:layers.map((l,index)=>({id:`layout-${index}`,start:l.start,end:l.end,settings:settings(['left','right','circle'][index%3],index===0),transition:0,transitionMode:'morph',offset:0})),
 presenter:settings('full'),
 partTransforms:Object.fromEntries(layers.map((l,index)=>[l.id,{group:{part:{x:index+1,color:'#123456'}}}])),
})
const record=(ref)=>({id:syntheticId,name:'通用模板',revision:1,recipe:{version:1,captionStyle},referenceProject:ref})
const apply=(ref)=>applyVideoTemplate(record(ref),current(),((n)=>()=>`synthetic-${n++}`)(1))

test('template modes distinguish teamteacher chapter suffixes',()=>{
 assert.equal(typeof templateApply.videoTemplateMode,'function')
 assert.equal(templateApply.videoTemplateMode(layer('a',0,enterprise('teamteacher/repeat','flow'))),'repeat')
 assert.equal(templateApply.videoTemplateMode(layer('b',0,enterprise('teamteacher/handoff','flow'))),'handoff')
 assert.equal(templateApply.videoTemplateMode(layer('c',0,enterprise('motion-v2','hook'))),'hook')
 assert.equal(templateApply.videoTemplateMode({keywordEffect:'canton-v2-assembly'}),'assembly')
})

test('teamteacher application preserves chapters, transforms and sanitized enterprise options',()=>{
 const ref=reference([
  layer('opening',0,enterprise('teamteacher/opening','flow')),
  layer('repeat',4,enterprise('teamteacher/repeat','flow')),
  layer('handoff',8,enterprise('teamteacher/handoff','flow')),
 ])
 const snapshot=structuredClone(ref)
 let result
 assert.doesNotThrow(()=>{result=apply(ref)})
 assert.equal(result.segments,3)
 assert.equal(result.motions,3)
 assert.deepEqual(result.project.canvasLayers.map(l=>videoTemplateMotionKey(l)),['team-instructor-opening','team-instructor-repeat','team-instructor-handoff'])
 assert.deepEqual(result.project.canvasLayers.map(l=>l.script.enterprise.chapter),['teamteacher/opening','teamteacher/repeat','teamteacher/handoff'])
 for(const [index,output] of result.project.canvasLayers.entries()){
  const source=ref.canvasLayers[index]
  assert.deepEqual(result.project.partTransforms[output.id],ref.partTransforms[source.id])
  assert.equal(output.templateBinding.animationDuration,4)
  assert.deepEqual(output.script.templateBinding,output.templateBinding)
  assert.equal(output.script.enterprise.assets.length,1)
  assert.equal(output.script.enterprise.assets[0].url,'/library/generic/screen.svg')
  assert.deepEqual(output.script.enterprise.assets[0].crop,{x:.05,y:.05,width:.9,height:.9})
  assert.deepEqual(output.script.enterprise.beats,[{text:'通用重点',at:.5}])
  assert.equal(Object.hasOwn(output.script.enterprise,'sourceCrop'),false)
 }
 assert.ok(result.project.layouts.every(layout=>!Object.hasOwn(layout.settings,'sourceCrop')))
 assert.deepEqual(ref,snapshot)
 result.project.canvasLayers[0].script.enterprise.beats[0].text='changed'
 assert.equal(ref.canvasLayers[0].script.enterprise.beats[0].text,'通用重点')
})

test('paperpromo application excludes non-motion-v2 enterprise chapters',()=>{
 const ref=reference([
  layer('hook',0,enterprise('motion-v2','hook')),
  layer('growth',4,enterprise('motion-v2','growth')),
  layer('decoy',8,{...enterprise('other','flow'),treatment:'paperpromo'}),
 ])
 const result=apply(ref)
 assert.equal(result.project.canvasLayers.length,3)
 assert.ok(result.project.canvasLayers.every(l=>l.script?.enterprise?.chapter==='motion-v2'))
 assert.ok(result.project.canvasLayers.every(l=>videoTemplateMotionKey(l).startsWith('paper-v2-')))
})

test('canton application keeps only canton-v2 candidates',()=>{
 const ref=reference([
  layer('assembly',0,undefined,{keywordEffect:'canton-v2-assembly'}),
  layer('standards',4,undefined,{keywordEffect:'canton-v2-standards'}),
  layer('legacy',8,undefined,{keywordEffect:'canton-assembly'}),
 ])
 const result=apply(ref)
 assert.equal(result.project.canvasLayers.length,3)
 assert.ok(result.project.canvasLayers.every(l=>l.keywordEffect.startsWith('canton-v2-')))
 assert.ok(result.project.layouts.every(layout=>!Object.hasOwn(layout.settings,'sourceCrop')))
})
