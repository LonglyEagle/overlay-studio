import {useCallback,useEffect,useState} from 'react'
import {isVideoUrl} from './templatePreview'

type LibraryEntry={slug:string;version:string;kind?:'video-template'|'ppt-reference';name:string;description:string;tags:string[];videoType:string|null;duration:number|null;mediaBytes:number;mediaCount?:number;externalMedia?:number;installed:boolean;installedVersion:string|null;latest?:boolean;templateConflict?:boolean;coverUrl:string|null;previewUrl:string|null;broken:string|null}
type LibraryScene={key:string;name:string;action:string;previewUrl:string;posterUrl:string}
type LibraryDetail={entry:{kind?:string;media?:unknown[];runtimeAssets?:string[]};record:{name?:string;description?:string;coverUrl?:string;previewUrl?:string;scenes?:LibraryScene[];rules?:string[];palette?:string[];limitations?:string}}
const kindLabel=(entry:LibraryEntry)=>entry.kind==='ppt-reference'?'PPT 参考模板':'口播视频模板'
const formatBytes=(value:number)=>{if(!value)return '—';const units=['B','KB','MB','GB'];let size=value,unit=0;while(size>=1024&&unit<units.length-1){size/=1024;unit++}return `${size>=10||unit===0?Math.round(size):size.toFixed(1)}${units[unit]}`}
async function request<T>(path:string,body?:unknown):Promise<T>{const response=await fetch(`/__studio/library${path}`,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:undefined),data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||'通用模板库操作失败');return data as T}

