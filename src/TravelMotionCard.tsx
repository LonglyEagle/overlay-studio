import type {CSSProperties} from 'react'
import type {ScriptContent} from './arrangement'
export {travelModes} from './travelModes'

// Opt-in travel accents: real footage and genuine screenshots remain the story.
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>1-(1-clamp(n))**3
const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
const ink='#23313a',blue='#466d80',line='#b8c8ce',white='#fbfcfd'
function Symbol({name,t=0}:{name:string;t?:number}){
 const paths:Record<string,string>={
  ticket:'M-48-32H48V-12C31-12 31 12 48 12V32H-48V12C-31 12-31-12-48-12Z M18-25V25',
  chat:'M-44-32H44V25H-11L-32 43V25H-44Z M-24-10H24 M-24 6H9',
  screenshot:'M-45-14V-34H-25 M25-34H45V-14 M45 14V34H25 M-25 34H-45V14 M-20-12H20V14H-20Z',
  hotel:'M-42 35V-22H42V35 M-24 35V12H24V35 M-20-8H-12 M12-8H20 M-20-27V-41H20V-27',
  weather:'M-22 23C-60 23-52-15-26-15C-23-50 30-50 34-16C65-14 59 23 34 23Z M-18 37L-22 48 M6 37L2 48 M30 37L26 48',
  route:'M-40 32C-2 60 30 4-8 0S-40-39 20-31 M19-42L39-29L18-17',
  wallet:'M-44-26H42V31H-44Z M-44-26L28-42V-26 M18-4H46V16H18Z M29 6H31',
  heart:'M0 35C-86-15-27-70 0-28C27-70 86-15 0 35Z',
  clock:'M0-43A43 43 0 1 1-.1-43 M0-25V0L23 13',
  search:'M-8-34A29 29 0 1 1-8 24A29 29 0 1 1-8-34 M15 17L44 44',
  check:'M-35 0L-10 25L38-30',
  cursor:'M-25-40V33L-6 15L8 44L24 37L10 10H39Z',
  window:'M-45-34H45V33H-45Z M-45-16H45 M-31-25H-27 M-17-25H-13 M-25 0H24 M-25 15H5',
  table:'M-44-35H44V35H-44Z M-44-14H44 M-44 10H44 M-14-35V35 M15-35V35',
  rest:'M-46 22H46 M-30 22L-38 43 M31 22L39 43 M-36 20L-17-12L12 11H38 M-13-33A12 12 0 1 1-13-9A12 12 0 1 1-13-33 M23-30L40-40 M32-13H50',
  value:'M0-44L44-14L28 36H-28L-44-14Z M-44-14H44 M0-44L-17-14L0 36L17-14Z',
  folder:'M-45-24H-8L3-11H45V35H-45Z M-39-24V-36H-5L5-24H39V-11',
  person:'M0-40A15 15 0 1 1-.1-40 M-32 38V25C-32-10 32-10 32 25V38',
  boat:'M-46 10H46L27 37H-27Z M-22 8V-15H20V8 M0-16V-43 M-37 49Q-20 40-3 49T33 49',
  fork:'M-28-42V-8Q-28 3-15 3V43 M-14-42V-8 M0-42V-8Q0 3-15 3 M25 43V-42Q48-7 25 1',
 }
 if(name==='wave')return <g stroke={blue} strokeWidth="5" strokeLinecap="round">{[-36,-18,0,18,36].map((x,i)=><path key={x} d={`M${x} ${-12-18*(.5+.5*Math.sin(t*4+i))}V${12+18*(.5+.5*Math.sin(t*4+i))}`}/>)}</g>
 return <path d={paths[name]??paths.chat} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
}
export {Symbol as TravelGlyph}
export function TravelMotionCard({content,elapsed,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const t=Math.max(0,elapsed),exit=ease((duration-t)/.32),mode=content.value
 const show=(delay=0,x=0,y=20):CSSProperties=>({opacity:ease((t-delay)/.4),transform:`translate(${x*(1-ease((t-delay)/.4))}px,${y*(1-ease((t-delay)/.4))}px)`})
 const draw=(d:string,delay=0,color=blue,width=4)=><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${ease((t-delay)/.75)} 1`}/>
 const badge=(name:string,label:string,x:number,y:number,delay=0,i=0)=> <g key={i} {...part(`row-${i}`,label||name)} style={show(delay,0,18)}><g transform={`translate(${x} ${y})`}>
  {name==='clock'||name==='heart'||name==='weather'?<circle cy="-5" r="88" fill={white} opacity=".96"/>:name==='chat'?<path d="M-90-80H90V74H10L-28 100V74H-90Z" fill={white} opacity=".96"/>:name==='wallet'?<path d="M-93-86H93V-16Q70-16 70 7T93 30V102H-93V30Q-70 30-70 7T-93-16Z" fill={white} opacity=".96"/>:<rect x="-93" y="-86" width="186" height={label?188:164} rx={name==='screenshot'?24:52} fill={white} opacity=".96"/>}
  <g color={blue} transform={`translate(0 ${label?-15:0})`}><Symbol name={name} t={t}/></g>
  {label&&<text y="76" textAnchor="middle" fill={ink} fontSize="29" fontWeight="600" {...part(`text-${i}`,label)}>{label}</text>}
 </g></g>
 const specs=content.items.map((s,i)=>{const[name,label='',delay='0']=s.split('|');return{name,label,delay:Number(delay)||0,i}})
 return <svg className="travel-motion" viewBox="0 0 1080 1920" width="100%" height="100%" data-travel-mode={mode} style={{fontFamily:'PingFang SC, sans-serif',display:'block'}}>
  <g opacity={exit}>
   {mode==='ticket'&&<g style={show(.03,-30,0)} {...part('ticket','切口票券')}><g transform="translate(540 1470)"><path d="M-280-88H280V-26C243-26 243 26 280 26V88H-280V26C-243 26-243-26-280-26Z" fill={white} opacity=".97"/><path d="M100-62V62" stroke={line} strokeWidth="3" strokeDasharray="7 9"/><g color={blue} transform="translate(-190 0)"><Symbol name="ticket"/></g><text x="-110" y="14" fill={ink} fontSize="42" fontWeight="650">选套餐</text><g color={blue} transform={`translate(185 0) scale(${.8+.2*ease((t-.5)/.5)})`} opacity={ease((t-.5)/.5)}><Symbol name="check"/></g></g></g>}
   {mode==='send'&&<g>{badge('screenshot','截图',250,1465,.02,0)}{draw('M355 1450C475 1410 570 1500 705 1450',.2)}<circle cx={355+ease((t-.3)/.85)*350} cy={1450+Math.sin(ease((t-.3)/.85)*Math.PI*2)*15} r="7" fill={blue} opacity={ease((t-.2)/.2)}/>{badge('chat','帮我选',830,1465,.65,1)}</g>}
   {mode==='route'&&<g {...part('route','路线绘制')} style={show(.05)}>{draw('M120 1490C320 1365 340 1550 525 1480S730 1400 960 1460',.02)}{[120,525,960].map((x,i)=><g key={x} style={show(i*.23)}><circle cx={x} cy={[1490,1480,1460][i]} r="14" fill={white} stroke={blue} strokeWidth="4"/></g>)}</g>}
   {(mode==='busy'||mode==='brief'||mode==='verify')&&<g>{specs.map(({name,label,delay,i})=>badge(name,label,150+i*(specs.length===2?780:260),1470,delay,i))}
    {mode==='verify'&&<g style={show(Math.max(0,duration-1.85))}><g {...part('verify-check','核对标记')} color={blue} transform="translate(540 1470)"><circle r="70" fill={white}/><Symbol name="check"/></g></g>}
   </g>}
   {mode==='understand'&&<g>{badge('window','操作',250,1465,0,0)}{draw('M365 1450H690',5.667)}<path d="M675 1437L695 1450L675 1463" fill="none" stroke={blue} strokeWidth="4" opacity={ease((t-6.9)/.5)}/>{badge('chat','理解',830,1465,7.467,1)}<g color={blue} transform={`translate(${260+ease((t-5.667)/1.8)*325} ${1500-ease((t-5.667)/1.8)*50}) scale(.45)`} opacity={1-ease((t-7.467)/.5)}><Symbol name="cursor"/></g></g>}
   {mode==='choices'&&t<4.633&&<g opacity={ease((4.633-t)/.25)}><g {...part('selection','真实套餐选择描边')} style={show(3.4)}><rect x="710" y="653" width="300" height="327" rx="18" fill="none" stroke={blue} strokeWidth="5" pathLength="1" strokeDasharray={`${ease((t-3.4)/.8)} 1`}/><circle cx="990" cy="643" r="26" fill={white}/><g color={blue} transform="translate(990 643) scale(.35)"><Symbol name="check"/></g></g></g>}
   {mode==='outro'&&<g>{badge('cursor','',250,1470,0,0)}{draw('M370 1470H700',.3)}{badge('chat','',830,1470,.8,1)}</g>}
   {mode==='media'&&content.note&&<g {...part('note','真实对话说明')} style={show(.3)}><text x="60" y={Number(content.items[0])||480} fill="#687e89" fontSize="25">{content.note}</text></g>}
   {mode==='media'&&content.items[1]==='route'&&<g {...part('route','行程持续更新')} style={show(.4)}>{draw('M200 575C330 505 400 640 540 575S780 530 880 575',.4)}{[200,540,880].map((x,i)=><circle key={x} cx={x} cy="575" r="10" fill={white} stroke={blue} strokeWidth="3" opacity={ease((t-.5-i*.25)/.3)}/>)}</g>}
   {mode==='media'&&content.items[1]==='boat'&&<g color={blue} transform="translate(540 1550) scale(.7)" opacity={ease((t-.5)/.5)} {...part('boat','游船线条图标')}><Symbol name="boat"/></g>}
  </g>
 </svg>
}
