import {useId,type CSSProperties} from 'react'
import type {ScriptContent} from './arrangement'
import {clampConsole as clamp,consoleEase as ease,consoleCount,consoleFlow,type ConsoleScene} from './consoleMotions'
import './consoleMotions.css'
import {ConsoleDiagramCard,ConsoleDiagramThumbnail,isConsoleDiagram} from './ConsoleDiagramCard'
import {SkillNetworkCard,SkillNetworkThumbnail} from './SkillNetworkCard'

const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
const point=(cx:number,cy:number,r:number,degrees:number)=>({x:cx+r*Math.cos(degrees*Math.PI/180),y:cy+r*Math.sin(degrees*Math.PI/180)})
/** Every state is a function of the supplied playhead; no CSS animations, timers or randoms. */
export function ConsoleMotionCard({scene,content,elapsed,duration,portrait}:{scene:ConsoleScene;content:ScriptContent;elapsed:number;duration:number;portrait:boolean}) {
  if(scene==='consoleskillnet')return <SkillNetworkCard content={content} elapsed={elapsed} duration={duration} portrait={portrait}/>
  if(isConsoleDiagram(scene))return <ConsoleDiagramCard scene={scene} content={content} elapsed={elapsed} duration={duration} portrait={portrait}/>
  return <LegacyConsoleMotionCard scene={scene} content={content} elapsed={elapsed} duration={duration} portrait={portrait}/>
}
function LegacyConsoleMotionCard({scene,content,elapsed,duration,portrait}:{scene:ConsoleScene;content:ScriptContent;elapsed:number;duration:number;portrait:boolean}) {
  const uid=useId().replaceAll(':',''),t=Math.max(0,elapsed),m=content.motion??1
  const enter=(delay=0)=>ease((t-delay)/.65)
  const exit=ease((duration-t)/.32)
  const reveal=(delay=0,x=0,y=14):CSSProperties=>({opacity:enter(delay),transform:`translate(${x*(1-enter(delay))*m}%,${y*(1-enter(delay))*m}%)`})
  const items=content.items.slice(0,4),color=content.palette==='warm'?'#ffc16a':content.palette==='indigo'?'#ad96ff':content.palette==='symbol'?'#f49dcc':content.palette==='flow'?'#82ebbf':'#7bdcff'
  const stageStyle={'--console-accent':color,'--console-base':color,opacity:exit} as CSSProperties
  const flow=consoleFlow(items.length)
  const rotation=t*13*m
  const sphere=(cx:number,cy:number,r:number)=> <g>
    <circle cx={cx} cy={cy} r={r*1.8} fill={`url(#${uid}-halo)`}/>
    <g transform={`rotate(${rotation} ${cx} ${cy})`}><circle cx={cx} cy={cy} r={r*1.28} fill="none" stroke="var(--console-accent)" strokeWidth="1" strokeDasharray="8 15" opacity=".5"/><path d={`M ${cx-r*1.47} ${cy} a ${r*1.47} ${r*1.47} 0 0 1 ${r*2.94} 0`} fill="none" stroke="var(--console-accent)" strokeWidth="2" opacity=".45"/></g>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-orb)`} stroke="var(--console-accent)" strokeWidth="1.5"/>
    <ellipse cx={cx} cy={cy} rx={r*.98} ry={r*.29} fill="none" stroke="#d9f7ff" strokeWidth="1.2" opacity=".6" transform={`rotate(${-24-Math.sin(t*.7)*9*m} ${cx} ${cy})`}/>
    <ellipse cx={cx} cy={cy} rx={r*.4} ry={r*.99} fill="none" stroke="#c2f2ff" opacity=".38" transform={`rotate(${25+Math.sin(t*.5)*12*m} ${cx} ${cy})`}/>
    <circle cx={cx-r*.3} cy={cy-r*.36} r={r*.12} fill="#f2fcff" opacity=".8"/>
  </g>
  const title=<header className="console-heading" {...part('title','主标题')} style={reveal(.03)}><small>FOCUS / {String(['consoleorb','consolering','consolerail','consoleflow','consolevs','consolescan','consolechapter','consoleterminal'].indexOf(scene)+1).padStart(2,'0')}</small><strong>{content.title}</strong><i style={{transform:`scaleX(${enter(.18)})`}}/></header>
  const labels=(className:string)=> <div className={className}>{items.map((item,i)=><div key={i} {...part(`row-${i}`,`要点 ${i+1}`)} style={reveal(.3+i*.17,-10,0)}><i>{String(i+1).padStart(2,'0')}</i><span {...part(`text-${i}`,`要点文字 ${i+1}`)}>{item}</span></div>)}</div>
  return <div className={`console-motion console-motion--${scene} console-motion--${portrait?'portrait':content.placement} ${content.minimal?'console-motion--minimal':''}`} data-console-scene={scene}>
    <section className="console-stage" style={stageStyle} {...part('panel','科技动效整体')}>
      <div className="console-glass" style={{opacity:enter()}}/>
      <svg className="console-vector" viewBox="0 0 900 560" aria-hidden="true" {...part('graphic','光球 / 轨道 / 扫描图形')}>
        <defs>
          <radialGradient id={`${uid}-halo`}><stop offset="0" stopColor="var(--console-accent)" stopOpacity=".32"/><stop offset="1" stopColor="var(--console-accent)" stopOpacity="0"/></radialGradient>
          <radialGradient id={`${uid}-orb`} cx="34%" cy="30%" r="75%"><stop stopColor="#e0f7ff" stopOpacity=".95"/><stop offset=".18" stopColor="var(--console-accent)" stopOpacity=".9"/><stop offset=".55" stopColor="#1b5777" stopOpacity=".95"/><stop offset="1" stopColor="#09141e"/></radialGradient>
          <linearGradient id={`${uid}-scan`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--console-accent)" stopOpacity="0"/><stop offset="1" stopColor="var(--console-accent)" stopOpacity=".32"/></linearGradient>
        </defs>
        <g opacity={enter(.08)}><path d="M22 68 V22 H68 M832 22 H878 V68 M878 492 V538 H832 M68 538 H22 V492" fill="none" stroke="var(--console-accent)" strokeWidth="1.4" opacity=".55"/>
          {[0,1,2,3].map(i=><path key={i} d={`M${190+i*180} 24 V536`} stroke="var(--console-accent)" opacity=".035"/>)}</g>
        {scene==='consoleorb'&&<g opacity={enter(.12)} transform={`translate(${(1-enter(.12))*80*m} 0)`}>{sphere(648,320,98)}<path d="M120 306 H400 L488 320" fill="none" stroke="var(--console-accent)" opacity=".45" pathLength="1" strokeDasharray={`${enter(.35)} 1`}/><circle cx={120+enter(.35)*360} cy="306" r="3.5" fill="#d5f4ff"/></g>}
        {scene==='consolering'&&<g opacity={enter(.12)}><circle cx="652" cy="314" r="183" fill={`url(#${uid}-halo)`}/><circle cx="652" cy="314" r="145" fill="none" stroke="var(--console-accent)" strokeOpacity=".15" strokeWidth="7"/>
          <circle cx="652" cy="314" r="145" fill="none" stroke="var(--console-accent)" strokeWidth="5" pathLength="1" strokeDasharray={`${enter(.2)} 1`} transform="rotate(-90 652 314)"/>
          <g transform={`rotate(${rotation*.45} 652 314)`}>{Array.from({length:48},(_,i)=>{const a=point(652,314,161,i*7.5),b=point(652,314,i%4===0?175:167,i*7.5);return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--console-accent)" strokeOpacity={i%4===0?.75:.25} strokeWidth={i%4===0?2:1}/>})}</g>
          <circle {...{cx:point(652,314,145,-90+enter(.2)*360).x,cy:point(652,314,145,-90+enter(.2)*360).y}} r="6" fill="#f0fcff"/>
        </g>}
        {scene==='consolerail'&&<g opacity={enter(.15)}><path d="M78 196 V455" stroke="var(--console-accent)" strokeOpacity=".2" strokeWidth="2"/><path d={`M78 196 V${196+259*clamp((t-.25)/Math.max(1,items.length*.55))}`} stroke="var(--console-accent)" strokeWidth="3"/><circle cx="78" cy={196+259*clamp((t-.25)/Math.max(1,items.length*.55))} r="7" fill="var(--console-accent)"/>{items.map((_,i)=><circle key={i} cx="78" cy={205+i*(items.length>1?240/(items.length-1):0)} r="4" fill="#e6faff" opacity={enter(.25+i*.55)}/>)}</g>}
        {scene==='consoleflow'&&<g opacity={enter(.15)}><path d={flow.path} fill="none" stroke="var(--console-accent)" strokeOpacity=".25" strokeWidth="2" strokeDasharray="3 8"/><path d={flow.path} fill="none" stroke="var(--console-accent)" strokeWidth="3" pathLength="1" strokeDasharray={`${clamp((t-.25)/1.8)} 1`}/>
          {flow.nodes.map(({x,y},i)=>{const p=enter(.25+i*.4);return <g key={i} opacity={p}><circle cx={x} cy={y} r={33+Math.sin(t*1.7-i)*3*m} fill={`url(#${uid}-halo)`}/><circle cx={x} cy={y} r="21" fill="#102c3b" stroke="var(--console-accent)" strokeWidth="1.6"/><circle cx={x} cy={y} r="5" fill="#e0faff"/></g>})}
          {(()=>{const {x,y}=flow.at(clamp((t-.25)/1.8));return <g><circle cx={x} cy={y} r="27" fill={`url(#${uid}-halo)`}/><circle cx={x} cy={y} r="5" fill="#f0fbff"/></g>})()}
        </g>}
        {scene==='consolevs'&&<g opacity={enter(.25)}><path d="M280 325 H620" stroke="var(--console-accent)" strokeWidth="2"/>{sphere(450,325,38)}</g>}
        {scene==='consolescan'&&<g opacity={enter(.15)}>
          <path d="M75 195 H445 V435 H75 Z" fill="#07141f" stroke="var(--console-accent)" strokeOpacity=".22"/>
          {[0,1,2,3,4].map(i=><path key={i} d={`M${105+i*65} 220 V410 M100 ${235+i*35} H420`} stroke="var(--console-accent)" strokeOpacity=".08"/>)}
          <path d="M108 370 L160 315 L220 345 L281 262 L326 290 L406 239" fill="none" stroke="var(--console-accent)" strokeWidth="3" pathLength="1" strokeDasharray={`${enter(.2)} 1`}/>
          <g transform={`translate(0 ${210+((t*.19)%1)*200})`}><rect x="76" y="-65" width="368" height="65" fill={`url(#${uid}-scan)`}/><path d="M76 0 H444" stroke="var(--console-accent)" strokeWidth="2"/></g>
          <g opacity={enter(.7)}><circle cx="281" cy="262" r={22+Math.sin(t*2)*3*m} fill="none" stroke="#ffc16a" strokeWidth="2"/><path d="M303 262 L470 223 H500" fill="none" stroke="#ffc16a" strokeOpacity=".7" pathLength="1" strokeDasharray={`${enter(.8)} 1`}/></g>
        </g>}
        {scene==='consolechapter'&&<g opacity={enter(.1)}><path d="M356 260 H815 L840 285 V380 H365 L340 355 V276 Z" fill="var(--console-accent)" fillOpacity=".1" stroke="var(--console-accent)" strokeOpacity=".4"/><path d="M65 467 H835" stroke="var(--console-accent)" strokeOpacity=".25"/><path d="M65 467 H835" stroke="var(--console-accent)" strokeWidth="3" pathLength="1" strokeDasharray={`${enter(.2)} 1`}/></g>}
      </svg>
      {scene!=='consolechapter'&&scene!=='consoleterminal'&&title}
      {scene==='consoleorb'&&labels('console-orb-labels')}
      {scene==='consolering'&&<>{labels('console-ring-labels')}<div className="console-count" {...part('value','原文数值')} style={reveal(.16)}>{consoleCount(content.value,clamp((t-.18)/1.3))}</div></>}
      {scene==='consolerail'&&<div className="console-rail">{items.map((item,i)=><article key={i} {...part(`row-${i}`,`清单行 ${i+1}`)} style={{...reveal(.18+i*.16,-8,0),'--lit':enter(.25+i*.55)} as CSSProperties}><i>{String(i+1).padStart(2,'0')}</i><span {...part(`text-${i}`,`清单文字 ${i+1}`)}>{item}</span><b style={{opacity:enter(.25+i*.55)}}>↗</b></article>)}</div>}
      {scene==='consoleflow'&&<div className="console-flow-labels">{items.map((item,i)=><div key={i} {...part(`row-${i}`,`流程节点 ${i+1}`)} style={{...reveal(.25+i*.4),left:`${flow.nodes[i].x/9}%`,top:`${flow.nodes[i].y/5.6+7}%`}}><small>{String(i+1).padStart(2,'0')}</small><b {...part(`text-${i}`,`节点文字 ${i+1}`)}>{item}</b></div>)}</div>}
      {scene==='consolevs'&&<><div className="console-versus"><article {...part('row-0','左侧对比')} style={reveal(.12,-24,0)}><small>A /</small><strong {...part('text-0','左侧文字')}>{items[0]}</strong></article><article {...part('row-1','右侧对比')} style={reveal(.24,24,0)}><small>B /</small><strong {...part('text-1','右侧文字')}>{items[1]}</strong></article></div><b className="console-vs" {...part('vs','中央 VS')} style={reveal(.35)}>VS</b></>}
      {scene==='consolescan'&&labels('console-scan-labels')}
      {scene==='consolechapter'&&<><div className="console-index" {...part('value','章节编号')} style={{...reveal(.02,-35,0),clipPath:`inset(0 ${100*(1-enter(.02))}% 0 0)`}}>{content.value}</div><div className="console-chapter-title" {...part('title','章节标题')} style={reveal(.22,20,0)}><small>NEXT CHAPTER /</small><strong>{content.title}</strong></div><div className="console-chapter-summary" {...part('text-0','章节说明')} style={reveal(.5)}>{items[0]}</div></>}
      {scene==='consoleterminal'&&<div className="console-terminal" {...part('terminal','终端窗口')} style={reveal(.03)}><div className="console-terminal-bar"><i/><i/><i/><small>WORKSPACE / NOTES</small></div><h3 {...part('title','终端标题')}>{content.title}</h3><div className="console-terminal-lines">{items.map((item,i)=>{const chars=Math.max(0,Math.floor((t-.35-i*.65)*22)),text=Array.from(item).slice(0,chars).join('');return <div key={i} {...part(`row-${i}`,`终端行 ${i+1}`)} style={{opacity:chars>0?1:0}}><i>›</i><span {...part(`text-${i}`,`终端文字 ${i+1}`)}>{text}</span>{chars>0&&chars<Array.from(item).length+8&&<b style={{opacity:Math.floor(t*2)%2?0:1}}>▍</b>}</div>})}</div></div>}
      {content.note&&<footer className="console-note" {...part('note','补充说明')} style={reveal(.5)}>{content.note}</footer>}
    </section>
  </div>
}

export function ConsoleThumbnail({scene}:{scene:ConsoleScene}) {
  if(scene==='consoleskillnet')return <SkillNetworkThumbnail/>
  if(isConsoleDiagram(scene))return <ConsoleDiagramThumbnail scene={scene}/>
  const symbol=scene==='consoleorb'||scene==='consolering'?<><circle cx="50" cy="31" r="21"/><ellipse cx="50" cy="31" rx="21" ry="7"/>{scene==='consolering'&&<text x="50" y="36" textAnchor="middle">25</text>}</>:scene==='consolerail'?<><path d="M20 14 V50"/>{[17,31,45].map(y=><g key={y}><circle cx="20" cy={y} r="3"/><path d={`M32 ${y} H80`}/></g>)}</>:scene==='consoleflow'?<><path d="M12 40 Q30 0 50 30 T88 22"/>{[[12,40],[50,30],[88,22]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="5"/>)}</>:scene==='consolevs'?<><path d="M8 15 H38 V49 H8 Z M62 15 H92 V49 H62 Z"/><circle cx="50" cy="32" r="9"/></>:scene==='consolescan'?<><path d="M10 11 H90 V52 H10 Z M10 30 H90 M20 43 L38 30 L50 36 L70 20"/></>:scene==='consolechapter'?<text x="50" y="48" textAnchor="middle" className="console-thumb-index">01</text>:<><path d="M9 13 H91 V51 H9 Z M18 23 L25 28 L18 33 M33 35 H70 M20 43 H53"/></>
  return <div className="thumb thumb--console"><svg viewBox="0 0 100 64" aria-hidden="true">{symbol}</svg></div>
}
