import type {SubtitleCue} from './arrangement.ts'

export const triggerActions=[['glow','发光'],['color','变色'],['pulse','脉冲强调'],['focus','聚焦并弱化同组其他元素']] as const
export type TriggerAction=typeof triggerActions[number][0]
/** Times are absolute seconds on the current video's timeline, not offsets within a card. */
export type KeywordTrigger={id:string;keyword:string;target:string;start:number;end:number;action:TriggerAction;color:string;strength:number;enabled:boolean;confirmed:boolean;timing:'manual'|'sentence'|'word';cueId?:string;cueText?:string;cueStart?:number;cueEnd?:number;videoName?:string}
export type TriggerBounds={start:number;end:number}
export type KeywordMatch={start:number;end:number;timing:'sentence'|'word';cueId?:string;cueText?:string;cueStart?:number;cueEnd?:number;label:string}
export type WordTime={text:string;start:number;end:number}
const norm=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'')
export function validateKeywordTriggers(input:unknown,bounds?:TriggerBounds,options:{confirmed?:boolean;cues?:SubtitleCue[];videoName?:string}={}):KeywordTrigger[]{
 if(input===undefined)return []
 if(!Array.isArray(input)||input.length>80)throw Error('每张卡片最多 80 个关键词触发')
 const ids=new Set<string>()
 for(const t of input as KeywordTrigger[]){
  if(!t||typeof t.id!=='string'||!t.id||t.id.length>100||ids.has(t.id)||typeof t.keyword!=='string'||!t.keyword.trim()||t.keyword.length>80||typeof t.target!=='string'||!/^[\w.:-]{1,100}$/.test(t.target))throw Error('关键词触发的编号、关键词或目标元素无效')
  if(!Number.isFinite(t.start)||!Number.isFinite(t.end)||t.start<0||t.end<=t.start||t.end>86400||!triggerActions.some(([id])=>id===t.action)||!/^#[\da-f]{6}$/i.test(t.color)||!Number.isFinite(t.strength)||t.strength<.5||t.strength>2||typeof t.enabled!=='boolean'||typeof t.confirmed!=='boolean'||!['manual','sentence','word'].includes(t.timing))throw Error('关键词触发的时间、动作、颜色或状态无效')
  if(t.cueId!==undefined&&(typeof t.cueId!=='string'||t.cueId.length>100)||t.cueText!==undefined&&(typeof t.cueText!=='string'||t.cueText.length>10000)||t.videoName!==undefined&&(typeof t.videoName!=='string'||t.videoName.length>500)||[t.cueStart,t.cueEnd].some(n=>n!==undefined&&!Number.isFinite(n)))throw Error('关键词触发的来源记录无效')
  ids.add(t.id)
  if(!t.enabled)continue
  if(bounds&&(t.start<bounds.start-.001||t.end>bounds.end+.001))throw Error(`关键词「${t.keyword}」超出卡片出现时间，请调整或禁用`)
  if(options.confirmed&&!t.confirmed)throw Error(`关键词「${t.keyword}」尚未听音核对，请在关键词联动中确认或禁用`)
  if(options.videoName!==undefined&&t.videoName!==undefined&&t.videoName!==options.videoName)throw Error(`关键词「${t.keyword}」属于其他口播，请重新定位`)
  if(options.cues&&t.cueId){
   const cue=options.cues.find(c=>c.id===t.cueId)
   if(!cue||t.cueText!==undefined&&cue.text!==t.cueText||t.cueStart!==undefined&&Math.abs(cue.start-t.cueStart)>.001||t.cueEnd!==undefined&&Math.abs(cue.end-t.cueEnd)>.001)throw Error(`关键词「${t.keyword}」的字幕已改变，请重新定位并核对`)
  }
 }
 return input as KeywordTrigger[]
}
export function triggerEnvelope(t:Pick<KeywordTrigger,'start'|'end'|'enabled'>,time:number){
 if(!t.enabled||time<t.start||time>=t.end-1e-9)return 0
 const span=t.end-t.start,edge=Math.min(.12,span/3),p=Math.max(0,Math.min(1,(time-t.start)/edge,(t.end-time)/edge))
 return p*p*(3-2*p)
}
export function matchSentenceKeyword(keyword:string,cues:SubtitleCue[],bounds:TriggerBounds):KeywordMatch[]{
 const word=norm(keyword);if(!word)return []
 return cues.filter(c=>c.end>bounds.start&&c.start<bounds.end&&norm(c.text).includes(word)).map(c=>({start:Math.max(bounds.start,c.start),end:Math.min(bounds.end,c.end),timing:'sentence',cueId:c.id,cueText:c.text,cueStart:c.start,cueEnd:c.end,label:`整句定位 · ${c.text}`}))
}
export function readWordTimes(input:unknown,videoName?:string):WordTime[]{
 const data=input as {video?:{name?:string};words?:unknown[];segments?:{words?:unknown[]}[]}
 if(!data||typeof data!=='object')throw Error('请选择含 words 或 segments[].words 的逐词时间 JSON')
 if(data.video?.name&&videoName&&data.video.name!==videoName)throw Error('逐词时间文件标注的视频名称与当前口播不一致')
 const words=data.words??data.segments?.flatMap(s=>s.words??[])
 if(!Array.isArray(words)||!words.length||words.length>50000)throw Error('逐词时间数据需要 1–50000 个有效词条')
 let previous=-Infinity
 return words.map(w=>{
  const v=w as {text?:string;word?:string;start:number;end:number},text=v?.text??v?.word
  if(typeof text!=='string'||!norm(text)||text.length>200||!Number.isFinite(v.start)||!Number.isFinite(v.end)||v.start<0||v.end<=v.start||v.end>86400||v.start<previous)throw Error('逐词时间的文字或时间无效，请检查排序与起止值')
  previous=v.start;return {text,start:v.start,end:v.end}
 })
}
export function matchWordKeyword(keyword:string,words:WordTime[],bounds:TriggerBounds):KeywordMatch[]{
 const word=norm(keyword);if(!word)return []
 let text='';const spans:{from:number;to:number;word:WordTime}[]=[]
 for(const w of words){if(w.end<=bounds.start||w.start>=bounds.end)continue;const s=norm(w.text);spans.push({from:text.length,to:text.length+s.length,word:w});text+=s}
 const result:KeywordMatch[]=[],seen=new Set<string>()
 for(let from=text.indexOf(word);from>=0;from=text.indexOf(word,from+1)){
  const first=spans.find(s=>s.to>from),last=spans.find(s=>s.to>=from+word.length)
  if(!first||!last||first.word.start<bounds.start||last.word.end>bounds.end)continue
  const covered=spans.filter(s=>s.to>from&&s.from<from+word.length)
  if(covered.some((s,i)=>i>0&&s.word.start-covered[i-1].word.end>.65))continue // Do not combine words across an unrelated pause.
  const key=`${first.word.start}/${last.word.end}`;if(seen.has(key))continue;seen.add(key)
  result.push({start:first.word.start,end:last.word.end,timing:'word',label:'导入逐词时码 · 仍需结合原声核对'})
  if(result.length>=200)break
 }
 return result
}
export function keywordExportCheck(layers:{visible?:boolean;start?:number;end?:number;script?:{triggers?:KeywordTrigger[]}}[],duration:number,cues:SubtitleCue[]=[],videoName?:string){
 for(const layer of layers){
  validateKeywordTriggers(layer.script?.triggers)
  if(layer.visible===false)continue
  validateKeywordTriggers(layer.script?.triggers,{start:layer.start??0,end:Math.min(layer.end??duration,duration)},{confirmed:true,cues,videoName})
 }
}
export function pendingKeywordLayer<T extends {script?:{triggers?:KeywordTrigger[]}}>(layer:T):T{
 return layer.script?.triggers?.length?{...layer,script:{...layer.script,triggers:layer.script.triggers.map(t=>({...t,confirmed:false}))}}:layer
}
