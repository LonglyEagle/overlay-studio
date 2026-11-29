import type {CSSProperties} from 'react'
import type {ScriptContent} from './arrangement'
import {PresenterAccentCard} from './PresenterAccentCard'
import {FieldObjectsCard,fieldObjectModes} from './FieldObjectsCard'
import {ShowcaseStoryCard} from './ShowcaseStoryCard'
import {TravelMotionCard} from './TravelMotionCard'
import {TravelRichCard} from './TravelRichCard'
import {StandardMotionCard} from './StandardMotionCard'
import {JourneyMotionCard} from './JourneyMotionCard'
import {ToolPracticeCard} from './ToolPracticeCard'
import {fieldNotesPalette} from './fieldNotesPalette'

// Project-scoped mineral palette. Existing approved pastel components are unchanged.
export {fieldNotesPalette} from './fieldNotesPalette'
const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>{const p=clamp(n);return p*p*(3-2*p)}
export function FieldNotesCard({content,elapsed,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 if(content.treatment==='tool')return <ToolPracticeCard content={content} elapsed={elapsed} duration={duration}/>
 if(content.treatment==='travel2'&&content.value.startsWith('journey-'))return <JourneyMotionCard content={content} elapsed={elapsed} duration={duration}/>
 if(content.treatment==='standard')return <StandardMotionCard content={content} elapsed={elapsed} duration={duration}/>
 if(content.treatment==='travel2')return <TravelRichCard content={content} elapsed={elapsed} duration={duration}/>
 if(content.treatment==='travel')return <TravelMotionCard content={content} elapsed={elapsed} duration={duration}/>
 if(content.treatment==='showcase')return <ShowcaseStoryCard content={content} elapsed={elapsed} duration={duration}/>
 if(content.treatment==='objects'&&fieldObjectModes.has(content.value))return <FieldObjectsCard content={content} elapsed={elapsed} duration={duration}/>
 if(content.minimal)return <PresenterAccentCard content={content} elapsed={elapsed} duration={duration}/>
 const P=fieldNotesPalette,t=Math.max(0,elapsed),m=content.motion??1,mode=content.value||'media',overlay=mode==='identity'||mode==='aside',items=content.items
 const p=(delay=0,span=.5)=>ease((t-delay)/span)
 const show=(delay=0,x=0,y=24):CSSProperties=>({opacity:p(delay),transform:`translate(${x*(1-p(delay))*m}px,${y*(1-p(delay))*m}px)`})
 const tx=(x:number,y:number,s:string,size=48,color=P.ink,anchor:'start'|'middle'|'end'='start')=><text x={x} y={y} fontSize={size} fontWeight="750" fill={color} textAnchor={anchor}>{s}</text>
 const label=(x:number,y:number,s:string,id:string,size=44)=> <g {...part(id,s)}>{tx(x,y,s,size,P.ink,'middle')}</g>
 const line=(d:string,delay=.1,color=P.blue,width=5)=><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${p(delay,.8)} 1`}/>
 const pill=(x:number,y:number,w:number,s:string,color=P.sage,i=0)=><g {...part(`row-${i}`,`短签 ${i+1}`)} style={show(.2+i*.14,0,18)}><rect x={x} y={y} width={w} height="96" rx="48" fill={color}/>{label(x+w/2,y+64,s,`text-${i}`,Math.min(42,w*.8/Math.max(1,s.length)))}</g>
 const cup=(x:number,y:number,scale=1,tilt=0)=><g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}><ellipse cx="0" cy="93" rx="84" ry="14" fill={P.ink} opacity=".08"/><path d="M-62-65H62L49 75Q0 107-49 75Z" fill={P.white} stroke={P.blue} strokeWidth="5"/><ellipse cy="-65" rx="62" ry="16" fill={P.paper} stroke={P.blue} strokeWidth="5"/><path d="M62-38C130-45 118 62 53 50" fill="none" stroke={P.blue} strokeWidth="12"/></g>
 const sheet=(x:number,y:number,color:string,rotation:number,delay:number,s:string,i:number)=><g {...part(`row-${i}`,`文档 ${i+1}`)} style={show(delay,0,40)}><g transform={`translate(${x} ${y}) rotate(${rotation*Math.min(1,t/.7)})`}><path d="M-130-165H88L140-112V170H-130Z" fill={P.ink} opacity=".08" transform="translate(9 13)"/><path d="M-130-165H88L140-112V170H-130Z" fill={color}/><path d="M88-165V-112H140" fill={P.white} opacity=".6"/>{tx(-94,-92,`0${i+1}`,30)}{label(0,5,s,`text-${i}`,44)}<path d="M-84 65H90M-84 96H45" stroke={P.ink} strokeWidth="5" opacity=".45"/></g></g>
 const head=content.title.split('|')
 const metrics=items.slice(0,mode==='metrics'?2:1).map((s,i)=>{const [name,value,sub='']=s.split('|'),n=Number.parseFloat(value);return {label:name,n:Number.isFinite(n)?n:undefined,c:mode==='metric-two'||i?P.sage:P.blue,sub}})
 const cost=(items[0]??'—|—|每小时').split('|')
 const titleSize=Math.min(68,950/Math.max(1,...head.map(s=>s.length)))
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" className="field-notes-motion" data-field-notes={mode} style={{fontFamily:'PingFang SC, sans-serif',display:'block'}}>
  {!overlay&&<g {...part('backdrop','矿物色细节')}><circle cx="990" cy="185" r="210" fill={P.sand} opacity=".09"/></g>}
  <g opacity={mode==='outro'?1:ease((duration-t)/.24)}>
   {!overlay&&<><g style={show(.02)}><path d="M64 124H108" stroke={P.blue} strokeWidth="7"/>{tx(125,135,'FIELD NOTES / AI 与现实',24,P.muted)}</g><g {...part('title','主标题')} style={show(.05,0,22)}>{head.map((s,i)=><g key={i}>{tx(60,333+i*92,s,titleSize)}</g>)}</g>{line('M60 468H1020',.15,P.line,2)}</>}
   {mode==='media'&&<g>{items.map((s,i)=>pill(60+(i%2)*495,1250+Math.floor(i/2)*120,465,s,i%2?P.sand:P.sage,i))}</g>}
   {(mode==='metrics'||mode==='metric-one'||mode==='metric-two')&&<g>
    {metrics.map((v,i)=>{const y=570+i*490;return <g {...part(`row-${i}`,v.label)} key={i} style={show(i*.2,0,30)}><path d={`M60 ${y}H935L1018 ${y+82}V${y+380}H60Z`} fill={P.white}/>{tx(95,y+64,v.label,34,P.muted)}<g {...part(`number-${i}`,'原文数值')} >{tx(95,y+235,v.n===undefined?'未设数值':`${(v.n*p(.15+i*.18,.6)).toFixed(1)}%`,118,v.c)}</g>{tx(95,y+305,v.sub,32,P.muted)}<path d={`M95 ${y+340}H975`} stroke={P.line} strokeWidth="7"/><path d={`M95 ${y+340}H${95+880*Math.max(0,Math.min(100,v.n??0))/100*p(.2+i*.18,.6)}`} stroke={v.c} strokeWidth="9" strokeLinecap="round"/></g>})}
   </g>}
   {mode==='short-tasks'&&<g>
    <g {...part('drawer','拉开抽屉')} style={show(.1,-55,0)}><path d="M110 680H490V1000H110Z" fill={P.sand}/><path d="M90 780H470V1035H90Z" fill={P.white} stroke={P.blue} strokeWidth="4" transform={`translate(0 ${p(.25,1.4)*95})`}/><path d="M245 864H325" stroke={P.ink} strokeWidth="9" strokeLinecap="round" transform={`translate(0 ${p(.25,1.4)*95})`}/>{tx(290,1240,items[0]??'拉开抽屉',48,P.ink,'middle')}</g>
    <g {...part('blocks','砌积木')} style={show(.25,55,0)}>{[0,1,2].map(i=><g key={i} transform={`translate(${640+i%2*130} ${980-Math.floor(i/2)*130-140*(1-p(.4+i*.25))})`} opacity={p(.4+i*.25)}><path d="M0 0L65-35L130 0L65 36Z" fill={P.sand}/><path d="M0 0V110L65 145V36Z" fill={P.sage}/><path d="M65 36L130 0V110L65 145Z" fill={P.blue}/></g>)}{tx(780,1240,items[1]??'砌积木',48,P.ink,'middle')}</g>
   </g>}
   {mode==='digital'&&<g>
    {sheet(255,815,P.sand,-8,.12,items[0]??'写文章',0)}
    <g {...part('row-1','绘图色盘')} style={show(.3,50,0)}><circle cx="790" cy="815" r="175" fill={P.sage}/>{[P.blue,P.sand,P.paper,P.ink].map((c,i)=><circle key={c} cx={790+95*Math.cos(i*1.4)} cy={815+95*Math.sin(i*1.4)} r="28" fill={c}/>)}<path d="M680 932L900 695" stroke={P.white} strokeWidth="23" strokeLinecap="round"/>{label(790,1090,items[1]??'画图','text-1',50)}</g>
    <g {...part('row-2','代码窗口')} style={show(.5,0,45)}><path d="M180 1220H900V1490H180Z" fill={P.ink}/><circle cx="216" cy="1255" r="8" fill={P.sand}/><path d={`M235 1310H${235+Math.min(1,p(.7,1.4))*480} M235 1360H${235+p(.9,1.4)*370}`} stroke={P.sage} strokeWidth="12"/>{label(540,1450,items[2]??'写代码','text-2',52)}</g>
   </g>}
   {mode==='cup-fixed'&&<g {...part('cup','受控环境杯子')} style={show(.12)}><path d="M180 1210H900" stroke={P.sand} strokeWidth="24"/>{cup(540,1040,1.7)}{pill(270,1360,540,items[0]??'永遠喺枱中間',P.sage,0)}</g>}
   {(mode==='cups'||mode==='variables')&&<g>
    {mode==='cups'?<><g style={show(.1,-30,0)}><path d="M85 650H510V1350H85Z" fill={P.white}/>{tx(298,730,'受控环境',43,P.blue,'middle')}{line('M130 1140H470',.2,P.sand,15)}{cup(300,1030,.8)}{tx(298,1270,items[0]??'位置固定',36,P.muted,'middle')}</g><g style={show(.3,30,0)}><path d="M560 650H995V1350H560Z" fill={P.sage}/>{tx(777,730,'真实环境',43,P.ink,'middle')}{line('M610 1140H955',.3,P.ink,11)}{cup(675,1000,.8,-14)}<path d="M830 1075L820 930L862 953L894 926L929 1080" fill={P.sand}/><circle cx="850" cy="989" r="4" fill={P.ink}/><circle cx="898" cy="989" r="4" fill={P.ink}/>{tx(777,1270,items[1]??'变量会改变',36,P.ink,'middle')}</g></>:<><g {...part('cup','杯子对象')} style={show(.1)}>{cup(540,1000,1.55,Math.sin(t*.8)*7)}</g>{['台边','梳化罅','猫爪下面'].map((s,i)=><g key={s} {...part(`row-${i}`,s)} style={show(.25+i*.35)}><g transform={`translate(${[220,820,360][i]} ${[690,900,1320][i]})`}><ellipse rx="170" ry="85" fill={[P.sage,P.sand,P.blue][i]}/>{label(0,16,items[i]??s,`text-${i}`,44)}</g></g>)}{line('M350 710Q540 540 730 840M820 1010Q850 1310 540 1330',.6,P.muted,4)}</>}
   </g>}
   {mode==='truth'&&<g>
    <g {...part('graphic','陌生任务扫描')} style={show(.1)}><circle cx="540" cy="940" r="270" fill={P.white}/><g transform={`rotate(${t*9} 540 940)`}><ellipse cx="540" cy="940" rx="285" ry="140" fill="none" stroke={P.blue} strokeWidth="4"/><path d="M540 660V1220" stroke={P.sand} strokeWidth="4" strokeDasharray="6 15"/></g><path d="M410 835L635 805L700 1000L525 1110L365 1000Z" fill={P.sage}/>{tx(540,995,'？',150,P.ink,'middle')}{line('M400 1100L505 1180L705 920',1,P.blue,13)}</g>{pill(160,1370,760,items[0]??'从未见过 → 仍然做得到',P.sand,0)}
   </g>}
   {mode==='data'&&<g>
    <g {...part('operator','人类操作示意')} style={show(.1)}><circle cx="220" cy="800" r="68" fill={P.sand}/><path d="M130 1060V950Q220 850 310 950V1060Z" fill={P.blue}/><path d={`M275 980L${380+Math.sin(t)*10} 920L465 990`} fill="none" stroke={P.ink} strokeWidth="18" strokeLinecap="round"/>{tx(220,1180,items[0]??'人类示范',44,P.ink,'middle')}</g>
    <g {...part('robot','机器人示意')} style={show(.25)}><rect x="690" y="750" width="170" height="140" rx="65" fill={P.ink}/><path d="M724 810H825" stroke={P.sage} strokeWidth="8"/><path d="M665 1060L680 920H870L895 1060Z" fill={P.sage}/>{tx(780,1180,items[1]??'机器人学习',44,P.ink,'middle')}</g>
    {line('M330 1280C530 1100 580 1450 780 1280',.4,P.blue,7)}{[0,1,2,3,4].map(i=>{const x=330+((t*.18+i*.2)%1)*450;return <circle key={i} cx={x} cy={1280+Math.sin((x-330)/450*Math.PI*2)*45} r="9" fill={P.sand}/>})}{tx(540,1475,items[2]??'真实数据，逐步积累',52,P.ink,'middle')}
   </g>}
   {mode==='cost'&&<g {...part('ticket','数据成本票券')} style={show(.12,0,35)}><path d="M80 680H1000V1340H80V1205Q140 1205 140 1145T80 1085Z" fill={P.white}/><path d="M810 720V1300" stroke={P.line} strokeWidth="3" strokeDasharray="9 12"/>{tx(130,800,items[1]??'数据成本 · 参考区间',35,P.muted)}{tx(130,1010,cost[0]??'—',112,P.blue)}{tx(130,1165,cost[1]??'—',106,P.ink)}{tx(130,1280,cost[2]??'',44,P.muted)}<g transform={`translate(912 1010) rotate(-90)`}>{tx(0,0,'REAL DATA / COST',26,P.muted,'middle')}</g></g>}
   {mode==='tasks'&&<g>
    {items.slice(0,3).map((s,i)=>sheet([235,785,530][i],[790,900,1300][i],[P.sage,P.sand,P.blue][i],[-8,7,-3][i],.1+i*.25,s,i))}
    {line('M360 780C530 610 590 680 650 760M730 1080Q750 1330 680 1330',.45,P.muted,4)}
   </g>}
   {(mode==='question'||mode==='outro')&&<g>
    <g {...part('question','提问标记')} style={show(.08,-40,0)}><circle cx="305" cy="825" r="210" fill={P.sage}/>{tx(305,910,'？',240,P.ink,'middle')}<circle cx="305" cy="825" r="235" fill="none" stroke={P.blue} strokeWidth="3" strokeDasharray="8 16" transform={`rotate(${t*7} 305 825)`}/></g>
    {items.slice(0,3).map((s,i)=>pill(460-i*90,1090+i*155,550+i*60,s,i%2?P.sage:P.sand,i))}
   </g>}
   {(mode==='identity'||mode==='aside')&&<g style={show(.05,-25,0)} {...part('panel','人物下方说明')}><path d="M40 1190H925L1010 1280V1575H40Z" fill={P.paper}/><circle cx="122" cy="1280" r="38" fill={P.sage}/><path d="M105 1280L120 1295L145 1266" stroke={P.ink} strokeWidth="6" fill="none"/>{head.map((s,i)=><g key={i}>{tx(180,1300+i*78,s,Math.min(58,775/Math.max(1,s.length)))}</g>)}{items.map((s,i)=><g key={i}>{tx(85,1490+i*53,s,36,P.muted)}</g>)}</g>}
   {content.note&&<g {...part('note','来源与限定说明')} style={show(.4)}>{content.note.split('|').map((s,i)=><g key={i}>{tx(60,1590+i*48,s,Math.min(29,960/Math.max(1,s.length)),overlay?P.white:P.muted)}</g>)}</g>}
  </g>
 </svg>
}
