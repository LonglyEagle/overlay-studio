import {stat} from 'node:fs/promises'
import {getMedia} from './local-media.mjs'

const mediaUrl=/^\/__studio\/media\/([a-f0-9-]{36})$/
const uuid=/^[a-f0-9-]{36}$/
export const previewPlaceholders={image:'00000000-0000-4000-8000-000000000001',video:'00000000-0000-4000-8000-000000000002'}

// Only the read-only preview copy gets missing-media notices. The saved source
// project remains intact, and applying a template still uses the new footage.
export async function prepareTemplatePreview(record,lookup=async id=>{const m=await getMedia(id);await stat(m.file);return m}){
 const project=structuredClone(record.referenceProject),known=new Map(),referenced=new Set()
 // Template samples are intentionally silent; lost historical SFX cannot
 // prevent or falsely mark an otherwise complete visual preview as broken.
 project.audioClips=[]
 for(const m of project.materials??[]){const id=mediaUrl.exec(m.url??'')?.[1];if(id)known.set(id,{name:m.name||'示例素材',type:m.kind==='video'||/\.(mp4|mov|webm)$/i.test(m.name??'')?'video':'image'})}
 const originalMain=mediaUrl.exec(project.draftMedia?.video?.url??'')?.[1]
 if(originalMain)known.set(originalMain,{name:project.draftMedia.video.name||'示例人物视频',type:'video'})
 function collect(x,key=''){
  if(typeof x==='string'){
   const id=mediaUrl.exec(x)?.[1];if(id)referenced.add(id)
   else if(uuid.test(x)&&(/(?:mediaId|MediaId)$/.test(key)||/\.(?:assets|stickers)\./.test(key)||/\.video\.id$/.test(key)))referenced.add(x)
  }else if(Array.isArray(x))x.forEach((v,i)=>collect(v,key+'.'+i))
  else if(x&&typeof x==='object')for(const[k,v]of Object.entries(x))collect(v,key+'.'+k)
 }
 collect(project)
 const missing=new Map()
 await Promise.all([...referenced].map(async id=>{try{await lookup(id)}catch{missing.set(id,known.get(id)??{name:'已丢失的示例素材',type:'image'})}}))
 const replace=x=>{
  if(typeof x==='string'){
   const id=mediaUrl.exec(x)?.[1]??(uuid.test(x)?x:undefined),m=id&&missing.get(id)
   if(m){const substitute=previewPlaceholders[m.type];return x.startsWith('/')?'/__studio/media/'+substitute:substitute}
   return x
  }
  if(Array.isArray(x))return x.map(replace)
  if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,replace(v)]))
  return x
 }
 const safe=replace(project)
 if(originalMain&&missing.has(originalMain))safe.draftMedia.video=null
 safe.audioClips=[]
 const mainMediaId=mediaUrl.exec(safe.draftMedia?.video?.url??'')?.[1]
 return {kind:'mp4',project:safe,mainMediaId,sourceImage:safe.draftMedia?.source??null,insertImage:safe.draftMedia?.insert??null,
  preview:{status:missing.size?'partial':'ready',missingCount:missing.size,missingAssets:[...missing].map(([id,m])=>({id,...m})),message:[record.previewNotice??'',missing.size?'原示例有 '+missing.size+' 项素材已丢失；缺失位置已标注，仍可查看保留的动画。套用初稿会使用当前视频。':''].filter(Boolean).join(' ')}}
}
