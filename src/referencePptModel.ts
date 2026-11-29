/** Parameter data for the three reference-derived PPT families. No source-video text is a default. */
export type ReferencePptFamily='paper'|'emerald'|'mint'
export type ReferencePptPage={
 version:1
 family:ReferencePptFamily
 mode:string
 title:string
 caption?:string
 subtitle:string
 items:string[]
 /** Reveal times in seconds relative to this page, derived from current narration cue onsets. */
 itemsAt:number[]
 brand:string
 chapterIndex?:string
 chapter:string
 accent:string
 logoUrl?:string
 highlight?:string
 mediaUrl?:string
 mediaType?:'image'|'video'
 number?:string
 unit?:string
 sceneIndex:number
 sceneCount:number
 progress?:number
 /** Full current-source narration retained for review, never shown as a paragraph by default. */
 narration?:string
}
export const referencePptIds:Record<string,ReferencePptFamily>={'paper-workflow-v1':'paper','emerald-tutorial-v1':'emerald','mint-story-v1':'mint'}
export const referencePptFamilyNames:Record<ReferencePptFamily,string>={paper:'奶油纸感 · 流程讲解',emerald:'翡翠绿 · 实操教程',mint:'薄荷纸感 · 故事讲解'}
export const referencePptModes:Record<ReferencePptFamily,string[]>={
 paper:['counter','compare','grid','flow','chapter','input','storyboard','tracks','voice','controls','slots','preview','render','captions','hub','replace','loop','outro'],
 emerald:['hero','checklist','steps','upload','prompt','progress','result','outro'],
 mint:['hook','problem','timeline','cost','tool','upload','features','checklist','progress','outro'],
}
export const referencePptModeLabels:Record<string,string>={counter:'大数字计时开场',compare:'多工具与统一工作流对比',grid:'四项能力网格',flow:'连通蛇形工作流',chapter:'章节切换',input:'素材输入与指令',storyboard:'分镜脚本展开',tracks:'剪辑多轨',voice:'配音声波',controls:'参数控制',slots:'素材槽位',preview:'成果预览',render:'渲染进度',captions:'字幕与强调词',hub:'组件能力汇合',replace:'素材替换',loop:'循环工作流',outro:'互动收尾',hero:'主标题与讲师',checklist:'逐项核对',steps:'连续实操步骤',upload:'上传素材',prompt:'提示词输入',progress:'任务执行进度',result:'结果展示',hook:'故事开场',problem:'问题情境',timeline:'过程时间线',cost:'成本与数量',tool:'工具与作用',features:'能力分组'}
export function isReferencePptTemplate(record:any):boolean{return Boolean(record&&referencePptIds[record.id])}
const safeMedia=/^\/(?:__studio\/media\/[a-f0-9-]{36}|library\/[a-zA-Z0-9/_%.\-]+|template-previews\/[a-zA-Z0-9/_%.\-]+)$/
export function validateReferencePptPage(input:unknown,duration=3600):ReferencePptPage{
 const p=input as ReferencePptPage
 if(!p||p.version!==1||!Object.hasOwn(referencePptModes,p.family)||!referencePptModes[p.family].includes(p.mode))throw Error('PPT参考页面类型无效')
 for(const k of ['title','subtitle','brand','chapter'] as const)if(typeof p[k]!=='string'||p[k].length>500)throw Error('PPT页面文字格式无效')
 if(!Array.isArray(p.items)||p.items.length>12||p.items.some(s=>typeof s!=='string'||s.length>500))throw Error('PPT页面要点格式无效')
 if(!Array.isArray(p.itemsAt)||p.itemsAt.length!==p.items.length||p.itemsAt.some((t,i)=>!Number.isFinite(t)||t<0||t>duration+.001||i>0&&t<p.itemsAt[i-1]))throw Error('PPT页面逐项时间无效')
 if(!/^#[0-9a-f]{6}$/i.test(p.accent)||!Number.isInteger(p.sceneIndex)||!Number.isInteger(p.sceneCount)||p.sceneIndex<0||p.sceneIndex>=p.sceneCount||p.sceneCount>500)throw Error('PPT页面配色或页码无效')
 if(p.mediaUrl!==undefined&&(!safeMedia.test(p.mediaUrl)||p.mediaUrl.includes('..')))throw Error('PPT媒体必须来自本机素材库')
 if(p.logoUrl!==undefined&&(!safeMedia.test(p.logoUrl)||p.logoUrl.includes('..')))throw Error('PPT标志必须来自本机素材库')
 if(p.caption!==undefined&&(typeof p.caption!=='string'||p.caption.length>500))throw Error('PPT短句格式无效')
 if(p.highlight!==undefined&&(typeof p.highlight!=='string'||p.highlight.length>200))throw Error('PPT强调词无效')
 if(p.mediaType!==undefined&&!['image','video'].includes(p.mediaType))throw Error('PPT媒体类型无效')
 for(const k of ['number','unit','chapterIndex'] as const)if(p[k]!==undefined&&(typeof p[k]!=='string'||p[k]!.length>80))throw Error('PPT数字格式无效')
 if(p.progress!==undefined&&(!Number.isFinite(p.progress)||p.progress<0||p.progress>1))throw Error('PPT进度无效')
 if(p.narration!==undefined&&(typeof p.narration!=='string'||p.narration.length>10000))throw Error('PPT原文格式无效')
 return structuredClone(p)
}
