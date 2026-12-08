import type {VideoTemplate} from './videoTemplates'
export type TemplateSample={start:number;end:number;label:string}
const VIDEO_SUFFIX=/\.(mp4|webm|mov)$/i
const decodePart=(value:string)=>{try{return decodeURIComponent(value)}catch{return value}}
export const isVideoUrl=(url:unknown):url is string=>{
 if(typeof url!=='string'||!url)return false
 const [path,query='']=url.split(/[?#]/)
 if(VIDEO_SUFFIX.test(path))return true
 return query.split('&').some(part=>VIDEO_SUFFIX.test(decodePart(part.slice(part.indexOf('=')+1))))
}
export function templateDuration(record:VideoTemplate):number{
 const project=(record.referenceProject??{}) as {duration?:unknown;canvasLayers?:unknown}
 const declared=typeof project.duration==='number'&&Number.isFinite(project.duration)?project.duration:0
 let latest=0
 for(const layer of (Array.isArray(project.canvasLayers)?project.canvasLayers:[]) as {end?:unknown;story?:{scenes?:{end?:unknown}[]}}[]){
  if(typeof layer?.end==='number'&&Number.isFinite(layer.end))latest=Math.max(latest,layer.end)
  for(const scene of layer?.story?.scenes??[])if(typeof scene?.end==='number'&&Number.isFinite(scene.end))latest=Math.max(latest,scene.end)
 }
 return Math.max(declared,latest)
}
export function templateSamples(record:VideoTemplate):TemplateSample[]{
 const layers=(record.referenceProject.canvasLayers??[]) as {visible?:boolean;type?:string;mediaType?:string;assetName?:string;sceneId?:string;textStyle?:string;start?:number;end?:number;keywordEffect?:string;script?:{treatment?:string;value?:string;title?:string;enterprise?:{chapter?:string}};reason?:string}[]
 const candidates=layers.flatMap(l=>{
  const story=(l as typeof l&{story?:{scenes?:{id:string;start:number;end:number;title:string}[]}}).story
  if(l.visible!==false&&Array.isArray(story?.scenes))return story.scenes.map(s=>({start:s.start,end:s.end,script:{value:s.id,title:s.title.replaceAll('\n',' ')}}))
  return [l]
 }).filter(l=>l.visible!==false&&Number.isFinite(l.start)&&Number.isFinite(l.end)&&(l.end??0)>(l.start??0)&&!!(l.script||l.keywordEffect||l.type==='card'||l.type==='text'||l.mediaType==='video'))
 // Dedicated scene chapters and rendered video motions can share "flow" or no
 // value at all. Keep each real segment instead of silently previewing only one.
 if(candidates.some(l=>l.script?.enterprise?.chapter?.includes('/'))||candidates.some(l=>l.mediaType==='video'))return candidates.map((l,i)=>({start:(l.start??0)+.15,end:Math.max((l.start??0)+.45,(l.end??0)-.1),label:l.script?.title||l.assetName||`动画段落 ${i+1}`}))
 // These pages share the generic "flow" value but have distinct teaching layouts.
 if(record.recipe.motions.some(m=>m.key.startsWith('team-instructor-')))return candidates.filter(l=>l.script?.enterprise?.chapter?.startsWith('teamteacher/')).map((l,i)=>({start:(l.start??0)+.15,end:Math.max((l.start??0)+.45,(l.end??0)-.1),label:l.script?.title||`讲解页面 ${i+1}`}))
 const paper=record.recipe.motions.some(m=>m.key.startsWith('paper-v2-'))
 const vivid=record.recipe.motions.some(m=>m.key.startsWith('workforce-vivid-'))
 const preferred=paper?['hook','library','thinking','value','generation-flow','ppt-pages']:['trio','fan','cloud','pyramid','approval','choice','intro','canton-v2-assembly','canton-v2-upstream','canton-v2-standards','canton-v2-judgement']
 const selected=[] as typeof candidates,seen=new Set<string>()
 for(const key of preferred){const l=candidates.find(l=>l.script?.value===key||l.keywordEffect===key);if(l){selected.push(l);seen.add(l.script?.value??l.keywordEffect??l.sceneId??l.textStyle??l.type??'')}}
 for(const l of candidates){const key=l.script?.value??l.keywordEffect??l.sceneId??l.textStyle??l.type??'';if(!seen.has(key)){selected.push(l);seen.add(key)}}
 return selected.slice(0,6).map((l,i)=>{const start=(l.start??0)+.15,end=Math.max(start+.3,Math.min((l.end??start+4)-.1,start+(paper||vivid?8.5:3.5)));return {start,end,label:l.script?.title?.replaceAll('|',' ')||record.recipe.motions.find(m=>m.key===l.keywordEffect)?.role||`动画段落 ${i+1}`}})
}
