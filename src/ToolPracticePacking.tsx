import type {ScriptContent} from './arrangement'
import {ColorIcon} from './ColorIcon'
import {toolPalette as C,toolPackZone,toolItem,toolEnter,toolPackEnvelope,toolPackAction,toolClick,toolTextSize,toolPortraitPack,toolFlowPack,toolKeywordSemantic,toolKeywordAccentEnabled,toolEnvelope,toolLogoGrid,toolShowcaseEnabled} from './toolPracticeMotion'

const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
/** An actual tool-window object for the spoken invitation to show one's tool.
 * It is a generic toolbox, not an imitation branded product or another title. */
export function ToolShowcaseObject({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 if(!toolShowcaseEnabled(content)||t<0||t>=duration)return null
 const p=toolEnter(t,.08,.42)
 return <g {...part('showcase-tool-object','展开并展示工具应用')} data-tool-showcase="applications" opacity={toolEnvelope(t,duration)}>
  <g transform={`translate(0 ${18*(1-p)})`} opacity={p}>
   <rect x="300" y="1115" width="480" height={218*p} rx="18" fill={C.ink} fillOpacity=".93"/>
   <path d="M320 1157H760" fill="none" stroke={C.muted} strokeWidth="2" pathLength="1" strokeDasharray={`${p} 1`}/>
   <g {...part('showcase-frame','工具窗口的展示边框')} fill="none" stroke={C.paper} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M330 1115H750Q780 1115 780 1145V1303Q780 1333 750 1333H330Q300 1333 300 1303V1145Q300 1115 330 1115Z" pathLength="1" strokeDasharray={`${p} 1`}/>
    <path d="M324 1137H362M737 1137H756" strokeWidth="3"/>
   </g>
  </g>
  {(['html','editvideo','file'] as const).map((icon,i)=>{
   const delay=.22+i*.16
   if(t<delay)return null
   const progress=toolEnter(t,delay,.28),x=348+i*144
   return <g key={icon} {...part(`showcase-app-${i}`,'可展示的工具应用')} data-tool-app-icon={icon} opacity={progress} transform={`translate(${x} ${1195+24*(1-progress)})`}>
    <svg width="96" height="96" viewBox="0 0 100 100"><ColorIcon kind={icon} time={t} motion={content.motion??1}/></svg>
    <path d="M15 109H81" fill="none" stroke={C.paper} strokeWidth="2" strokeLinecap="round" pathLength="1" strokeDasharray={`${toolEnter(t,delay+.15,.24)} 1`}/>
   </g>
  })}
 </g>
}
/** Explicit opt-in for the new explanatory gaps. Legacy keyword motion=1 is
 * unchanged; this small chest-level object does not add another text line. */
export function ToolKeywordAccent({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 if(!toolKeywordAccentEnabled(content)||t<0||t>=duration)return null
 const items=content.items.map(toolItem),first=items.length?Math.min(...items.map(item=>item.delay)):0
 if(t<first)return null
 const {icon,action}=toolKeywordSemantic(content.title),p=toolEnter(t,first,.35),next=items.find(item=>item.delay>first)?.delay??first+.38
 const stroke=(d:string,progress=1)=> <path d={d} fill="none" stroke={C.green} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${progress} 1`}/>
 const iconImage=(x:number,y:number,size:number,id:string)=><svg {...part(id,'与口播对应的语义图标')} x={x} y={y} width={size} height={size} viewBox="0 0 100 100"><ColorIcon kind={icon} time={t} motion={content.motion??1}/></svg>
 return <g data-tool-keyword-accent={action} {...part('keyword-object','重点词的语义对象与过程')} opacity={toolEnvelope(t,duration)}>
  {action==='three'?<g>
   {[0,1,2].map(i=>{const delay=i===0?first:i===1?next:Math.max(next+.32,first+.7);if(t<delay)return null;const at=toolEnter(t,delay,.24);return <g key={i} {...part(`keyword-stage-${i}`,`第 ${i+1} 个动作`)} opacity={at}>
    {iconImage(390+i*120,1176,60,`keyword-icon-${i}`)}
    {i>0&&stroke(`M${330+i*120} 1206H${390+i*120}`,at)}
    {t>=delay+.18&&<g transform={`translate(${439+i*120} 1232)`}>{stroke('M-6 0L-1 5L8-6',toolEnter(t,delay+.18,.18))}</g>}
   </g>})}
  </g>:<g>
   <g opacity={p}>{iconImage(360,1167,80,'keyword-icon')}</g>
   {stroke('M454 1207H489',p)}
   {action==='message'?<g {...part('keyword-message','从模糊想法到明确需求的气泡')}>
    {stroke('M510 1175H700V1233H553L530 1249V1233H510Z',toolEnter(t,first+.12,.4))}
    {stroke('M535 1194H669M535 1213H626',toolEnter(t,first+.38,.45))}
   </g>:action==='warning'?<g {...part('keyword-warning','定位上手时容易踩的坑')}>
    {stroke('M603 1166L652 1244H554Z',toolEnter(t,first+.12,.4))}
    {stroke('M603 1190V1212M603 1227V1228',toolEnter(t,first+.38,.3))}
   </g>:action==='workflow'?<g {...part('keyword-workflow','业务环节按顺序连通')}>
    {[0,1,2,3].map(i=>{const delay=first+.14+i*.18;if(t<delay)return null;return <g key={i} {...part(`keyword-business-${i}`,'业务环节')}>
     {stroke(`M${510+i*62} 1189H${543+i*62}V1222H${510+i*62}Z`,toolEnter(t,delay,.2))}
     {i>0&&stroke(`M${481+i*62} 1206H${510+i*62}`,toolEnter(t,delay,.2))}
    </g>})}
   </g>:action==='build'?<g {...part('keyword-build','工具页面逐行搭建')}>
    {stroke('M511 1174H704V1240H511Z',toolEnter(t,first+.12,.4))}
    {[0,1,2].map(i=>t<first+.3+i*.15?null:<g key={i}>{stroke(`M533 ${1190+i*15}H${i===2?626:679}`,toolEnter(t,first+.3+i*.15,.3))}</g>)}
   </g>:action==='click'?<g {...part('keyword-play-click','切换为跟着演示操作')}>
    {stroke('M535 1178H678V1238H535Z',toolEnter(t,first+.12,.35))}
    {stroke('M588 1190L620 1208L588 1226Z',toolEnter(t,first+.3,.24))}
    {t>=first+.45&&<g transform={`translate(${648-13*toolEnter(t,first+.45,.25)} ${1220-10*toolEnter(t,first+.45,.25)})`} opacity={toolEnter(t,first+.45,.2)}><path d="M0 0V36L10 26L20 45L28 40L18 21L34 21Z" fill={C.ink} stroke={C.paper} strokeWidth="2"/>{toolClick(t,first+.72)>0&&<path d="M-11-1L-21-5M-3-12L-7-22M10-8L15-16" stroke={C.green} strokeWidth="3" fill="none" opacity={toolClick(t,first+.72)}/>}</g>}
   </g>:action==='check'?<g {...part('keyword-complete','完整跟练后的完成反馈')}>
    {stroke('M530 1178H680V1238H530Z',toolEnter(t,first+.12,.35))}
    {stroke('M581 1205L599 1221L634 1189',toolEnter(t,first+.38,.4))}
   </g>:action==='open'?<g {...part('keyword-open','开放名额的可进入状态')}>
    {stroke('M570 1171H668V1243H570V1171',toolEnter(t,first+.12,.35))}
    {stroke('M532 1207H620M601 1189L620 1207L601 1225',toolEnter(t,first+.35,.45))}
   </g>:<g {...part('keyword-connection','理解与下一步的指向关系')}>
    {stroke('M515 1207H688M670 1192L688 1207L670 1222',toolEnter(t,first+.12,.55))}
    {t>=first+.4&&<rect x="704" y="1190" width="34" height="34" rx="7" fill={C.pale} stroke={C.green} strokeWidth="3" opacity={toolEnter(t,first+.4,.3)}/>}
   </g>}
  </g>}
 </g>
}
/** Rich *process* accents around real supplied PNGs, not another simulated UI.
 * Occupancy: header48..118 / real image160..630 / feedback650..730.
 * The image is a separately editable real layer; this overlay never crops it. */
export function ToolPracticePacking({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 if(t<0||t>=duration)return null
 const mode=content.value,zone=toolPackZone(content.note),items=content.items.map(toolItem),action=toolPackAction(content.title),first=items[0]?.delay??0,portrait=mode==='imagepack'&&toolPortraitPack(content.title),flow=mode==='imagepack'&&toolFlowPack(content.title)
 const text=(x:number,y:number,label:string,size=44,fill:string=C.ink,anchor:'start'|'middle'='start')=><text x={x} y={y} fontSize={size} fontWeight="650" fill={fill} textAnchor={anchor}>{label}</text>
 const stroke=(path:string,progress=1,color:string=C.green,width=4)=><path d={path} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${progress} 1`}/>
 const check=(x:number,y:number,delay:number,scale=1)=><g transform={`translate(${x} ${y}) scale(${scale})`}>{stroke('M-17 0L-3 14L22-16',toolEnter(t,delay,.26),C.green,5)}</g>
 const pointer=(x:number,y:number,delay:number,scale=1)=>{
  if(t<delay)return null
  const p=toolEnter(t,delay,.25),hit=toolClick(t,delay+.3)
  return <g {...part('operation-cursor','光标定位与点击')} transform={`translate(${x+20*(1-p)} ${y+14*(1-p)}) scale(${scale})`} opacity={p}>
   <path d="M0 0L0 51L15 37L28 63L39 57L26 32L48 30Z" fill={C.ink} stroke={C.white} strokeWidth="3"/>
   {hit>0&&<g opacity={hit} stroke={C.green} strokeWidth="3" fill="none"><path d="M-17-2L-29-7M-9-17L-15-28M9-16L14-28"/></g>}
  </g>
 }
 const bubble=(index:number,x:number,width:number,kind:'send'|'question'|'plain'|'copy'|'check'='plain',top=650)=>{
  const item=items[index]
  if(!item||t<item.delay)return null
  const p=toolEnter(t,item.delay,.22),iconX=x+(width<=300?34:47),labelX=x+(width<=300?67:90),iconY=top+34
  return <g key={index} {...part(`feedback-${index}`,item.label)} data-pack-feedback={kind} opacity={p}>
   <path d={`M${x+15} ${top}H${x+width-15}Q${x+width} ${top} ${x+width} ${top+15}V${top+49}Q${x+width} ${top+64} ${x+width-15} ${top+64}H${x+66}L${x+42} ${top+78}V${top+64}H${x+15}Q${x} ${top+64} ${x} ${top+49}V${top+15}Q${x} ${top} ${x+15} ${top}Z`} fill={kind==='question'?C.white:C.pale} stroke={C.line} strokeWidth="2"/>
   {kind==='send'?<g transform={`translate(${iconX} ${iconY})`}>{stroke('M-18-13L22 0L-18 13L-8 0Z',toolEnter(t,item.delay+.05,.35),C.green,3)}</g>:kind==='question'?text(iconX,top+46,'?',40,C.copper,'middle'):kind==='copy'?<g {...part('copy-state','复制后勾选反馈')} data-copy-state={t>=item.delay+.8?'copied':'ready'}>
    <g opacity={1-toolEnter(t,item.delay+.65,.2)}>{stroke(`M${iconX-10} ${top+30}V${top+13}H${iconX+17}V${top+44}H${iconX+7}M${iconX-19} ${top+27}H${iconX+6}V${top+57}H${iconX-19}Z`,1,C.green,3)}</g>{t>=item.delay+.65&&check(iconX,iconY,item.delay+.65,.8)}
   </g>:kind==='check'?check(iconX,iconY,item.delay+.08,.8):<g transform={`translate(${iconX} ${iconY})`}>{stroke('M-16 0H17M5-12L17 0L5 12',toolEnter(t,item.delay+.05,.35),C.green,3)}</g>}
   {text(labelX,top+45,item.label,toolTextSize(item.label,width<=300?34:38,width-(width<=300?90:120)),C.green)}
   {kind==='send'&&pointer(x+width-49,top+25,item.delay+.2,.55)}
   {kind==='copy'&&pointer(x+width-57,top+25,item.delay+.1,.55)}
  </g>
 }
 const icon=mode==='watch'?'video':mode==='aistart'?'html':mode==='stuck'?'idea':action==='copy'?'document':action==='verify'?'file':action==='target'?'picture':'arrow'
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" className="tool-practice-motion tool-practice-packing" data-tool-motion={mode} data-tool-zone={content.note} data-pack-action={action}>
  <g transform={`translate(0 ${zone.y})`} opacity={toolPackEnvelope(t,duration,content.minimal===true)}>
   <g {...part('pack-heading','当前步骤短标题')} opacity={toolEnter(t)}>
    <svg x="100" y="44" width="58" height="58" viewBox="0 0 100 100"><ColorIcon kind={icon} time={t} motion={content.motion??1}/></svg>
    {text(182,91,content.title,toolTextSize(content.title,52,770),C.ink)}
   </g>
   {!flow&&<g {...part('image-guide','真实素材边缘定位')} opacity={toolEnter(t,.05)}>
    {stroke(portrait?'M88 170V110H148 M602 110H662V170':'M88 205V145H148 M932 145H992V205 M88 585V645H148 M932 645H992V585',toolEnter(t,.05,.6),C.line,3)}
   </g>}
   {mode==='aistart'&&<>
    {(content.motion??1)>=2&&<g {...part('ai-choice-grid','任意 AI 的品牌选项承载')} data-ai-choice-count="5">
     {toolLogoGrid().map((slot,i)=>t<slot.delay?null:<g key={i} {...part(`ai-choice-${i}`,'可选择的真实 AI 品牌')} opacity={toolEnter(t,slot.delay)}>
      <rect x={slot.x-9} y={slot.y-9} width={slot.width+18} height={slot.height+18} rx="17" fill="none" stroke={i===0?C.green:C.line} strokeWidth={i===0?3:2} pathLength="1" strokeDasharray={`${toolEnter(t,slot.delay,.35)} 1`}/>
     </g>)}
     {stroke('M700 412H727V230H741',toolEnter(t,.3,.5),C.green,3)}
     {pointer(860,286,.55,.55)}
    </g>}
    {t>=first&&<g {...part('instruction-send','指令发送的描线路径')}>{stroke('M929 644H1010V570H982',toolEnter(t,first,.6),C.green,3)}</g>}
    {bubble(0,100,880,'send')}
   </>}
   {mode==='watch'&&<>
    {(content.motion??1)<2&&<g {...part('watch-window','观看演示的播放窗口')} opacity={toolEnter(t,.12)}>
     <rect x="760" y="250" width="220" height="160" rx="14" fill={C.white} stroke={C.line} strokeWidth="2"/>
     <svg x="831" y="277" width="78" height="78" viewBox="0 0 100 100"><ColorIcon kind="video" time={t} motion={content.motion??1}/></svg>
     {stroke('M786 383H954',toolEnter(t,.3,Math.max(.7,duration-.8)),C.green,5)}
    </g>}
    {bubble(0,100,420)}{bubble(1,560,420,'check')}
   </>}
   {mode==='stuck'&&<>
    {t>=first&&<g {...part('input-caret','开始输入时的定位光标')} transform={`translate(${970-13*toolEnter(t,first,.4)} 600)`}>
     {stroke('M-10-20H10M0-20V20M-10 20H10',toolEnter(t,first,.3),C.copper,4)}
     {stroke('M0 26V45H-72',toolEnter(t,first+.15,.5),C.copper,3)}
    </g>}
    {bubble(0,100,880,'question')}
   </>}
   {mode==='imagepack'&&<>
    {action==='target'&&t>=first&&<g {...part('problem-locator','沿素材边缘指出待修改位置')}>
     {stroke('M968 625H1010V360H973',toolEnter(t,first,.65),C.copper,4)}
     {stroke('M968 343V377M968 343H945M968 377H945',toolEnter(t,first+.35,.25),C.copper,4)}
     {pointer(984,373,first+.5)}
    </g>}
    {action==='verify'&&items.map((item,i)=>t<item.delay?null:<g key={i} {...part(`verification-${i}`,'验证完成反馈')}>
     <rect x="1005" y={275+i*112} width="46" height="46" rx="8" fill={C.pale}/>{check(1028,298+i*112,item.delay+.1,.6)}
    </g>)}
    {portrait?<g data-pack-layout="portrait-side">{bubble(0,700,300,'check',320)}{items.length>1&&bubble(1,700,300,'plain',530)}</g>:items.length===3?<g {...part('short-step-track','三个短动作逐项激活')}>
     {items.map((item,i)=>{if(t<item.delay)return null;const x=100+i*300,p=toolEnter(t,item.delay);return <g key={i} {...part(`step-${i}`,item.label)} opacity={p}>
      <rect x={x} y="650" width="280" height="64" rx="15" fill={C.pale}/>{check(x+39,684,item.delay+.1,.6)}
      {text(x+72,695,item.label,toolTextSize(item.label,36,190),C.green)}
      {i>0&&stroke(`M${x-20} 684H${x}`,toolEnter(t,item.delay,.3),C.green,3)}
     </g>})}
    </g>:<>{bubble(0,100,items.length===1?880:420,action==='copy'?'copy':action==='verify'?'check':action==='target'?'question':'plain')}{items.length>1&&bubble(1,560,420,action==='verify'?'check':'plain')}</>}
    {action==='steps'&&!portrait&&t>=first&&<g {...part('step-edge','当前步骤连接与落位')}>
     {stroke('M100 642H980',toolEnter(t,first,.65),C.line,2)}
     {stroke('M100 642H390',toolEnter(t,first+.08,.45),C.green,4)}
     {pointer(986,602,first+.2,.55)}
    </g>}
   </>}
  </g>
 </svg>
}
