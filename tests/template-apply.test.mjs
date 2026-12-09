import assert from 'node:assert/strict'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import test from 'node:test'
import * as templateApply from '../src/applyVideoTemplate.ts'
import {videoTemplateMotionKey} from '../src/videoTemplates.ts'
import {referencePptIds} from '../src/referencePptModel.ts'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
async function renderTeamCard(content,elapsed){
 const directory=await mkdtemp(resolve(root,'.test-team-card-'))
 try{
  const outfile=resolve(directory,'component.mjs')
  await build({entryPoints:[resolve(root,'src/TeamInstructorCard.tsx')],outfile,bundle:true,format:'esm',platform:'node',packages:'external',jsx:'automatic',logLevel:'silent'})
  const {TeamInstructorCard}=await import(pathToFileURL(outfile).href)
  return renderToStaticMarkup(createElement(TeamInstructorCard,{content,elapsed}))
 }finally{await rm(directory,{recursive:true,force:true})}
}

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
 title:'中性示例标题',items:['中性示例重点'],note:'',placement:'bottom',palette:['#14355C','#FFFFFF'],motion:1,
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

const loadTemplate=async relative=>JSON.parse(await readFile(new URL(`./fixtures/templates/${relative}`,import.meta.url),'utf8'))
const videoTemplates=[
 ['video-templates/28999d71-fc9a-4b1d-8cea-65d10cd13009.json','teamteacher'],
 ['video-templates/c90e9d81-5e51-42ca-89b0-40c0e1a37ebe.json','paperpromo'],
 ['video-templates/ea6dd260-ac10-46b9-a600-764ad2dedca6.json','canton'],
]
const pptTemplates=[
 'ppt-templates/paper-workflow-v1.json',
 'ppt-templates/emerald-tutorial-v1.json',
 'ppt-templates/mint-story-v1.json',
]

