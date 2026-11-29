import type {ScriptContent} from './arrangement'
export const referenceCatalog=[
 {id:'appscreenrail',number:'AI05',name:'应用界面 · 左右滑动',description:'手机居中 · 两侧界面横向滑动 · 可替换五张图片'},
 {id:'filecascade',number:'AI06',name:'文件堆叠 · 逐层展开',description:'文件叠放 · 向下逐个铺开 · 选中窗口前移放大'},
 {id:'panelfan',number:'AI07',name:'界面面板 · 透视扇展开',description:'七层面板从聚拢到立体扇形 · 持续轻微运镜'},
 {id:'ideaportrait',number:'AI08',name:'中心人物 · 想法环绕',description:'人物居中 · 想法与软件绕行 · 可替换头像和文案'},
 {id:'aigiftbox',number:'AI09',name:'AI 礼盒 · 开箱绽放',description:'立体盒盖打开 · AI 软件分批弹出 · 星光与悬浮'}
] as const
export type ReferenceId=typeof referenceCatalog[number]['id']
export const isReference=(v:string):v is ReferenceId=>referenceCatalog.some(s=>s.id===v)
export const referenceDuration=(v:string)=>v==='ideaportrait'?16:12
export type ReferenceOptions={background:'reference'|'transparent'|'dark';images:string[];portrait:string;ideas:string[];focus:number;accent:string}
export const referenceDefaults:ReferenceOptions={background:'reference',images:[],portrait:'',ideas:['把灵感记下来','让 AI 帮我整理','一个想法，更多可能','开始创作'],focus:2,accent:'#27b8a4'}
export function referenceSettings(v?:Partial<ReferenceOptions>):ReferenceOptions{return {background:['reference','transparent','dark'].includes(v?.background??'')?v!.background!:'reference',images:Array.isArray(v?.images)?v.images.slice(0,7).map(s=>typeof s==='string'?s:''):[],portrait:typeof v?.portrait==='string'?v.portrait:'',ideas:Array.from({length:4},(_,i)=>typeof v?.ideas?.[i]==='string'?v.ideas[i].slice(0,100):referenceDefaults.ideas[i]),focus:typeof v?.focus==='number'&&Number.isFinite(v.focus)?Math.round(Math.max(0,Math.min(4,v.focus))):2,accent:/^#[0-9a-f]{6}$/i.test(v?.accent??'')?v!.accent!:'#27b8a4'}}
export function referenceDefault(id:ReferenceId):ScriptContent{return {title:referenceCatalog.find(s=>s.id===id)!.name,value:'',note:'',items:[],placement:'bottom',referenceShowcase:referenceSettings()}}
export function validateReference(v:unknown){if(v===undefined)return;if(!v||typeof v!=='object'||Array.isArray(v))throw Error('参考动效参数无效');const o=v as Record<string,unknown>;if(o.images!==undefined&&(!Array.isArray(o.images)||o.images.length>7||o.images.some(s=>typeof s!=='string')))throw Error('界面图片参数无效');if(o.portrait!==undefined&&typeof o.portrait!=='string')throw Error('头像参数无效');if(o.ideas!==undefined&&(!Array.isArray(o.ideas)||o.ideas.length!==4||o.ideas.some(s=>typeof s!=='string'||s.length>100)))throw Error('想法须为四条短句');if(o.background!==undefined&&!['reference','transparent','dark'].includes(o.background as string))throw Error('参考动效背景无效');if(o.focus!==undefined&&(!Number.isInteger(o.focus)||Number(o.focus)<0||Number(o.focus)>4))throw Error('突出窗口序号无效');if(o.accent!==undefined&&!/^#[0-9a-f]{6}$/i.test(String(o.accent)))throw Error('强调色无效')}
export const clamp=(v:number)=>Math.max(0,Math.min(1,v))
export const ease=(t:number,a:number,b:number)=>{const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
export const pop=(t:number,start:number,duration=1.3)=>{const p=clamp((t-start)/duration);return p===1?1:1-Math.exp(-6*p)*Math.cos(p*7.4)}
