import {useEffect,useState} from 'react'
import type {SubtitleCue} from './arrangement'
import {matchSentenceKeyword,matchWordKeyword,readWordTimes,triggerActions,validateKeywordTriggers,type KeywordMatch,type KeywordTrigger,type WordTime} from './keywordTriggers'

type Props={triggers?:KeywordTrigger[];targets:{key:string;label:string}[];selectedTarget?:string;start:number;end:number;time:number;cues:SubtitleCue[];videoName:string;onChange:(triggers:KeywordTrigger[])=>void;onSeek:(time:number)=>void}
const timingName={manual:'播放头 / 手动打点',sentence:'整句字幕定位（不是精确词时码）',word:'导入逐词时码（需听音核对）'}
export function KeywordTriggerEditor({triggers=[],targets,selectedTarget,start,end,time,cues,videoName,onChange,onSeek}:Props){
 const [keyword,setKeyword]=useState(''),[target,setTarget]=useState(selectedTarget??''),[action,setAction]=useState<KeywordTrigger['action']>('glow'),[color,setColor]=useState('#ffd166'),[matches,setMatches]=useState<KeywordMatch[]>([]),[words,setWords]=useState<WordTime[]>([]),[status,setStatus]=useState(''),[error,setError]=useState('')
 useEffect(()=>{if(selectedTarget)setTarget(selectedTarget)},[selectedTarget])
 useEffect(()=>{setWords([]);setMatches([]);setStatus('');setError('')},[videoName,cues])
 useEffect(()=>{setMatches([])},[start,end])
 const effectiveTarget=targets.some(t=>t.key===target)?target:(targets.find(t=>!['panel','graphic'].includes(t.key))?.key??targets[0]?.key??'')
 const update=(id:string,patch:Partial<KeywordTrigger>,reset=false)=>onChange(triggers.map(t=>t.id===id?{...t,...patch,...(reset?{confirmed:false}:{})}:t))
 const add=(match?:KeywordMatch)=>{
  if(!keyword.trim()||!effectiveTarget)return
  const at=match?.start??Math.round(Math.max(start,Math.min(end-.1,time))*1000)/1000,until=match?.end??Math.round(Math.min(end,at+.8)*1000)/1000
  if(until<=at){setError('卡片时间过短，请先延长卡片');return}
  onChange([...triggers,{id:crypto.randomUUID(),keyword:keyword.trim(),target:effectiveTarget,start:at,end:until,action,color,strength:1,enabled:true,confirmed:false,timing:match?.timing??'manual',videoName,...(match?.cueId?{cueId:match.cueId,cueText:match.cueText,cueStart:match.cueStart,cueEnd:match.cueEnd}:{})}])
  setStatus('已添加待核对触发。试听原声、调整起止时间后，再勾选确认。');setError('')
 }
 const locate=()=>{const found=words.length?matchWordKeyword(keyword,words,{start,end}):matchSentenceKeyword(keyword,cues,{start,end});setMatches(found);setStatus(found.length?`找到 ${found.length} 处，请选择对应的这一处；重复词不自动绑定。`:'当前卡片时间内没有匹配。可改关键词，或用播放头手动打点。');setError('')}
 return <details className="keyword-trigger-editor" open aria-label="关键词联动">
  <summary>关键词联动 · {triggers.length} 个触发</summary>
  <p>只影响当前卡片。时间为整条视频的秒数；可预览待核对结果，导出前需确认。定位后按播放试听，再用播放头取起止点。字幕定位不猜词内时间。</p>
  <label>口播关键词<input aria-label="口播关键词" value={keyword} maxLength={80} onChange={e=>{setKeyword(e.target.value);setMatches([])}} placeholder="例如：成本、千问、第一步"/></label>
  <label>响应元素<select aria-label="关键词响应元素" value={effectiveTarget} onChange={e=>{setTarget(e.target.value);setMatches([])}}>{targets.map(t=><option value={t.key} key={t.key}>{t.label} · {t.key}</option>)}</select></label>
  <label>响应动作<select aria-label="关键词响应动作" value={action} onChange={e=>setAction(e.target.value as KeywordTrigger['action'])}>{triggerActions.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
  <label>强调颜色<input type="color" aria-label="关键词强调颜色" value={color} onChange={e=>setColor(e.target.value)}/></label>
  <div className="kw-actions"><button type="button" disabled={!keyword.trim()||!effectiveTarget||triggers.length>=80} onClick={()=>add()}>用当前播放头添加</button><button type="button" disabled={!keyword.trim()} onClick={locate}>{words.length?'从逐词时码定位':'从字幕定位关键词'}</button></div>
  <label className="keyword-word-import">导入逐词时间 JSON<input hidden type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>5e6)throw Error('逐词文件请控制在 5MB 内');const data=readWordTimes(JSON.parse(await file.text()),videoName);setWords(data);setMatches([]);setError('');setStatus(`已读取 ${data.length} 个词条。只用于当前卡片定位，不改字幕；ASR 时码仍需核对。`)}catch(error){setError((error as Error).message)}}}/></label>
  {words.length>0&&<button type="button" onClick={()=>{setWords([]);setMatches([]);setStatus('已切回整句字幕定位')}}>切回字幕定位</button>}
  {status&&<p className="kw-status" role="status">{status}</p>}{error&&<p className="kw-error" role="alert">{error}</p>}
  <div className="kw-candidates">{matches.map((match,i)=><article key={`${match.start}-${i}`}><b>{match.start.toFixed(2)}–{match.end.toFixed(2)} 秒</b><small>{match.label}</small><div className="kw-actions"><button type="button" onClick={()=>onSeek(match.start)}>定位这一处</button><button type="button" disabled={triggers.length>=80||!effectiveTarget} onClick={()=>add(match)}>绑定这一处</button></div></article>)}</div>
  <div className="kw-records">{triggers.map((t,i)=>{
   let problem='';try{validateKeywordTriggers([t],{start,end},{cues,videoName});if(t.enabled&&!targets.some(p=>p.key===t.target))problem='目标元素不存在，请重新选择响应元素'}catch(e){problem=(e as Error).message}
   return <article key={t.id} data-trigger-id={t.id}><b>{i+1}. {t.keyword} · {t.confirmed?'已听音核对':'待核对'}</b><small>{timingName[t.timing]}</small>
    <label>关键词<input aria-label={`触发关键词 ${i+1}`} value={t.keyword} maxLength={80} onChange={e=>update(t.id,{keyword:e.target.value},true)}/></label>
    <label>对应元素<select aria-label={`触发元素 ${i+1}`} value={t.target} onChange={e=>update(t.id,{target:e.target.value},true)}>{!targets.some(p=>p.key===t.target)&&<option value={t.target}>未找到：{t.target}</option>}{targets.map(p=><option key={p.key} value={p.key}>{p.label} · {p.key}</option>)}</select></label>
    <label>动作<select aria-label={`触发动作 ${i+1}`} value={t.action} onChange={e=>update(t.id,{action:e.target.value as KeywordTrigger['action']})}>{triggerActions.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    <div className="kw-times"><label>开始秒<input aria-label={`触发开始秒 ${i+1}`} type="number" min={start} max={end} step="0.01" value={t.start} onChange={e=>update(t.id,{start:Number(e.target.value)},true)}/></label><label>结束秒<input aria-label={`触发结束秒 ${i+1}`} type="number" min={start} max={end} step="0.01" value={t.end} onChange={e=>update(t.id,{end:Number(e.target.value)},true)}/></label></div>
    <label>强调颜色<input aria-label={`触发颜色 ${i+1}`} type="color" value={t.color} onChange={e=>update(t.id,{color:e.target.value})}/></label>
    <label>力度 {Math.round(t.strength*100)}%<input aria-label={`触发力度 ${i+1}`} type="range" min="0.5" max="2" step="0.05" value={t.strength} onChange={e=>update(t.id,{strength:Number(e.target.value)})}/></label>
    <div className="kw-actions"><button type="button" onClick={()=>onSeek(Math.max(start,t.start-.25))}>定位到触发前</button><button type="button" onClick={()=>update(t.id,{start:Math.max(start,Math.min(end-.1,time)),timing:'manual',videoName,cueId:undefined,cueText:undefined,cueStart:undefined,cueEnd:undefined},true)}>开始取当前播放头</button></div>
    <button type="button" onClick={()=>update(t.id,{end:Math.min(end,Math.max(start+.01,time)),timing:'manual',videoName,cueId:undefined,cueText:undefined,cueStart:undefined,cueEnd:undefined},true)}>结束取当前播放头</button>
    {problem&&<p className="kw-error" role="alert">{problem}</p>}
    <label className="kw-check"><input type="checkbox" aria-label={`确认已听音核对 ${i+1}`} disabled={Boolean(problem)} checked={t.confirmed} onChange={e=>update(t.id,{confirmed:e.target.checked})}/>已听原声，并确认关键词时间和对应元素</label>
    <label className="kw-check"><input type="checkbox" aria-label={`启用触发 ${i+1}`} checked={t.enabled} onChange={e=>update(t.id,{enabled:e.target.checked})}/>启用此触发</label>
    <button type="button" onClick={()=>onChange(triggers.filter(item=>item.id!==t.id))}>删除触发 {i+1}</button>
   </article>
  })}</div>
 </details>
}