test('tracked public templates retain real scene identity, timing and visual structure',async()=>{
 const team=await loadTemplate(videoTemplates[0][0])
 const teamLayers=team.referenceProject.canvasLayers
 const teamChapters=['opening','repeat','handoff','turn','switches','cooperation','relay','agents','cleanup','reuse','end']
 assert.equal(teamLayers.length,teamChapters.length)
 assert.deepEqual(teamLayers.map(layer=>layer.id),teamChapters.map(chapter=>`team-instructor-${chapter}`))
 assert.deepEqual(teamLayers.map(layer=>layer.script.enterprise.chapter),teamChapters.map(chapter=>`teamteacher/${chapter}`))
 assert.deepEqual(team.referenceProject.canvas,{width:1440,height:1080,aspectRatio:'4/3'})
 assert.equal(team.recipe.motions.length,teamLayers.length)
 assert.ok(teamLayers.every((layer,index)=>index===0||layer.start===teamLayers[index-1].end))
 assert.ok(teamLayers.every(layer=>layer.end>layer.start&&layer.sceneId==='fieldnotes'))
 assert.ok(teamLayers.every(layer=>Array.isArray(layer.script.enterprise.assets)&&layer.script.enterprise.assets.every(asset=>asset.url.startsWith('/library/teamteacher/'))))
 assert.ok(team.recipe.palette.length>=5&&team.recipe.captionStyle&&team.recipe.presenters.length>0)

 const paper=await loadTemplate(videoTemplates[1][0])
 const paperLayers=paper.referenceProject.canvasLayers
 const paperValues=['hook','growth','pain','v1','foundation','upgrade','three','generate','generation-flow','library','matching','ppt-intro','ppt-pages','everyone','own','thinking','value','handoff','group','comment']
 assert.equal(paperLayers.length,paperValues.length)
 assert.deepEqual(paperLayers.map(layer=>layer.id),paperValues.map((value,index)=>`paperpromo-${index}-${value}`))
 assert.deepEqual(paperLayers.map(layer=>layer.script.value),paperValues)
 assert.ok(paperLayers.every(layer=>layer.script.treatment==='paperpromo'&&layer.script.enterprise.chapter==='motion-v2'))
 assert.ok(paperLayers.every((layer,index)=>index===0||layer.start===paperLayers[index-1].end))
 assert.equal(paper.referenceProject.layouts.length,17)
 assert.equal(paper.referenceProject.presenter.mode,'window')
 assert.deepEqual(paper.referenceProject.presenter.frame,{left:77,top:12,width:20,height:44,radius:12})
 assert.equal(paper.recipe.motions.length,paperLayers.length)
 assert.ok(paperLayers.every(layer=>layer.fontFamily==='PingFang SC, sans-serif'))
 assert.ok(paperLayers.every(layer=>layer.script.enterprise.assets.every(asset=>asset.url.startsWith('/library/paperpromo/'))))

 const canton=await loadTemplate(videoTemplates[2][0])
 const cantonLayers=canton.referenceProject.canvasLayers
 const cantonEffects=['intro','question','compare','cost','audience','three','standards','assembly','phone','judgement','choice','career','skills','audience','roles','identity','upstream','outro']
 assert.deepEqual(cantonLayers.slice(0,18).map(layer=>layer.keywordEffect),cantonEffects.map(effect=>`canton-v2-${effect}`))
 assert.deepEqual(cantonLayers.slice(18).map(layer=>layer.id),['compare-a-18','compare-b-19','compare-a-20','compare-b-21'])
 assert.deepEqual(canton.referenceProject.canvas,{width:1080,height:1920,aspectRatio:'9/16'})
 assert.equal(canton.referenceProject.layouts.length,6)
 assert.equal(canton.recipe.motions.length,17)
 assert.ok(cantonLayers.slice(0,18).every((layer,index)=>layer.end>layer.start&&(index===0||layer.start>=cantonLayers[index-1].start)))
 assert.equal(cantonLayers[0].start,.066)
 assert.equal(cantonLayers[17].end,134.7)
 for(const [relative] of videoTemplates){
  const record=await loadTemplate(relative),layers=record.referenceProject.canvasLayers,end=Math.max(...layers.map(layer=>layer.end))
  assert.equal(record.referenceProject.duration,end)
  assert.equal(record.referenceProject.videoDuration,end)
 }

 const expectedPpt={
  'paper-workflow-v1':21,'emerald-tutorial-v1':10,'mint-story-v1':11,
 }
 for(const relative of pptTemplates){
  const record=await loadTemplate(relative)
  const id=relative.split('/').at(-1).replace(/\.json$/,'')
  assert.equal(record.id,id)
  assert.equal(record.scenes.length,expectedPpt[id])
  assert.deepEqual(record.scenes.map(scene=>scene.name),Array.from({length:expectedPpt[id]},(_,index)=>`中性示例 ${String(index+1).padStart(2,'0')}`))
  assert.ok(record.scenes.every((scene,index)=>scene.end>scene.start&&(index===0||scene.start===record.scenes[index-1].end)))
  assert.ok(record.scenes.every(scene=>scene.previewUrl.startsWith(`/library/ppt-previews/${id}/scenes/`)&&scene.posterUrl.startsWith(`/library/ppt-previews/${id}/scenes/`)))
  assert.ok(record.pageModes.length>0&&record.palette.length>=5)
  assert.ok(record.referenceProject&&record.referenceProject.canvasLayers.length===record.scenes.length)
  assert.equal(record.referenceProject.duration,record.scenes.at(-1).end)
  assert.deepEqual(record.referenceProject.canvas,{width:1080,height:1920,aspectRatio:'9/16'})
  assert.deepEqual(record.referenceProject.canvasLayers.map(layer=>[layer.start,layer.end]),record.scenes.map(scene=>[scene.start,scene.end]))
  assert.ok(record.referenceProject.canvasLayers.every(layer=>layer.paperPpt&&layer.paperPpt.version===1&&layer.paperPpt.family===referencePptIds[record.id]))
 }
})