export function LibraryGallery({onInstalled}:{onInstalled?:()=>void}){
 const [entries,setEntries]=useState<LibraryEntry[]>([]),[available,setAvailable]=useState(true),[remote,setRemote]=useState<string|null>(null),[error,setError]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(''),[detail,setDetail]=useState<LibraryDetail|null>(null),[detailSlug,setDetailSlug]=useState<{slug:string;version:string}|null>(null),[scene,setScene]=useState(0),[filmMode,setFilmMode]=useState(true),[replace,setReplace]=useState(false)
 const refresh=useCallback(async()=>{const data=await request<{available:boolean;remote?:string|null;entries:LibraryEntry[]}>('');setAvailable(data.available);setRemote(data.remote??null);setEntries(data.entries);return data.entries},[])
 useEffect(()=>{void refresh().catch(e=>setError((e as Error).message))},[refresh])
 const open=async(entry:LibraryEntry)=>{setError('');setScene(0);setFilmMode(true);setReplace(false);setDetailSlug({slug:entry.slug,version:entry.version});try{setDetail(await request<LibraryDetail>(`/entry?slug=${encodeURIComponent(entry.slug)}&version=${encodeURIComponent(entry.version)}`))}catch(e){setDetail(null);setError((e as Error).message)}}
 const run=async(key:string,action:()=>Promise<string>)=>{setBusy(key);setError('');setStatus('');try{const message=await action();setStatus(message);await refresh();onInstalled?.()}catch(e){setError((e as Error).message)}finally{setBusy('')}}
 const install=(entry:LibraryEntry,replaceTemplate=false)=>run(`${entry.slug}@${entry.version}`,async()=>{const result=await request<{media:number;upgradedFrom?:string;removed?:{template:boolean;media:string[]}}>('/install',{slug:entry.slug,version:entry.version,replaceTemplate});const upgraded=result.upgradedFrom?`，已从 ${result.upgradedFrom} 升级并清理旧版素材 ${result.removed?.media.length??0} 个`:'';return `已安装「${entry.name}」：模板 1 份、素材 ${result.media} 个${upgraded}，可在口播动效或 PPT 动效里直接使用。`})
 const sync=()=>run('refresh',async()=>{const result=await request<{entries:{id:string;entryVersion:string}[]}>('/refresh',{});return `已从远程库刷新：${result.entries.length} 个条目。`})
 const remove=(entry:LibraryEntry)=>run(entry.slug,async()=>{const result=await request<{template:boolean;media:string[]}>('/remove',{slug:entry.slug});return `已移除「${entry.name}」：模板${result.template?'已删除':'保留（内容已改动）'}，素材 ${result.media.length} 个已删除。`})
 const current=detailSlug?entries.find(item=>item.slug===detailSlug.slug&&item.version===detailSlug.version):null
 const scenes=detail?.record.scenes??[]
 const activeScene=scenes[scene]
 const filmUrl=[detail?.record.previewUrl,current?.previewUrl].find(isVideoUrl)??null
 const playlist=!filmUrl&&scenes.length>1
 const videoSrc=[filmMode?(filmUrl??activeScene?.previewUrl):(activeScene?.previewUrl??filmUrl),current?.previewUrl].find(isVideoUrl)??null
 const posterSrc=filmMode&&filmUrl?(detail?.record.coverUrl??current?.coverUrl??undefined):(activeScene?.posterUrl??detail?.record.coverUrl??current?.coverUrl??undefined)
 return <div className="overlay-library-gallery">
  <p className="gallery-intro">先看示例视频，再决定是否安装到本机。安装只写本机数据目录，可随时移除；未安装的模板不会占用本机空间。</p>
  {remote&&<div className="library-source-bar"><small>远程库：{remote}</small><button type="button" disabled={busy==='refresh'} onClick={()=>void sync()}>{busy==='refresh'?'刷新中…':'刷新库'}</button></div>}
  {status&&<p className="video-template-status" role="status">{status}</p>}
  {error&&<p className="video-template-error" role="alert">{error}</p>}
  {!available&&<p>本机还没有通用模板库目录。</p>}
  <div className="visual-template-grid">{entries.map(entry=><article className="visual-template-card" key={`${entry.slug}@${entry.version}`}>
   <button type="button" className="visual-template-cover" aria-label={`预览 ${entry.name}`} onClick={()=>void open(entry)}>
    {entry.coverUrl?<img src={entry.coverUrl} alt={`${entry.name} 示例封面`} onError={e=>{e.currentTarget.style.visibility='hidden'}}/>:<div className="template-cover-fallback"><b>{entry.name}</b><small>点击查看示例</small></div>}
    <span>▶ 示例预览</span>
   </button>
   <div className="visual-template-info">
    <div className="template-card-name"><b>{entry.name}</b>{entry.installed&&<em>已安装</em>}{!entry.installed&&entry.installedVersion&&entry.latest!==false&&<em>有更新 {entry.installedVersion} → {entry.version}</em>}{entry.latest===false&&<em>旧版本</em>}</div>
    <small>{kindLabel(entry)} · {entry.version} · 素材 {entry.mediaCount??0} 个 / {formatBytes(entry.mediaBytes)}{entry.externalMedia?` · ${entry.externalMedia} 个需联网下载`:''}{!entry.installed&&entry.templateConflict?' · 本机已有同名模板':''}</small>
    <p>{entry.description||'通用模板，套用后按新文案替换素材与字幕。'}</p>
    <div>
     <button type="button" onClick={()=>void open(entry)}>查看示例</button>
     {entry.installed
      ?<button type="button" disabled={busy===entry.slug} onClick={()=>void remove(entry)}>{busy===entry.slug?'处理中…':'移除'}</button>
      :entry.templateConflict
       ?<button type="button" className="template-use-primary" disabled={Boolean(entry.broken)} title={entry.broken??undefined} onClick={()=>void open(entry)}>{entry.broken?'条目损坏':'查看并安装'}</button>
       :<button type="button" className="template-use-primary" disabled={busy===`${entry.slug}@${entry.version}`||Boolean(entry.broken)} title={entry.broken??undefined} onClick={()=>void install(entry)}>{entry.broken?'条目损坏':busy===`${entry.slug}@${entry.version}`?'安装中…':entry.latest===false?`安装旧版本 ${entry.version}`:entry.installedVersion?`更新到 ${entry.version}`:'安装到本机'}</button>}
    </div>
   </div>
  </article>)}</div>
  {available&&!entries.length&&<p>库里还没有条目。</p>}
  {detailSlug&&<div className="video-template-modal template-preview-modal" onClick={()=>{setDetail(null);setDetailSlug(null)}}><section role="dialog" aria-modal="true" aria-label={`通用模板预览 ${current?.name??''}`} onClick={e=>e.stopPropagation()}>
   <header><div><h2>{current?.name??detailSlug.slug}</h2><small>{current?`${kindLabel(current)} · ${current.version} · 素材 ${formatBytes(current.mediaBytes)}`:''}</small></div><button type="button" aria-label="关闭通用模板预览" onClick={()=>{setDetail(null);setDetailSlug(null)}}>关闭</button></header>
   {videoSrc?<video key={videoSrc} src={videoSrc} poster={posterSrc} controls autoPlay={filmMode} muted={filmMode} playsInline preload="metadata" onEnded={filmMode&&playlist?()=>setScene(i=>Math.min(i+1,scenes.length-1)):undefined} style={{display:'block',width:'100%',maxHeight:'52vh',background:'#101019',borderRadius:12}}/>:<p>这个条目没有示例视频。</p>}
   {(Boolean(filmUrl)||scenes.length>1)&&<div className="template-mode-switch" role="group" aria-label="预览方式"><button type="button" aria-pressed={filmMode} onClick={()=>setFilmMode(true)}>整片</button><button type="button" aria-pressed={!filmMode} onClick={()=>setFilmMode(false)}>单个动效</button></div>}
   {scenes.length>1&&<label className="library-scene-select">{filmMode&&playlist?`整片 · 段落 ${scene+1}/${scenes.length}`:'动画段落'} <select value={scene} onChange={e=>setScene(Number(e.target.value))}>{scenes.map((item,index)=><option key={item.key??index} value={index}>{index+1}. {item.name}</option>)}</select></label>}
   {activeScene?.action&&<p>{activeScene.action}</p>}
   <p>{detail?.record.description??current?.description}</p>
   {detail?.record.limitations&&<small>{detail.record.limitations}</small>}
   {detail?.record.rules?.length?<details><summary>制作规则</summary><ul>{detail.record.rules.map((rule,index)=><li key={index}>{rule}</li>)}</ul></details>:null}
   {current&&!current.installed&&current.templateConflict&&<label className="smart-template-option"><input type="checkbox" checked={replace} onChange={e=>setReplace(e.target.checked)}/>覆盖本机同名模板<small>只覆盖这份模板记录；素材冲突仍会拒绝安装。</small></label>}
   {current&&<div className="library-detail-actions">{current.installed
    ?<button type="button" disabled={busy===current.slug} onClick={()=>void remove(current)}>{busy===current.slug?'处理中…':'从本机移除'}</button>
    :<button type="button" className="template-use-primary" disabled={busy===`${current.slug}@${current.version}`||Boolean(current.broken)||(Boolean(current.templateConflict)&&!replace)} onClick={()=>void install(current,replace)}>{busy===`${current.slug}@${current.version}`?'安装中…':current.templateConflict?'覆盖并安装':'安装到本机'}</button>}
   </div>}
   {error&&<p role="alert">{error}</p>}
  </section></div>}
 </div>
}
