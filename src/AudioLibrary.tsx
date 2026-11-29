import {useRef,useState} from 'react'
import {uploadLocalMedia} from './layoutTimeline'
import type {AudioClip} from './trackModel'
import {ReferenceSoundLibrary} from './ReferenceSoundLibrary'

export function AudioLibrary({clips,onChange,duration,time}:{clips:AudioClip[];onChange:(fn:(clips:AudioClip[])=>AudioClip[])=>void;duration:number;time:number}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[open,setOpen]=useState(false),[tab,setTab]=useState<'library'|'music'|'used'>('library'),[expanded,setExpanded]=useState(''),[query,setQuery]=useState('')
 const input=useRef<HTMLInputElement>(null),track=useRef<'music'|'sfx'>('music')
 const update=(id:string,patch:Partial<AudioClip>)=>onChange(all=>all.map(c=>c.id===id?{...c,...patch}:c))
 const importFile=async(file:File)=>{
  setBusy(true);setError('')
  const url=URL.createObjectURL(file),audio=new Audio()
  try{
   const seconds=await new Promise<number>((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('读取音频超时，请换用 MP3、M4A 或 WAV。')),15000)
    audio.onloadedmetadata=()=>{clearTimeout(timer);Number.isFinite(audio.duration)&&audio.duration>0?resolve(audio.duration):reject(Error('无法读取音频时长'))}
    audio.onerror=()=>{clearTimeout(timer);reject(Error('音频无法解码，请换用 MP3、M4A 或 WAV。'))};audio.src=url
   })
   const kind=track.current,mimes:Record<string,string>={mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',flac:'audio/flac'}
   const mime=mimes[file.name.split('.').pop()?.toLowerCase()??'']??file.type
   const media=await uploadLocalMedia(new Blob([file],{type:mime}),file.name)
   const start=kind==='music'?0:Math.min(time,Math.max(0,duration-.05)),end=kind==='music'?duration:Math.min(duration,start+seconds)
   onChange(all=>[...all,{id:crypto.randomUUID(),mediaId:media.id,name:file.name,track:kind,start,end,offset:0,volume:kind==='music'?.12:.3,loop:kind==='music',fadeIn:kind==='music'?.8:0,fadeOut:kind==='music'?1.5:0}])
  }catch(e){setError((e as Error).message)}finally{audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);setBusy(false)}
 }
 const used=clips.filter(c=>c.name.toLowerCase().includes(query.toLowerCase())&&(tab!=='music'||c.track==='music'))
 return <details className="settings-section audio-library compact-audio-library" aria-label="音乐与音效" onToggle={e=>setOpen(e.currentTarget.open)}><summary>音乐与音效 <small>音效库 / 背景音乐 / 已用 {clips.length}段 · {open?'点击收起':'点击展开'}</small></summary>
 {open&&<div className="audio-library-body"><div className="audio-library-tabs" role="tablist" aria-label="音频管理"><button type="button" role="tab" aria-selected={tab==='library'} onClick={()=>setTab('library')}>音效库</button><button type="button" role="tab" aria-selected={tab==='music'} onClick={()=>setTab('music')}>背景音乐</button><button type="button" role="tab" aria-selected={tab==='used'} onClick={()=>setTab('used')}>已用音频（{clips.length}）</button></div>
 <input hidden ref={input} type="file" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg,.flac" onChange={e=>{const f=e.target.files?.[0];if(f)void importFile(f);e.target.value=''}}/>
 {tab==='library'?<ReferenceSoundLibrary clips={clips} onChange={onChange} duration={duration} time={time}/>:<><div className="audio-import-actions"><button type="button" className="editor-action editor-action--primary" disabled={busy||clips.length>=100} onClick={()=>{track.current='music';input.current?.click()}}>＋ 添加背景音乐</button>{tab==='used'&&<button type="button" className="editor-action" disabled={busy||clips.length>=100} onClick={()=>{track.current='sfx';input.current?.click()}}>＋ 导入音效</button>}</div><p className="editor-hint">{tab==='music'?'背景音乐默认低音量循环；点击下方条目调整。':'这是当前视频的音轨，点开一段再调整时间和音量。'}</p><input aria-label="搜索已用音频" className="used-audio-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="按名称查找当前音轨…"/>
 <div className="used-audio-list">{used.map(c=><article className="used-audio-row" key={c.id}><button type="button" aria-expanded={expanded===c.id} onClick={()=>setExpanded(id=>id===c.id?'':c.id)}><span>{c.track==='music'?'♫':'♪'}</span><b>{c.name}</b><small>{c.start.toFixed(1)}–{c.end.toFixed(1)}秒 · {Math.round(c.volume*100)}%</small><span>{expanded===c.id?'⌃':'⌄'}</span></button>{expanded===c.id&&<div className="used-audio-controls"><audio controls preload="none" src={`/__studio/media/${c.mediaId}`}/><small>试听原文件；实际混音请用工作台播放。</small><label className="audio-volume">音量 {Math.round(c.volume*100)}%<input aria-label={`${c.name} 音量`} type="range" min="0" max="1" step=".01" value={c.volume} onChange={e=>update(c.id,{volume:Number(e.target.value)})}/></label><div className="used-audio-numbers">{(['start','end','offset','fadeIn','fadeOut'] as const).map(k=><label key={k}>{{start:'开始',end:'结束',offset:'素材起点',fadeIn:'淡入',fadeOut:'淡出'}[k]}（秒）<input type="number" min="0" max={k==='start'||k==='end'?duration:k==='offset'?undefined:30} step=".1" value={c[k]??0} onChange={e=>{const n=Number(e.target.value);if(!Number.isFinite(n)||n<0)return;if(k==='start'&&n>=c.end||k==='end'&&(n<=c.start||n>duration)||((k==='fadeIn'||k==='fadeOut')&&n>30))return;update(c.id,{[k]:n})}}/></label>)}</div><label><input type="checkbox" checked={c.loop!==false} onChange={e=>update(c.id,{loop:e.target.checked})}/>循环补足片段</label><button type="button" className="editor-action audio-remove" onClick={()=>onChange(all=>all.filter(x=>x.id!==c.id))}>移除这段音频</button></div>}</article>)}</div>{!used.length&&<p className="editor-hint">{query?'没有匹配的音轨。':tab==='music'?'还没有添加背景音乐。':'当前没有音轨，可以从音效库加入。'}</p>}</>}
 {busy&&<p role="status">正在读取并保存音频…</p>}{error&&<p role="alert">{error}</p>}</div>}</details>
}
