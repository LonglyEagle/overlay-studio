import type {ReactNode} from 'react'
import type {ScriptContent} from './arrangement'
import {toolPalette as C,toolEnter,toolEnvelope,toolFocus,toolItem,toolSegments,toolTextSize,toolZone,toolColor,toolRowReveal,toolPackingModes,toolShowcaseEnabled} from './toolPracticeMotion'
import {ToolPracticePacking,ToolKeywordAccent,ToolShowcaseObject} from './ToolPracticePacking'
import './toolPractice.css'

const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
/** Native editable SVG; intended to accompany the presenter, never replace it with a slide. */
export function ToolPracticeCard({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 if(t<0||t>=duration)return null
 if(toolPackingModes.has(content.value))return <ToolPracticePacking content={content} elapsed={t} duration={duration}/>
 const mode=content.value,items=content.items.map(toolItem),zone=toolZone(content.note),overlay=content.note==='overlay'
 const color=overlay?C.paper:C.ink, muted=overlay?'#dedfd7':C.muted
 const text=(x:number,y:number,label:string,size=48,fill:string=color,anchor:'start'|'middle'|'end'='start')=><text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight="650">{label}</text>
 const line=(x1:number,y1:number,x2:number,y2:number,progress=1,stroke:string=C.green,width=4)=><path d={`M${x1} ${y1}L${x1+(x2-x1)*progress} ${y1+(y2-y1)*progress}`} stroke={stroke} strokeWidth={width} fill="none" strokeLinecap="round"/>
 const enter=(id:string,label:string,delay:number,children:ReactNode)=><g key={id} {...part(id,label)} opacity={toolEnter(t,delay)} transform={`translate(0 ${16*(1-toolEnter(t,delay))})`}>{children}</g>
 const check=(x:number,y:number,delay:number,scale=1,stroke:string=C.green)=><g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M-19 0L-4 15L23-18" pathLength="1" strokeDasharray={`${toolEnter(t,delay,.35)} 1`}/></g>
 const message=(x:number,y:number,delay:number)=><g transform={`translate(${x} ${y})`} fill="none" stroke={C.green} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M-72-49H72V39H-29L-61 65V39H-72Z"/><path d="M-43-16H42M-43 8H17" pathLength="1" strokeDasharray={`${toolEnter(t,delay,.5)} 1`}/></g>
 const cursor=(x:number,y:number,delay:number)=><g transform={`translate(${x} ${y})`} fill="none" stroke={C.green} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M-40-55L49 6L8 13L-7 52Z" fill={C.pale}/><path d="M30 38L52 64" opacity={toolEnter(t,delay,.3)}/></g>
 const title=(y:number,max=58)=>content.title.split('|').map((label,i)=><g key={i} {...part(`title-${i}`,label)}>{text(540,y+i*78,label,toolTextSize(label,max),color,'middle')}</g>)
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" className={`tool-practice-motion${overlay?' tool-practice-overlay':''}`} data-tool-motion={mode} data-tool-zone={content.note}>
  <ToolKeywordAccent content={content} elapsed={t} duration={duration}/>
  <ToolShowcaseObject content={content} elapsed={t} duration={duration}/>
  <g opacity={toolEnvelope(t,duration)} transform={`translate(0 ${zone.y})`}>
   {mode==='keyword'&&<g>{content.title.split('|').map((label,row)=>{
    const reveal=toolRowReveal(label,row,t,items)
    if(!reveal.visible)return null
    const segments=toolSegments(label,items),size=toolTextSize(label,overlay?72:76,880),widths=segments.map(s=>Array.from(s.text).length*size),total=widths.reduce((a,b)=>a+b,0)
    let x=540-total/2
    return <g key={row} opacity={reveal.opacity}>{segments.map((segment,index)=>{const w=widths[index],cx=x+w/2;x+=w;const item=items[segment.index],focus=item?toolFocus(t,item.delay):0,spoken=item&&t>=item.delay,fill=item?toolColor(color,overlay?'#b9e5bf':C.green,toolEnter(t,item.delay,.12)):color;return <g key={index} {...part(segment.index>=0?`word-${segment.index}`:`phrase-${row}-${index}`,segment.text)} transform={`translate(${cx} ${90+row*100}) scale(${1+.10*focus})`} data-emphasis={focus>.01?'active':'idle'}>{text(0,0,segment.text,size,fill,'middle')}{spoken&&line(-w*.43,18,w*.43,18,toolEnter(t,item.delay),overlay?'#b9e5bf':C.green,3)}</g>})}</g>
   })}</g>}
   {mode==='follow'&&<>
    {enter('say','说出一句',items[0]?.delay??.2,<>{message(285,205,items[0]?.delay??.2)}{text(285,355,items[0]?.label??'',54,C.ink,'middle')}</>)}
    <g {...part('relay','从口述到操作')}>{line(448,205,620,205,toolEnter(t,items[1]?.delay??.65,.4),C.copper)}<path d="M601 188L620 205L601 222" fill="none" stroke={C.copper} strokeWidth="4" opacity={toolEnter(t,items[1]?.delay??.65,.4)}/></g>
    {enter('do','跟着操作',items[1]?.delay??.65,<>{cursor(795,205,items[1]?.delay??.65)}{text(795,355,items[1]?.label??'',54,C.ink,'middle')}</>)}
   </>}
   {mode==='phone'&&<>
    {enter('input','说清需求的输入框',.05,<><rect x="104" y="48" width="872" height="330" rx="20" fill={C.white} stroke={C.line} strokeWidth="2"/>{content.title.split('|').map((label,i)=>{const typed=Array.from(label).slice(0,Math.floor(toolEnter(t,.22,Math.min(2,duration*.45))*Array.from(label).length)).join('');return <g key={i} {...part(`input-line-${i}`,label)}>{text(154,150+i*79,typed,toolTextSize(label,48,770),C.ink)}</g>})}<path d="M890 296H936M917 278L936 296L917 314" fill="none" stroke={C.green} strokeWidth="5" strokeLinecap="round" opacity={toolEnter(t,.5)}/></>)}
    {items.slice(0,2).map((item,i)=>enter(`response-${i}`,item.label,item.delay,<g key={i}>{check(155,440+i*85,item.delay+.08)}{text(210,456+i*85,item.label,46,C.green)}</g>))}
   </>}
   {(mode==='three'||mode==='brief')&&<>
    {items.slice(0,3).map((item,i)=>{const p=toolEnter(t,item.delay),active=t>=item.delay&&(i===2||t<(items[i+1]?.delay??Infinity));return <g key={i} {...part(`stage-${i}`,item.label)} opacity={p} transform={`translate(0 ${16*(1-p)})`}>
     <path d={`M146 ${75+i*174}V${166+i*174}`} stroke={active?C.green:C.line} strokeWidth="5"/>
     {text(185,131+i*174,`0${i+1}`,30,active?C.green:C.muted)}<g transform={`translate(290 ${135+i*174}) scale(${1+.045*toolFocus(t,item.delay)})`}>{text(0,0,item.label,toolTextSize(item.label,60,660),active?C.green:C.ink)}</g>
     {i<2&&line(185,184+i*174,928,184+i*174,p,C.line,2)}
    </g>})}
   </>}
   {mode==='search'&&<>
    {enter('search','关键词搜索',.05,<><rect x="100" y="44" width="880" height="114" rx="18" fill={C.white} stroke={C.line} strokeWidth="2"/><g fill="none" stroke={C.muted} strokeWidth="5"><circle cx="157" cy="96" r="18"/><path d="M170 110L187 127"/></g>{text(220,116,content.title,toolTextSize(content.title,45,700),C.muted)}</>)}
    {line(540,187,540,248,toolEnter(t,.4,.4),C.copper)}
    {items.slice(0,3).map((item,i)=>enter(`brief-${i}`,item.label,item.delay,<g key={i}><path d={`M137 ${316+i*91}H162`} stroke={C.green} strokeWidth="5"/>{text(195,331+i*91,item.label,toolTextSize(item.label,48,730),C.green)}</g>))}
   </>}
   {mode==='workflow'&&<>
    {items.slice(0,4).map((item,i)=>{const x=180+i*240,p=toolEnter(t,item.delay);return <g key={i} {...part(`node-${i}`,item.label)} opacity={p} transform={`translate(0 ${18*(1-p)})`}>
      <rect x={x-83} y="135" width="166" height="155" rx="15" fill={i===3?C.green:C.white} stroke={i===3?C.green:C.line} strokeWidth="2"/>{i===3?check(x,212,item.delay+.1,1.2,C.white):<g fill="none" stroke={C.green} strokeWidth="5" strokeLinecap="round">{i===0?<><path d={`M${x-28} 179H${x+28}V247H${x-28}Z`}/><path d={`M${x-13} 201H${x+13}M${x-13} 221H${x+5}`}/></>:i===1?<><path d={`M${x-28} 179H${x+28}V247H${x-28}Z`}/><path d={`M${x-12} 194H${x+12}M${x-12} 210H${x+12}M${x-12} 226H${x+12}`}/></>:<><path d={`M${x-25} 191H${x+24}V235H${x-25}Z`}/><path d={`M${x-16} 213L${x-4} 225L${x+15} 201`}/></>}</g>}
      {text(x,369,item.label,toolTextSize(item.label,43,210),C.ink,'middle')}
      {i<3&&<g>{line(x+96,212,x+144,212,toolEnter(t,items[i+1].delay,.3),C.copper,3)}<path d={`M${x+134} 202L${x+144} 212L${x+134} 222`} fill="none" stroke={C.copper} strokeWidth="3" opacity={toolEnter(t,items[i+1].delay)}/></g>}
     </g>})}
   </>}
   {mode==='comment'&&<>
    {!toolShowcaseEnabled(content)&&<g {...part('comment-mark','评论对话符号')} transform={`translate(540 ${overlay?20:120}) scale(.55)`}>{message(0,0,.1)}</g>}
    <g opacity={toolEnter(t,.1)}>{title(overlay?(toolShowcaseEnabled(content)?160:120):280,overlay?58:64)}</g>
    {items.slice(0,1).map((item,i)=>enter('comment-note',item.label,item.delay,<g key={i}>{text(540,overlay?(toolShowcaseEnabled(content)?260:225):440,item.label,43,muted,'middle')}</g>))}
   </>}
   {mode==='diagnosis'&&<>
    {enter('duration','原文三十分钟',.05,<>{text(100,250,'30',188,C.green)}{text(360,245,'分钟',54,C.ink)}{line(104,299,975,299,toolEnter(t,.15,.6),C.line,2)}</>)}
    <g opacity={toolEnter(t,.2)}>{title(405,58)}</g>
    {items.slice(0,1).map((item,i)=>enter('first-step',item.label,item.delay,<g key={i}>{text(540,540,item.label,43,C.muted,'middle')}</g>))}
   </>}
   {mode==='result'&&<>
    {enter('usable','通过检验',.05,<><rect x="100" y="45" width="880" height="118" rx="16" fill={C.pale}/>{check(166,104,.2)}{text(225,126,content.title,toolTextSize(content.title,54,690),C.green)}</>)}
    {items.slice(0,3).map((item,i)=>enter(`verified-${i}`,item.label,item.delay,<g key={i}>{check(164,262+i*105,item.delay+.05,.7)}{text(215,280+i*105,item.label,toolTextSize(item.label,48,715),C.ink)}</g>))}
   </>}
  </g>
 </svg>
}
