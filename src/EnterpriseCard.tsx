import {useEffect,useRef} from 'react'
import type {CSSProperties, ReactNode} from 'react'
import type {ScriptContent, ScriptTemplate} from './arrangement'
import {enterpriseEase as ease, enterpriseProgress as progress, type EnterpriseAsset} from './enterpriseMotion'
import './enterprise.css'

type Props = {scene:ScriptTemplate;content:ScriptContent;elapsed:number;duration:number;native?:ReactNode}
const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
const appearance=(time:number,start:number,index=0):CSSProperties=>{
 const p=ease(time,start,.38)
 return {opacity:p,transform:`translate(${(1-p)*(index%2?24:-24)}px,${(1-p)*26}px) scale(${.94+.06*p})`}
}

const VIDEO_ASSET_URL=/\.(?:mp4|mov|m4v|webm)(?:[?#].*)?$/i
/** A declared media type wins; library asset paths carry their extension, studio media must declare it. */
const isVideoAsset=(asset:EnterpriseAsset)=>asset.mediaType==='video'||(asset.mediaType!=='image'&&VIDEO_ASSET_URL.test(asset.url))

/** Video assets follow the same seekable clock as the presenter clip, so preview and export agree. */
function AssetVideo({asset,time,className,style}:{asset:EnterpriseAsset;time:number;className?:string;style?:CSSProperties}){
 const ref=useRef<HTMLVideoElement>(null)
 useEffect(()=>{
  const video=ref.current
  if(!video)return
  const main=document.querySelector<HTMLVideoElement>('.presenter-window video')
  const at=Math.min(time,Math.max(0,(video.duration||60)-.04))
  if(Math.abs(video.currentTime-at)>.23)video.currentTime=at
  if(main&&!main.paused)void video.play().catch(()=>{});else video.pause()
 },[time,asset.url])
 return <video ref={ref} className={className} style={style} src={asset.url} muted playsInline preload="auto" data-render-time={Math.max(0,time)}/>
}

/** Original transparent PNGs stay intact: the crop is a deterministic viewport, not a rewritten bitmap. */
function AssetImage({asset,time}:{asset:EnterpriseAsset;time:number}){
 const c=asset.crop
 const style=c?{left:`${-c.x/c.width*100}%`,top:`${-c.y/c.height*100}%`,width:`${100/c.width}%`,height:`${100/c.height}%`}:undefined
 const media=isVideoAsset(asset)
  ?<AssetVideo asset={asset} time={time} className={c?undefined:'enterprise-image'} style={style}/>
  :<img className={c?undefined:'enterprise-image'} src={asset.url} alt="" draggable={false} style={style}/>
 if(!c)return media
 const ratio=4/3*c.width/c.height
 return <div className="enterprise-crop" style={{'--crop-aspect':ratio} as CSSProperties}>{media}</div>
}

function Check({draw,warning=false}:{draw:number;warning?:boolean}){
 return <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="9"/>{warning?<><path d="M20 11v12" pathLength="1" strokeDasharray={`${draw} 1`}/><circle cx="20" cy="29" r="1.8" fill="currentColor" opacity={draw}/></>:<path d="m12 20 6 6 12-13" pathLength="1" strokeDasharray={`${draw} 1`}/>}</svg>
}

/** A project-scoped editorial treatment; every visible state follows the shared seekable clock. */
export function EnterpriseCard({scene,content,elapsed,duration,native}:Props){
 const t=Math.max(0,elapsed),options=content.enterprise??{layout:'left',chapter:''},mode=content.value||'gallery'
 const assets=options.assets??[],beats=options.beats??[]
 const isNative=Boolean(native),isOverlay=options.layout==='overlay'
 const hero=!isNative&&(mode==='hero'||mode==='statement'||mode==='question')&&!assets.length
 const out=options.hold?1:1-progress(t,Math.max(0,duration-.22),.22)
 const foreStyle={opacity:out,transform:`translateY(${(1-out)*8}px)`}
 const activeAssets=assets.filter(a=>t>=a.start)
 const integratedTitle=isNative&&(['thinkcloud','alertstamp','actionwindow','choicehub','insightpulse','arrowcallout','posterecho','consolechapter','consoleterminal'] as readonly string[]).includes(scene)
 const showTitle=Boolean(content.title)&&!hero&&!integratedTitle
 const assetCount=assets.length
 const visibleBeats=beats.filter(b=>t>=b.at&&(b.until===undefined||t<b.until))
 const titleSize=Array.from(content.title).length>16?'small':Array.from(content.title).length>10?'medium':'large'
 return <div className={`enterprise enterprise--${options.layout} enterprise--${mode} enterprise--${isNative?'native':'custom'} ${isOverlay?'enterprise--transparent':''} enterprise--accent-${options.accent??'green'}`} data-enterprise-scene={scene} data-enterprise-mode={mode}>
  {!isOverlay&&<div className="enterprise-paper" aria-hidden="true"><i/><b/></div>}
  <div className="enterprise-foreground" style={foreStyle}>
   <header className="enterprise-header" style={appearance(t,0)}>
    {options.chapter&&<small {...part('chapter','章节标签')}><i/>{options.chapter}</small>}
    {showTitle&&<h2 className={`enterprise-title enterprise-title--${titleSize}`} {...part('title','本段重点')} style={{opacity:ease(t,.055,.3),clipPath:`inset(0 ${100*(1-ease(t,.055,.38))}% 0 0)`}}>{content.title}</h2>}
   </header>
   <section className={`enterprise-graphics ${assetCount?'enterprise-graphics--illustrated':''}`}>
    {!isNative&&mode==='question'&&assetCount>0&&activeAssets.length===0&&<div className="enterprise-await" aria-hidden="true" style={{opacity:ease(t,.1,.35)*(1-progress(t,Math.min(...assets.map(a=>a.start))-.16,.16))}}><svg viewBox="0 0 900 500"><path d="M120 70H730Q790 70 790 130V340Q790 400 730 400H260L180 450V400H120Q60 400 60 340V130Q60 70 120 70Z" pathLength="1" strokeDasharray={`${ease(t,.1,.55)} 1`}/><text x="425" y="320" textAnchor="middle">?</text></svg></div>}
    {isNative&&<div className="enterprise-native" {...part('native','动效库组件')} style={appearance(t,.06)}>{native}</div>}
    {hero&&<div className={`enterprise-lockup enterprise-lockup--${titleSize}`}>
     {mode==='question'&&<span className="enterprise-query-mark" aria-hidden="true" style={{opacity:ease(t,.07,.25),transform:`scale(${.8+.2*ease(t,.07,.38)})`}}>?</span>}
     <h2 {...part('title','重点论点')} style={{opacity:ease(t,.06,.3),clipPath:`inset(0 ${100*(1-ease(t,.06,.42))}% 0 0)`}}>{content.title}</h2>
     <svg className="enterprise-underline" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden="true"><path d="M7 18Q290 2 590 14" pathLength="1" strokeDasharray={`${ease(t,.28,.5)} 1`}/></svg>
    </div>}
    {!isNative&&assets.length>0&&<div className={`enterprise-exhibit enterprise-exhibit--${assetCount===1?'single':assetCount===2?'double':assetCount===3?'triple':'many'}`}>
     {mode==='flow'&&assetCount>1&&<svg className="enterprise-flow-lines" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
      {assets.slice(1).map((a,i)=>t<a.start?null:<g key={i} opacity={ease(t,a.start,.25)}><path d={`M${(i+.66)*1000/assetCount} 226 H${(i+1.24)*1000/assetCount}`} pathLength="1" strokeDasharray={`${ease(t,a.start,.42)} 1`}/><path d={`m${(i+1.2)*1000/assetCount} 216 12 10-12 10`} style={{opacity:ease(t,a.start+.15,.2)}}/></g>)}
     </svg>}
     {assets.map((asset,index)=>{
      if(t<asset.start)return null
      const reveal=ease(t,asset.start,.38)
      return <figure key={`${index}-${asset.url}`} className={`enterprise-asset enterprise-asset--${index+1}`} style={appearance(t,asset.start,index)} data-enterprise-asset={index} data-enterprise-start={asset.start} {...part(`asset-${index}`,`插画 ${index+1}`)}>
       <div className="enterprise-art"><AssetImage asset={asset} time={Math.max(0,t-asset.start)}/></div>
       {asset.label&&<figcaption style={{opacity:ease(t,asset.start+.12,.25)}}><i style={{transform:`scaleX(${reveal})`}}/>{asset.label}</figcaption>}
       {mode==='gallery'&&<span className="enterprise-pin" aria-hidden="true" style={{opacity:ease(t,asset.start+.15,.2)}}/>}
      </figure>
     })}
    </div>}
    {!isNative&&visibleBeats.length>0&&<div className={`enterprise-beats ${activeAssets.length?'enterprise-beats--with-art':''}`}>
     {beats.map((beat,index)=>t<beat.at||beat.until!==undefined&&t>=beat.until?null:<div key={`${index}-${beat.text}`} className="enterprise-beat" style={{...appearance(t,beat.at,index),...(beat.until!==undefined?{opacity:ease(t,beat.at,.38)*(1-progress(t,beat.until-.16,.16))}:{})}} data-enterprise-beat={index} data-enterprise-start={beat.at} {...part(`beat-${index}`,`重点文字 ${index+1}`)}>
      {mode==='checklist'?<Check draw={ease(t,beat.at+.1,.3)} warning={options.accent==='orange'}/>:<i className="enterprise-beat-index">{mode==='flow'?String(index+1).padStart(2,'0'):'↗'}</i>}
      <strong>{beat.text}</strong>
     </div>)}
    </div>}
   </section>
   {content.note&&<footer className="enterprise-note" {...part('note','补充说明')} style={{opacity:ease(t,.18,.35)}}><i/>{content.note}</footer>}
  </div>
 </div>
}
