import type {ScriptContent} from './arrangement.ts'
export const aiSphereCatalog={id:'ailogosphere',number:'AI01',name:'AI 软件球形环绕',description:'29 个 AI Logo · 立体球面环绕 · 深浅与透明底'} as const
export type AiSphereOptions={theme:'dark'|'light'|'transparent';labels:boolean;period:number}
export const aiSphereDefaults:AiSphereOptions={theme:'dark',labels:true,period:16}
export const aiSphereSettings=(value?:Partial<AiSphereOptions>):AiSphereOptions=>({
 theme:['dark','light','transparent'].includes(value?.theme??'')?value!.theme!:'dark',
 labels:typeof value?.labels==='boolean'?value.labels:true,
 period:typeof value?.period==='number'&&Number.isFinite(value.period)?Math.max(4,Math.min(60,value.period)):16,
})
export const aiSphereDefault=():ScriptContent=>({title:'AI 软件宇宙',value:'',items:[],note:'',placement:'bottom',aiSphere:{...aiSphereDefaults}})
export function validateAiSphereOptions(value:unknown){
 if(value===undefined)return
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('AI 球形环绕设置无效')
 const o=value as Record<string,unknown>
 if(o.theme!==undefined&&!['dark','light','transparent'].includes(o.theme as string))throw Error('AI 球形环绕背景无效')
 if(o.labels!==undefined&&typeof o.labels!=='boolean')throw Error('AI 品牌名称开关无效')
 if(o.period!==undefined&&(typeof o.period!=='number'||!Number.isFinite(o.period)||o.period<4||o.period>60))throw Error('AI 环绕每圈时长须在 4–60 秒之间')
}
