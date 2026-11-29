import type {CSSProperties} from 'react'
import type {ScriptContent} from './arrangement'
import {posterEase,posterShape,posterTorus,type PosterScene} from './posterMotions'
import './posterMotions.css'

const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
export function PosterMotionCard({scene,content,elapsed,duration,portrait}:{scene:PosterScene;content:ScriptContent;elapsed:number;duration:number;portrait:boolean}){
 const t=Math.max(0,elapsed),m=content.motion??1,items=content.items.slice(0,4),enter=(delay=0)=>posterEase((t-delay)/.55)
 const palette=content.palette,accent=palette==='warm'?'#da233a':palette==='indigo'?'#8f5ce8':palette==='symbol'?'#a92a7d':'#2b17da',pop=palette==='warm'?'#ffe662':palette==='symbol'?'#f3a2d4':'#d8ff48'
 const vars={'--poster-accent':accent,'--poster-pop':pop,opacity:posterEase((duration-t)/.3)} as CSSProperties
 const reveal=(delay=0,x=0,y=10):CSSProperties=>({opacity:enter(delay),transform:`translate(${x*(1-enter(delay))*m}%,${y*(1-enter(delay))*m}%)`})
 const face=posterEase((t-Math.min(2.1,duration*.3))/.8),flipped=face>=.5
 const title=<h3 className="poster-heading" {...part('title','主标题')} style={reveal(.03)}>{content.title}</h3>
 const echoSize=Math.max(3.8,Math.min(8.2,66/Math.max(1,Array.from(content.title).length)))
 const branchPositions=[{x:165,y:205},{x:735,y:205},{x:165,y:417},{x:735,y:417}]
 return <div className={`poster-motion poster-motion--${scene} poster-motion--${portrait?'portrait':content.placement}`} data-poster-scene={scene}>
  <section className="poster-stage" {...part('panel','海报动效整体')} style={vars}>
   <div className="poster-paper" style={{opacity:enter()}}/>
   {scene==='posterflip'&&<>{title}<div className="poster-flip-wrap" {...part('card','问答翻面整体')} style={reveal(.1)}>
    <div className={`poster-flip-face ${flipped?'is-answer':''}`} style={{transform:`perspective(1000px) rotateY(${face*180}deg)`}}>
     <div style={{transform:`rotateY(${flipped?180:0}deg)`}}><small>{flipped?'ANSWER /':'QUESTION /'}</small><span className="poster-qa-mark">{flipped?'A':'Q'}</span><strong {...part('qa-text','问答文字（问题 / 答案字段编辑）')}>{items[flipped?1:0]??''}</strong></div>
    </div>
   </div></>}
   {scene==='postermorph'&&<>{title}<svg className="poster-shape-svg" viewBox="0 0 900 560" {...part('shapes','变形图形组')} aria-hidden="true">{items.map((_,i)=>{const x=items.length===1?450:items.length===2?260+i*380:260+i%2*380,y=items.length<=2?310:235+Math.floor(i/2)*190;return <g key={i} {...part(`shape-${i}`,`独立图形 ${i+1}`)} opacity={enter(.12+i*.16)} transform={`translate(${x} ${y}) rotate(${Math.sin(t*.8+i)*8*m})`}><path data-kw-fill="" d={posterShape(t,i).map((p,j)=>`${j?'L':'M'}${p.x} ${p.y}`).join(' ')+'Z'} fill={i%3===0?'var(--poster-pop)':i%3===1?'var(--poster-accent)':'#ef96c1'} stroke="#16131e" strokeWidth="2"/></g>})}</svg><div className="poster-shape-labels">{items.map((item,i)=><div {...part(`text-${i}`,`图形文字 ${i+1}`)} key={i} style={{...reveal(.16+i*.16),fontSize:`${Math.max(2.5,Math.min(3.3,24/Math.max(1,Array.from(item).length)))}cqw`,left:`${(items.length===1?450:items.length===2?260+i*380:260+i%2*380)/9}%`,top:`${(items.length<=2?310:235+Math.floor(i/2)*190)/5.6}%`,color:i%3===1?'#fff':'#101218'}}>{item}</div>)}</div></>}
   {scene==='posterecho'&&<div className="poster-echo" {...part('title','回声文字组')} style={{fontSize:`${echoSize}cqw`,...reveal(.04)}}>
    {[3,2,1].map(i=><div key={i} aria-hidden="true" className="poster-echo-outline" style={{transform:`translate(${i*(1-posterEase((t-.4)/1.25))*5*m}%,${-i*(1-posterEase((t-.4)/1.25))*6*m}%)`,opacity:.55-i*.08}}>{content.title}</div>)}
    <strong>{content.title}</strong><i style={{transform:`scaleX(${enter(.6)})`}}/>
   </div>}
   {scene==='postertorus'&&<>{title}<svg className="poster-torus-svg" viewBox="0 0 900 560" {...part('graphic','立体线框圆环')} aria-hidden="true"><g transform={`translate(450 320) scale(${enter(.1)})`}>{posterTorus(t*m).map((p,i)=><path key={i} d={p.d} fill="none" stroke="var(--part-color,#dbe2ee)" strokeWidth={p.depth>0?1.2:.7} opacity={p.depth>0?.8:.25}/>)}</g></svg>
    <div className="poster-torus-labels">{items.map((item,i)=><span {...part(`text-${i}`,`环绕文字 ${i+1}`)} key={i} style={reveal(.2+i*.2)}>{item}</span>)}</div></>}
   {scene==='posterbranch'&&<>{title}<svg className="poster-branch-svg" viewBox="0 0 900 560" {...part('graphic','分支生长连线')} aria-hidden="true">{items.map((_,i)=>{const p=branchPositions[i];return <g key={i}><path d={`M450 315 C${p.x} 315 450 ${p.y} ${p.x} ${p.y}`} fill="none" stroke="var(--part-color,#e5eaff)" strokeWidth="2.5" pathLength="1" strokeDasharray={`${enter(.25+i*.18)} 1`}/><circle cx={p.x} cy={p.y} r="5" fill="var(--poster-pop)" opacity={enter(.45+i*.18)}/></g>})}<circle cx="450" cy="315" r={49+Math.sin(t*1.8)*2*m} fill="var(--poster-pop)" opacity={enter(.12)}/><path d="M437 315 H463 M450 302 V328" stroke="#14121b" strokeWidth="3" opacity={enter(.12)}/></svg><div className="poster-branches">{items.map((item,i)=><div key={i} {...part(`row-${i}`,`分支 ${i+1}`)} style={{...reveal(.45+i*.18),left:`${branchPositions[i].x/9}%`,top:`${branchPositions[i].y/5.6}%`}}><small>{String(i+1).padStart(2,'0')}</small><b {...part(`text-${i}`,`分支文字 ${i+1}`)}>{item}</b></div>)}</div></>}
   {content.note&&<footer className="poster-note" {...part('note','补充说明')} style={reveal(.5)}>{content.note}</footer>}
  </section>
 </div>
}
export function PosterThumbnail({scene}:{scene:PosterScene}){
 return <div className={`thumb thumb--poster thumb--poster-${scene}`}><svg viewBox="0 0 100 64" aria-hidden="true">{scene==='posterflip'?<><path d="M13 14 H79 V48 H13 Z M21 51 H85 V19"/><text x="46" y="39" textAnchor="middle">Q↔A</text></>:scene==='postermorph'?<><circle cx="24" cy="22" r="11"/><path d="M61 10 L78 24 L61 38 L44 24 Z M17 40 H34 V55 H17 Z"/></>:scene==='posterecho'?<><text x="19" y="39">Aa</text><text x="26" y="33" className="poster-thumb-outline">Aa</text><text x="33" y="27" className="poster-thumb-outline">Aa</text></>:scene==='postertorus'?<>{[-20,-10,0,10,20].map(n=><ellipse key={n} cx="50" cy="33" rx={29-Math.abs(n)*.5} ry={14+Math.abs(n)*.2} transform={`rotate(${n*2} 50 33)`}/>)}</>:<><circle cx="50" cy="33" r="8"/><path d="M42 33 L20 16 M58 33 L80 16 M42 33 L20 50 M58 33 L80 50"/>{[[20,16],[80,16],[20,50],[80,50]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="5"/>)}</>}</svg></div>
}
