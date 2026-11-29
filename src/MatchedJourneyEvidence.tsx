import {useId} from 'react'
import type {ScriptContent} from './arrangement'
import {evidencePose,type EvidenceKind} from './travelEvidence'
import {softwarePlaceholder} from './placeholderMedia'

/** Wide, contextual source pages with sentence-bound reading beats, not decorative pans. */
export function MatchedJourneyEvidence({content,t,duration}:{content:ScriptContent;t:number;duration:number}){
 const kind=content.note.slice(9) as EvidenceKind,pose=evidencePose(kind,t),id=useId().replace(/:/g,''),w=996,h=w*2780/1264,y=390,view=1260,offset=pose.offset*h,clipHeight=Math.min(view,Math.max(0,h*pose.bottom-offset))
 const footer=kind==='question'?'原始记录为 21:30；不作为口播「约 21:00」的时间证据':kind==='recommendation'?'最初回复包含「先别吃正餐」；尚未加入先吃饭的约束':'用户原始对话截图 · 票价与班次为当时记录，不是当前购票信息'
 const progress=Math.max(0,Math.min(1,t/duration)),highlight=pose.highlight
 return <svg data-journey-mode="source" data-matched-evidence={kind} data-evidence-phase={pose.phase} viewBox="0 0 1080 1920" width="100%" height="100%" style={{fontFamily:'PingFang SC,sans-serif'}}>
 <defs><clipPath id={id}><rect x="42" y={y} width={w} height={clipHeight} rx="8"/></clipPath></defs>
 <rect width="1080" height="1920" fill="#edf4f5"/>
 <text x="48" y="104" fill="#647785" fontSize="23" letterSpacing="4">ORIGINAL CONVERSATION / GPT</text>
 <text x="48" y="290" fill="#1c303b" fontSize="40" fontWeight="650">{pose.label}</text>
 <text x="48" y="343" fill="#566a75" fontSize="25">{kind==='question'?'实际提问 + 地图上下文':kind==='recommendation'?'原始初次回复 · 不是已经执行的最终安排':'原截图中的套餐、提问与回答，按口播顺序展示'}</text>
 <g clipPath={`url(#${id})`} data-evidence-page="original"><rect x="42" y={y} width={w} height={view} fill="white"/><image href={content.items[0]} x="42" y={y-offset} width={w} height={h}/>
 {highlight&&<rect x={42+highlight.x*w} y={y-offset+highlight.y*h} width={highlight.width*w} height={highlight.height*h} rx="5" fill="#efb65a" fillOpacity=".16" stroke="#bd8450" strokeWidth="3"/>}</g>
 {kind==='tickets'&&['options','send'].includes(pose.phase)&&<g>
 <path d="M270 1110Q540 1190 805 1310" fill="none" stroke="#bad0dc" strokeWidth="4"/>
 <g transform={`translate(${270+535*Math.min(1,Math.max(0,(t-2.234)/.7))} ${1110+200*Math.min(1,Math.max(0,(t-2.234)/.7))})`}><circle r="14" fill="#e49a4e"/></g>
 <rect x="735" y="1240" width="140" height="140" rx="24" fill="white" stroke="#b9cfd8" strokeWidth="2"/><image href={softwarePlaceholder('AI 助手')} x="755" y="1260" width="100" height="100"/>
 <text x="540" y="1490" textAnchor="middle" fill="#347ca5" fontSize="34">{pose.phase==='send'?'原截图 → GPT':'同一页面里，先看清三个套餐'}</text>
 </g>}
 <text x="48" y="1702" fill="#566a75" fontSize="23">{footer}</text>
 <path d="M48 1735H1032" stroke="#c4d2d8" strokeWidth="2"/><path d={`M48 1735H${48+984*progress}`} stroke="#bb8456" strokeWidth="3"/>
 </svg>
}
