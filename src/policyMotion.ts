/** Policy edit only. Every animation is a pure function of the seekable clock. */
export const policyModes = [
 ['document','政策原文固定展示'],['sticker','配图分层展陈'],['hero','重点论点'],
 ['process','流程逐项展开'],['question','自测问题'],
] as const

export type PolicyAsset = {
 url:string;kind:'document'|'sticker';label:string;start:number;aspect?:number;
}
export type PolicyOptions = {
 layout:'document'|'split'|'overlay';chapter:string;accent?:'green'|'orange';hold?:boolean;
 assets?:PolicyAsset[];beats?:{text:string;at:number;until?:number}[];source?:string;
}

export const policyProgress=(time:number,start=0,span=.4)=>Math.max(0,Math.min(1,(time-start)/Math.max(.001,span)))
export const policyEase=(time:number,start=0,span=.4)=>1-(1-policyProgress(time,start,span))**3

/** Screenshot bytes and framing are not interpreted or changed by the contract. */
export function validatePolicyOptions(input:unknown,duration?:number){
 if(input===undefined)return
 const c=input as PolicyOptions
 if(!c||typeof c!=='object'||!['document','split','overlay'].includes(c.layout)||typeof c.chapter!=='string'||c.chapter.length>32)throw Error('政策包装布局或章节无效。')
 if(c.accent!==undefined&&!['green','orange'].includes(c.accent))throw Error('政策包装配色无效。')
 if(c.hold!==undefined&&typeof c.hold!=='boolean')throw Error('政策包装末帧停留设置无效。')
 if(c.source!==undefined&&(typeof c.source!=='string'||c.source.length>80))throw Error('政策资料来源无效。')
 if(c.assets!==undefined&&(!Array.isArray(c.assets)||c.assets.length>4))throw Error('政策素材数量无效。')
 const assets=c.assets??[]
 for(const a of assets){
  if(!a||typeof a!=='object'||typeof a.url!=='string'||!/^\/__studio\/media\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(a.url)||!['document','sticker'].includes(a.kind)||typeof a.label!=='string'||a.label.length>36||!Number.isFinite(a.start)||a.start<0||duration!==undefined&&a.start>=duration)throw Error('政策素材地址、种类、说明或出场时间无效。')
  if(a.aspect!==undefined&&(!Number.isFinite(a.aspect)||a.aspect<=0||a.aspect>1000))throw Error('政策素材比例无效。')
 }
 if(assets.some(a=>a.kind==='document')&&(assets.length!==1||c.layout!=='document'))throw Error('政策原文须独立固定展示，不与贴纸混排。')
 if(c.layout==='document'&&assets.some(a=>a.kind!=='document'))throw Error('原文布局只接受政策截图。')
 if(c.beats!==undefined&&(!Array.isArray(c.beats)||c.beats.length>6))throw Error('政策重点数量无效。')
 for(const b of c.beats??[]){
  if(!b||typeof b!=='object'||typeof b.text!=='string'||b.text.length>36||!Number.isFinite(b.at)||b.at<0||duration!==undefined&&b.at>=duration)throw Error('政策重点文字或出场时间无效。')
  if(b.until!==undefined&&(!Number.isFinite(b.until)||b.until<=b.at||duration!==undefined&&b.until>duration))throw Error('政策重点退场时间无效。')
 }
}
