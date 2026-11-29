/** Project-scoped timing and typography for the 2026-10-19 tool tutorial.
 * All values are timeline seconds. No wall clocks, random values or CSS playback. */
export const toolPalette = {paper:'#f5f2eb', ink:'#252a27', green:'#17533e', muted:'#758076', line:'#d1d7cc', pale:'#e4eade', copper:'#a7744d', white:'#fffefa'} as const
export const toolModes = [['keyword','口播重点词'],['phone','需求输入'],['follow','一句一句跟练'],['three','三句话'],['brief','任务交代'],['search','搜索与任务'],['workflow','业务流程'],['comment','评论模板'],['diagnosis','三十分钟诊断'],['result','工具可用'],['aistart','打开 AI 跟着操作'],['watch','观看演示与反馈'],['stuck','自己上手的疑问'],['imagepack','素材过程包装']] as const
export type ToolMode = typeof toolModes[number][0]
export const toolClamp = (value:number)=>Math.max(0,Math.min(1,value))
export const toolEase = (value:number)=>{const p=toolClamp(value); return p*p*(3-2*p)}
export const toolEnter = (time:number, delay=0, span=.28)=>toolEase((time-delay)/span)
export function toolColor(from:string,to:string,amount:number){
 const p=toolClamp(amount),rgb=(hex:string)=>[1,3,5].map(i=>Number.parseInt(hex.slice(i,i+2),16))
 const a=rgb(from),b=rgb(to)
 return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*p)).join(',')})`
}
export const toolEnvelope = (time:number,duration:number)=>time<0||time>=duration?0:Math.min(toolEnter(time),toolEase((duration-time)/.28))
export const toolFocus = (time:number,delay:number)=>{
 const p=time-delay
 return p<0||p>=.8?0:Math.min(toolEase(p/.16),toolEase((.8-p)/.24))
}
export type ToolTimedItem = {label:string;delay:number}
export function toolItem(raw:string,index=0):ToolTimedItem{
 const [label,time]=raw.split('|'), delay=time===undefined?.25+index*.45:Number(time)
 return {label,delay:Number.isFinite(delay)&&delay>=0?delay:0}
}
export function toolZone(note:string){return note==='top'?{y:130,height:640}:note==='overlay'?{y:1280,height:280}:{y:1040,height:590}}
export const toolPackingModes=new Set(['aistart','watch','stuck','imagepack'])
/** Coordinates shared with external full-resolution image layers. Header and
 * feedback never cover the supplied PNG's text. Bottom safe limit is y1690. */
export function toolPackZone(note:string){
 const y=note==='top'?0:960
 return {y,header:{x:100,y:48,width:880,height:70},body:{x:110,y:160,width:860,height:470},footer:{x:100,y:650,width:880,height:80}}
}
export const toolPortraitPack=(title:string)=>/^收获\s*0?1/.test(title)
export const toolFlowPack=(title:string)=>/业务|流程/.test(title)
export function toolLogoGrid(){return Array.from({length:5},(_,index)=>({x:index%2?886:754,y:180+Math.floor(index/2)*138,width:100,height:100,delay:index*.08}))}
export const toolShowcaseEnabled=(c:{value:string;note:string;motion?:number})=>c.value==='comment'&&c.note==='overlay'&&(c.motion??1)>=2
export function toolKeywordSemantic(title:string){
 if(/第三样/.test(title))return {icon:'file',action:'connect'} as const
 if(/3句|三句|3样|三样|收获/.test(title))return {icon:'document',action:'three'} as const
 if(/踩|坑/.test(title))return {icon:'idea',action:'warning'} as const
 if(/需求/.test(title))return {icon:'idea',action:'message'} as const
 if(/教学|演示/.test(title))return {icon:'video',action:'click'} as const
 if(/搭建|工具/.test(title))return {icon:'html',action:'build'} as const
 if(/业务|生意/.test(title))return {icon:'arrow',action:'workflow'} as const
 if(/完整|做完/.test(title))return {icon:'arrow',action:'check'} as const
 if(/名额|免费|开放/.test(title))return {icon:'file',action:'open'} as const
 return {icon:'idea',action:'connect'} as const
}
export function toolKeywordAccentEnabled(c:{value:string;note:string;motion?:number}){return c.value==='keyword'&&c.note==='overlay'&&(c.motion??1)>=2}
export function toolPackAction(title:string){
 return /不对|指出|问题|缺/.test(title)?'target':/验证|检查/.test(title)?'verify':/模板|置顶|复制/.test(title)?'copy':'steps'
}
export const toolPackEnvelope=(time:number,duration:number,holdEnd=false)=>time<0||time>=duration?0:holdEnd?toolEnter(time):toolEnvelope(time,duration)
export const toolClick=(time:number,delay:number)=>{const d=time-delay;return d<0||d>.42?0:Math.sin(Math.PI*d/.42)}
export function toolTextSize(text:string,max=58,width=900){return Math.min(max,width/Math.max(1,Array.from(text).length))}
/** Exact substring matching preserves the sentence rather than substituting a new claim. */
export function toolSegments(text:string,items:ToolTimedItem[]){
 const result:{text:string;index:number}[]=[]
 let cursor=0
 while(cursor<text.length){
  const matches=items.flatMap((item,index)=>{const at=item.label?text.indexOf(item.label,cursor):-1;return at<0?[]:[{at,index,label:item.label}]}).sort((a,b)=>a.at-b.at||b.label.length-a.label.length)
  const hit=matches[0]
  if(!hit){result.push({text:text.slice(cursor),index:-1});break}
  if(hit.at>cursor)result.push({text:text.slice(cursor,hit.at),index:-1})
  result.push({text:hit.label,index:hit.index});cursor=hit.at+hit.label.length
 }
 return result
}
/** Later lines must not reveal the next spoken emphasis ahead of the source. */
export function toolRowReveal(text:string,row:number,time:number,items:ToolTimedItem[]){
 const matched=items.filter(item=>item.label&&text.includes(item.label))
 if(row===0||!matched.length)return {visible:true,opacity:1}
 const delay=Math.min(...matched.map(item=>item.delay))
 return {visible:time>=delay,opacity:toolEnter(time,delay,.16)}
}
/** Called only for treatment=tool, leaving every existing project unchanged. */
export function validateToolContent(c:{title:string;items:string[];value:string;note:string},duration:number):string|undefined{
 if(!toolModes.some(([id])=>id===c.value))return '请选择有效的工具教程动效模式。'
 if(!['top','bottom','overlay'].includes(c.note))return '工具教程内容区应为 top、bottom 或 overlay。'
 if(c.note==='overlay'&&c.value!=='keyword'&&c.value!=='comment')return '完整人物画面仅支持简短重点词或单句评论提示。'
 const lines=c.title.split('|')
 if(lines.length>2||lines.some(line=>line.length>22))return '工具教程标题最多两行，每行最多 22 字。'
 const items=c.items.map(toolItem)
 if(c.items.some(raw=>{const bits=raw.split('|');return bits.length>2||(bits[1]!==undefined&&(!Number.isFinite(Number(bits[1]))||Number(bits[1])<0||Number(bits[1])>=duration))}))return '要点时序必须为 文案|相对秒数，且位于当前卡片内。'
 if(items.some(item=>!item.label.trim()||item.label.length>18))return '工具教程要点应为 1–18 字的短语。'
 if(toolPackingModes.has(c.value)){
  if(lines.length!==1||!c.title.trim()||c.title.length>16)return '素材包装标题应为单行 1–16 字。'
  if(!items.length||items.length>3||items.some(item=>item.label.length>12))return '素材包装需要 1–3 个不超过 12 字的短动作标签。'
  if(c.value!=='imagepack'&&items.length>(c.value==='watch'?2:1))return '此操作包装的辅助气泡数量过多。'
 }
 const counts:Record<string,number>={follow:2,three:3,brief:3,workflow:4}
 if(counts[c.value]!==undefined&&items.length!==counts[c.value])return `此工具教程模式需要 ${counts[c.value]} 个要点。`
 if(c.value==='keyword'&&(!c.title.trim()||items.some(item=>!c.title.includes(item.label))))return '重点词必须确实出现在标题原句中。'
 if((c.value==='comment'||c.value==='phone'||c.value==='result')&&!c.title.trim())return '此工具教程模式需要简短文案。'
 return undefined
}
