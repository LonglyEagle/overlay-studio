import {useId} from 'react'
import type {ScriptContent} from './arrangement'
import {TravelGlyph} from './TravelMotionCard'
import {posterShape,posterTorus} from './posterMotions'
import {richColors as C,richProgress as p,richSpring as sp,richOrbit} from './travelRichMotion'

/** Source-specific MG scenes. Every pose, path and highlight is playhead-driven. */
export function TravelRichCard({content,elapsed,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const t=content.note==='objects-only'&&content.value==='understand'?elapsed*8.7/duration:elapsed
 const mode=content.value,id=useId().replace(/:/g,''),palette=content.palette??'blue',dark=palette==='indigo',ink=dark?'#f6f4ff':C.ink
 const colors=[C.blue,C.coral,C.mint,C.violet],exit=1-p(elapsed,duration-.3,.3),lower=content.note!=='objects-only'&&['ticket','send','busy','brief','verify','understand','outro'].includes(mode),headerY=Number(content.items[0])||455
 const tx=(x:number,y:number,s:string,size=38,color=ink,anchor:'start'|'middle'|'end'='start')=><text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} fontWeight="650">{s}</text>
 const glyph=(name:string,x:number,y:number,scale=1,color=C.ink)=> <g transform={`translate(${x} ${y}) scale(${scale})`} color={color}><TravelGlyph name={name} t={t}/></g>
 const detail=(name:string,i:number)=>name==='weather'?<g opacity=".65">{[-28,0,28].map((x,j)=><path key={j} d={`M${x} ${28+(t*24+j*8)%20}l-5 11`} stroke={C.ink} strokeWidth="3" strokeLinecap="round"/>)}</g>:name==='hotel'?<g>{[-16,16].map((x,j)=><rect key={j} x={x-4} y="-44" width="9" height="13" rx="1" fill={C.gold} opacity={.5+.5*Math.sin(t*2+j)}/>)}</g>:name==='route'?<circle cx={-10+35*Math.sin(t*1.4)} cy={-28+9*Math.cos(t*1.4)} r="5" fill={C.coral}/>:name==='clock'?<g transform={`rotate(${Math.min(1,p(t,Number(content.items[i]?.split('|')[2]??0),1.1))*120})`}><path d="M0-20V-46" stroke={C.blue} strokeWidth="4" strokeLinecap="round"/></g>:null
 const draw=(d:string,delay=0,color=C.blue,width=5,span=.8)=><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${p(t,delay,span)} 1`}/>
 const show=(delay=0,x=0,y=30)=>({opacity:p(t,delay,.3),transform:`translate(${x*(1-sp(t,delay))} ${y*(1-sp(t,delay))})`})
 const token=(name:string,label:string,x:number,y:number,color:string,i=0,delay=0,shape='circle')=><g key={i} data-part-id={`row-${i}`} data-part-label={label} {...show(delay)}><g transform={`translate(${x} ${y})`}>
  {shape==='ticket'?<path d="M-105-83H105V-18Q75-18 75 8T105 34V104H-105V34Q-75 34-75 8T-105-18Z" fill={color}/>:shape==='morph'?<polygon points={posterShape(t-delay,i).map(v=>`${v.x*1.45},${v.y*1.45}`).join(' ')} fill={color}/>:shape==='chat'?<path d="M-110-85Q-125-85-125-65V65Q-125 85-105 85H-55L-75 120L-15 85H105Q125 85 125 65V-65Q125-85 105-85Z" fill={color}/>:<circle r="103" fill={color}/>}
  {glyph(name,0,label?-17:0,1.15,C.ink)}{label&&tx(0,75,label,31,C.ink,'middle')}
 </g></g>
 const title=<g data-part-id="title" data-part-label="短标题" {...show(.03)}><path d="M65 1200H91" stroke={C.coral} strokeWidth="6"/>{tx(110,1213,content.title,38,C.ink)}</g>
 return <svg className="travel-rich" data-rich-mode={mode} viewBox="0 0 1080 1920" width="100%" height="100%" style={{display:'block',fontFamily:'PingFang SC, sans-serif'}}>
  <defs><linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f2f5ff"/><stop offset="1" stopColor={palette==='warm'?'#ffe2cb':palette==='flow'?'#d9f3e8':'#e4dcfa'}/></linearGradient><linearGradient id={`${id}-edge`}><stop stopColor={C.blue}/><stop offset=".5" stopColor={C.violet}/><stop offset="1" stopColor={C.coral}/></linearGradient><pattern id={`${id}-dots`} width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill={dark?'#c9c5ef':'#6174b0'} opacity=".17"/></pattern></defs>
  <g opacity={exit*p(t,0,.24)}>
   {lower&&<g data-part-id="panel" data-part-label="物件动效舞台"><rect x="30" y="1154" width="1020" height="520" rx="42" fill={`url(#${id}-paper)`}/><rect x="30" y="1154" width="1020" height="520" rx="42" fill={`url(#${id}-dots)`}/><path d="M75 1650H1005" stroke={`url(#${id}-edge)`} strokeWidth="3" opacity=".6"/>{title}</g>}
   {mode==='hook'&&<g transform="translate(155 1465)" opacity={p(t,.15)}><circle r={85+5*Math.sin(t*3)} fill={C.coral}/>{tx(0,34,'?',110,C.ink,'middle')}<circle r={110+12*p(t,.2,1)} fill="none" stroke={C.violet} strokeWidth="5" strokeDasharray="8 15" transform={`rotate(${t*28})`}/></g>}
   {mode==='ticket'&&<g>{[0,1,2].map(i=>{const f=sp(t,.1+i*.12),select=p(t,1.7,.7),x=540+(i-1)*285*f-285*select,y=1430+Math.abs(i-1)*20-25*select*(i===2?1:0),alpha=i===2?1:1-.65*select;return <g key={i} opacity={p(t,i*.12)*alpha} transform={`translate(${x} ${y+90*(1-f)}) rotate(${(i-1)*10*f*(1-select)})`} data-part-id={`ticket-${i}`} data-part-label={`套餐 ${i+1}`}><path d="M-130-100H130V-30Q100-30 100 0T130 30V100H-130V30Q-100 30-100 0T-130-30Z" fill={colors[i]}/><path d="M65-75V75" stroke={C.ink} strokeWidth="2" strokeDasharray="5 9" opacity=".4"/>{glyph('ticket',-36,-16,.9)}{tx(-35,65,'套餐',29,C.ink,'middle')}{tx(93,-48,`0${i+1}`,22,C.ink,'middle')}{i===2&&<g opacity={p(t,1.85)} transform={`translate(80 70) scale(${sp(t,1.85)})`}><circle r="43" fill={C.ink}/>{glyph('check',0,0,.48,C.white)}</g>}</g>})}</g>}
   {mode==='send'&&<g>
    <g opacity={1-.5*p(t,2.8)} transform={`translate(${245+565*p(t,2.8,.85)} ${1435-100*Math.sin(p(t,2.8,.85)*Math.PI)}) rotate(${-8+8*p(t,2.8,.85)}) scale(${1-.55*p(t,2.8,.85)})`} data-part-id="capture" data-part-label="截图送入对话"><rect x="-110" y="-130" width="220" height="260" rx="20" fill={C.white} stroke={C.blue} strokeWidth="5"/>{glyph('screenshot',0,-25,1.1)}<path d="M-65 55H65M-65 80H20" stroke={C.violet} strokeWidth="9" strokeLinecap="round"/></g>
    {draw('M385 1430C495 1330 610 1550 715 1430',1.1,C.blue,6,1.5)}
    {token('chat','AI',820,1430,C.mint,1,2.1,'chat')}
    <g opacity={p(t,3.77)} transform={`translate(935 1340) scale(${sp(t,3.77)})`}><circle r="40" fill={C.coral}/>{glyph('check',0,0,.5)}</g>
   </g>}
   {mode==='busy'&&<g>{content.items.map((s,i)=>{const [name,label,delay='0']=s.split('|'),a=richOrbit(t-Number(delay)*.2,i,content.items.length);return <g key={i} transform={`translate(${a.x} ${a.y}) rotate(${a.rotation})`} opacity={p(t,Number(delay),.3)} data-part-id={`row-${i}`} data-part-label={label}><path d="M-103-97H83L109-68V100H-103Z" fill={colors[i]}/><path d="M83-97V-68H109" fill={C.white} opacity=".5"/>{glyph(name,0,-20,1.15)}{detail(name,i)}{tx(0,76,label,31,C.ink,'middle')}<g transform={`translate(70 -65) rotate(${t*(i%2?18:-18)})`}><circle r="12" fill="none" stroke={C.ink} strokeWidth="3" strokeDasharray="3 4"/></g></g>})}{draw('M110 1610H970',4.25,C.blue,4,.8)}<circle cx={110+860*p(t,4.25,1.6)} cy="1610" r="9" fill={C.coral}/></g>}
   {mode==='brief'&&<g>{content.items.map((s,i)=>{const[name,label,delay='0']=s.split('|'),active=p(t,Number(delay),.4),pulse=p(t,Number(delay),.25)*(1-p(t,Number(delay)+.5,.3));return <g key={i} opacity={active} transform={`translate(${150+i*260} ${1430+55*(1-sp(t,Number(delay)))})`} data-part-id={`row-${i}`} data-part-label={label}><polygon points={posterShape(t-Number(delay),i).map(v=>`${v.x*1.43},${v.y*1.43}`).join(' ')} fill={colors[i]}/><circle r={105+20*pulse} fill="none" stroke={colors[i]} strokeWidth="5" opacity={pulse}/>{glyph(name,0,-20,1.1)}{detail(name,i)}{tx(0,74,label,30,C.ink,'middle')}<path d="M-65 125H65" stroke={C.blue} strokeWidth="5" pathLength="1" strokeDasharray={`${p(t,Number(delay)+.2,.5)} 1`}/></g>})}</g>}
   {mode==='route'&&<g transform="translate(850 1440)" opacity={p(t,.08)} data-part-id="compass" data-part-label="方向转变"><circle r="110" fill={C.mint}/><g transform={`rotate(${-85+150*p(t,.15,1.25)})`}><path d="M0-80L23 0H-23Z" fill={C.blue}/><path d="M0 80L23 0H-23Z" fill={C.coral}/></g><circle r="120" fill="none" stroke={C.violet} strokeWidth="4" strokeDasharray="2 18"/>{tx(0,155,content.title,32,C.ink,'middle')}</g>}
   {(mode==='media'||mode==='choices')&&<g>
    {headerY<1000&&content.items[0]!=='none'&&<g data-part-id="source-symbol" data-part-label="素材段图形导视" {...show(.1,-25,0)}><g transform="translate(230 245)"><circle r="118" fill={dark?'#333a68':'#dedfff'}/><g transform={`rotate(${t*13})`}><circle r="144" fill="none" stroke={C.violet} strokeWidth="3" strokeDasharray="4 12"/><path d="M-145 0A145 145 0 0 1 145 0" fill="none" stroke={C.coral} strokeWidth="6"/></g><polygon points={posterShape(t,1).map(v=>`${v.x*1.2},${v.y*1.2}`).join(' ')} fill={mode==='choices'?C.coral:C.mint}/>{glyph(mode==='choices'?'ticket':content.title.includes('优先')?'search':'route',0,0,1.2,C.ink)}</g>{draw('M395 245Q540 155 675 245',.3,dark?'#6973a5':'#abb9df',3,1.2)}</g>}
    {content.items[0]!=='none'&&content.title&&<g data-part-id="source-marker" data-part-label="真实素材标记" opacity={p(t,.08)}><rect x="60" y={headerY} width="9" height="58" rx="4" fill={C.coral}/>{tx(88,headerY+37,content.title,35,ink)}{content.note&&tx(60,headerY+95,content.note,24,dark?'#aab5dd':'#6e7a9b')}</g>}
    {content.items[1]!=='no-footer'&&<g><path d="M60 1592H1020" stroke={dark?'#4b5074':'#ced5e9'} strokeWidth="2"/>
    <path d={`M60 1592H${60+960*p(t,.3,Math.max(1,duration-.6))}`} stroke={`url(#${id}-edge)`} strokeWidth="5" strokeLinecap="round"/>
    {[0,1,2].map(i=><circle key={i} cx={85+i*28} cy="1550" r="5" fill={colors[i]} opacity={.5+.5*Math.sin(t*2-i)}/>)}</g>}
    {mode==='choices'&&content.items[1]!=='no-footer'&&t<5.146&&<g opacity={p(t,4)*(1-p(t,4.8,.346))}><rect x="710" y="650" width="300" height="328" rx="18" fill="none" stroke={C.coral} strokeWidth="7" pathLength="1" strokeDasharray={`${p(t,4,.65)} 1`}/>{glyph('cursor',984,950,.7,C.coral)}</g>}
   </g>}
   {mode==='boat'&&<g>
    {tx(70,495,content.title,47)}
    <g transform="translate(540 930)" data-part-id="clock" data-part-label="一个小时的时间约束"><circle r="240" fill={C.white}/><circle r="220" fill="none" stroke={C.violet} strokeWidth="16" opacity=".25"/><circle r="220" fill="none" stroke={C.blue} strokeWidth="17" strokeLinecap="round" pathLength="1" strokeDasharray={`${p(t,.15,2.4)} 1`} transform="rotate(-90)"/>{[0,1,2,3,4,5,6,7,8,9,10,11].map(i=><path key={i} d="M0-178V-197" stroke={C.ink} strokeWidth="4" transform={`rotate(${i*30})`}/>)}<g transform={`rotate(${360*p(t,.15,2.4)})`}><path d="M0 15V-158" stroke={C.ink} strokeWidth="8" strokeLinecap="round"/></g><circle r="13" fill={C.coral}/>{tx(0,110,'1 小时',65,C.ink,'middle')}</g>
    {token('boat','坐船',255,1390,C.mint,0,.3)}{token('fork','吃饭',825,1390,C.coral,1,.7)}{draw('M380 1390Q540 1250 700 1390',1.1,C.blue,6)}
   </g>}
   {mode==='verify'&&<g>
    {token('wallet','票价',245,1430,C.coral,0,.1,'ticket')}{token('clock','营业时间',835,1430,C.mint,1,.5)}
    <g transform={`translate(${220+620*p(t,.6,2.1)} ${1450-70*Math.sin(p(t,.6,2.1)*Math.PI)})`} data-part-id="scan" data-part-label="信息核对扫描"><circle r="85" fill={C.white} fillOpacity=".25" stroke={C.blue} strokeWidth="9"/><path d="M60 60L116 116" stroke={C.blue} strokeWidth="16" strokeLinecap="round"/></g>
    <g {...show(2.5)}>{tx(540,1625,'再确认',31,C.blue,'middle')}</g>
   </g>}
   {mode==='understand'&&<g>
    {[0,1,2].map(i=>{const q=p(t,5.667,1.4),x=220+i*130+(760-220-i*130)*q,y=1390+i*47-90*Math.sin(q*Math.PI);return <g key={i} transform={`translate(${x} ${y}) rotate(${(-8+i*8)*(1-q)}) scale(${1-.55*q})`} opacity={(1-q)*p(t,i*.35)} data-part-id={`app-${i}`} data-part-label="软件窗口"><rect x="-130" y="-85" width="260" height="170" rx="18" fill={colors[i]}/><path d="M-130-45H130M-90-8H80M-90 25H30" stroke={C.ink} strokeWidth="5" opacity=".4"/>{glyph('cursor',70,60,.65)}</g>})}
    {draw('M260 1560Q540 1310 820 1450',5.667,C.blue,5,1.3)}
    <g opacity={p(t,6.6)} transform={`translate(${765-225*p(t,7.2,.8)} 1420) scale(${.7+.3*sp(t,6.6)})`} data-part-id="dialogue" data-part-label="从操作到理解"><path d="M-170-125H170V85H-50L-120 140L-100 85H-170Z" fill={C.violet}/>{[-80,-40,0,40,80].map((x,i)=><path key={x} d={`M${x} ${-20-32*(.5+.5*Math.sin(t*4+i))}V${20+32*(.5+.5*Math.sin(t*4+i))}`} stroke={C.ink} strokeWidth="10" strokeLinecap="round"/>)}</g>
    {content.note!=='objects-only'&&<g opacity={p(t,7.467)}>{tx(815,1600,'理解需求',36,C.blue,'middle')}</g>}
   </g>}
   {mode==='updates'&&<g><path d="M120 535H960" stroke="#d5dbed" strokeWidth="8"/>{[0,1,2].map(i=><g key={i} transform={`translate(${150+i*390} 535)`}><circle r="32" fill={colors[i]}/>{glyph(i===0?'boat':i===1?'clock':'route',0,0,.42)}</g>)}<circle cx={150+780*p(t,.1,4.3)} cy="535" r="40" fill="none" stroke={C.blue} strokeWidth="5"/></g>}
   {mode==='outro'&&<g>
    <g transform="translate(540 1420)" data-part-id="orbit" data-part-label="线框环绕收束">{posterTorus(t).map((v,i)=><path key={i} d={v.d} fill="none" stroke={i%3?C.blue:C.violet} strokeWidth="1.2" opacity=".28"/>)}</g>
    {[0,1,2].map(i=>{const q=p(t,.2+i*.12,1.4),a=i*2.1;return <g key={i} opacity={1-p(t,1.6,.5)} transform={`translate(${540+Math.cos(a)*220*(1-q)} ${1420+Math.sin(a)*150*(1-q)}) scale(${1-.6*q})`}>{glyph('window',0,0,1.4,colors[i])}</g>})}
    <g opacity={p(t,1.3)} transform={`translate(540 1420) scale(${sp(t,1.3)})`}><path d="M-130-90H130V75H-10L-65 120L-50 75H-130Z" fill={C.mint}/>{glyph('chat',0,0,1.25)}</g>
   </g>}
  </g>
 </svg>
}
