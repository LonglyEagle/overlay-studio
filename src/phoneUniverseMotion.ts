import type {ScriptContent} from './arrangement.ts'
export const phoneUniverseCatalog={id:'phoneuniverse',number:'AI02',name:'手机浮空 · 图标与图库',description:'哑光黑手机 · 09:41 · 控制图标剥离 · 图库卡片环绕'} as const
export const PHONE_SECONDS=24
export type PhoneUniverseOptions={background:'dark'|'transparent';clock:string;cards:number;cameraMotion:number}
export const phoneUniverseDefaults:PhoneUniverseOptions={background:'dark',clock:'09:41',cards:12,cameraMotion:1}
export function phoneUniverseSettings(v?:Partial<PhoneUniverseOptions>):PhoneUniverseOptions{return {
 background:v?.background==='transparent'?'transparent':'dark',
 clock:typeof v?.clock==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v.clock)?v.clock:'09:41',
 cards:typeof v?.cards==='number'&&Number.isFinite(v.cards)?Math.round(Math.min(16,Math.max(8,v.cards))):12,
 cameraMotion:typeof v?.cameraMotion==='number'&&Number.isFinite(v.cameraMotion)?Math.min(1.4,Math.max(.4,v.cameraMotion)):1,
}}
export const phoneUniverseDefault=():ScriptContent=>({title:'手机浮空 · 图标与图库',value:'',items:[],note:'',placement:'bottom',phoneUniverse:{...phoneUniverseDefaults}})
export function validatePhoneUniverse(value:unknown){
 if(value===undefined)return
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('手机浮空设置无效')
 const o=value as Record<string,unknown>
 if(o.background!==undefined&&!['dark','transparent'].includes(o.background as string))throw Error('手机动效背景无效')
 if(o.clock!==undefined&&(typeof o.clock!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.clock)))throw Error('锁屏时间须为 HH:MM')
 if(o.cards!==undefined&&(typeof o.cards!=='number'||!Number.isInteger(o.cards)||o.cards<8||o.cards>16))throw Error('图库卡片数量须为8–16')
 if(o.cameraMotion!==undefined&&(typeof o.cameraMotion!=='number'||!Number.isFinite(o.cameraMotion)||o.cameraMotion<.4||o.cameraMotion>1.4))throw Error('手机运镜幅度须为40–140%')
}
export const phoneTime=(elapsed:number,duration:number)=>Math.max(0,Math.min(PHONE_SECONDS,elapsed/Math.max(.1,duration)*PHONE_SECONDS))
export const unit=(v:number)=>Math.max(0,Math.min(1,v))
export const smooth=(t:number,a:number,b:number)=>{const x=unit((t-a)/(b-a));return x*x*(3-2*x)}
export function phoneState(t:number){
 return {panel:smooth(t,3.5,4.6),release:smooth(t,5.2,8),macro:smooth(t,8.7,9.7)*(1-smooth(t,11,12.2)),gallery:smooth(t,10,11),burst:smooth(t,11.8,15),orbit:smooth(t,15,23.6)}
}
