import {applyReferencePptTemplate} from './applyReferencePptTemplate.ts'
import {isReferencePptTemplate} from './referencePptModel.ts'
import {applyAdaptiveTemplate} from './applyAdaptiveTemplate.ts'
import {validateCues,type SubtitleCue} from './arrangement.ts'
import {validateLayouts,type LayoutClip,type PresenterSettings,presenterDefault} from './layoutTimeline.ts'
import {validateAudio,validateCaption} from './trackModel.ts'
import {isSafeLibraryAssetUrl,validateEnterpriseOptions} from './enterpriseMotion.ts'
import {isPaperPromoV2Layer,teamteacherChapter,templateSelection,videoTemplateMotionKey,videoTemplateFamily,type VideoTemplate} from './videoTemplates.ts'
import type {TemplateBinding} from './templateBinding.ts'
type Layer=Record<string,any>
type Segment={start:number;end:number;cues:SubtitleCue[];title:string;labels:string[];text:string}
const clone=<T,>(x:T):T=>structuredClone(x)
const objectLabel=(text:string)=>{const clean=text.replace(/^(首先|然后|最后|接着|先(?=分析|安排|检查|核对|了解|看|做|收集|把|将)|再(?=分析|安排|检查|核对|看|做|把|将))/,'').replace(/^[，,\s]+/,'');return clean.split(/需要|怎样|如何|为什么|应该|可以|到底|能不能|有没有|是什么|怎么样|要不要/).find(s=>s.trim())?.trim()||text}
const excerpt=(text:string,max=24)=>{const value=text.replace(/\s+/g,' ').trim();return value.length>max?value.slice(0,max-1)+'…':value}
export function templateSegments(cues:SubtitleCue[],duration:number):Segment[]{
 const groups:SubtitleCue[][]=[];let pending:SubtitleCue[]=[]
 for(const cue of cues){if(cue.start>=duration)continue;const previous=pending.at(-1);if(previous&&(cue.start-previous.end>1.1||cue.end-pending[0].start>8.5||pending.map(c=>c.text).join('').length+cue.text.length>100)){groups.push(pending);pending=[]}pending.push(cue);if(cue.end-pending[0].start>=4.4&&(/[。！？!?；;]/.test(cue.text)||cue.end-pending[0].start>=6.5)){groups.push(pending);pending=[]}}
 if(pending.length)groups.push(pending)
 return groups.map((rows,i)=>{const text=rows.map(c=>c.text).join(''),phrases=rows.flatMap(c=>c.text.split(/[，,。！？!?；;：:]/)).map(s=>s.trim()).filter(Boolean),start=i===0?0:rows[0].start,next=groups[i+1]?.[0].start,end=Math.min(duration,next??duration)
 return {start,end,cues:rows,text,title:excerpt(phrases[0]||text),labels:[...new Set(phrases)].slice(0,4).map(s=>excerpt(s,28))}})
}
const rules:[RegExp,string[]][]=[[/支付|付款|钱|费用|价格|成本/,['money','cost','value']],[/批准|审批|请示|确认|授权/,['approval','review','roles']],[/云|电脑|软件|连接|浏览器/,['cloud','phone','remote']],[/代码|编程|开发|程序/,['coding','assembly','phone']],[/电话|邮件|联系|消息/,['contact','delivery','comment']],[/流程|步骤|首先|然后|最后|接着/,['workflow','skills','review','assembly']],[/风险|担心|害怕|安全|越界/,['worry','choice','judgement']],[/金字塔|层级|门槛/,['pyramid']],[/对比|相比|比较|区别/,['compare']],[/三[个类种位]|三个|3个/,['trio','three','fan']],[/人|员工|团队|助理|工作/,['worker','proactive','audience']],[/评论|留言|关注|选择|你觉得/,['choice','comment','outro']],[/[？?]|吗|为什么/,['question','choice']]]
const mode=(l:Layer)=>String(l.script?.value||l.keywordEffect?.replace(/^canton-v2-/,'')||l.sceneId||'')
export function videoTemplateMode(layer:Layer):string{
 return teamteacherChapter(layer)||mode(layer)
}
const sanitizeEnterprise=(input:unknown)=>{
 if(!input||typeof input!=='object'||Array.isArray(input))return undefined
 const options=clone(input as Record<string,unknown>)
 delete options.sourceCrop
 if(Array.isArray(options.assets))options.assets=options.assets.filter((asset:Layer)=>asset&&isSafeLibraryAssetUrl(asset.url)).map((asset:Layer)=>clone(asset))
 validateEnterpriseOptions(options)
 return options
}
function pick(s:Segment,index:number,total:number,candidates:Layer[]):Layer{
 const choose=(keys:string[])=>keys.map(k=>candidates.find(l=>videoTemplateMode(l)===k)).find(Boolean)
 if(index===0)return choose(['hook','intro'])??candidates[0]
 if(index===total-1&&/评论|留言|关注|选择|你|分享/.test(s.text))return choose(['choice','comment','outro'])??candidates.at(-1)!
 for(const [test,keys]of rules)if(test.test(s.text)){const found=choose(keys);if(found)return found}
 const defaults=['assembly','standards','upstream','judgement']
 const neutral=candidates.filter(l=>defaults.includes(videoTemplateMode(l)))
 return (neutral.length?neutral:candidates)[index%(neutral.length||candidates.length)]
}
export function applyVideoTemplate(record:VideoTemplate,current:Record<string,any>,idFactory=()=>crypto.randomUUID()){
 if(isReferencePptTemplate(record))return applyReferencePptTemplate(record,current,idFactory)
 const ref=record.referenceProject as Record<string,any>,cues=validateCues(current.cues??[])
 const duration=Number(current.videoDuration)||Math.max(0,...cues.map(c=>c.end))
 if(!current.draftMedia?.video?.url)throw Error('请先导入要套用的新口播视频。')
 if(!cues.length)throw Error('请先导入这条视频对应的 SRT 字幕，再一键套用。')
 if(!(duration>0&&duration<=3600)||cues.at(-1)!.end>duration+.2)throw Error('字幕时长超出当前视频，请先核对视频与SRT是否为同一版。')
 const family=videoTemplateFamily(ref??{})
 if(!family)return applyAdaptiveTemplate(record,current,idFactory)
 const candidates=(ref.canvasLayers as Layer[]).filter(l=>l&&l.visible!==false&&(family==='canton'?String(l.keywordEffect).startsWith('canton-v2-'):family==='paperpromo'?isPaperPromoV2Layer(l):family==='teamteacher'?Boolean(teamteacherChapter(l)):false))
 if(!candidates.length)throw Error('模板缺少可套用的动画。')
 const canvas=clone(ref.canvas),sx=canvas.width/Number(current.canvas?.width||canvas.width),sy=canvas.height/Number(current.canvas?.height||canvas.height),segments=templateSegments(cues,duration)
 if(segments.length>180)throw Error('当前视频段落过多，请分段套用模板。')
 const partTransforms:Record<string,unknown>={},layouts:LayoutClip[]=[],materials=clone(current.materials??[])
 const layers=segments.map((segment,index)=>{
  let source=pick(segment,index,segments.length,candidates)
  // A comparison scene with transparent media holes is reserved for a manually checked two-source comparison.
  if(family==='canton'&&['compare','outro'].includes(videoTemplateMode(source)))source=candidates.find(l=>videoTemplateMode(l)==='assembly')??candidates[0]
  const id='template-'+idFactory(),at=Number(source.start)||0,animationDuration=Math.max(.5,Number(source.end)-at||4),cueIds=segment.cues.map(c=>c.id)
  const named=materials.find((m:Layer)=>{const name=String(m.name).replace(/\.[^.]+$/,'').replace(/[_-](官方|透明|logo|标志).*$/i,'').toLowerCase();return m.kind==='logo'&&typeof m.url==='string'&&name.length>=2&&segment.text.toLowerCase().includes(name)})
  const title=excerpt(segment.title,22),labels=segment.labels.map(s=>excerpt(objectLabel(s),8)),enterprise=sanitizeEnterprise(source.script?.enterprise)
  const labelTimes=segment.labels.map(text=>Math.max(0,(segment.cues.find(c=>c.text.includes(text.replace(/…$/,'')))??segment.cues[0]).start-segment.start))
  const binding:TemplateBinding={title,labels,labelTimes,titleTime:Math.max(0,segment.cues[0].start-segment.start),animationDuration,...(named?{assetUrl:named.url}:{})}
  const layer:Layer={id,type:source.type,sceneId:source.sceneId,textStyle:source.textStyle,keywordEffect:source.keywordEffect,text:title,textColor:source.textColor,fontFamily:source.fontFamily,x:source.x??0,y:source.y??0,width:source.width??canvas.width,height:source.height??canvas.height,fontSize:source.fontSize??48,zIndex:60,visible:true,start:segment.start,end:segment.end,origin:'assistant',cueIds,reason:'一键套用「'+record.name+'」：当前字幕分段，沿用原动画动作，文字与素材已替换。',templateBinding:binding}
  if(['trio','fan'].includes(videoTemplateMode(source))&&!/分别|第一|第二|第三/.test(segment.text)){binding.labels=[];binding.labelTimes=[]}
  if(source.script)layer.script={title,items:binding.labels,value:source.script.value,note:'',placement:source.script.placement??'bottom',palette:source.script.palette,motion:1,treatment:source.script.treatment,templateBinding:binding,...(enterprise?{enterprise}:{})}
  if(ref.partTransforms?.[source.id])partTransforms[id]=clone(ref.partTransforms[source.id])
  const from=(ref.layouts as LayoutClip[]??[]).find(l=>at>=l.start&&at<l.end)?.settings??ref.presenter??presenterDefault
  let settings:PresenterSettings=clone(from)
  if(family==='canton'&&settings.mode==='full')settings=clone((ref.layouts as LayoutClip[]).find(l=>l.settings.mode==='circle')?.settings??{mode:'circle',x:50,y:30,zoom:1,size:22,aboveEffects:true})
  delete settings.sourceCrop
  // Never bring the example's close-up crop, footage, media offset or captions into a new clip.
  settings.zoom=Number(current.presenter?.zoom)||1;settings.x=Number(current.presenter?.x)||50;settings.y=Number(current.presenter?.y)||35
  if(settings.mode!=='full')settings.aboveEffects=true
  const previous=layouts.at(-1),same=previous&&JSON.stringify(previous.settings)===JSON.stringify(settings)
  if(same&&Math.abs(previous.end-segment.start)<.001){previous.end=segment.end;previous.cueIds?.push(...cueIds)}else layouts.push({id:'template-layout-'+idFactory(),start:segment.start,end:segment.end,settings,transition:layouts.length?.32:0,transitionMode:'morph',offset:0,cueIds:[...cueIds]})
  return layer
 })
 const keptImages=(current.canvasLayers??[]).filter((l:Layer)=>l.type==='image'&&(l.start??0)<duration).map((l:Layer)=>({...clone(l),x:l.x*sx,y:l.y*sy,width:l.width*sx,height:l.height*sy,zIndex:100,start:Math.max(0,l.start??0),end:Math.min(duration,l.end??duration)}))
 const project={...clone(current),canvas,canvasLayers:[...layers,...keptImages],partTransforms:{...Object.fromEntries(keptImages.filter((l:Layer)=>current.partTransforms?.[l.id]).map((l:Layer)=>[l.id,clone(current.partTransforms[l.id])])),...partTransforms},partTextOverrides:Object.fromEntries(keptImages.filter((l:Layer)=>current.partTextOverrides?.[l.id]).map((l:Layer)=>[l.id,clone(current.partTextOverrides[l.id])])),layouts:validateLayouts(layouts,duration),presenter:{...presenterDefault,zoom:Number(current.presenter?.zoom)||1},captionStyle:validateCaption({...record.recipe.captionStyle,enabled:current.captionStyle?.enabled??false,fontSize:record.recipe.captionStyle.fontSize,layoutOnly:false}),audioClips:validateAudio(current.audioClips??[],duration),materials,currentTime:0,showOverlayLayers:true,showLayoutGuides:false,selectedVideoTemplate:templateSelection(record),templateApplication:{version:1,templateId:record.id,name:record.name,segments:segments.length},cardLayoutPresets:{},activeScene:layers[0].sceneId??'metric'}
 return {project,segments:segments.length,motions:[...new Set(layers.map(videoTemplateMotionKey))].length}
}
