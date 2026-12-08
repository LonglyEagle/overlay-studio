/** Project-scoped enterprise treatment. All times use the seekable playback clock. */
export const enterpriseModes = [
 ['hero','开篇论点'],['gallery','素材分层展陈'],['split','双面反差'],
 ['flow','流程分段展开'],['question','收益设问'],['statement','业务结论'],['checklist','逐项核对'],
] as const
export type EnterpriseAsset = {url:string;label:string;start:number;crop?:{x:number;y:number;width:number;height:number};mediaType?:'image'|'video'}
/** Public templates may only reference the deterministic, shipped asset library. */
export const isSafeLibraryAssetUrl=(value:unknown):value is string=>typeof value==='string'&&value.length<=512&&/^\/library\/(?:[a-zA-Z0-9_-]+\/)*(?!\.{1,2}(?:\.|\/|$))[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(value)&&!value.endsWith('.')
export type EnterpriseOptions = {
 layout:'left'|'right'|'wide'|'overlay';chapter:string;accent?:'green'|'orange';hold?:boolean;
 assets?:EnterpriseAsset[];beats?:{text:string;at:number;until?:number}[];
 instructorAssets?:Partial<Record<'body'|'arm'|'head',string>>;
}
export const enterpriseProgress=(time:number,start=0,span=.5)=>Math.max(0,Math.min(1,(time-start)/span))
export const enterpriseEase=(time:number,start=0,span=.5)=>1-(1-enterpriseProgress(time,start,span))**3
export function validateEnterpriseOptions(input:unknown,duration?:number){
 if(input===undefined)return
 const c=input as EnterpriseOptions
 if(!c||!['left','right','wide','overlay'].includes(c.layout)||typeof c.chapter!=='string'||c.chapter.length>32)throw Error('企业包装布局或章节无效。')
 if(c.accent!==undefined&&!['green','orange'].includes(c.accent))throw Error('企业包装配色无效。')
 if(c.hold!==undefined&&typeof c.hold!=='boolean')throw Error('企业包装末帧停留设置无效。')
 if(c.instructorAssets!==undefined){
  if(!c.instructorAssets||typeof c.instructorAssets!=='object'||Array.isArray(c.instructorAssets)||Object.keys(c.instructorAssets).some(key=>!['body','arm','head'].includes(key)))throw Error('分层讲师素材声明无效。')
  for(const url of Object.values(c.instructorAssets))if(typeof url!=='string'||(!isSafeLibraryAssetUrl(url)&&!/^\/__studio\/media\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(url)))throw Error('分层讲师素材地址无效。')
 }
 if(c.assets!==undefined&&(!Array.isArray(c.assets)||c.assets.length>(c.chapter==='motion-v2'?12:6)))throw Error('企业素材数量无效。')
 for(const a of c.assets??[]){
  if(typeof a.url!=='string'||(!isSafeLibraryAssetUrl(a.url)&&!/^\/__studio\/media\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(a.url))||typeof a.label!=='string'||a.label.length>36||!Number.isFinite(a.start)||a.start<0||duration!==undefined&&a.start>=duration)throw Error('企业素材地址、说明或出场时间无效。')
  if(a.crop){const r=a.crop;if(![r.x,r.y,r.width,r.height].every(Number.isFinite)||r.x<0||r.y<0||r.width<=0||r.height<=0||r.x+r.width>1.001||r.y+r.height>1.001)throw Error('企业素材分层裁切无效。')}
  if(a.mediaType!==undefined&&a.mediaType!=='image'&&a.mediaType!=='video')throw Error('企业素材类型无效。')
 }
 if(c.beats!==undefined&&(!Array.isArray(c.beats)||c.beats.length>6))throw Error('企业重点数量无效。')
 for(const b of c.beats??[]){
  if(typeof b.text!=='string'||b.text.length>36||!Number.isFinite(b.at)||b.at<0||duration!==undefined&&b.at>=duration)throw Error('企业重点文字或出场时间无效。')
  if(b.until!==undefined&&(!Number.isFinite(b.until)||b.until<=b.at||duration!==undefined&&b.until>duration))throw Error('企业重点退场时间无效。')
 }
}
