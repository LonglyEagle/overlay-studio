import {useId,type ReactNode} from 'react'
import type {ScriptContent} from './arrangement'

// Opt-in art direction: dimensional objects, not a reskin of the v2 accent panels.
const mineral={ink:'#152b31',deep:'#0d2026',teal:'#39717c',mist:'#9eb8b9',cream:'#f6f1e7',copper:'#c29c77',muted:'#7f9698',line:'#c1ceca',sage:'#93ab9b'}
const cobalt={ink:'#19233c',deep:'#151e3b',teal:'#3454d1',mist:'#a7baff',cream:'#ffffff',copper:'#ee704f',muted:'#7486b2',line:'#d4dcf1',sage:'#9fb5ed'}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>{const p=clamp(n);return 1-(1-p)**3}
const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
export const fieldObjectModes=new Set(['question','short-tasks','metric-one','metric-two','digital','cup-fixed','variables','metrics','truth','data','cost','aside','tasks','identity','outro'])

export function FieldObjectsCard({content,elapsed,duration,theme='mineral'}:{content:ScriptContent;elapsed:number;duration:number;theme?:'mineral'|'cobalt'}){
 const C=theme==='cobalt'?cobalt:mineral,bright=theme==='cobalt'
 const uid=useId().replace(/:/g,''),id=(s:string)=>`${uid}-${s}`,url=(s:string)=>`url(#${id(s)})`
 const t=Math.max(0,elapsed),mode=content.value,p=(delay=0,span=.6)=>ease((t-delay)/span),end=mode==='outro'?1:clamp((duration-t)/.22)
 const title=content.title.split('|'),items=content.items
 const tx=(x:number,y:number,s:string,size=48,color=C.ink,anchor:'start'|'middle'|'end'='start',weight=720)=><text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor}>{s}</text>
 const fit=(s:string,w=900,max=58)=>Math.min(max,w/Math.max(1,s.length))
 const enter=(key:string,label:string,node:ReactNode,delay=0,dx=0,dy=32)=> <g {...part(key,label)} opacity={p(delay)*end} transform={`translate(${dx*(1-p(delay))} ${dy*(1-p(delay))})`}>{node}</g>
 const line=(d:string,color=C.teal,width=5,delay=0)=><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${p(delay,.8)} 1`}/>
 const tag=(x:number,y:number,s:string,active=true,w=220)=> <g transform={`translate(${x} ${y})`}><rect x={-w/2} y="-38" width={w} height="76" rx="38" fill={active?C.ink:C.cream} stroke={active?C.mist:C.line} strokeWidth="2"/>{tx(0,13,s,Math.min(33,(w-30)/Math.max(1,s.length)),active?C.cream:C.ink,'middle')}</g>
 const stage=(start=1030)=> <rect x="0" y={start} width="1080" height={1740-start} fill={url('fade')}/>
 const caption=(s:string,y=1680,color=C.cream)=>tx(540,y,s,fit(s,920,33),color,'middle',500)
 const cup=(x:number,y:number,scale=1,rotation=0)=> <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`} data-motion-object="cup"><ellipse cx="5" cy="110" rx="105" ry="20" fill={C.deep} opacity=".15"/><path d="M-74-70H74L60 80Q0 120-60 80Z" fill={url('porcelain')} stroke={C.mist} strokeWidth="3"/><path d="M71-41C160-59 160 92 66 68" fill="none" stroke={C.mist} strokeWidth="24"/><path d="M76-39C144-46 144 78 73 65" fill="none" stroke={C.cream} strokeWidth="13"/><ellipse cy="-70" rx="74" ry="20" fill={C.cream} stroke={C.mist} strokeWidth="3"/><ellipse cy="-70" rx="59" ry="12" fill="#6d5444"/><path d="M-45-32V65" stroke="white" strokeWidth="8" opacity=".65" strokeLinecap="round"/></g>
 const robot=(x:number,y:number,scale=1)=> <g transform={`translate(${x} ${y}) scale(${scale})`} data-motion-object="robot"><path d="M-85 130L-65 20H65L85 130Z" fill={url('steel')} stroke={C.mist} strokeWidth="3"/><rect x="-75" y="-120" width="150" height="128" rx="48" fill={url('steel')} stroke={C.mist} strokeWidth="3"/><rect x="-58" y="-89" width="116" height="57" rx="25" fill={C.deep}/><circle cx="-28" cy="-60" r="8" fill={C.mist}/><circle cx="28" cy="-60" r="8" fill={C.mist}/><path d={`M-65 48L${-116-Math.sin(t*1.5)*12} 75L-140-12M65 48L${114+Math.sin(t*1.5)*12} 75L140-12`} fill="none" stroke={C.mist} strokeWidth="20" strokeLinecap="round"/><circle cx="0" cy="75" r="23" fill={C.teal}/><path d="M-10 75H10M0 65V85" stroke={C.cream} strokeWidth="4"/></g>
 const sheet=(x:number,y:number,s:string,kind:number,active:boolean)=> <g transform={`translate(${x} ${y}) rotate(${[-7,5,-3][kind]??0})`} filter={url('shadow')}><path d="M-124-154H78L132-100V155H-124Z" fill={url('paper')}/><path d="M78-154V-100H132" fill={C.mist}/><path d="M-88-105H-20M-88-73H36" stroke={C.muted} strokeWidth="7" strokeLinecap="round"/><path d="M-88-5H88M-88 30H88M-88 65H25" stroke={C.line} strokeWidth="8" strokeLinecap="round"/>{tx(0,123,s,fit(s,220,36),C.ink,'middle')}<circle cx="89" cy="-109" r="32" fill={active?C.teal:C.copper}/>{active?<path d="M72-109L84-97L106-123" fill="none" stroke={C.cream} strokeWidth="7" strokeLinecap="round"/>:tx(89,-97,'…',36,C.cream,'middle')}</g>

 const metric=mode==='metric-one'||mode==='metric-two',isSecond=mode==='metric-two'
 const [metricName='',raw='0',qualifier='']=items[0]?.split('|')??[],n=Number.parseFloat(raw)||0,value=n*p(.1,.8)
 const metricTitle=title.slice(0,2)
 return <svg className="field-objects-motion" data-field-objects={mode} viewBox="0 0 1080 1920" width="100%" height="100%" style={{display:'block',fontFamily:'PingFang SC, sans-serif',overflow:'visible'}}>
  <defs>
   <linearGradient id={id('paper')} x2=".8" y2="1"><stop stopColor={bright?'#ffffff':'#fffdf8'}/><stop offset="1" stopColor={bright?'#e5ecff':'#dcded2'}/></linearGradient>
   <linearGradient id={id('steel')} x2="1" y2="1"><stop stopColor={bright?'#e2eaff':'#e4eded'}/><stop offset=".38" stopColor={bright?'#9ab2ff':'#a9c0bf'}/><stop offset=".7" stopColor={bright?'#5679eb':'#648b91'}/><stop offset="1" stopColor={bright?'#2b43a6':'#315c66'}/></linearGradient>
   <linearGradient id={id('porcelain')}><stop stopColor="#ffffff"/><stop offset=".65" stopColor={bright?'#eaf0ff':'#e1e7e0'}/><stop offset="1" stopColor={bright?'#a9bdff':'#a4bebd'}/></linearGradient>
   <linearGradient id={id('copper')} x2=".7" y2="1"><stop stopColor={bright?'#ffad88':'#e5c5a5'}/><stop offset="1" stopColor={bright?'#dc542e':'#aa7d57'}/></linearGradient>
   <linearGradient id={id('fade')} x1="0" y1="0" x2="0" y2="1"><stop stopColor={C.deep} stopOpacity="0"/><stop offset=".18" stopColor={C.deep} stopOpacity=".84"/><stop offset=".85" stopColor={C.deep} stopOpacity=".97"/><stop offset="1" stopColor={C.deep} stopOpacity="0"/></linearGradient>
   <filter id={id('shadow')} x="-50%" y="-50%" width="200%" height="230%"><feDropShadow dx="0" dy="18" stdDeviation="15" floodColor="#061a20" floodOpacity=".24"/></filter>
   <filter id={id('soft')} x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="5" floodColor="#00141d" floodOpacity=".2"/></filter>
  </defs>

  {mode==='question'&&enter('title','转折提问',<><path d="M75 1004H190" stroke={C.copper} strokeWidth="6"/>{tx(220,1020,title[0],fit(title[0],780,44))}</>,.08,0,12)}

  {mode==='short-tasks'&&<g opacity={end}>
   {stage(1050)}
   {enter('title','受控短任务',tx(60,1155,title.join(' · '),46,C.cream))}
   {enter('drawer','抽屉实际拉出',<g transform="translate(105 1220)" data-motion-object="drawer" filter={url('shadow')}><path d="M0 35L195-35L350 35L155 110Z" fill={url('steel')}/><path d="M0 35L155 110V310L0 235Z" fill={C.teal}/><path d="M155 110L350 35V235L155 310Z" fill={bright?'#4c64c6':'#567b7f'}/><g transform={`translate(${-p(.2,1.2)*42} ${p(.2,1.2)*60})`}><path d="M15 135L152 195L322 134V235L152 297L15 235Z" fill={url('paper')}/><path d="M152 195V297L15 235V135Z" fill={bright?'#bfd0ff':'#d0d7cd'}/><path d="M61 197L106 218" stroke={C.teal} strokeWidth="10" strokeLinecap="round"/></g></g>,.1,-40,0)}
   {enter('blocks','积木逐个落位',<g transform="translate(650 1260)" data-motion-object="blocks" filter={url('shadow')}>{[0,1,2].map(i=><g key={i} opacity={p(.4+i*.25)} transform={`translate(${i%2*125} ${190-Math.floor(i/2)*120-110*(1-p(.4+i*.25))})`}><path d="M0 0L65-36L130 0L65 38Z" fill={i===2?C.cream:C.copper}/><path d="M0 0V105L65 143V38Z" fill={i===2?C.mist:bright?'#ed704d':'#b38c69'}/><path d="M65 38L130 0V105L65 143Z" fill={i===2?C.teal:bright?'#c34b33':'#8c654e'}/></g>)}</g>,.18,35,0)}
   {enter('text-0','抽屉标签',tx(295,1642,items[0]??'',38,C.cream,'middle'),.2)}
   {enter('text-1','积木标签',tx(785,1642,items[1]??'',38,t>2.534?C.copper:C.cream,'middle'),2.534)}
  </g>}

  {metric&&<g opacity={end}>
   {enter('title','基准测试标题',<>{tx(65,190,isSecond?'02 / SIMULATED HOME':'01 / CONTROLLED TASK',23,C.teal)}{metricTitle.map((s,i)=><g key={s}>{tx(60,285+i*80,s,fit(s,510,67))}</g>)}</>,.02)}
   {enter('dial','数据圆盘',<g transform="translate(300 825)" data-motion-object="dial"><circle r="210" fill={C.ink} filter={url('shadow')}/><circle r="186" fill="none" stroke="#3d555a" strokeWidth="18"/>{Array.from({length:40},(_,i)=><path key={i} d="M0-160V-173" transform={`rotate(${i*9})`} stroke={i/40<n/100?C.copper:C.muted} strokeWidth={i%5?2:4}/>)}<circle r="186" fill="none" stroke={isSecond?C.copper:C.mist} strokeWidth="18" pathLength="100" strokeDasharray={`${value} 100`} strokeLinecap="round" transform="rotate(-90)"/>{tx(0,25,`${value.toFixed(1)}`,93,C.cream,'middle')}{tx(0,80,'%',37,C.mist,'middle')}</g>,.1)}
   {enter('number-0','数值与限定',<>{tx(565,735,isSecond?'完整任務成功率':'短任務成功率',39,C.ink)}{tx(565,800,metricName,fit(metricName,450,28),C.teal)}<path d="M565 843H1000" stroke={C.line} strokeWidth="2"/>{qualifier.split(' · ').map((s,i)=><g key={i}>{tx(565,906+i*50,s,fit(s,435,31),C.ink)}</g>)}</>,.2,30,0)}
  </g>}

  {mode==='digital'&&<g opacity={end}>
   {stage(1040)}
   {enter('title','数字世界主题',<>{tx(60,1140,title[0],58,C.cream)}{line('M60 1165H340',C.copper,5,.3)}</>)}
   {enter('row-0','写作纸卷',<g transform="translate(230 1370) rotate(-7)" filter={url('shadow')} data-motion-object="writing"><path d="M-140-160H100V130Q100 170 150 150H-100Q-140 150-140 110Z" fill={url('paper')}/>{[0,1,2,3].map(i=><path key={i} d={`M-100 ${-110+i*42}H${-100+p(.3+i*.2,1)*160}`} stroke={i===0?C.teal:C.muted} strokeWidth="8" strokeLinecap="round"/>)}<path d="M100 130H170Q170 170 132 170Q100 170 100 130" fill={C.copper}/></g>,.1,-40,0)}
   {enter('row-1','画笔绘图',<g transform="translate(542 1375)" data-motion-object="painting"><circle r="128" fill={url('steel')} filter={url('shadow')}/>{line('M-82 45Q-45-110 18-8T95-50',C.cream,18,.6)}<g transform={`translate(${70*p(.5,1)} ${-70*p(.5,1)}) rotate(38)`}><path d="M-12-70H12V65H-12Z" fill={url('copper')}/><path d="M-12 65H12L0 106Z" fill={C.cream}/></g></g>,.3,0,25)}
   {enter('row-2','代码运行窗口',<g transform="translate(845 1370) rotate(6)" filter={url('shadow')} data-motion-object="code"><rect x="-126" y="-155" width="252" height="300" rx="26" fill={C.ink} stroke={C.mist} strokeWidth="3"/><path d="M-126-105H126" stroke={C.muted} strokeWidth="2"/>{[-85,-62,-39].map(x=><circle key={x} cx={x} cy="-130" r="6" fill={C.copper}/>)}<path d="M-40-45L-80-5L-40 35M40-45L80-5L40 35M18-70L-18 65" fill="none" stroke={C.mist} strokeWidth="9" strokeLinecap="round"/><rect x="-80" y="100" width={160*p(.7,1.5)} height="9" rx="4" fill={C.copper}/></g>,.5,40,0)}
   {items.slice(0,3).map((s,i)=><g key={i}>{enter(`text-${i}`,s,tx([230,542,845][i],1600,s,40,C.cream,'middle'),.2+i*.2)}</g>)}
   {caption('數字世界，已經落地。',1685,C.mist)}
  </g>}

  {(mode==='cup-fixed'||mode==='variables')&&<g opacity={end}>
   {enter('title','环境变量标题',<>{tx(60,984,title[0],62)}{tx(60,1044,title[1]??'',41,C.teal)}<path d="M60 1080H1020" stroke={C.line} strokeWidth="2"/></>)}
   <g {...part('graphic','三维桌面与环境')} opacity={p(.1)} data-motion-object="environment">
    <path d="M120 1360L550 1180L980 1360L550 1550Z" fill={url('steel')} filter={url('shadow')}/><path d="M120 1360V1400L550 1590L980 1400V1360L550 1550Z" fill={C.teal}/><path d="M230 1449V1650M870 1449V1650" stroke={C.ink} strokeWidth="30"/>
    {mode==='cup-fixed'?<><ellipse cx="550" cy="1350" rx="150" ry="70" fill="none" stroke={C.cream} strokeWidth="4" strokeDasharray="9 10"/>{cup(550,1270,.9)}<path d="M550 1150V1100M535 1115L550 1100L565 1115" fill="none" stroke={C.teal} strokeWidth="4"/>{tag(805,1165,'位置鎖定',true,210)}</>:<>
     <path d="M90 1520Q220 1400 320 1490V1635H90Z" fill={C.sage}/><rect x="105" y="1525" width="175" height="75" rx="30" fill={C.mist}/><path d="M170 1530V1590" stroke={C.ink} strokeWidth="7"/>
     <path d="M760 1455L765 1285L810 1330L850 1285L894 1455Z" fill={url('copper')}/><path d="M765 1428L680 1505" stroke={C.copper} strokeWidth="40" strokeLinecap="round"/><circle cx="792" cy="1375" r="5" fill={C.ink}/><circle cx="840" cy="1375" r="5" fill={C.ink}/><path d="M808 1401L820 1409L833 1400" fill="none" stroke={C.ink} strokeWidth="3"/>
     {(()=>{const q=clamp((t-2.9)/.7),r=clamp((t-3.9)/.65),x=340+(185-340)*q+(690-185)*r,y=1320+(1470-1320)*q+(1430-1470)*r;return cup(x,y,.6,-8+16*r)})()}
     {line('M325 1220Q80 1300 180 1455M290 1535Q550 1670 703 1480',C.teal,4,.7)}
     {tag(240,1160,items[0]??'枱邊',t<2.9,200)}{tag(520,1160,items[1]??'梳化罅',t>=2.9&&t<3.9,220)}{tag(840,1160,items[2]??'貓爪下面',t>=3.9,260)}
    </>}
   </g>
  </g>}

  {mode==='metrics'&&<g opacity={end}>
   {stage(1050)}
   {enter('title','两份不同考卷',tx(60,1148,title.join(' · '),47,C.cream))}
   {items.slice(0,2).map((s,i)=>{const [label,v,sub]=s.split('|');return <g key={i}>{enter(`row-${i}`,label,<g transform={`translate(${i?790:290} 1420) rotate(${i?5:-5})`} filter={url('shadow')} data-motion-object="exam"><path d="M-205-200H160L200-160V220H-205Z" fill={url('paper')}/><path d="M160-200V-160H200" fill={C.mist}/>{tx(-155,-135,label,39)}{tx(-155,5,v,105,i?C.teal:'#8f684b')}<path d="M-155 55H150M-155 88H65" stroke={C.line} strokeWidth="6"/>{tx(-155,166,sub,fit(sub,330,28),C.teal)}</g>,i*.2)}</g>})}
   {caption('兩個基準，不是同一模型能力跌幅。',1695,C.mist)}
  </g>}

  {mode==='truth'&&<g opacity={end}>
   {stage(1030)}
   {enter('title','陌生任务检验',<>{tx(60,1138,title[0],56,C.cream)}{tx(60,1205,title[1]??'',42,C.mist)}</>)}
   {enter('graphic','扫描陌生物体并通过',<g transform="translate(350 1452)" data-motion-object="scanner"><ellipse rx="215" ry="92" fill="none" stroke={C.muted} strokeWidth="3" transform={`rotate(${t*11})`}/><path d="M-78-105L76-135L128 25L5 126L-136 35Z" fill={url('steel')} filter={url('shadow')}/><path d="M-78-105L5 10L128 25M5 10V126" stroke={C.cream} strokeWidth="3" opacity=".6"/><path d={`M-180 ${-120+240*((t*.35)%1)}H180`} stroke={C.copper} strokeWidth="5"/><path d="M-205-135V-170H-170M170-170H205V-135M205 135V170H170M-170 170H-205V135" fill="none" stroke={C.mist} strokeWidth="8"/></g>,.12,-25,0)}
   {enter('check','通过标记',<g transform="translate(800 1440)"><circle r="92" fill={C.teal} stroke={C.mist} strokeWidth="3"/>{line('M-45 0L-10 35L55-40',C.cream,11,.8)}{tx(0,160,items[0]??'未見過，仍做到',fit(items[0]??'',340,32),C.cream,'middle')}</g>,.8,30,0)}
  </g>}

  {(mode==='data'||mode==='aside')&&<g opacity={end}>
   {stage(mode==='data'?905:1060)}
   {enter('title','人类与机器人的关系',<>{tx(60,mode==='data'?1010:1150,title[0],55,C.cream)}{tx(60,mode==='data'?1075:1210,title[1]??'',40,C.mist)}</>)}
   {enter('operator','人类示范控制器',<g transform={`translate(265 ${mode==='data'?1300:1420})`} filter={url('shadow')} data-motion-object="controller"><circle cy="-70" r="52" fill={url('copper')}/><path d="M-82 100V40Q0-35 82 40V100Z" fill={C.teal}/><path d="M-90 95L-120 145H120L90 95Z" fill={C.mist}/><rect x="-105" y="95" width="210" height="70" rx="32" fill={url('steel')}/><circle cx="-48" cy="124" r="21" fill={C.ink}/><path d={`M-48 124L${-48+Math.sin(t*2)*18} 100`} stroke={C.cream} strokeWidth="7" strokeLinecap="round"/><path d="M35 124H66M50 109V139" stroke={C.ink} strokeWidth="5"/></g>,.1,-35,0)}
   {enter('robot','跟随示范的机器人',robot(810,mode==='data'?1300:1420,.85),.2,35,0)}
   <g {...part('connection','实时数据流')} data-motion-object="data-flow">{line(`M385 ${mode==='data'?1260:1380}C480 ${mode==='data'?1170:1290} 570 ${mode==='data'?1350:1470} 675 ${mode==='data'?1260:1380}`,C.mist,4,.3)}{Array.from({length:5},(_,i)=><circle key={i} cx={395+((t*.24+i*.2)%1)*270} cy={(mode==='data'?1260:1380)+Math.sin(((t*.24+i*.2)%1)*Math.PI*2)*22} r={i%2?5:8} fill={C.copper}/>)}</g>
   {enter('text-0','人物说明',tx(265,mode==='data'?1555:1655,items[0]??'人類示範',37,C.cream,'middle'),.2)}
   {enter('text-1','机器人说明',tx(810,mode==='data'?1555:1655,items[1]??'機器人學習',37,C.cream,'middle'),.3)}
  </g>}

  {mode==='cost'&&<g opacity={end}>
   {enter('ticket','成本票券实际展开',<g transform={`translate(540 1210) rotate(${-3*p(.05)})`} filter={url('shadow')} data-motion-object="receipt"><path d="M-450-235H450V-45Q405-45 405 0T450 45V245H-450V45Q-405 45-405 0T-450-45Z" fill={url('paper')}/><path d="M252-205V212" stroke={C.mist} strokeWidth="3" strokeDasharray="8 11"/>{tx(-370,-152,'真機遙操作數據',39)}{tx(-370,-92,'行業參考區間 · 人民幣',26,C.teal)}<g {...part('value','每小时成本区间')}>{tx(-370,39,(items[0]?.split('|').slice(0,2).join(' ')??'—'),86,C.ink)}</g>{tx(-370,160,items[0]?.split('|')[2]??'',40,C.teal)}<g transform={`translate(345 0) rotate(${t*8})`}><circle r="55" fill="none" stroke={C.teal} strokeWidth="4"/><path d="M0-37V0L25 15" stroke={C.teal} strokeWidth="5" fill="none"/></g>{Array.from({length:13},(_,i)=><path key={i} d={`M${-365+i*37} 201V${i%3?220:229}`} stroke={C.ink} strokeWidth={i%2?3:6}/>)}</g>,.03,0,32)}
  </g>}

  {mode==='tasks'&&<g opacity={end}>
   {stage(1040)}
   {enter('title','选择可以落地的任务',tx(60,1145,title[0],55,C.cream))}
   {enter('row-0','客服回复气泡',<g transform="translate(210 1405) rotate(-6)" filter={url('shadow')} data-motion-object="chat"><path d="M-135-150H135V90H35L-25 155V90H-135Z" fill={url('steel')}/><circle cx="-65" cy="-77" r="17" fill={C.teal}/><path d="M-20-85H85M-20-53H50M-85 0H85M-85 33H30" stroke={C.cream} strokeWidth="8" strokeLinecap="round"/>{tx(0,78,items[0]??'',fit(items[0]??'',220,38),C.ink,'middle')}</g>,.08,-35,0)}
   {enter('row-1','方案初稿生成',<g data-motion-object="proposal">{sheet(540,1405,items[1]??'',1,t>1.5)}</g>,1.5,0,35)}
   {enter('row-2','报价单生成',<g transform="translate(865 1405) rotate(5)" filter={url('shadow')} data-motion-object="quote"><path d="M-132-155H132V155H-132Z" fill={url('paper')}/>{tx(-90,-85,'¥',62,C.teal)}<path d="M-92-45H92M-92 10H92M-92 65H92M-15-45V110" stroke={C.line} strokeWidth="4"/>{tx(0,137,items[2]??'',fit(items[2]??'',235,36),C.ink,'middle')}<circle cx="103" cy="-133" r="30" fill={C.teal}/>{line('M90-134L100-124L118-144',C.cream,6,1.8)}</g>,1.5,35,0)}
   {caption(title[1]??'',1680,C.mist)}
  </g>}

  {mode==='identity'&&<g opacity={end}>
   {enter('title','人物资历标识',<g transform="translate(60 1320)" filter={url('soft')}><path d="M0 0H680L720 40V135H0Z" fill={C.ink}/><path d="M0 0H8V135H0Z" fill={C.copper}/>{tx(35,87,title[0],fit(title[0],640,48),C.cream)}</g>,.05,-40,0)}
   {enter('text-0','近三年专注方向',<g transform="translate(60 1478)"><rect width="520" height="86" rx="43" fill={C.cream}/><circle cx="43" cy="43" r="19" fill={C.teal}/><path d="M33 43L41 51L55 35" stroke={C.cream} strokeWidth="5" fill="none"/>{tx(80,58,title[1]??'',fit(title[1]??'',410,35))}</g>,2.467,-25,0)}
  </g>}

  {mode==='outro'&&<g opacity={end}>
   {stage(1120)}
   {enter('title','评论区问题气泡',<g transform="translate(70 1235)" filter={url('shadow')} data-motion-object="speech"><path d="M0 0H890V200H210L155 260V200H0Z" fill={url('paper')}/><circle cx="84" cy="92" r="43" fill={C.teal}/>{tx(84,109,'?',53,C.cream,'middle')}{title.map((s,i)=><g key={i}>{tx(160,75+i*70,s,fit(s,690,50))}</g>)}</g>,.03,0,30)}
   {enter('text-0','评论区回应',<g transform="translate(440 1560)"><rect width="550" height="105" rx="52" fill={C.teal}/>{[0,1,2].map(i=><circle key={i} cx={65+i*30} cy={52+Math.sin(t*3-i*.8)*6} r="7" fill={C.mist}/>)}{tx(170,67,items[0]??'評論區一齊傾',35,C.cream)}</g>,3.6,35,0)}
  </g>}
 </svg>
}
