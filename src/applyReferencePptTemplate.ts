import {validateCues,type SubtitleCue} from './arrangement.ts'
import {presenterDefault,validateLayouts} from './layoutTimeline.ts'
import {validateCaption,validateAudio} from './trackModel.ts'
import {referencePptIds,referencePptFamilyNames,validateReferencePptPage,type ReferencePptFamily,type ReferencePptPage} from './referencePptModel.ts'

type Group={cues:SubtitleCue[];start:number;end:number;text:string}
const shorten=(s:string,n=34)=>s.length>n?s.slice(0,n-1)+'…':s
const clauses=(s:string)=>s.split(/[，,。！？!?；;：:\n]/).map(x=>x.trim()).filter(Boolean)
const startsStep=(s:string)=>/^(?:第[一二三四五六七八九十123456789]|首先|其次|接下来|最后一步|第一步|第二步|第三步)/.test(s)
const semantic=(text:string)=>/上传|导入|添加.*(?:图片|文件)|拖入/.test(text)?'upload':/提示词|复制.*(?:输入|发送)|输入|粘贴|指令/.test(text)?'prompt':/进度|等待|生成中|运行|执行|加载/.test(text)?'progress':/第[一二三四五六七八九十]|首先|然后|流程|步骤|依次/.test(text)?'process':/成本|价格|费用|小时|分钟|天|耗时|省下/.test(text)?'number':/三[类种个]|四[类种个]|分别|岗位|角色|能力|功能|Skill|技能/i.test(text)?'list':/结果|效果|完成|交付|成果|导出/.test(text)?'result':/问题|痛点|麻烦|返工|重复|不同|不统一/.test(text)?'problem':'explain'
function groupsFor(cues:SubtitleCue[],duration:number):Group[]{
 const groups:SubtitleCue[][]=[];let pending:SubtitleCue[]=[]
 for(const c of cues){const prev=pending.at(-1);const joined=pending.map(x=>x.text).join('');
  if(prev&&(c.start-prev.end>1.1||c.end-pending[0].start>10.5||joined.length+c.text.length>132||startsStep(c.text)&&c.start-pending[0].start>3.7||c.start-pending[0].start>4.3&&semantic(c.text)!==semantic(joined)&&semantic(c.text)!=='explain')){groups.push(pending);pending=[]}
  pending.push(c)
  if(c.end-pending[0].start>6.7&&/[。！？!?；;]/.test(c.text)){groups.push(pending);pending=[]}
 }
 if(pending.length)groups.push(pending)
 return groups.map((g,i)=>({cues:g,start:i===0?0:g[0].start,end:groups[i+1]?.[0].start??duration,text:g.map(c=>c.text).join('，')}))
}
const modes:Record<ReferencePptFamily,Record<string,string>>={
 paper:{opening:'counter',upload:'input',prompt:'input',progress:'render',process:'flow',number:'counter',list:'grid',result:'preview',problem:'compare',explain:'hub',outro:'outro'},
 emerald:{opening:'hero',upload:'upload',prompt:'prompt',progress:'progress',process:'steps',number:'hero',list:'checklist',result:'result',problem:'checklist',explain:'prompt',outro:'outro'},
 mint:{opening:'hook',upload:'upload',prompt:'tool',progress:'progress',process:'timeline',number:'cost',list:'features',result:'checklist',problem:'problem',explain:'tool',outro:'outro'},
}
const recognizedBrand=(text:string)=>text.match(/ChatGPT|OpenAI|Claude|Gemini|DeepSeek|Cursor|Kimi|HyperFrames|ElevenLabs|Remotion|Canva|Fako\.AI|豆包|通义千问|可灵|即梦/ig)?.[0]??''
function matchMedia(text:string,materials:any[]){
 const terms=clauses(text).flatMap(s=>s.match(/[\u4e00-\u9fff]{2,}|[a-z0-9.]{3,}/ig)??[])
 const candidates=materials.filter(m=>m?.url&&['image','screenshot','logo'].includes(m.kind))
 const score=(m:any)=>terms.reduce((sum,t)=>sum+(String(m.name??'').toLowerCase().includes(t.toLowerCase())?t.length:0),0)
 return candidates.map(m=>({m,score:score(m)})).filter(x=>x.score>=4).sort((a,b)=>b.score-a.score)[0]?.m
}
/** Deterministic initial assembly: semantic page choice and cue-driven reveals, no reference footage/content copied. */
export function planReferencePpt(cueInput:unknown,duration:number,family:ReferencePptFamily,materials:any[]=[]){
 const cues=validateCues(cueInput)
 if(!cues.length||!Number.isFinite(duration)||duration<=0||duration>3600||cues.at(-1)!.end>duration+.2)throw Error('请核对当前视频和SRT时长')
 const groups=groupsFor(cues,duration)
 const requirements:{time:number;kind:string;message:string}[]=[]
 const pages=groups.map((g,i)=>{
  const kind=i===0?'opening':i===groups.length-1&&/评论|留言|关注|分享|你.*(?:觉得|公司|现在)|试试/.test(g.text)?'outro':semantic(g.text)
  const numbered=g.text.match(/(\d+(?:\.\d+)?)(\s*(?:亿元|万元|分钟|小时|万|亿|%|％|秒|天|周|元|个|倍|人|步))/)
  const rows=g.cues.flatMap(c=>clauses(c.text).map(text=>({text,at:Math.max(0,c.start-g.start)}))).slice(0,6)
  const media=matchMedia(g.text,materials)
  if(/截图|录屏|界面|新闻|报道/.test(g.text)&&!media)requirements.push({time:g.start,kind:'media',message:'请补充与当前文案对应的真实截图或录屏：'+shorten(g.text,48)})
  const brand=recognizedBrand(g.text)
  if(brand&&!materials.some(m=>m.kind==='logo'&&String(m.name).toLowerCase().includes(brand.toLowerCase())))requirements.push({time:g.start,kind:'logo',message:'需核对并补充 '+brand+' Logo'})
  const title=shorten(clauses(g.cues[0].text)[0]??g.cues[0].text)
  const logo=brand?materials.find(m=>m.kind==='logo'&&String(m.name).toLowerCase().includes(brand.toLowerCase())):undefined
  const page:ReferencePptPage={version:1,family,mode:family==='paper'&&kind==='opening'&&!numbered?'chapter':modes[family][kind],title,subtitle:'',items:rows.map(x=>shorten(x.text.replace(/^(?:那就是|也就是说|我们可以|你可以|接下来|总之|然后就是)/,''),26)),itemsAt:rows.map(x=>x.at),brand,chapter:startsStep(g.cues[0].text)?shorten(g.cues[0].text,18):String(i+1).padStart(2,'0'),accent:family==='emerald'?'#19C99D':'#00C99A',sceneIndex:i,sceneCount:groups.length,narration:g.text,...(logo?{logoUrl:logo.url}:{}),...(numbered?{number:numbered[1],unit:(numbered[2]??'').trim()}:{}),...(media?{mediaUrl:media.url,mediaType:media.kind==='video'?'video' as const:'image' as const}:{})}
  return {start:g.start,end:g.end,cueIds:g.cues.map(c=>c.id),page:validateReferencePptPage(page,g.end-g.start)}
 })
 return {pages,requirements,method:'逐句时码驱动 · 语义页面规则适配'}
}
export function applyReferencePptTemplate(record:any,current:Record<string,any>,idFactory=()=>crypto.randomUUID()){
 const family=referencePptIds[record.id]
 if(!family)throw Error('未识别的PPT参考模板')
 if(!current.draftMedia?.video?.url)throw Error('请先导入当前口播视频')
 const duration=Number(current.videoDuration)||Number(current.duration),cues=validateCues(current.cues??[]),materials=structuredClone(current.materials??[])
 const plan=planReferencePpt(cues,duration,family,materials),canvas={width:1080,height:1920,aspectRatio:'9/16'}
 const layers=plan.pages.map(s=>({id:'reference-ppt-'+idFactory(),type:'card',sceneId:'metric',paperPpt:s.page,text:s.page.title,x:0,y:0,width:1080,height:1920,fontSize:48,fontFamily:'PingFang SC, sans-serif',zIndex:3,visible:true,start:s.start,end:s.end,origin:'assistant',cueIds:s.cueIds,reason:'按当前文案选择「'+referencePptFamilyNames[family]+'」页面及逐项时序；原参考文字、人物和事实不带入'}))
 const framing=family==='emerald'?{left:59.074074,top:3.333333,width:36.666667,height:22.916667,radius:3}:family==='mint'?{left:21.111111,top:25,width:57.777778,height:32.34375,radius:2}:{left:4.35,top:71.72,width:29.72,height:16.72,radius:50}
 const settings={...presenterDefault,mode:family==='paper'?'circle':'window',frame:framing,x:current.presenter?.x??50,y:current.presenter?.y??35,zoom:current.presenter?.zoom??1,size:30,aboveEffects:true,backdrop:'paper'}
 const sourceAspect=Number(current.canvas?.width)/Number(current.canvas?.height)||9/16
 const priorCrop=current.presenter?.sourceCrop
 if(priorCrop)Object.assign(settings,{sourceCrop:structuredClone(priorCrop)})
 else if(sourceAspect<1){const targetAspect=framing.width/framing.height*(9/16),cropHeight=Math.min(.76*sourceAspect/targetAspect,.72);Object.assign(settings,{sourceCrop:{x:.12,y:.18,width:.76,height:cropHeight,sourceAspect}})}
 const layouts=validateLayouts([{id:'reference-ppt-layout-'+idFactory(),start:0,end:duration,settings,transition:0,offset:0,cueIds:cues.map(c=>c.id),reason:'当前人物原片持续播放；参考视频人物不复用'}],duration)
 const project={...structuredClone(current),canvas,cues,duration,videoDuration:duration,currentTime:0,canvasLayers:layers,layouts,presenter:presenterDefault,materials,partTransforms:{},partTextOverrides:{},cardLayoutPresets:{},audioClips:validateAudio(current.audioClips??[],duration),captionStyle:validateCaption({...current.captionStyle,fontSize:54,bottom:3.3,layoutOnly:false}),showOverlayLayers:true,showLayoutGuides:false,selectedVideoTemplate:null,activeScene:'metric',templateApplication:{version:3,templateId:record.id,name:record.name,segments:layers.length,method:plan.method,requirements:plan.requirements},adaptiveTemplate:null}
 return {project,segments:layers.length,motions:new Set(layers.map(l=>l.paperPpt.mode)).size}
}
