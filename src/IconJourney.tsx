import {useId} from 'react'
import type {ScriptContent} from './arrangement'
import {TravelMotionCard,TravelGlyph} from './TravelMotionCard'
import {richProgress as p,richSpring as spring} from './travelRichMotion'
import {softwarePlaceholder} from './placeholderMedia'

const C={ink:'#172d3b',blue:'#347ca5',orange:'#e49a4e',green:'#438d78',paper:'#edf4f5'}
const AI_ICON=softwarePlaceholder('AI 助手')
/** Library icon choreography. Photographs are deliberately excluded from this component. */
export function IconJourney({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const kind=content.note.slice(6),id=useId().replace(/:/g,''),alpha=p(t,0,.18)*(1-p(t,duration-.18,.18))
 const text=(s:string,x:number,y:number,size=33,color=C.ink)=><text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="650" fill={color}>{s}</text>
 const icon=(name:string,x:number,y:number,scale=1,color=C.blue)=><g transform={`translate(${x} ${y}) scale(${scale})`} color={color}><TravelGlyph name={name} t={t}/></g>
 const logo=(x:number,y:number,size=130)=><g data-part-id="gpt-logo" data-part-label="GPT 品牌标志"><rect x={x-size/2} y={y-size/2} width={size} height={size} rx={size*.22} fill="white" stroke="#bfd1db" strokeWidth="2"/><image href={AI_ICON} x={x-size*.36} y={y-size*.36} width={size*.72} height={size*.72}/></g>
 const draw=(d:string,delay=0,span=.7,color=C.blue,width=5)=><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${p(t,delay,span)} 1`}/>
 const node=(name:string,label:string,x:number,y:number,delay=0)=>{const q=p(t,delay,.32),s=.86+.14*spring(t,delay);return <g opacity={q} transform={`translate(${x} ${y+25*(1-q)}) scale(${s})`} data-part-id={`icon-${name}`} data-part-label={label}><circle r="83" fill="white" stroke="#cedde3" strokeWidth="2"/>{icon(name,0,-7,1.1)}{text(label,0,128,32)}</g>}
 const band=<><rect x="0" y="1200" width="1080" height="720" fill={`url(#${id})`}/><path d="M0 1200H1080" stroke="#c2d2db" strokeWidth="2"/><path d="M66 1238H124" stroke={C.orange} strokeWidth="4"/></>
 return <svg data-journey-mode="source" data-icon-journey={kind} viewBox="0 0 1080 1920" width="100%" height="100%" style={{fontFamily:'PingFang SC,sans-serif'}}>
 <defs><linearGradient id={id} x2="1" y2="1"><stop stopColor="#f5f9fa"/><stop offset="1" stopColor="#dfeaf0"/></linearGradient></defs>
 {['goal','friction','depart'].includes(kind)?<><rect width="1080" height="1920" fill={C.paper}/><text x="65" y="100" fill={C.blue} fontSize="23" letterSpacing="4">LIFE / AI / JOURNEY</text></>:band}
 <g opacity={alpha}>
 {kind==='tasks'&&<>
  <TravelMotionCard content={{...content,value:'busy',note:'',items:['search|查资料|0','table|做表格|.75','route|查攻略|1.7','wallet|比价格|2.55']}} elapsed={t} duration={duration}/>
  {text(t<1.7?'上班':'出去玩',540,1290,38)}
  {[0,.75,1.7,2.55].map((d,i)=>{const q=p(t,d,.22)*(1-p(t,[.75,1.7,2.55,4][i],.22));return <g key={i} opacity={q}><circle cx={150+i*260} cy="1455" r="73" fill="none" stroke={C.orange} strokeWidth="5"/>{draw(`M${105+i*260} 1602h90`,d,.36,C.orange,6)}</g>})}
 </>}
 {kind==='arrival'&&<>
  {text('贵州 · 镇远古城',540,1300,43)}
  {node('route','抵达古城',285,1440,0)}
  {draw('M385 1440H690',.1,.7)}
  {node('fork','先好好吃饭',795,1440,2.266)}
 </>}
 {kind==='meal'&&<>
  {text(t<1.633?'先把优先级告诉 GPT':t<2.4?'我现在很饿':'这顿饭，要好好吃完',540,1300,44)}
  {node('fork','我的优先级',245,1440,0)}
  {draw('M345 1440Q540 1350 725 1440',.5,.8)}
  {logo(820,1440,150)}{text('安排交给 GPT',820,1575,32)}
 </>}
 {kind==='lookup'&&<>
  {text('GPT 查找购票渠道',540,1300,42)}
  {logo(240,1440,135)}{draw('M330 1440H715',.05,.75)}
  <g transform={`translate(${360+280*p(t,.05,.75)} 1440)`}>{icon('search',0,0,.9)}</g>
  {node('ticket','准备看套餐',835,1440,.3)}
 </>}
 {kind==='depart'&&<>
  {text(t<1?'何时出发，也交给 GPT':'从安排，到真正出发',410,380,42)}
  {logo(540,760,160)}
  {node('fork','吃完饭',240,1160,.05)}{node('boat','去码头',840,1160,.25)}
  {draw('M335 1160Q540 980 745 1160',.05,.8)}
  <g transform={`translate(${370+340*p(t,.1,.7)} ${1100-50*Math.sin(p(t,.1,.7)*Math.PI)})`}>{icon('clock',0,0,.85)}</g>
  {text('口播安排示意',540,1440,35)}
  {text('现有截图未记录从饭店出发的具体时刻',540,1510,25,'#566a75')}
 </>}
 {kind==='name'&&<>
  {text('AI 实践者',540,1420,74)}{text('真实 AI 实践',540,1520,32,C.blue)}
 </>}
 {kind==='drain'&&<>
  {text('琐事越堆越多',540,1302,40)}
  {['search','wallet','table'].map((n,i)=>{const q=p(t,i*.22,.55),stack=p(t,1.2,.65);return <g key={n} opacity={q*(1-stack)} transform={`translate(${235+i*305+(540-235-i*305)*stack} ${1455+35*(1-q)}) scale(${1-stack*.6})`}><circle r="78" fill="white"/>{icon(n,0,0,1.1)}</g>})}
  <g opacity={p(t,1.12,.4)}>{icon('clock',390,1455,1.6)}<rect x="510" y="1417" width="360" height="65" rx="16" fill="#c5d5dc"/><rect x="516" y="1423" width={348*(1-.85*p(t,1.12,.95))} height="53" rx="11" fill={C.orange}/>{text('精力被耗尽',690,1546,36)}</g>
 </>}
 {(kind==='handoff'||kind==='value')&&<>
  {text(kind==='handoff'?'把琐事，交给 GPT':t<1.634?'AI 真正的价值':t<3.434?'不只是做得更快':'少做不想做的事',540,1300,42)}
  {['search','table','route'].map((n,i)=>{const delay=kind==='handoff'?.4:3.1,q=p(t,delay+i*.16,.75),x=165+i*190;return <g key={n} opacity={p(t,i*.12,.25)*(1-q)} transform={`translate(${x+(825-x)*q} ${1445-130*Math.sin(q*Math.PI)}) rotate(${(i-1)*8*(1-q)}) scale(${1-.7*q})`}><path d="M-64-80H38L64-54V80H-64Z" fill="white" stroke="#b9ccd6" strokeWidth="3"/>{icon(n,0,0,.85)}</g>})}
  {draw('M205 1578Q540 1580 825 1470',kind==='handoff'?.35:3.1,1.2)}
  {logo(825,1445,156)}
  <g opacity={p(t,kind==='handoff'?1.5:4.6,.35)}><circle cx="890" cy="1385" r="27" fill={C.green}/>{icon('check',890,1385,.35,'white')}</g>
  {text('GPT',825,1572,32)}
 </>}
 {kind==='goal'&&<>
  {text('给 GPT 一个明确目标',410,360,43)}{text('22:00',540,640,140,C.blue)}
  <g transform="translate(540 990)"><circle r="225" fill="white"/><circle r="225" fill="none" stroke="#d0dfe5" strokeWidth="10"/><circle r="225" fill="none" stroke={C.orange} strokeWidth="10" pathLength="1" strokeDasharray={`${p(t,.1,1.1)} 1`} transform="rotate(-90)"/>{icon('boat',0,-10,2.8)}</g>{text('坐上这条船',540,1290,44)}
  {draw('M185 1430H870',.2,.8)}<circle cx={185+685*p(t,.2,.8)} cy="1430" r="12" fill={C.orange}/>{logo(185,1430,110)}{icon('check',870,1430,1.2)}{text('让 GPT 围绕目标安排步骤',540,1560,36)}
 </>}
 {kind==='friction'&&<>
  {text('为了想要的结果',400,380,43)}
  {text(t<1.9?'先看见目标':'却先耗在繁琐操作上',540,680,58)}
  {draw('M170 1060H900',.05,1.5,'#bdcfd8',8)}
  {node('value','想要的结果',890,1060,0)}
  {['search','wallet','folder'].map((n,i)=>{const q=p(t,1.9+i*.38,.4);return <g key={n} opacity={q} transform={`translate(${170+i*230} ${1060+45*(1-q)})`}><rect x="-70" y="-84" width="140" height="168" rx="16" fill="white" stroke="#bfd1da" strokeWidth="2"/>{icon(n,0,-8,.9)}{text(['查询','比较','整理'][i],0,128,32)}</g>})}
  <g opacity={p(t,3.467,.4)}><path d="M120 1440H960" stroke="#c7d7de" strokeWidth="10" strokeLinecap="round"/>{draw('M120 1440H960',3.467,1.4,C.orange,10)}<g transform={`translate(${120+840*p(t,3.467,1.4)} 1440)`}><circle r="45" fill="white"/>{icon('clock',0,0,.7,C.ink)}</g>{text('大量时间，被不想做的事占据',540,1560,38)}</g>
 </>}
 {kind==='purpose'&&<>
  {node('rest','旅行 · 放松',285,1440,0)}{node('value','工作 · 创造价值',795,1440,1.433)}
  {[0,1.433].map((d,i)=><g key={i} opacity={p(t,d,.2)*(1-p(t,i===0?1.433:10,.3))} transform={`translate(${i?795:285} 1440)`}><circle r={94+8*Math.sin(p(t,d,.6)*Math.PI)} fill="none" stroke={C.orange} strokeWidth="5"/></g>)}
 </>}
 {kind==='chores'&&<>
  {node('search','查询',240,1450,0)}{node('wallet','比较',540,1450,1.5)}{node('folder','整理',840,1450,2.2)}
  {text('时间，被这些事占满',540,1290,39)}
  <path d="M120 1638H960" stroke="#bdced7" strokeWidth="15" strokeLinecap="round"/>{draw('M120 1638H960',0,Math.max(1,duration-.5),C.orange,15)}
 </>}
 {kind==='return'&&<>
  {logo(200,1430,122)}{draw('M285 1430H770',0,.7)}
  <g opacity={1-p(t,.6,.25)} transform={`translate(${300+460*p(t,.1,.75)} 1430)`}>{icon('clock',0,0,.85)}</g>{node('heart','把时间，还给生活',860,1430,.35)}
 </>}
 {kind==='signoff'&&<>
  {text('AI 实践者 · 真实记录',540,1300,42)}
  {logo(200,1430,115)}{draw('M290 1430H790',.15,1.1)}
  <g opacity={1-p(t,2,.35)}>{icon('clock',540,1430,1.4)}</g><g opacity={p(t,2,.35)}>{icon('heart',540,1430,1.4,C.orange)}</g>
  {node('rest','把时间还给生活',860,1430,.55)}
 </>}
 </g></svg>
}
