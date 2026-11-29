import type {CSSProperties, ReactNode} from 'react'
import type {ScriptContent, ScriptTemplate} from './arrangement'
import {policyEase as ease, policyProgress as progress, type PolicyAsset} from './policyMotion'
import './policy.css'
import {policyPaperBackground} from './layoutTimeline'

type Props={scene:ScriptTemplate;content:ScriptContent;elapsed:number;duration:number;native?:ReactNode}
const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
const fade=(time:number,start=0,span=.36):CSSProperties=>({opacity:ease(time,start,span)})
const stickerEntry=(time:number,start:number):CSSProperties=>{
 const p=ease(time,start,.38)
 return {opacity:p,transform:`translateY(${(1-p)*10}px) scale(${.97+.03*p})`}
}
const integratedTitles=['thinkcloud','alertstamp','actionwindow','choicehub','insightpulse','arrowcallout','posterecho','consolechapter','consoleterminal'] as readonly string[]

function Sticker({asset,index,time}:{asset:PolicyAsset;index:number;time:number}){
 if(time<asset.start)return null
 return <figure className="policy-sticker" style={stickerEntry(time,asset.start)} data-policy-asset={index} data-policy-kind="sticker" data-policy-start={asset.start} {...part(`asset-${index}`,`贴纸 ${index+1}`)}>
  <div className="policy-sticker-art"><img src={asset.url} alt="" draggable={false}/></div>
  {asset.label&&<figcaption style={fade(time,asset.start+.1,.28)}><i/>{asset.label}</figcaption>}
 </figure>
}

/** Original screenshots only fade: neither they nor any of their ancestors move or scale. */
export function PolicyCard({scene,content,elapsed,duration,native}:Props){
 const t=Math.max(0,elapsed),options=content.policy??{layout:'split',chapter:''}
 const assets=options.assets??[],beats=options.beats??[],document=assets.find(a=>a.kind==='document')
 const isDocument=options.layout==='document',isTall=isDocument&&Boolean(document&&document.aspect!==undefined&&document.aspect<1.4)
 const isNative=Boolean(native)&&!isDocument,isOverlay=options.layout==='overlay',mode=content.value||'hero'
 const isHero=!isNative&&!isDocument&&!assets.length&&(mode==='hero'||mode==='question')
 const out=options.hold?1:1-progress(t,Math.max(0,duration-.25),.25)
 const showTitle=Boolean(content.title)&&!isHero&&!(isNative&&integratedTitles.includes(scene))
 const titleLength=Array.from(content.title).length
 const titleSize=titleLength>16?'small':titleLength>10?'medium':'large'
 const classes=`policy policy--${options.layout} policy--${mode} policy--${isNative?'native':'custom'} policy--accent-${options.accent??'green'}${isTall?' policy--tall-document':''}`
 return <div className={classes} data-policy-scene={scene} data-policy-mode={mode} data-policy-document={isDocument?'true':'false'}>
  {!isOverlay&&<div className="policy-paper" aria-hidden="true" style={{background:policyPaperBackground}}><i/><b/></div>}
  <div className="policy-foreground" style={{opacity:out}}>
   <header className="policy-header">
    {options.chapter&&<small style={fade(t,0,.3)} {...part('chapter','章节标签')}><i/>{options.chapter}</small>}
    {showTitle&&<h2 className={`policy-title policy-title--${titleSize}`} style={fade(t,.055,.3)} {...part('title','本段重点')}>{content.title}</h2>}
   </header>
   {isDocument&&document&&t>=document.start&&<figure className="policy-document" style={fade(t,document.start,.4)} data-policy-asset={0} data-policy-kind="document" data-policy-start={document.start} {...part('asset-0','政策原文截图')}>
    <img src={document.url} alt={document.label} draggable={false}/>
   </figure>}
   {!isDocument&&<section className="policy-graphics">
    {isNative&&<div className="policy-native" style={fade(t,.06,.33)} {...part('native','动效库组件')}>{native}</div>}
    {isHero&&<div className={`policy-lockup policy-lockup--${titleSize}`}>
     {mode==='question'&&<span className="policy-query" aria-hidden="true" style={fade(t,.06,.3)}>?</span>}
     <h2 style={fade(t,.06,.33)} {...part('title','重点论点')}>{content.title}</h2>
     <svg viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden="true" className="policy-underline"><path d="M7 20Q290 4 590 14" pathLength="1" strokeDasharray={`${ease(t,.28,.5)} 1`}/></svg>
    </div>}
    {!isNative&&assets.length>0&&<div className={`policy-exhibit policy-exhibit--${assets.length}`}>
     {mode==='process'&&assets.length>1&&<svg className="policy-connectors" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
      {assets.slice(1).map((a,i)=>t<a.start?null:<g key={i} opacity={ease(t,a.start,.25)}><path d={`M${(i+.76)*1000/assets.length} 225 H${(i+1.16)*1000/assets.length}`} pathLength="1" strokeDasharray={`${ease(t,a.start,.42)} 1`}/><path d={`m${(i+1.16)*1000/assets.length-9} 217 9 8-9 8`} opacity={ease(t,a.start+.16,.2)}/></g>)}
     </svg>}
     {assets.map((a,i)=><Sticker asset={a} index={i} time={t} key={`${a.url}-${i}`}/>)}
    </div>}
   </section>}
   {!isNative&&beats.length>0&&<section className={`policy-beats${beats.length>3?' policy-beats--many':''}`}>
    {beats.map((b,i)=>{
     if(t<b.at||b.until!==undefined&&t>=b.until)return null
     const opacity=ease(t,b.at,.33)*(b.until===undefined?1:1-progress(t,b.until-.2,.2))
     return <div className="policy-beat" key={`${b.text}-${i}`} style={{opacity}} data-policy-beat={i} data-policy-start={b.at} {...part(`beat-${i}`,`重点文字 ${i+1}`)}>
      <i aria-hidden="true">{mode==='process'?String(i+1).padStart(2,'0'):'—'}</i><strong>{b.text}</strong>
      {mode==='process'&&<svg className="policy-step-path" viewBox="0 0 520 42" aria-hidden="true"><path d="M3 21H509m-18-16 18 16-18 16" pathLength="1" strokeDasharray={`${ease(t,b.at,.5)} 1`}/></svg>}
     </div>
    })}
   </section>}
   {content.note&&<p className="policy-note" style={fade(t,.18,.35)} {...part('note','补充说明')}>{content.note}</p>}
   {options.source&&<footer className="policy-source" style={fade(t,.2,.35)} {...part('source','资料来源')}><i/>{options.source}</footer>}
  </div>
 </div>
}
