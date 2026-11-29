import {useId} from 'react'
import type {ScriptContent} from './arrangement'
import {FieldObjectsCard,fieldObjectModes} from './FieldObjectsCard'

/** Source-first editorial layout. The source itself lives in the material plane below this SVG. */
export function ShowcaseStoryCard({content,elapsed,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const mode=content.value,id=useId().replace(/:/g,''),t=Math.max(0,elapsed),p=Math.min(1,t/.55),e=1-(1-p)**3,exit=mode==='outro'?1:Math.max(0,Math.min(1,(duration-t)/.2))
 const full=mode==='identity'||mode==='outro',metric=mode==='metric-one'||mode==='metric-two',media=mode==='media'||mode==='question'
 const lines=content.title.split('|'),dark='#19233c',blue='#3454d1',coral='#ee704f'
 if(full)return <div className="showcase-story showcase-story--presenter"><FieldObjectsCard content={content} elapsed={elapsed} duration={duration} theme="cobalt"/></div>
 return <svg className={`showcase-story ${media?'showcase-story--media':'showcase-story--objects'}`} data-showcase={mode} viewBox="0 0 1080 1920" width="100%" height="100%" style={{display:'block',fontFamily:'PingFang SC, sans-serif',overflow:'visible'}}>
  <defs><linearGradient id={`${id}-line`}><stop stopColor={blue}/><stop offset="1" stopColor={coral}/></linearGradient></defs>
  <g opacity={e*exit}>
   <g data-part-id="title" data-part-label="章节主标题" transform={`translate(0 ${18*(1-e)})`}>
    <rect x="60" y="134" width="40" height="7" rx="3" fill={coral}/><text x="116" y="148" fill={blue} fontSize="25" fontWeight="650">{mode==='media'?'SOURCE / 原始素材':'IDEA / 重點拆解'}</text>
    {lines.slice(0,2).map((s,i)=><text key={i} x="60" y={251+i*90} fill={dark} fontSize={Math.min(75,580/Math.max(1,s.length))} fontWeight="800">{s}</text>)}
   </g>
   <g data-part-id="note" data-part-label="素材与限定说明"><path d="M60 414H1020" stroke="#d4dcf1" strokeWidth="2"/><path d="M60 414H270" stroke={`url(#${id}-line)`} strokeWidth="6" strokeLinecap="round"/>{content.note&&<text x="60" y="478" fill="#647296" fontSize={Math.min(32,960/Math.max(1,content.note.length))} fontWeight="550">{content.note}</text>}</g>
   {media&&<>
    {mode==='question'&&content.items.length===1&&<g data-part-id="graphic" data-part-label="转折关键词" transform={`translate(540 1080) rotate(${-3*e})`}><circle r="330" fill="#edf1ff"/><circle r="310" fill="none" stroke={blue} strokeDasharray="5 18" opacity=".3" transform={`rotate(${t*12})`}/><text y="50" textAnchor="middle" fill={blue} fontSize={Math.min(200,850/content.items[0].length)} fontWeight="850">{content.items[0]}</text><path d="M-270 110Q0 150 270 95" fill="none" stroke={coral} strokeWidth="11" strokeLinecap="round"/></g>}
    {mode==='media'&&content.items.some(s=>s.includes('5 架車'))&&<g data-part-id="graphic" data-part-label="五辆车示意" transform={`translate(${35*(1-e)} 1300)`}>{Array.from({length:5},(_,i)=><g key={i} transform={`translate(${95+i*200} 0)`} opacity={Math.max(0,Math.min(1,(t-.2-i*.1)/.4))}><path d="M-60 10L-40-30H35L60 10H78V57H-78V10Z" fill={i%2?coral:blue}/><path d="M-31-23H27L44 10H-46Z" fill="#dce5ff"/><circle cx="-48" cy="58" r="17" fill={dark}/><circle cx="48" cy="58" r="17" fill={dark}/></g>)}<path d="M40-90Q500-250 1020-130" fill="none" stroke={coral} strokeWidth="5" strokeDasharray="10 12"/></g>}
    <g aria-hidden="true" opacity=".2"><path d="M30 535V505H60M1020 505H1050V535M30 1610V1640H60M1020 1640H1050V1610" fill="none" stroke={blue} strokeWidth="4"/></g>
    {content.items.slice(0,3).map((s,i)=><g key={i} data-part-id={`row-${i}`} data-part-label={s} opacity={Math.max(0,Math.min(1,(t-.15-i*.1)/.4))}><circle cx={75+i*330} cy="1690" r="6" fill={i%2?coral:blue}/><text x={94+i*330} y="1700" fill={dark} fontSize={Math.min(29,280/Math.max(1,s.length))} fontWeight="600">{s}</text></g>)}
   </>}
  </g>
  {!media&&fieldObjectModes.has(mode)&&<g className="showcase-embedded-object" transform={metric?'translate(0 0)':'translate(-54 -450) scale(1.1)'}><FieldObjectsCard content={content} elapsed={elapsed} duration={duration} theme="cobalt"/></g>}
 </svg>
}