test('public demo pages preserve source mode order and expose only neutral editable data',async()=>{
 const expectedModes={
  'paper-workflow-v1':['counter','compare','grid','flow','chapter','input','storyboard','tracks','chapter','voice','controls','chapter','slots','preview','render','chapter','captions','hub','replace','loop','outro'],
  'emerald-tutorial-v1':['hero','hero','checklist','hero','steps','upload','prompt','steps','result','outro'],
  'mint-story-v1':['hook','problem','problem','timeline','cost','tool','upload','features','checklist','progress','outro'],
 }
 for(const relative of pptTemplates){
  const record=await loadTemplate(relative),project=record.referenceProject
  assert.deepEqual(project.canvasLayers.map(layer=>layer.paperPpt.mode),expectedModes[record.id])
  for(const [index,layer] of project.canvasLayers.entries()){
   const page=layer.paperPpt,duration=layer.end-layer.start
   assert.equal(page.sceneIndex,index)
   assert.equal(page.sceneCount,project.canvasLayers.length)
   assert.equal(page.itemsAt.length,page.items.length)
   assert.ok(page.itemsAt.every((at,itemIndex)=>at>=0&&at<=duration+.001&&(itemIndex===0||at>=page.itemsAt[itemIndex-1])))
   assert.match(page.accent,/^#[0-9a-f]{6}$/i)
   assert.ok(page.title&&page.brand&&page.chapter)
  }
 }
})

test('teamteacher demo declares and uses one neutral layered presenter asset set',async()=>{
 const team=await loadTemplate(videoTemplates[0][0])
 const assets={body:'/library/teamteacher/instructor-body.svg',arm:'/library/teamteacher/instructor-arm.svg',head:'/library/teamteacher/instructor-head.svg'}
 assert.deepEqual(team.recipe.presenters[0].assets,Object.values(assets))
 for(const layer of team.referenceProject.canvasLayers)assert.deepEqual(layer.script.enterprise.instructorAssets,assets)
 const markup=await renderTeamCard(team.referenceProject.canvasLayers[0].script,10)
 for(const url of Object.values(assets))assert.ok(markup.includes(`href="${url}"`))
 assert.equal(markup.includes('data:image/svg+xml'),false)
 const forbidden=value=>{
  if(Array.isArray(value))return value.some(forbidden)
  if(value&&typeof value==='object')return Object.entries(value).some(([key,child])=>key==='source'||forbidden(child))
  return false
 }
 assert.equal(forbidden(team),false)
 assert.equal(forbidden(await loadTemplate(videoTemplates[1][0])),false)
 assert.equal(forbidden(await loadTemplate(videoTemplates[2][0])),false)
})

test('paperpromo public assets preserve static and video slot types',async()=>{
 const paper=await loadTemplate(videoTemplates[1][0])
 for(const layer of paper.referenceProject.canvasLayers){
  for(const asset of layer.script.enterprise.assets){
   const extension=/^(?:rec\d+|work-\d+|generated)$/.test(asset.label)?'mp4':'svg'
   assert.equal(asset.url,`/library/paperpromo/${asset.label}.${extension}`,`${layer.script.value}/${asset.label}`)
  }
 }
 for(const material of paper.referenceProject.materials){
  const video=material.url.endsWith('.mp4')
  assert.equal(material.type,video?'video':'image',material.url)
  assert.equal(material.mime,video?'video/mp4':'image/svg+xml',material.url)
  assert.equal(material.kind,video?'video':'image',material.url)
 }
})

test('real public video templates apply without importing private references',async()=>{
 for(const [relative,family] of videoTemplates){
  const record=await loadTemplate(relative)
  const snapshot=structuredClone(record)
  assert.doesNotMatch(JSON.stringify(record),/\/__studio\/media\/|file:\/\/\/|[A-Za-z]:\\|三年多|两年多|几百万元/)
  let result
  assert.doesNotThrow(()=>{result=applyVideoTemplate(record,current(),(()=>{let n=0;return()=>`real-${family}-${n++}`})())})
  assert.equal(result.project.templateApplication.templateId,record.id)
  assert.equal(result.project.canvasLayers.length,result.segments)
  assert.ok(result.motions>0)
  for(const layer of result.project.canvasLayers){
   if(family==='canton')assert.match(layer.keywordEffect,/^canton-v2-/)
   else{
    assert.ok(layer.script&&typeof layer.script==='object')
    assert.ok(layer.script.enterprise&&typeof layer.script.enterprise==='object')
    assert.ok(layer.script.enterprise.assets.every(asset=>asset.url.startsWith('/library/')))
    assert.equal(Object.hasOwn(layer.script.enterprise,'sourceCrop'),false)
   }
  }
  assert.ok(result.project.layouts.every(layout=>!Object.hasOwn(layout.settings,'sourceCrop')))
  assert.deepEqual(record,snapshot)
 }
})
