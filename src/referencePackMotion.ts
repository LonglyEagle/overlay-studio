import type {ScriptContent} from './arrangement.ts'
import {portraitPlaceholder} from './placeholderMedia.ts'
export const referencePackCatalog=[
 {id:'refangleflip',number:'R01',name:'多角度飞牌 · 逐张翻开',description:'4:3 · 五张蓝牌多向飞入 · 依次翻面 · 轻微浮动'},
 {id:'refupwall',number:'R02',name:'素材上滑 · 动态背景墙',description:'4:3 · 图片与视频网格 · 倾斜上移 · 连续循环'},
 {id:'refthreetickets',number:'R03',name:'三项讲透 · 票券清单',description:'4:3 · 黑白大字 · 三行错峰入场 · 图标持续运动'},
 {id:'refassistantquad',number:'R04',name:'四款助手 · 人物环绕',description:'4:3 · 四角飞入 · 软件Logo · 中心人物可替换'},
 {id:'refcalendarfill',number:'R05',name:'更新日历 · 逐日推进',description:'4:3 · 正确月份网格 · 日程依次点亮 · 发布标记'},
 {id:'refsplittrain',number:'R06',name:'时代列车 · 翻页字牌',description:'4:3 · 机械翻字 · 双列车窗口 · 速度与路线对照'},
 {id:'refsearchtrio',number:'R07',name:'三路搜索 · 资料铺底',description:'三条搜索框多角度飞入 · 底部资料墙 · 支持替换关键词和素材'},
 {id:'refgalleryfocus',number:'R08',name:'流动画廊 · 中心聚焦',description:'图片连续滑动 · 重点图片从资料墙抬升居中 · 背景景深虚化'},
 {id:'refnewsmarkers',number:'R09',name:'新闻重点 · 关键词划线',description:'新闻截图配关键词 · 对应位置逐段划线 · 标注位置可调'},
 {id:'refscreenblend',number:'R10',name:'倾斜录屏 · 人物融合',description:'左侧透视录屏向上滑动 · 右侧人物柔边融合 · 可替换双路视频'},
] as const
export type ReferencePackId=typeof referencePackCatalog[number]['id']
export const isReferencePack=(id:string):id is ReferencePackId=>referencePackCatalog.some(s=>s.id===id)
export type PackMedia={url:string;type:'image'|'video';duration?:number;poster?:string;width?:number;height?:number}
export type PackMark={x:number;y:number;width:number;height:number}
export type ReferencePackOptions={focusIndex:number;focusAt:number;tilt:number;scroll:number;marks:PackMark[];personMedia?:PackMedia;background:'reference'|'transparent';accent:string;float:number;flipAt:number;flipStep:number;letters:string[];media:PackMedia[];portrait:string;month:string;days:number;postEvery:number;wallSpeed:number;videoLimit:number}
export const packDefaults:ReferencePackOptions={focusIndex:2,focusAt:3.5,tilt:-8,scroll:1,marks:[{x:.13,y:.41,width:.61,height:.007},{x:.13,y:.50,width:.56,height:.007},{x:.13,y:.77,width:.65,height:.007}],background:'reference',accent:'#3264ED',float:1,flipAt:3.3,flipStep:.65,letters:['S','K','I','L','L'],media:[],portrait:'',month:'2026-11',days:9,postEvery:3,wallSpeed:1,videoLimit:4}
export const packDuration=(id:string)=>id==='refangleflip'?14:id==='refupwall'?16:id==='refcalendarfill'?12:12
const n=(v:unknown,f:number,a:number,b:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(a,Math.min(b,v)):f
export function packSettings(v?:Partial<ReferencePackOptions>):ReferencePackOptions{return{
 focusIndex:Math.round(n(v?.focusIndex,2,0,11)),focusAt:n(v?.focusAt,3.5,1,10),tilt:n(v?.tilt,-8,-18,18),scroll:n(v?.scroll,1,0,2),marks:Array.isArray(v?.marks)?v.marks.slice(0,6).map(m=>({x:n(m.x,.1,0,1),y:n(m.y,.7,0,1),width:n(m.width,.6,.01,1),height:n(m.height,.01,.002,.1)})):packDefaults.marks.map(m=>({...m})),...(v?.personMedia?{personMedia:v.personMedia}:{}),
 background:v?.background==='transparent'?'transparent':'reference',accent:/^#[0-9a-f]{6}$/i.test(v?.accent??'')?v!.accent!:packDefaults.accent,
 float:n(v?.float,1,0,2),flipAt:n(v?.flipAt,3.3,1.8,5),flipStep:n(v?.flipStep,.65,.35,1),letters:Array.isArray(v?.letters)&&v.letters.length?v.letters.slice(0,8).map(s=>String(s).slice(0,8)):['S','K','I','L','L'],
 media:Array.isArray(v?.media)?v.media.slice(0,12):[],portrait:typeof v?.portrait==='string'?v.portrait:'',month:/^\d{4}-(0[1-9]|1[0-2])$/.test(v?.month??'')?v!.month!:'2026-11',days:Math.round(n(v?.days,9,1,31)),postEvery:Math.round(n(v?.postEvery,3,1,14)),wallSpeed:n(v?.wallSpeed,1,.3,2),videoLimit:Math.round(n(v?.videoLimit,4,1,8))}}
export function packDefault(id:ReferencePackId):ScriptContent{
 const d={refsearchtrio:['多种角度，寻找资料',['新闻资料','案例截图','流程素材'],'','资料与关键词均可替换'],refgalleryfocus:['从资料中，选出重点',[],'','滑动浏览 · 聚焦一张'],refnewsmarkers:['这条新闻，重点看这里',['关键变化','相关影响','接下来怎么做'],'','示例资料 · 请替换为本次新闻'],refscreenblend:['边讲，边展示',[],'','录屏向上滑动，人物在右侧融合'],refangleflip:['Skill，是什么？',[],'','从问题，到答案'],refupwall:['更多模板，更多可能',[],'',''],refthreetickets:['三件事，这一期讲透',['踩过的坑','磨出的工作流','未来方向的判断'],'',''],refassistantquad:['任何助手，都能用',['ChatGPT','Claude','Google Gemini','Cursor'],'','选择合适的助手，开始创作'],refcalendarfill:['把更新做成日常',[],'','按自己的节奏，持续发布'],refsplittrain:['时代列车',['传统从业者','Vibe Coding · 普通人'],'前车之鉴','不同路线，不同的前进方式']}[id]
 return{title:d[0] as string,items:d[1] as string[],value:d[2] as string,note:d[3] as string,placement:'bottom',referencePack:packSettings(id==='refsplittrain'?{accent:'#DDBA38'}:['refsearchtrio','refgalleryfocus','refnewsmarkers','refscreenblend'].includes(id)?{accent:'#18BF63',portrait:id==='refscreenblend'?portraitPlaceholder('presenter'):'',personMedia:id==='refscreenblend'?{url:portraitPlaceholder('presenter'),type:'image'}:undefined}:{})}
}
const local=(s:unknown)=>typeof s==='string'&&(s===''||/^\/(?:__studio\/media\/)/.test(s)||/^data:image\/svg\+xml(?:[;,])/.test(s))
export function validateReferencePack(v:unknown){
 if(v===undefined)return
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('参考动效参数无效')
 const o=v as ReferencePackOptions
 for(const[k,a,b]of [['focusIndex',0,11],['focusAt',1,10],['tilt',-18,18],['scroll',0,2]] as const)if(o[k]!==undefined&&(typeof o[k]!=='number'||!Number.isFinite(o[k])||o[k]<a||o[k]>b))throw Error('新参考参数超出范围：'+k)
 if(o.marks!==undefined&&(!Array.isArray(o.marks)||o.marks.length>6||o.marks.some(m=>!m||![m.x,m.y,m.width,m.height].every(Number.isFinite)||m.x<0||m.x>1||m.y<0||m.y>1||m.width<=0||m.width>1||m.height<=0||m.height>.1)))throw Error('新闻标注位置无效')
 if(o.media?.some(m=>m&&['width','height'].some(k=>{const n=m[k as 'width'|'height'];return n!==undefined&&(!Number.isFinite(n)||n<1||n>32768)})))throw Error('参考素材尺寸无效')
 if(o.personMedia!==undefined&&(!o.personMedia||!local(o.personMedia.url)||!['image','video'].includes(o.personMedia.type)||o.personMedia.duration!==undefined&&(!Number.isFinite(o.personMedia.duration)||o.personMedia.duration<=0||o.personMedia.duration>3600)))throw Error('人物图片或视频无效')
 if(o.background!==undefined&&!['reference','transparent'].includes(o.background))throw Error('参考动效背景无效')
 if(o.accent!==undefined&&!/^#[0-9a-f]{6}$/i.test(o.accent))throw Error('参考动效颜色无效')
 for(const[k,a,b]of [['float',0,2],['flipAt',1.8,5],['flipStep',.35,1],['days',1,31],['postEvery',1,14],['wallSpeed',.3,2],['videoLimit',1,8]] as const)if(o[k]!==undefined&&(typeof o[k]!=='number'||!Number.isFinite(o[k])||o[k]<a||o[k]>b))throw Error('参考动效节奏超出范围：'+k)
 if(o.letters!==undefined&&(!Array.isArray(o.letters)||o.letters.length<1||o.letters.length>8||o.letters.some(s=>typeof s!=='string'||s.length>8)))throw Error('翻牌内容须为1至8张，每张不超过8字')
 if(o.month!==undefined&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.month))throw Error('日历月份无效')
 if(o.portrait!==undefined&&!local(o.portrait))throw Error('人物素材须上传到工作台')
 if(o.media!==undefined&&(!Array.isArray(o.media)||o.media.length>12||o.media.some(m=>!m||!local(m.url)||!['image','video'].includes(m.type)||m.duration!==undefined&&(!Number.isFinite(m.duration)||m.duration<=0||m.duration>3600)||m.poster!==undefined&&(typeof m.poster!=='string'||m.poster.length>2e6||m.poster!==''&&!/^data:image\/(jpeg|png);base64,/.test(m.poster)))))throw Error('参考动效图片或视频参数无效')
}
