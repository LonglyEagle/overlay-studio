import '../public/library/adaptive-motion.js'
import {validateCues} from './arrangement.ts'
import {validateLayouts,presenterDefault} from './layoutTimeline.ts'
import {validateCaption,validateAudio} from './trackModel.ts'
export function applyAdaptiveTemplate(record:any,current:Record<string,any>,idFactory=()=>crypto.randomUUID()){
 const cues=validateCues(current.cues??[]),duration=current.videoDuration||Math.max(0,...cues.map(c=>c.end))
 if(!current.draftMedia?.video?.url)throw Error('请先导入当前口播视频。')
 if(!cues.length)throw Error('请先导入当前SRT字幕。')
 const palette=record.palette??record.recipe?.palette??[],profile=record.id??'inquiry',plan=AdaptiveMotion.plan(cues,duration,profile,current.materials??[],palette)
 const canvas=structuredClone(current.canvas??{width:1080,height:1920,aspectRatio:'9/16'}),W=canvas.width,H=canvas.height,portrait=H>W,stageHeight=Math.round(H*(portrait?2/3:.78))
 const layers=plan.scenes.map(s=>({id:'adaptive-'+idFactory(),type:'card',sceneId:'metric',text:s.title,adaptive:s,x:0,y:0,width:W,height:stageHeight,fontSize:44,zIndex:60,visible:true,start:s.start,end:s.end,origin:'assistant',cueIds:s.cueIds,reason:'按新文案语义匹配「'+record.name+'」的动作、文字、时长和入场节奏；不沿用旧事实。'}))
 const settings={...presenterDefault,mode:'window',aboveEffects:true,frame:{left:portrait?0:76,top:portrait?2/3*100:70,width:portrait?100:23,height:portrait?100/3:29,radius:0},x:current.presenter?.x??50,y:current.presenter?.y??35,zoom:current.presenter?.zoom??1,backdrop:'paper'}
 const sourceCrop=current.presenter?.sourceCrop??current.layouts?.find((l:any)=>l.settings?.sourceCrop)?.settings.sourceCrop
 if(sourceCrop)Object.assign(settings,{sourceCrop:structuredClone(sourceCrop)})
 // Current footage is preserved; an example's close-up crop is never inherited.
 const keep=(current.canvasLayers??[]).filter((l:any)=>l.type==='image'&&!l.origin&&!l.templateBinding&&l.visible!==false).map((l:any)=>structuredClone(l))
 const project={...structuredClone(current),canvas,canvasLayers:[...layers,...keep],layouts:validateLayouts([{id:'adaptive-layout-'+idFactory(),start:0,end:duration,settings,transition:0,offset:0}],duration),presenter:presenterDefault,partTransforms:{},partTextOverrides:{},audioClips:validateAudio(current.audioClips??[],duration),captionStyle:validateCaption(current.captionStyle),currentTime:0,showOverlayLayers:true,showLayoutGuides:false,templateApplication:{version:2,templateId:record.id,name:record.name,segments:layers.length,method:plan.method,requirements:plan.requirements},adaptiveTemplate:{id:record.id,name:record.name},activeScene:'metric'}
 return {project,segments:layers.length,motions:new Set(plan.scenes.map(s=>s.kind)).size}
}
