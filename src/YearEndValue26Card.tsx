import {useEffect,useRef,type ReactNode} from 'react'
import type {ScriptContent} from './arrangement'
const C={paper:'#F1F6F8',ink:'#173342',blue:'#326D9F',teal:'#148777',orange:'#E98235',gold:'#ECC450',muted:'#73858D',line:'#C9D9DF',white:'#FFFFFF'}
const clamp=(x:number)=>Math.max(0,Math.min(1,x)),e=(t:number,a:number,d=.42)=>1-(1-clamp((t-a)/d))**3,pop=(t:number,a:number)=>t<a?0:1-Math.exp(-9*(t-a))*Math.cos(13*(t-a))
const T=(v:string,x:number,y:number,size=46,color=C.ink,mid=false)=><text x={x} y={y} textAnchor={mid?'middle':'start'} fontSize={size} fontWeight="850" fill={color}>{v}</text>
function Clip({src,time}:{src:string;time:number}){const ref=useRef<HTMLVideoElement>(null),rendering=new URLSearchParams(location.search).has('renderJob');const sync=()=>{const v=ref.current,main=document.querySelector<HTMLVideoElement>('.presenter-window video');if(!v||v.readyState<1||rendering)return;const at=Math.max(0,Math.min(time,v.duration-.04));if(Math.abs(v.currentTime-at)>.18)v.currentTime=at;if(main&&!main.paused&&time<v.duration)void v.play().catch(()=>{});else v.pause()};useEffect(sync,[src,time]);return <video ref={ref} src={src} muted playsInline preload="auto" onLoadedMetadata={sync} data-render-time={time} style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}}/>}
function Cross({x,y,r=42}:{x:number;y:number;r?:number}){return <path d={`M${x-r} ${y-r}l${r*2} ${r*2}m0-${r*2}l-${r*2} ${r*2}`} stroke={C.orange} strokeWidth="12" strokeLinecap="round"/>}
function Tick({x,y}:{x:number;y:number}){return <g><circle cx={x} cy={y} r="31" fill={C.teal}/><path d={`m${x-16} ${y} 11 12 23-27`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"/></g>}
function Paper({x,y,w=450,h=300,title,children}:{x:number;y:number;w?:number;h?:number;title?:string;children?:ReactNode}){return <g><path d={`M${x+8} ${y+12}h${w}v${h}h-${w}Z`} fill="#17334218"/><path d={`M${x} ${y}h${w-35}l35 35v${h-35}H${x}Z`} fill="#fff" stroke={C.line} strokeWidth="3"/><path d={`M${x+w-35} ${y}v35h35`} fill="#DCE8ED"/>{title&&T(title,x+30,y+62,38)}{children}</g>}
export function YearEndValue26Card({content:c,elapsed:t}:{content:ScriptContent;elapsed:number}){
 const s=Number(c.note.split('|')[0])+t,mode=c.enterprise?.chapter.split('/').at(-1)??'',assets=c.enterprise?.assets??[],url=(k:string)=>assets.find(a=>a.label===k||a.label==='video:'+k)?.url??''
 const img=(k:string,x:number,y:number,w:number,h:number)=><image href={url(k)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet"/>
 const enter=(at:number,node:ReactNode,dx=0,dy=120,r=0)=>{const p=pop(s,at);return <g key={at} opacity={e(s,at,.15)} transform={`translate(${dx*(1-p)} ${dy*(1-p)}) rotate(${r*(1-p)} 720 540)`}>{node}</g>}
 const badge=(v:string,x:number,y:number,w:number,color=C.ink,size=44)=><g><rect x={x+3} y={y+6} width={w} height="75" rx="20" fill="#17334215"/><rect x={x} y={y} width={w} height="75" rx="20" fill={color}/>{T(v,x+w/2,y+53,size,'#fff',true)}</g>
 const title=(v:string)=> <g>{T(v,62,121,53)}<path d="M65 159h105" stroke={C.gold} strokeWidth="8" strokeLinecap="round"/></g>
 const speech=(v:string,x:number,y:number,w:number,color='#E0ECF2')=><g><path d={`M${x+20} ${y}h${w-40}q20 0 20 20v74q0 20-20 20H${x+60}l-28 22v-22h-12q-20 0-20-20v-74q0-20 20-20`} fill={color}/>{T(v,x+w/2,y+72,36,C.ink,true)}</g>
 const rail=(i:number)=><g>{['交重复活','练值钱能力','留下成果'].map((v,k)=><g key={v}><circle cx={95+k*345} cy="83" r="30" fill={i===k?C.teal:'#D9E4E7'}/>{T(String(k+1),95+k*345,94,33,i===k?'#fff':C.muted,true)}{T(v,143+k*345,96,34,i===k?C.ink:C.muted)}{k<2&&<path d={`M${302+k*345} 83h76`} stroke={C.line} strokeWidth="4"/>}</g>)}</g>
 const page=['tenure','jobs','report','steps','skill','record','book'].includes(mode)
 let b:ReactNode=null
 if(mode==='hook')b=<><foreignObject x="0" y="0" width="1440" height="1080"><Clip src={url('hook')} time={t}/></foreignObject><rect width="1440" height="240" fill="url(#yearend-shade)"/>{enter(.133,badge('年底，算总账',60,58,520,C.ink,57),0,-300,-6)}{s>=2.3&&enter(2.3,badge('资产？',105,730,400,C.teal,73),-600,40,-8)}{s>=3.4&&enter(3.4,badge('成本？',925,730,400,C.orange,73),600,40,8)}{T('情境演示',58,930,24,'#fff')}</>
 if(mode==='ai')b=<>{s>=7.366&&enter(7.366,<g>{T('AI',175,410,103,C.blue,true)}<path d="M70 455h210" stroke={C.gold} strokeWidth="9"/></g>,-450,0)}{s>=8.5&&enter(8.5,<g>{T('另一面',1260,500,59,C.ink,true)}</g>,450,0)}</>
 if(mode==='pay')b=<>{enter(10.966,<g>{T('抢饭碗？',185,435,52,C.ink,true)}{Cross({x:185,y:560})}</g>,-400,20)}{enter(13.1,<g>{img('pay',1110,470,295,320)}{T('改工资单',1255,425,49,C.teal,true)}</g>,500,-120,-9)}</>
 if(mode==='tenure')b=<>{title('岗位价值的计分方式变了')}
  {enter(15.1,<g>{T('以前，论年头',345,265,45,C.muted,true)}{[17,18.333].map((at,i)=>enter(at,<g key={at}><Paper x={140+i*230} y={345} w={210} h={285}><rect x={140+i*230} y="345" width="210" height="54" fill={C.blue}/>{T(i?'5':'3',245+i*230,545,125,C.ink,true)}{T('年',245+i*230,610,33,C.muted,true)}</Paper>{T(i?'晋升':'调薪',245+i*230,735,43,C.ink,true)}</g>,i?0:-500,i?-350:0,(i?1:-1)*6))}</g>,-750,0)}
  {s>=19.766&&<g opacity={e(s,19.766)}><path d="M150 590 580 440" stroke={C.orange} strokeWidth="12"/><path d="M660 530h95m-20-18 20 18-20 18" stroke={C.teal} strokeWidth="7" fill="none"/></g>}
  {enter(21.966,<g>{T('现在，看会不会指挥AI',1005,325,41,C.teal,true)}{img('ai-team',775,375,470,340)}{badge('把能力放大',810,760,410,C.teal,48)}</g>,700,50,7)}
 </>
 if(mode==='jobs')b=<>{title('网传“AI替代职业”清单')}{T('口播情境示意',65,220,27,C.muted)}
  {['客服','文案','设计','剪辑'].map((v,i)=>{const x=70+i*335,reveal=28.7+i*.57,flip=Math.cos(Math.PI*e(s,reveal,.38)),sx=Math.abs(flip);return enter(25.7+i*.14,<g key={v} transform={`translate(${x+142.5} 570) scale(${sx} 1) translate(${-x-142.5} -570)`}><path d={`M${x} 340h285v460H${x}Z`} fill={flip>0?'#DDE8ED':'#fff'}/><path d={`M${x} 340h285v14H${x}Z`} fill={[C.blue,C.teal,C.orange,C.gold][i]}/>{flip>0?<g><path d={`M${x+62} 465h160m-160 65h160m-160 65h115`} stroke="#AFC6D1" strokeWidth="11" strokeLinecap="round"/>{T('?',x+142,746,91,C.blue,true)}</g>:<>{img(['service','writing','design','editing'][i],x+12,395,260,295)}{T(v,x+142,758,56,C.ink,true)}</>}</g>,[-550,0,0,550][i],i===1?-350:i===2?400:60,(i-1.5)*6)})}
 </>
 if(mode==='comfort')b=<>{enter(34.166,speech('不会的……',25,560,330),-450,0,-4)}{enter(35.766,speech('AI不懂人情',1090,620,325,'#F7E5D8'),450,70,5)}{T('口播情境',65,930,23,C.muted)}</>
 if(mode==='faster')b=<>{enter(40.066,<g>{img('ai-team',25,500,300,290)}{T('同事的交付',175,450,42,C.ink,true)}</g>,-450,30)}{enter(41.5,<g>{speech('已经交了 ✓',1070,560,330,'#DDF0E8')}{T('越来越快',1235,780,46,C.teal,true)}</g>,500,-50,6)}</>
 if(mode==='report')b=<>{title('同一间办公室，同一份周报')}{T('口播案例示意',65,195,24,C.muted)}
  <path d="M720 300v545" stroke={C.line} strokeWidth="3"/>
  {enter(44.9,<g>{T('你',355,322,47,C.blue,true)}{img('slow-worker',110,350,490,390)}{s>=47.1&&<g>{T('2',290,850,110,C.orange,true)}{T('小时',405,842,52,C.orange,true)}</g>}</g>,-780,20,-5)}
  {enter(48.7,<g>{T('隔壁工位 + AI',1065,322,44,C.teal,true)}{img('fast-worker',820,350,490,390)}{s>=50.866&&<g>{T('10',1005,850,110,C.teal,true)}{T('分钟',1145,842,52,C.teal,true)}</g>}{s>=52.1&&<g opacity={e(s,52.1)}>{badge('+ 一组数据',885,888,360,C.blue,35)}</g>}</g>,780,30,6)}
  {s>=55.166&&enter(55.166,<g><Paper x={485} y={320} w={470} h={360} title="年底调薪名单"><path d="M520 445h390M520 525h300M520 600h225" stroke={C.line} strokeWidth="11" strokeLinecap="round"/>{T('有先后',720,550,69,C.orange,true)}</Paper></g>,0,-650,-5)}
 </>
 if(mode==='rule')b=<>{enter(61.6,<g>{T('AI',175,430,88,C.blue,true)}{Cross({x:175,y:590})}</g>,-450,0)}{enter(62.966,<g>{img('ai-team',1110,500,290,310)}{T('先用AI的同事',1245,440,38,C.teal,true)}</g>,500,40)}</>
 if(mode==='learn')b=<>{enter(67.333,<g>{T('还学得会吗？',250,610,53,C.ink,true)}<text x="1260" y="570" fill={C.blue} fontSize="160" fontWeight="900" textAnchor="middle">?</text></g>,0,140)}{s>=68.266&&enter(68.266,badge('不用学很深',1050,760,330,C.teal,40),450,0)}</>
 if(mode==='steps')b=<>{rail(0)}{T('先把重复的活交出去',65,220,54)}
  {enter(71,<g>{img('repeat',80,300,475,420)}{T('填表 · 整理 · 写初稿',300,800,41,C.blue,true)}</g>,-650,0,-7)}
  {s>=74.3&&<g opacity={e(s,74.3)}><path d="M535 525h175m-24-21 24 21-24 21" fill="none" stroke={C.teal} strokeWidth="8"/></g>}
  {enter(74.3,<g>{img('ai-team',770,330,445,390)}{T('AI做',990,800,47,C.teal,true)}</g>,650,0,6)}
  {s>=78&&enter(78,<g><rect x="50" y="285" width="1240" height="585" rx="25" fill={C.paper}/>{img('check',135,330,475,440)}{T('你来检查',985,560,72,C.teal,true)}{Tick({x:985,y:675})}{T('快，还要对',985,780,44,C.ink,true)}</g>,0,500)}
 </>
 if(mode==='skill')b=<>{rail(1)}{T('把省下来的时间，投向高价值能力',65,220,47)}
  {enter(80.6,<g><circle cx="315" cy="500" r="134" fill="#fff" stroke={C.blue} strokeWidth="7"/><path d="M315 409v94l60 34" stroke={C.blue} strokeWidth="10" strokeLinecap="round" fill="none"/>{T('省下的时间',315,735,44,C.blue,true)}</g>,-600,0,-8)}
  {s>=83.1&&<path d="M500 510h160m-25-20 25 20-25 20" stroke={C.teal} strokeWidth="8" fill="none"/>}
  {enter(84.466,<g>{img('valuable',710,295,540,430)}{T('岗位最值钱的那一块',980,790,43,C.teal,true)}</g>,650,-220,6)}
  {s>=87.266&&enter(87.266,badge('做到部门前列',775,858,440,C.ink,42),0,250)}
 </>
 if(mode==='record')b=<>{rail(2)}{T('成果留下来，价值才看得见',65,220,51)}
  {enter(90.1,<g>{img('portfolio',80,300,510,500)}</g>,-650,100,-6)}
  {['做出了什么','写下来 · 讲出来','让老板看见'].map((v,i)=>enter([91.9,94,95.566][i],<g key={v}><circle cx="730" cy={400+i*177} r="28" fill={i===2?C.teal:C.blue}/>{T(String(i+1),730,412+i*177,29,'#fff',true)}{T(v,800,416+i*177,i===2?54:46,i===2?C.teal:C.ink)}</g>,600,-25,(i-1)*4))}
  {s>=98&&<g opacity={e(s,98)}><path d="M715 886h550" stroke={C.gold} strokeWidth="10" strokeLinecap="round"/>{T('让结果可见',1000,945,36,C.orange,true)}</g>}
 </>
 if(mode==='output')b=<>{s>=102.966&&enter(102.966,<g>{T('产出',180,445,78,C.teal,true)}{img('portfolio',25,500,305,340)}</g>,-500,0)}{s>=104.866&&enter(104.866,<g>{T('靠熬',1260,445,69,C.ink,true)}{Cross({x:1260,y:570})}</g>,450,0)}{s>=106.3&&enter(106.3,badge('靠变',1100,720,280,C.teal,62),0,300)}</>
 if(mode==='book')b=<>{title('账本换了，算法也要换')}
  {enter(108.166,<g><path d="M175 335q235-45 470 15 235-60 470-15v525q-235-55-470 5-235-60-470-5Z" fill="#D7E3E8" stroke={C.ink} strokeWidth="9"/><path d="M170 310q235-45 475 15 235-60 475-15v515q-235-45-475 10-235-55-475-10Z" fill="#fff" stroke={C.line} strokeWidth="4"/><path d="M645 325v510" stroke={C.line} strokeWidth="9"/>{T('旧算法',400,460,60,C.muted,true)}{T('熬年头',400,610,64,C.muted,true)}{s>=110.4&&<g opacity={e(s,110.4)}>{Cross({x:400,y:600,r:90})}{T('新账本',885,460,60,C.teal,true)}{T('看产出',885,610,64,C.teal,true)}{Tick({x:885,y:740})}</g>}</g>,0,-550,-5)}
 </>
 if(mode==='cta')b=<>{enter(113.3,<g>{T('用上AI了吗？',215,515,47,C.teal,true)}{s>=115.5&&<g>{speech('聊聊',60,670,300,'#E0ECEF')}</g>}</g>,-450,20)}{s>=116.333&&enter(116.333,<g>{img('ai-team',1110,450,290,315)}</g>,450,70,8)}{s>=119.066&&enter(119.066,badge('读懂这本新账',45,820,425,C.ink,40),0,250)}</>
 return <svg data-yearend26={mode} data-source-time={s.toFixed(3)} viewBox="0 0 1440 1080" width="100%" height="100%" style={{position:'absolute',inset:0,fontFamily:'PingFang SC,Arial,sans-serif'}}><defs><linearGradient id="yearend-shade" x2="0" y2="1"><stop stopColor="#102C44A0"/><stop offset="1" stopColor="#102C4400"/></linearGradient><pattern id="yearend-grid" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M56 0H0v56" fill="none" stroke={C.blue} strokeOpacity=".035" strokeWidth="1"/></pattern></defs><style>{`.canvas-screen:has([data-yearend26]){background:#F1F6F8!important}`+(!page&&mode!=='hook'?'[data-yearend26] text{paint-order:stroke;stroke:#f1f6f8;stroke-width:3px;stroke-linejoin:round}':'')}</style>{page&&<><rect width="1440" height="1080" fill={C.paper}/><rect width="1440" height="1080" fill="url(#yearend-grid)"/><path d="M0 0h15v1080H0Z" fill={C.teal}/></>}{b}</svg>
}
