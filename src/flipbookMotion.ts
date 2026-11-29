import type { ScriptContent } from './arrangement.ts'
import { BOOK_SECONDS } from '../remotion-flipbook/src/bookTime.ts'

export { BOOK_SECONDS }
export const flipbookCatalog = {id:'illustrationflipbook',number:'112',name:'插画翻页书',description:'立体纸书 · 六幅网点插画 · 快翻 / 前翻 / 回翻'} as const
export type FlipbookOptions = {imagePadding:number;imageRadius:number;spineShadow:number;bookWidth:number;background:'transparent'|'#171817'|'#f1ece1'}
export const flipbookDefaults:FlipbookOptions={imagePadding:10,imageRadius:20,spineShadow:.11,bookWidth:440,background:'transparent'}
export const flipbookDefault=():ScriptContent=>({title:'插画翻页书',value:'',items:[],note:'',placement:'bottom',flipbook:{...flipbookDefaults}})
const bound=(n:unknown,lo:number,hi:number,fallback:number)=>typeof n==='number'&&Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):fallback
export function flipbookSettings(options?:Partial<FlipbookOptions>):FlipbookOptions{
 return {imagePadding:bound(options?.imagePadding,0,30,10),imageRadius:bound(options?.imageRadius,0,40,20),spineShadow:bound(options?.spineShadow,0,.4,.11),bookWidth:bound(options?.bookWidth,220,440,440),background:['transparent','#171817','#f1ece1'].includes(options?.background??'')?options!.background!:'transparent'}
}
/** Changing the layer duration changes the whole clock, never individual phases. */
export const flipbookTime=(elapsed:number,duration:number)=>Math.max(0,Math.min(1,elapsed/Math.max(.1,duration)))*BOOK_SECONDS
export function validateFlipbookOptions(value:unknown){
 if(value===undefined)return
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('翻页书设置无效。')
 const o=value as Record<string,unknown>
 for(const [key,low,high] of [['imagePadding',0,30],['imageRadius',0,40],['spineShadow',0,.4],['bookWidth',220,440]] as const){
  if(o[key]!==undefined&&(typeof o[key]!=='number'||!Number.isFinite(o[key])||o[key]<low||o[key]>high))throw Error(`翻页书 ${key} 超出范围。`)
 }
 if(o.background!==undefined&&!['transparent','#171817','#f1ece1'].includes(o.background as string))throw Error('翻页书背景无效。')
}
