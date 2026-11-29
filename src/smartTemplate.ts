import {validateLayouts,type PresenterSettings} from './layoutTimeline.ts'
export type Box={x:number;y:number;width:number;height:number}
export type Face=Box&{confidence:number}
export type SmartAnalysis={version:1;videoUrl:string;sourceAspect:number;frames:{time:number;faces:Face[]}[];images:{url:string;name:string;text:string;width:number;height:number;regions:(Box&{text:string;confidence:number})[]}[];warnings:string[];scope:string;method:string}
export type SmartFinding={time:number;kind:string;message:string}
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n)),round=(n:number)=>Math.round(n*10000)/10000
export const overlap=(a:Box,b:Box)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y))
export function faceCrop(face:Face,frameAspect:number,sourceAspect:number){
 let height=clamp(face.height*2.8,.3,1),width=height*frameAspect/sourceAspect;if(width>1){width=1;height=sourceAspect/frameAspect}
 return {x:round(clamp(face.x+face.width/2-width/2,0,1-width)),y:round(clamp(face.y+face.height*.62-height*.43,0,1-height)),width:round(width),height:round(height),sourceAspect}
}
const normalize=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}%]/gu,'')
const grams=(s:string)=>{const t=normalize(s),result=new Set<string>();for(let i=0;i<t.length-1;i++)result.add(t.slice(i,i+2));return result}
const numbers=(s:string)=>[...s.matchAll(/\d+(?:[.,]\d+)?\s*(?:%|万|亿|元|人|倍|个|次)?/g)].map(m=>m[0].replace(/\s/g,''))
/** Compare actual OCR words; filename alone never establishes screenshot correctness. */
export function matchScreenshot(text:string,image:SmartAnalysis['images'][number]){
 const entities=[...(text.match(/(?:ChatGPT|Claude|OpenAI|DeepSeek|Grok|Gemini|千问|豆包|文心|扣子)/gi)??[])],entityMismatch=entities.some(name=>!normalize(image.text+' '+image.name).includes(normalize(name)))
 const a=grams(text),b=grams(image.text),hits=[...a].filter(x=>b.has(x)),numeric=numbers(text),imageNumbers=numbers(image.text),matched=numeric.filter(n=>imageNumbers.includes(n)),missing=numeric.filter(n=>!imageNumbers.includes(n)),score=hits.length/Math.max(1,Math.min(a.size,20))
 return {score:score+(matched.length?.2:0),related:!entityMismatch&&hits.length>=3&&score>=.28&&(!numeric.length||!missing.length),numberMismatch:hits.length>=3&&missing.length>0&&imageNumbers.length>0,hits,matched,missing}
}
function corner(aspect:number,occupied:Box[],preferred?:Box){
 const width=aspect<1?.24:.19,height=width*aspect,points=[preferred,{x:.02,y:.84-height,width,height},{x:.98-width,y:.03,width,height},{x:.02,y:.03,width,height},{x:.98-width,y:.84-height,width,height}].filter(Boolean) as Box[]
 return points.map((box,i)=>({box:{...box,x:clamp(box.x,0,1-width),y:clamp(box.y,.02,.86-height),width,height},i})).map(({box,i})=>({box,score:occupied.reduce((n,r)=>n+overlap(box,r),0)+i*.00002})).sort((a,b)=>a.score-b.score)[0].box
}
export function refineTemplateProject(project:Record<string,any>,analysis:SmartAnalysis){
 if(analysis.videoUrl!==project.draftMedia?.video?.url)throw Error('人物分析对应另一条视频，请重新分析后套用。')
 const p=structuredClone(project),W=p.canvas.width,H=p.canvas.height,aspect=W/H,findings:SmartFinding[]=analysis.warnings.map(message=>({time:0,kind:'分析提示',message})),effects=p.canvasLayers.filter((l:any)=>l.templateBinding||l.adaptive),images=p.canvasLayers.filter((l:any)=>l.type==='image'),used=new Set(images.map((l:any)=>l.assetUrl));let crops=0,matched=0,marked=0
 p.layouts=effects.map((e:any)=>({...structuredClone(p.layouts.find((l:any)=>e.start>=l.start&&e.start<l.end)),id:'smart-layout-'+e.id,start:e.start,end:e.end,cueIds:[...e.cueIds]}))
 for(const layer of effects){const cues=p.cues.filter((c:any)=>layer.cueIds?.includes(c.id)),text=cues.map((c:any)=>c.text).join(''),at=(layer.start+layer.end)/2,binding=layer.templateBinding??{},layout=p.layouts.find((l:any)=>at>=l.start&&at<l.end)
  if(!layout)continue
  const currentImages=images.filter((l:any)=>(l.start??0)<layer.end&&(l.end??p.videoDuration)>layer.start)
  const suitable=analysis.images.map(image=>({image,match:matchScreenshot(text,image)})).filter(v=>v.match.related&&!used.has(v.image.url)).sort((a,b)=>b.match.score-a.match.score)[0]
  if(suitable){const image=suitable.image,w=W*.7,h=Math.min(H*.64,w*image.height/image.width),width=Math.min(w,h*image.width/image.height),imageLayer={id:'smart-image-'+crypto.randomUUID(),type:'image',assetUrl:image.url,assetName:image.name,x:W*.05,y:H*.21,width,height:h,fontSize:42,zIndex:100,visible:true,start:layer.start,end:layer.end,origin:'assistant',cueIds:[...layer.cueIds],reason:'截图OCR文字与当前字幕匹配；完整显示，不裁切。',presentation:{fit:'contain',frame:'plain',motion:'fade',motionDuration:.25}}
   p.canvasLayers.push(imageLayer);images.push(imageLayer);currentImages.push(imageLayer);used.add(image.url);matched++
  }
  for(const imageLayer of currentImages){const image=analysis.images.find(i=>i.url===imageLayer.assetUrl);if(!image)continue;const match=matchScreenshot(text,image)
   if(match.numberMismatch)findings.push({time:layer.start,kind:'截图数据待核对',message:image.name+'：当前字幕中的 '+match.missing.join('、')+' 未在截图OCR中对应；已保留原图，不自动标注。'})
   else if(!match.related)findings.push({time:layer.start,kind:'配图待核对',message:image.name+'：OCR与当前段落关联不足，原位置保留，请确认是否对应。'})
   else{const highlights=[];for(const cue of cues)for(const region of image.regions)if(numbers(cue.text).some(n=>numbers(region.text).includes(n))){highlights.push({x:clamp(region.x-.008),y:clamp(region.y-.008),width:Math.min(1-clamp(region.x-.008),region.width+.016),height:Math.min(1-clamp(region.y-.008),region.height+.016),start:cue.start,end:Math.min(layer.end,cue.end+.4)})}if(highlights.length&&!imageLayer.presentation?.crop){imageLayer.presentation={...imageLayer.presentation,highlights:highlights.slice(0,8)};marked+=Math.min(8,highlights.length)}}
  }
  // Existing screenshots stay intact. Dense graphics and evidence use a separate stage instead of covering a detected face.
  const rawFamily=layer.script?.treatment??'canton';binding.family=rawFamily;binding.mode=layer.script?.value??layer.keywordEffect?.replace('canton-v2-','');const faceSamples=analysis.frames.map(frame=>({time:frame.time,face:frame.faces.filter(f=>f.confidence>=.5).sort((a,b)=>b.width*b.height-a.width*a.height)[0]})).filter(v=>v.face).sort((a,b)=>Math.abs(a.time-at)-Math.abs(b.time-at)),face=faceSamples[0]?.face
  if(face){const occupied=[{x:.04,y:.03,width:.64,height:.18},...currentImages.map((l:any)=>({x:l.x/W,y:l.y/H,width:l.width/W,height:l.height/H}))],frame=corner(aspect,occupied)
   layout.settings={...layout.settings,mode:'circle',aboveEffects:true,zoom:1,backdrop:'showcase',frame:{left:frame.x*100,top:frame.y*100,width:frame.width*100,height:frame.height*100,radius:50},sourceCrop:faceCrop(face,1,analysis.sourceAspect)};crops++
   binding.stage=true
  }
  if(currentImages.length){binding.evidence=true;binding.stage=true}
  binding.titleMaxWidth=currentImages.length?800:undefined
  if(layer.script)layer.script.templateBinding=binding
 }
 // Merge only after per-scene adaptation, so adjacent animation changes do not make the presenter jump.
 const expanded=effects.map((e:any)=>{const l=p.layouts.find((l:any)=>e.start>=l.start&&e.start<l.end);return {...structuredClone(l),id:'smart-layout-'+e.id,start:e.start,end:e.end,cueIds:[...e.cueIds],transition:.32,transitionMode:'morph'}}),merged:any[]=[]
 for(const l of expanded){const previous=merged.at(-1);if(previous&&Math.abs(previous.end-l.start)<.001&&JSON.stringify(previous.settings)===JSON.stringify(l.settings)){previous.end=l.end;previous.cueIds.push(...l.cueIds)}else merged.push(l)}
 if(merged.length)merged[0].transition=0;p.layouts=validateLayouts(merged,p.videoDuration)
 p.templateAdaptation={version:1,method:analysis.method,scope:analysis.scope,faceSamples:analysis.frames.filter(f=>f.faces.length).length,faceAdjustedScenes:crops,matchedImages:matched,highlightedNumbers:marked,findings}
 return p
}
export async function requestSmartAnalysis(project:Record<string,any>,progress:(message:string)=>void){
 const images=[...(project.materials??[]).filter((m:any)=>m.kind!=='video').map((m:any)=>({url:m.url,name:m.name})),...(project.canvasLayers??[]).filter((l:any)=>l.type==='image'&&l.mediaType!=='video').map((l:any)=>({url:l.assetUrl,name:l.assetName}))],times=(project.canvasLayers??[]).filter((l:any)=>l.templateBinding).map((l:any)=>(l.start+l.end)/2),response=await fetch('/__studio/smart-analysis',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({videoUrl:project.draftMedia.video.url,duration:project.videoDuration,images,times})}),job=await response.json()
 if(!response.ok)throw Error(job.error||'无法启动本地分析')
 for(let i=0;i<360;i++){const r=await fetch('/__studio/smart-analysis/'+job.id),j=await r.json();if(!r.ok||j.status==='error')throw Error(j.error||'本地分析失败');progress(j.progress??'正在分析画面…');if(j.status==='done')return j.result as SmartAnalysis;await new Promise(resolve=>setTimeout(resolve,500))}throw Error('本地分析尚未结束，请稍后重试；已完成的图像识别会缓存。')
}
