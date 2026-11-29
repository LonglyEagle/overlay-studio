import {portraitCatalog,isPortraitMotion,portraitDefault} from './portraitMotion.ts'
import {referencePackCatalog,isReferencePack,packDuration,packDefault} from './referencePackMotion.ts'
import {referenceCatalog,isReference,referenceDuration,referenceDefault} from './referenceShowcaseMotion.ts'
import {smooth} from './phoneUniverseMotion.ts'
import type {ScriptContent} from './arrangement.ts'
import {phoneUniverseCatalog,phoneUniverseDefault,PHONE_SECONDS} from './phoneUniverseMotion.ts'
import {placeholderImage} from './placeholderMedia.ts'
export const aiSuiteCatalog=[phoneUniverseCatalog,
 {id:'aicirclefocus',number:'AI03',name:'圆形软件 · 点击聚焦',description:'圆形 Logo 环绕旋转 · 手势点击 · 放大居中 · 其余淡出'},
 {id:'airankpyramid',number:'AI04',name:'AI 排名金字塔 · 跃升',description:'五层立体金字塔 · GPT 从底层升至塔顶 · 软件换位'},...referenceCatalog,...referencePackCatalog,...portraitCatalog] as const
export type AiSuiteId=typeof aiSuiteCatalog[number]['id']
export const isAiSuite=(id:string):id is AiSuiteId=>aiSuiteCatalog.some(s=>s.id===id)
export const suiteThumbnailPath=(id:AiSuiteId)=>placeholderImage(aiSuiteCatalog.find(s=>s.id===id)?.name??id,{width:isPortraitMotion(id)?1080:1920,height:isPortraitMotion(id)?1920:1080,background:isPortraitMotion(id)?'#101A33':'#132039',foreground:'#F4F7FF',accent:'#6C8DF5',variant:id.length})
export const suiteDuration=(id:string)=>isReferencePack(id)?packDuration(id):isReference(id)?referenceDuration(id):id==='phoneuniverse'?PHONE_SECONDS:id==='aicirclefocus'?10:12
export type AiShowcaseOptions={background:'light'|'dark'|'transparent';selected:string;labels:boolean;actionAt:number;order:string[];visibleCount?:number}
export const softwareNames=['ChatGPT','Cursor','Claude','Google Gemini','DeepSeek','Perplexity','通义千问','Kimi','GitHub Copilot','豆包','即梦AI','可灵AI','Suno','Windsurf','Hugging Face']
export const showcaseDefaults:AiShowcaseOptions={background:'light',selected:'ChatGPT',labels:true,actionAt:4,order:[...softwareNames]}
export function showcaseSettings(v?:Partial<AiShowcaseOptions>):AiShowcaseOptions{
 const order=Array.isArray(v?.order)?[...new Set(v.order.filter(n=>softwareNames.includes(n)))]:[]
 return {background:['light','dark','transparent'].includes(v?.background??'')?v!.background!:'light',selected:softwareNames.includes(v?.selected??'')?v!.selected!:'ChatGPT',labels:typeof v?.labels==='boolean'?v.labels:true,actionAt:typeof v?.actionAt==='number'&&Number.isFinite(v.actionAt)?Math.max(2,Math.min(6,v.actionAt)):4,order:[...order,...softwareNames.filter(n=>!order.includes(n))],visibleCount:typeof v?.visibleCount==='number'&&Number.isInteger(v.visibleCount)?Math.max(3,Math.min(12,v.visibleCount)):12}
}
export function suiteDefault(id:AiSuiteId):ScriptContent{
 if(isPortraitMotion(id))return portraitDefault(id)
 if(isReferencePack(id))return packDefault(id)
 if(isReference(id))return referenceDefault(id)
 if(id==='phoneuniverse')return phoneUniverseDefault()
 return {title:aiSuiteCatalog.find(s=>s.id===id)!.name,value:'',note:'',items:[],placement:'bottom',aiShowcase:{...showcaseDefaults,background:id==='aicirclefocus'?'dark':'light',order:[...softwareNames]}}
}
export function validateAiShowcase(v:unknown){
 if(v===undefined)return
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('软件展示设置无效')
 const o=v as Record<string,unknown>
 if(o.visibleCount!==undefined&&(!Number.isInteger(o.visibleCount)||Number(o.visibleCount)<3||Number(o.visibleCount)>12))throw Error('环绕软件数量须为3至12')
 if(o.background!==undefined&&!['light','dark','transparent'].includes(o.background as string))throw Error('软件展示背景无效')
 if(o.selected!==undefined&&!softwareNames.includes(o.selected as string))throw Error('请选择已有软件')
 if(o.labels!==undefined&&typeof o.labels!=='boolean')throw Error('名称显示设置无效')
 if(o.actionAt!==undefined&&(typeof o.actionAt!=='number'||!Number.isFinite(o.actionAt)||o.actionAt<2||o.actionAt>6))throw Error('动作开始须为2–6秒')
 if(o.order!==undefined&&(!Array.isArray(o.order)||o.order.length!==15||new Set(o.order).size!==15||o.order.some(n=>!softwareNames.includes(n))))throw Error('排名须包含15个不同的软件')
}

export function circleState(time:number,actionAt:number){
 const turn=smooth(time,0,actionAt),focus=smooth(time,actionAt+.65,actionAt+2.35)
 return {turn,focus,tap:smooth(time,actionAt+.25,actionAt+.48)*(1-smooth(time,actionAt+.65,actionAt+1.1)),hand:smooth(time,actionAt-.9,actionAt+.2)*(1-smooth(time,actionAt+.8,actionAt+1.5))}
}
export function rankState(time:number,actionAt:number){return smooth(time,actionAt,actionAt+2.1)}
