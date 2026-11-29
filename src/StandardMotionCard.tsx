import type {ScriptContent} from './arrangement'
import {standardColors as C,standardEnter as enter,standardFocus as focus,smooth,unit} from './standardMotion'

const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
/** All motion is a pure function of the timeline, including highlight handoffs. */
export function StandardMotionCard({content,elapsed,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const t=Math.max(0,elapsed),mode=content.value,compact=['hook','thesis','field','conclusion','question','identity'].includes(mode)
 const light=['fall','spectrum','context','classify'].includes(mode),bg=light?C.paper:C.ink,fg=light?C.ink:C.paper
 const items=content.items.map(v=>{const [label,start='0',end='999']=v.split('|');return {label,start:+start,end:+end}})
 const text=(x:number,y:number,s:string,size=48,color:string=fg,anchor:'start'|'middle'|'end'='start')=><text x={x} y={y} fill={color} fontSize={size} fontWeight="650" textAnchor={anchor}>{s}</text>
 const line=(x1:number,y1:number,x2:number,y2:number,p=1,color:string=C.orange,width=5)=><line x1={x1} y1={y1} x2={x1+(x2-x1)*unit(p)} y2={y1+(y2-y1)*unit(p)} stroke={color} strokeWidth={width} strokeLinecap="round"/>
 const key=(i:number,x:number,y:number,size=64)=>{const w=items[i];if(!w)return null;const a=focus(t,w.start,w.end),p=enter(t,w.start);return <g {...part(`word-${i}`,w.label)} opacity={p} transform={`translate(${x} ${y+20*(1-p)}) scale(${1+a*.11})`} data-focus={a>.5?'active':'idle'}>{text(0,0,w.label,size,a?C.orange:fg,'middle')}{a>.001&&line(-Math.min(170,w.label.length*size*.43),20,Math.min(170,w.label.length*size*.43),20,a,C.orange,6)}</g>}
 const stage=(i:number,x:number,y:number,w:number,label:string)=>{const p=enter(t,i*.16);return <g opacity={p} transform={`translate(${x} ${y+(1-p)*45})`} {...part(`stage-${i}`,label)}><path d={`M0 0H${w-30}L${w} 30V190H0Z`} fill={light?'#ffffff':'#303830'} stroke={light?'#d8dcd3':C.line} strokeWidth="2"/>{text(24,43,`0${i+1}`,24,C.orange)}{text(w/2,112,label,38,fg,'middle')}</g>}
 const person=(x:number,y:number,angle=0,scale=1,color:string=C.ink)=> <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"><circle cy="-108" r="23" fill={color} stroke="none"/><path d="M0-70V5M-56-16L0-58L60-12M0 5L-48 80M0 5L45 80"/></g>
 const out=mode==='identity'?1:smooth((duration-t)/.18),p=enter(t)
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" data-standard-motion={mode} style={{display:'block',fontFamily:'PingFang SC, sans-serif'}}>
 {!compact&&<rect width="1080" height="1920" fill={bg}/>}
 <g opacity={out}>
 {compact?<g transform={`translate(0 ${-30*(1-p)})`} opacity={p}>
  <path d="M55 105H975L1025 155V390H55Z" fill={C.ink}/><rect x="55" y="105" width={8+80*unit(t/.5)} height="8" fill={C.orange}/>
  {text(86,155,mode==='identity'?'AI IN PRACTICE / 实践记录':'AI IN PRACTICE / 标准先行',23,C.muted)}
 </g>:<g opacity={p} transform={`translate(${40*(1-p)} 0)`}>
  {text(64,106,'AI IN PRACTICE',26,light?C.line:C.muted)}{text(64,217,content.title,Math.min(64,920/Math.max(1,content.title.length)),fg)}
  {line(64,265,1016,265,enter(t,.12),light?'#ced3ca':C.line,2)}<rect x="64" y="263" width="90" height="6" fill={C.orange}/>
 </g>}
 {mode==='hook'&&<g opacity={p}>{key(0,310,270,64)}{text(545,270,'≠',86,C.muted,'middle')}{key(1,795,270,64)}{line(590,315,930,315,smooth((t-2.167)/.3),C.orange,9)}</g>}
 {mode==='thesis'&&<g opacity={p}>{text(90,250,'先问',48,C.paper)}{key(0,650,265,74)}{text(90,345,'标准没有定义，答案从何而来？',33,C.muted)}</g>}
 {mode==='cases'&&(()=>{const images=items,idx=images.reduce((n,i,j)=>t>=i.start?j:n,0),im=images[idx],q=enter(t,im.start),beat=Math.sin(Math.max(0,t-im.start)*3);return <g>
  <g transform={`translate(${(1-q)*85} 0)`} opacity={q} {...part('evidence','案例示意图')}>
   <rect x="64" y="350" width="952" height="660" fill="#303830"/>
   {person(390+beat*12,745,idx===1?beat*8:12,idx===1?.8:1.3,C.paper)}
   {person(690-beat*12,745,idx===1?-beat*8:-12,idx===1?.8:1.3,C.paper)}
   {idx===2&&person(540,760,0,1.35,C.orange)}
   {idx===0&&line(410,685,650,685,enter(t,im.start),C.orange,10)}
   <rect x="64" y="350" width="952" height="660" fill="none" stroke={C.paper} strokeWidth="3"/>
   <path d="M120 470V420H190M890 420H960V470M120 900V950H190M890 950H960V900" fill="none" stroke={C.orange} strokeWidth="6"/>
   {line(120,450+470*((t-im.start)*.3%1),960,450+470*((t-im.start)*.3%1),1,C.orange,2)}
  </g>
  {text(70,1060,'动作关系示意 · 不代表实际识别结果',25,C.muted)}
  <g transform={`translate(540 1180) scale(${1+.09*focus(t,im.start,im.start+.7)})`}>{text(0,0,im.label,82,C.orange,'middle')}</g>
  {text(540,1280,'算不算「打架」？',64,C.paper,'middle')}
  {images.map((im,i)=><g key={i} opacity={t>=im.start?1:.25}><circle cx={120+i*250} cy="1410" r="8" fill={idx===i?C.orange:C.muted}/>{text(145+i*250,1420,im.label,30,idx===i?C.orange:C.muted)}</g>)}
 </g>})()}
 {mode==='fall'&&<g>
  <rect x="64" y="350" width="952" height="400" rx="12" fill="#fff"/>
  {text(100,415,'客户关心的是',32,C.line)}{key(0,640,430,62)}
  {person(400,620,-90,1.05)}{line(150,710,930,710,enter(t),C.line,3)}
  <g opacity={enter(t,4.16)}><rect x="64" y="825" width="952" height="465" rx="12" fill="#e6e9df"/>{text(100,890,'有些算法识别的是',32,C.line)}{key(1,650,960,58)}
   {[0,1,2].map((i)=><g key={i} opacity=".18">{person(230+i*300,1160,-i*43,.65,C.line)}{i<2&&text(375+i*300,1175,'→',50,C.line,'middle')}</g>)}
   {person(230+600*smooth((t-5.467)/1.1),1160,-86*smooth((t-5.467)/1.1),.65,C.orange)}
  </g>
  <g opacity={enter(t,6.933)}>{text(64,1360,'过程 ≠ 状态',52,C.orange)}{text(64,1430,'算法没识别错，也可能不符合需求',36,C.ink)}</g>
 </g>}
 {mode==='field'&&<g opacity={p}>{text(90,250,'从办公室',49,C.paper)}{text(475,250,'→',60,C.orange)}{key(0,790,260,64)}{line(90,315,960,315,enter(t,.25),C.line,2)}{text(90,365,'和业务人员一起工作',36,C.muted)}</g>}
 {mode==='spectrum'&&<g>
  {key(0,270,490,64)}{key(1,810,490,64)}
  <g transform={`translate(0 ${40*(1-enter(t,.1))})`}><path d="M64 590H1016V1050H64Z" fill="#dedfd5"/>
   <rect x="64" y="590" width={476-220*enter(t,3.1)} height="460" fill={C.ink}/><rect x={540+220*enter(t,3.1)} y="590" width={476-220*enter(t,3.1)} height="460" fill={C.sage}/>
   {Array.from({length:24},(_,i)=><circle key={i} cx={115+i%8*120} cy={690+Math.floor(i/8)*110} r={12+6*Math.sin(i)**2} fill={i%8<3?C.paper:C.ink} opacity={enter(t,i*.05)*.7}/>)}
   {line(540,570,540,1070,1,C.orange,4)}
  </g>
  <g opacity={enter(t,3.1)}>{key(2,540,1190,82)}{text(540,1290,'不是所有情况都能直接二分',36,C.line,'middle')}</g>
 </g>}
 {mode==='context'&&<g>
  <circle cx="540" cy="590" r="220" fill="#fff" stroke="#d5d9ce" strokeWidth="2"/>{person(490,625,18,.9)}{person(610,630,-14,.9)}{text(540,900,'同一个动作',58,C.ink,'middle')}
  {line(540,930,280,1070,enter(t,.4))}{line(540,930,800,1070,enter(t,2.767))}
  {stage(0,64,1090,430,'场景 A')}{stage(1,586,1090,430,'场景 B')}{key(0,279,1390,64)}{key(1,801,1390,64)}
 </g>}
 {mode==='enumerate'&&<g>
  {Array.from({length:9},(_,i)=>{const q=enter(t,i*.15),x=64+i%3*326,y=360+Math.floor(i/3)*280;return <g key={i} opacity={q} transform={`translate(${(1-q)*(540-x)} ${(1-q)*80})`}><path d={`M${x} ${y}h270l22 22v210h-292Z`} fill="#303830" stroke={C.line} strokeWidth="2"/>{text(x+25,y+50,`CASE 0${i+1}`,23,C.muted)}<path d={`M${x+30} ${y+115}h190m-190 40h140`} stroke={C.muted} strokeWidth="5"/>{t>3.8+i*.18&&<path d={`M${x+205} ${y+170}l15 15 35-42`} fill="none" stroke={C.orange} strokeWidth="7"/>}</g>})}
  {key(0,310,1320,65)}{key(1,785,1320,65)}{text(64,1430,'先列全，再逐个和业务人员确认',36,C.muted)}
 </g>}
 {mode==='classify'&&<g>
  {items.map((it,i)=>{const a=focus(t,it.start,it.end),q=enter(t,it.start);return <g key={i} opacity={q} transform={`translate(540 ${490+i*340}) scale(${1+a*.045})`} {...part(`row-${i}`,it.label)}><path d="M-476-115H440L476-79V125H-476Z" fill={a?C.ink:'#fff'} stroke="#ced2c7" strokeWidth="2"/>{text(-430,-45,`0${i+1}`,30,a?C.orange:C.line)}{text(-330,37,it.label,70,a?C.orange:C.ink)}<circle cx="340" cy="10" r="50" fill={a?C.orange:'#e5e7df'}/><path d="M315 10l18 20 38-42" stroke={a?C.paper:C.line} strokeWidth="7" fill="none"/></g>})}
 </g>}
 {mode==='consensus'&&<g>
  {items.slice(0,3).map((it,i)=>{const q=enter(t,it.start),x=[230,540,850][i];return <g key={i} opacity={q}>{line(x,700,540,960,enter(t,it.start+.2),C.line,4)}<circle cx={x} cy="570" r="130" fill="#303830" stroke={C.orange} strokeWidth="2"/>{key(i,x,590,48)}</g>})}
  <g opacity={enter(t,3)} transform={`translate(540 1100) scale(${.8+.2*enter(t,3)})`} {...part('shared','识别标准')}><path d="M-380-110H350L390-70V145H-380Z" fill={C.paper}/>{text(0,-35,'先达成共识',35,C.line,'middle')}{text(0,75,'识别标准',86,C.orange,'middle')}</g>
  <g opacity={enter(t,4.734)}>{line(540,1250,540,1310,enter(t,4.734))}{text(540,1410,'再确定数据集与技术方案',48,C.paper,'middle')}</g>
 </g>}
 {mode==='data'&&<g>
  {Array.from({length:22},(_,i)=>{const q=enter(t,1.7+i*.045);return <g key={i} opacity={q} transform={`translate(${80+i%6*110} ${390+Math.floor(i/6)*150-35*(1-q)})`}><rect width="80" height="110" rx="4" fill="#434b42"/><path d="M15 30h48m-48 25h34m-34 25h43" stroke={C.muted} strokeWidth="4"/></g>})}
  <path d="M800 390h170v570H800" fill="none" stroke={C.orange} strokeWidth="5" strokeDasharray="15 12"/>{text(885,720,'?',125,C.orange,'middle')}
  {key(0,340,1160,70)}{key(1,735,1300,66)}{text(64,1430,'没有想到的情境，仍可能被漏掉',36,C.muted)}
 </g>}
 {mode==='conclusion'&&<g opacity={p}>{key(0,300,270,62)}{text(545,270,'→',65,C.muted,'middle')}{key(1,785,270,62)}{text(90,355,'先定义，再求解',35,C.muted)}</g>}
 {mode==='question'&&<g opacity={p}>{text(95,245,'这件事，怎样才算',54,C.paper)}{key(0,805,260,77)}{line(95,325,965,325,enter(t,.2),C.orange,5)}</g>}
 {mode==='identity'&&<g opacity={p}>{text(95,270,content.title||'AI 实践者',80,C.orange)}{text(320,270,'AI 真正落地的门道',44,C.paper)}{text(95,350,'从真实问题出发',31,C.muted)}</g>}
 {!compact&&content.note&&<g {...part('note','说明')}>{text(64,1535,content.note,26,light?C.line:C.muted)}</g>}
 </g>
 </svg>
}
