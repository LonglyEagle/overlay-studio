import {bindTemplateScene} from './bindTemplateScene'
import type {TemplateBinding} from './templateBinding'
import {useId} from 'react'
const P={paper:'#edf3fa',ink:'#171326',purple:'#9468f5',lime:'#d6ff69',pink:'#f18fc5',blue:'#514bec',muted:'#71758a',line:'#cbd3e0'}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
/** Object actions driven by the playhead, with no nested zoom transitions. */
export function CantoneseMotionV2({effect,text,time,duration,binding}:{effect:string;text:string;time:number;duration:number;binding?:TemplateBinding}){
 const t=time*(binding?binding.animationDuration/duration:1);if(binding)duration=binding.animationDuration
 const kind=effect.replace('canton-v2-',''),id=useId().replace(/:/g,''),words=text.split('|')
 const p=(delay=0,length=.6)=>{const v=clamp((t-delay)/length);return v*v*(3-2*v)}
 const val=(i:number,f:string)=>words[i]||f
 const full=!['intro','audience','three','phone','judgement','career','identity'].includes(kind),pair=kind==='compare'||kind==='outro'
 const tx=(x:number,y:number,s:string,size=52,color=P.ink,anchor:'start'|'middle'|'end'='start')=><text x={x} y={y} fill={color} fontSize={size} textAnchor={anchor} fontFamily="PingFang SC, sans-serif" fontWeight="850">{s}</text>
 const show=(delay=0,x=0,y=32)=>({opacity:p(delay,.42),transform:`translate(${x*(1-p(delay))} ${y*(1-p(delay))})`})
 const line=(d:string,delay=0,color=P.blue,width=6,len=.7)=><path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${p(delay,len)} 1`}/>
 const footer=(s:string)=><g {...show(.35,0,15)}>{tx(60,1640,s,27,P.muted)}<path d="M60 1690H1020" stroke={P.line}/></g>
 const heading=(small:string,big:string,sub='')=><g {...show(.08,0,24)}>{tx(60,160,small,25,P.blue)}{tx(60,390,big,Math.min(74,950/Math.max(1,big.length)))}{sub&&tx(63,485,sub,33,P.muted)}{line('M60 540H1020',.22,P.line,2)}</g>
 const pill=(x:number,y:number,w:number,h:number,s:string,color:string,delay=0,size=50)=><g {...show(delay,0,20)}><rect x={x} y={y} width={w} height={h} rx={h/2} fill={color}/>{tx(x+w/2,y+h*.68,s,size,P.ink,'middle')}</g>
 const star=(cx:number,cy:number,r:number,color:string,angle=0)=>{const points=Array.from({length:24},(_,i)=>{const a=(i*15-90)*Math.PI/180,d=i%2?r*.85:r;return `${cx+Math.cos(a)*d},${cy+Math.sin(a)*d}`}).join(' ');return <polygon points={points} fill={color} transform={`rotate(${angle} ${cx} ${cy})`}/>}
 const gear=(cx:number,cy:number,r:number,color:string,angle:number,delay=0)=><g opacity={p(delay)} transform={`rotate(${angle} ${cx} ${cy})`}>{Array.from({length:12},(_,i)=><rect key={i} x={cx-r*.15} y={cy-r*1.12} width={r*.3} height={r*.4} rx="8" fill={color} transform={`rotate(${i*30} ${cx} ${cy})`}/>)}<circle cx={cx} cy={cy} r={r*.89} fill={color}/><circle cx={cx} cy={cy} r={r*.39} fill={P.paper}/></g>
 const film=(cx:number,cy:number,r:number,color:string,delay=0)=><g {...show(delay,0,45)}><circle cx={cx+7} cy={cy+10} r={r} fill={P.ink} opacity=".13"/><circle cx={cx} cy={cy} r={r} fill={color}/><g transform={`rotate(${35*p(delay,1.6)+Math.max(0,t-delay)*9} ${cx} ${cy})`}>{[0,1,2,3,4].map(i=>{const a=i*72*Math.PI/180;return <circle key={i} cx={cx+Math.cos(a)*r*.6} cy={cy+Math.sin(a)*r*.6} r={r*.19} fill={P.paper}/>})}</g><circle cx={cx} cy={cy} r={r*.14} fill={P.ink}/></g>
 const ribbon=(s:string,y:number,color=P.paper,delay=.3)=><g {...show(delay,0,24)}><path d={`M65 ${y}H1015L985 ${y+48}l30 48H65l30-48z`} fill={color}/>{tx(540,y+65,s,Math.min(54,860/Math.max(s.length,1)),P.ink,'middle')}</g>
 return bindTemplateScene(<svg viewBox="0 0 1080 1920" className="reference-motion" data-cantonese={kind} data-motion-version="2" aria-label={text}>
  {binding&&<rect width="1080" height="1920" fill={P.paper}/>}
  {binding&&kind==='intro'&&<text x="60" y="175" fontSize={Math.min(62,650/Math.max(1,binding.title.length))} fontWeight="850" fill={P.ink}>{binding.title}</text>}
  <defs>
   <pattern id={`${id}-dots`} width="54" height="54" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill={P.ink} opacity=".065"/></pattern>
   <mask id={`${id}-holes`} maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="white"/>{pair&&[40,560].map(x=><rect key={x} x={x} y="700" width="480" height="270" rx="5" fill="black"/>)}</mask>
   <clipPath id={`${id}-lens`}><circle cx="805" cy="1342" r="138"/></clipPath>
  </defs>
  {full&&<g mask={`url(#${id}-holes)`}><rect width="1080" height="1920" fill={P.paper}/><rect width="1080" height="1920" fill={`url(#${id}-dots)`}/></g>}
  <g opacity={kind==='outro'?1:1-p(duration-.2,.2)} data-scene-content="true">
   {kind==='intro'&&<g transform="translate(0 1130)">
    {film(230,205,150,P.purple,.04)}{film(555,205,124,P.lime,.2)}{line('M230 355q0 65 165 65h370q150 0 150-100V140',.35,P.blue,13,1.2)}
    <g {...show(.45)}>{star(867,170,84,P.pink,14*p(.4,1.3))}{tx(867,194,'AI',55,P.ink,'middle')}</g>{ribbon(`${val(0,'AI 剪辑')} · 大模型先得？`,460,P.paper,.6)}
   </g>}
   {kind==='question'&&<>
    {heading('AI EDITING / 一个问题',val(0,'一定要超大模型？'),'先睇任务，而唔系只睇模型大小')}
    {[{x:300,y:840,r:205,c:P.purple,s:'超大'},{x:780,y:1000,r:155,c:P.pink,s:'大'},{x:470,y:1330,r:115,c:P.lime,s:'小'}].map((o,i)=><g key={o.s} {...show(.2+i*.2,i%2?65:-65,0)}><circle cx={o.x} cy={o.y} r={o.r} fill={o.c}/>{tx(o.x,o.y+24,o.s,74,P.ink,'middle')}<circle cx={o.x} cy={o.y} r={o.r+22} fill="none" stroke={o.c} strokeWidth="3" strokeDasharray="6 15" transform={`rotate(${t*(i%2?-10:10)} ${o.x} ${o.y})`}/></g>)}
    {line('M500 850Q730 650 780 820M690 1130Q700 1325 605 1330',.75,P.blue,5,1)}<g {...show(1)}>{tx(845,1400,'？',180,P.blue,'middle')}</g>{footer('先睇实际剪辑效果，再讨论模型大小')}
   </>}
   {pair&&<>
    {heading(kind==='outro'?'YOUR PICK / 睇完再揀':'A / B TEST · 同一个剪辑任务',kind==='outro'?val(0,'你觉得边条剪得好？'):'两条片，同屏比较',kind==='outro'?'两种模型，各自完成同一个任务':t>=9.267?'答案揭晓 · 再睇标准操作':'先睇效果，答案随后揭晓')}
    {[40,560].map((x,i)=><g key={x} opacity={p(.1,.3)}><rect x={x-5} y="695" width="490" height="280" rx="8" fill="none" stroke={i?P.purple:P.blue} strokeWidth="4"/><rect x={x} y="1010" width="480" height="112" rx="56" fill={i?P.purple:P.lime}/>{tx(x+240,1081,kind==='outro'||t>=(i?9.267:7.1)?(i?val(2,'千问小模型'):val(1,'Claude · Opus')):(i?'B / 右边':'A / 左边'),i?40:39,P.ink,'middle')}</g>)}
    {kind==='compare'?<><g opacity={1-p(11.75,.3)}>{tx(540,1300,t>=7.1?'答案揭晓':'你分唔分得出？',62,P.blue,'middle')}{line('M300 1340q230 115 480-10',.7,P.purple,6)}</g><g opacity={p(11.75)}>{['转场','卡点','调色'].map((s,i)=><g key={s} {...show(11.75+i*.4,0,20)}><circle cx={210+i*330} cy="1335" r="128" fill={[P.purple,P.lime,P.pink][i]}/>{tx(210+i*330,1355,s,49,P.ink,'middle')}{line(`M${145+i*330} 1395h130`,12+i*.4,P.ink,4)}</g>)}</g></>:<g {...show(.35)}><path d="M225 1225Q200 1225 200 1250V1410Q200 1440 230 1440H395L370 1520L505 1440H850Q880 1440 880 1410V1255Q880 1225 850 1225Z" fill={P.lime}/>{tx(540,1320,'评论区',66,P.ink,'middle')}{tx(540,1400,'话我知',63,P.blue,'middle')}</g>}
    {footer(kind==='outro'||t>=9.267?'左：Claude（Opus） · 右：千问小模型':'同一任务 · 等面积 · 同步播放')}
   </>}
   {kind==='cost'&&<>
    {heading('RESULT / 呢次测试',val(0,'常规操作接近'),'转场、卡点、调色，两版差唔多')}{film(280,840,160,P.lime,.1)}{film(800,840,160,P.purple,.25)}{tx(540,875,'≈',95,P.blue,'middle')}
    <g {...show(1.5)}><path d="M100 1190H895L990 1310L895 1430H100V1370Q155 1370 155 1310T100 1250Z" fill={P.pink}/><circle cx="880" cy="1310" r="27" fill={P.paper}/>{tx(180,1260,'但成本',44)}{tx(505,1375,'相差十几倍',90,P.ink,'middle')}{line('M180 1455H795',1.7,P.blue,5)}</g>{footer('同一次剪辑测试 · 常规操作比较')}
   </>}
   {kind==='audience'&&<g transform="translate(0 1160)">
    <g {...show(.08,-45,0)}><path d="M65 65Q65 20 110 20H440Q485 20 485 65V245Q485 285 445 285H230L145 350L165 285H110Q65 285 65 245Z" fill={P.lime}/>{tx(275,95,'01 /',28,P.blue,'middle')}{tx(275,185,val(0,'做视频嘅老细'),47,P.ink,'middle')}</g>
    <g {...show(.35,45,0)}><ellipse cx="790" cy="210" rx="220" ry="160" fill={P.purple}/>{tx(790,175,'02 /',28,P.ink,'middle')}{tx(790,250,val(1,'剪辑师'),59,P.ink,'middle')}</g>{line('M455 335Q540 410 635 355',.8,P.pink,11)}{ribbon(val(2,'都值得睇下'),430,P.paper,.9)}
   </g>}
   {kind==='three'&&<g transform="translate(0 1145)">
    {line('M180 210H900',.1,P.paper,12)}{['标准化','取舍','角色'].map((s,i)=><g key={s} {...show(.08+i*.18,0,30)}><circle cx={205+i*330} cy="200" r="142" fill={[P.purple,P.lime,P.pink][i]}/>{tx(205+i*330,135,`0${i+1}`,29,P.blue,'middle')}{tx(205+i*330,235,s,58,P.ink,'middle')}{line(`M${155+i*330} 282h100`,.4+i*.18,P.ink,4)}</g>)}{ribbon(val(0,'01 / 常规部分，系标准化功夫'),435,P.paper,1.7)}
   </g>}
   {kind==='standards'&&<>
    {heading('01 / 标准化功夫',val(0,'规矩写清楚'),'转场、卡点、调色，各有清晰做法')}
    <g {...show(.05,-55,0)}><circle cx="220" cy="810" r="140" fill={P.purple}/><path d="M135 765H215V850H135ZM225 765H305V850H225Z" fill={P.paper}/><path d={`M${150+95*p(.2,1.2)} 750v115`} stroke={P.ink} strokeWidth="8"/>{tx(430,805,'转场',67)}{tx(430,875,'效果库 · 擦拭揭示',37,P.muted)}</g>
    <g {...show(2.1,55,0)}><path d="M80 1035H1000V1195H80Z" fill={P.lime}/>{Array.from({length:17},(_,j)=><path key={j} d={`M${120+j*25} ${1097-35*Math.abs(Math.sin(j*.82))}v${36+70*Math.abs(Math.sin(j*.82))}`} stroke={P.ink} strokeWidth="8" strokeLinecap="round"/>)}<path d={`M${130+390*p(2.4,1.5)} 1050v130`} stroke={P.blue} strokeWidth="6"/>{tx(610,1115,'卡点',59)}{tx(610,1170,'波形自动对齐',31)}</g>
    <g {...show(3.733,-55,0)}><g transform={`rotate(${70*p(3.9,1.5)} 220 1410)`}>{[P.purple,P.pink,P.lime,P.blue].map((c,i)=><path key={c} d="M220 1410L220 1270A140 140 0 0 1 360 1410Z" fill={c} transform={`rotate(${i*90} 220 1410)`}/>)}</g><circle cx="220" cy="1410" r="68" fill={P.paper}/>{tx(430,1390,'调色',67)}{tx(430,1465,'预设 · 选择色彩',37,P.muted)}{line('M430 1510H925',4,P.blue,4)}</g>{footer('有清晰规则，先至有稳定执行')}
   </>}
   {kind==='assembly'&&<>
    {heading('01 / 小模型 + 模板',val(0,'将做法装配起来'),'模型与规则咬合，再稳定执行')}
    <g transform={`translate(${-70*(1-p(.2,1.2))} 0)`}>{gear(345,900,180,P.purple,32*p(.2,1.4)+t*7,.1)}{tx(345,920,'小模型',48,P.ink,'middle')}</g><g transform={`translate(${70*(1-p(.2,1.2))} 0)`}>{gear(705,940,180,P.lime,-32*p(.2,1.4)-t*7,.2)}{tx(705,960,'模板',55,P.ink,'middle')}</g>
    {line('M540 1160V1280m-25-30 25 30 25-30',1.3,P.blue,7)}<g {...show(1.8)}><path d="M235 1340H775L855 1420L775 1500H235L155 1420Z" fill={P.pink}/>{tx(505,1442,'稳定执行',65,P.ink,'middle')}{line('M785 1400l25 25 45-55',2.1,P.blue,8)}</g>{footer(t>4.1?'又稳 · 又慳 Token':'模板负责方法；模型按规则执行')}
   </>}
   {kind==='phone'&&<>
    <g opacity={1-p(6.1,.6)} transform={`translate(${70+590*p(5.6,1)} ${1200+60*p(5.6,1)})`}>{gear(165,160,150,P.purple,22*p(.3,1.5),.1)}{tx(165,182,'Skill',62,P.ink,'middle')}</g>{line('M400 1370Q515 1270 620 1320m-38-15 38 15-25 30',3.8,P.paper,9)}
    <g {...show(5.4,65,0)}><rect x="650" y="1135" width="310" height="455" rx="50" fill={P.ink}/><rect x="666" y="1153" width="278" height="418" rx="37" fill={P.lime}/><rect x="738" y="1165" width="135" height="18" rx="9" fill={P.ink}/><g clipPath={`url(#${id}-lens)`}><circle cx="805" cy="1342" r="138" fill={P.purple}/><circle cx="805" cy="1297" r="51" fill={P.paper}/><path d="M710 1450v-32q0-92 95-92t95 92v32" fill={P.paper}/><path d={`M650 ${1195+280*p(5.7,1.5)}H950`} stroke={P.lime} strokeWidth="8"/></g><circle cx="805" cy="1533" r="21" fill={P.paper}/>{[0,1,2].map(i=><path key={i} opacity={p(6.4+i*.2)} d={`M${966+i*18} ${1230-i*30}v40m-20-20h40`} stroke={P.paper} strokeWidth="6"/>)}</g>{ribbon(t>5.5?'好似手机影相，变成日常功能':'我估：打包嘅做法，会逐渐内建',1620,P.paper,.3)}
   </>}
   {kind==='judgement'&&<g transform="translate(0 1160)">
    <path d="M55 20H990V465L940 525H55Z" fill={P.paper}/>{tx(95,100,val(0,'02 / 真正要做嘅取舍'),49,P.blue)}
    {['特效位置','效果分寸','节奏快慢'].map((s,i)=><g key={s} {...show([3.3,4.6,6.266][i],0,15)}>{tx(98,203+i*120,s,37)}<path d={`M390 ${190+i*120}H950`} stroke={P.line} strokeWidth="7"/>{i===0?<path d={`M${420+440*p(3.5,1.4)} 170l20 20-20 20-20-20z`} fill={P.purple}/>:i===1?<circle cx={500+250*p(4.8,1.2)} cy="310" r="25" fill={P.lime}/>:<g>{[0,1,2,3,4,5,6].map(j=><path key={j} d={`M${430+j*70} ${415-15*Math.sin(j)}v${30+30*Math.sin(j)}`} stroke={P.pink} strokeWidth="13" strokeLinecap="round"/>)}<circle cx={450+440*p(6.4,1.7)} cy="430" r="15" fill={P.blue}/></g>}</g>)}
   </g>}
   {kind==='choice'&&<>
    {heading('02 / 判断与取舍',val(0,'效果系加分，定抢戏？'),'唔同内容，唔同分寸')}
    <g {...show(.1)}><path d="M540 860v410m-145 35h290" stroke={P.ink} strokeWidth="13" strokeLinecap="round"/><g transform={`rotate(${-7+7*p(.3,1.6)} 540 820)`}><path d="M195 820H885M240 820v125m600-125v125" stroke={P.blue} strokeWidth="9"/><path d="M110 945Q240 1135 370 945Z" fill={P.lime}/><path d="M710 945Q840 1135 970 945Z" fill={P.pink}/><circle cx="540" cy="820" r="29" fill={P.purple}/></g>{pill(115,665,260,100,'加分',P.lime,.2,56)}{pill(710,665,260,100,'抢戏',P.pink,.35,56)}{line('M190 1135l35 35 65-80',.7,P.blue,9)}</g>
    <g {...show(.7)}>{tx(540,1400,'唔只系规矩',65,P.ink,'middle')}{line('M260 1380H820',1,P.purple,7)}</g>{pill(290,1460,500,120,'系取舍',P.purple,1.45,82)}{footer('模板定死；内容需要判断')}
   </>}
   {kind==='career'&&<g transform="translate(0 1140)">
    <g {...show(.1)}><path d="M120 215Q390 620 660 215Z" fill={P.pink}/><ellipse cx="390" cy="215" rx="270" ry="65" fill={P.purple}/><ellipse cx="390" cy="215" rx="215" ry="38" fill={P.paper}/><path d="M250 65q-35 35 0 80m130-80q-35 35 0 80m130-80q-35 35 0 80" stroke={P.paper} strokeWidth="9" fill="none" strokeLinecap="round"/>{tx(390,315,'剪辑师嘅饭碗',46,P.ink,'middle')}</g><g {...show(.5,30,0)}>{star(845,245,108,P.lime,10*p(.4))}{tx(845,290,'？',112,P.blue,'middle')}</g>{ribbon('系咪冇咗？',445,P.paper,.6)}
   </g>}
   {kind==='skills'&&<>
    {heading('03 / 以后比什么',val(0,'能力，往上移'),'把判断力接到工作链上')}{line('M190 760v615q0 60 60 60h110',.2,P.blue,8,7.5)}
    {['整特效','设计模板','调教小模型','验收成片'].map((s,i)=><g key={s} {...show([.1,2.566,5.833,7.533][i],45,0)}>{i===3?star(190,760+i*215,73,P.lime,-12):<circle cx="190" cy={760+i*215} r="65" fill={[P.paper,P.purple,P.pink][i]} stroke={P.blue} strokeWidth="3"/>}{tx(190,780+i*215,`0${i+1}`,35,P.ink,'middle')}<path d={`M300 ${690+i*215}H855L935 ${760+i*215}L855 ${830+i*215}H300Z`} fill={[P.paper,P.purple,P.pink,P.lime][i]} stroke={i?undefined:P.line} strokeWidth="2"/>{tx(590,780+i*215,s,57,P.ink,'middle')}</g>)}{footer('模板设计 → 模型调教 → 成片验收')}
   </>}
   {kind==='roles'&&<>
    {heading('ROLE SHIFT / 工作重新分工',val(0,'由剪片，到定标准'),'再由标准，走到成片验收')}<g {...show(.1,-40,0)}><path d="M130 650H435L505 720V1030H130Z" fill={P.purple}/><path d="M435 650V720H505" fill={P.pink}/>{tx(315,810,'定标准',61,P.ink,'middle')}{line('M195 875H435M195 925H385',.3,P.ink,7)}</g>{line('M325 1110q0 160 270 160m-30-25 30 25-30 25',1.5,P.blue,8)}
    <g {...show(2.434,0,35)}>{star(780,1270,205,P.lime,12*p(2.434,.7))}<circle cx="780" cy="1270" r="162" fill="none" stroke={P.ink} strokeWidth="5"/>{tx(780,1240,'验收',65,P.ink,'middle')}{tx(780,1320,'成片',65,P.ink,'middle')}{line('M720 1395l35 30 70-75',2.7,P.blue,8)}</g>{footer('为剪辑师增加判断与验收的职责')}
   </>}
   {kind==='identity'&&<g transform="translate(0 1200)">
    <g {...show(.1,-40,0)}><path d="M95 100H470V340H95V145L145 100" fill={P.purple}/><path d="M210 100V50H355V100" stroke={P.paper} strokeWidth="16" fill="none"/>{tx(282,195,'IT 交付',42,P.ink,'middle')}{tx(282,280,'十几年',66,P.ink,'middle')}</g>{line('M495 220H590m-25-20 25 20-25 20',2.6,P.paper,8)}<g {...show(2.783,40,0)}>{star(805,230,175,P.lime,12)}{tx(805,200,'专注 AI',43,P.ink,'middle')}{tx(805,290,'三年',67,P.ink,'middle')}</g>
   </g>}
   {kind==='upstream'&&<>
    {heading('TAKEAWAY / 我的判断',val(0,'标准化越高'),'人，越要往上游走')}<ellipse cx="540" cy="1080" rx="355" ry="375" fill="none" stroke={P.line} strokeWidth="3"/>
    {['剪辑','模板','调教','标准','判断','验收'].map((s,i)=>{const a=(i*60-115+18*p(1.5,2.4))*Math.PI/180,spread=p(.25+i*.06,1.2),cx=540+Math.cos(a)*335*spread,cy=1080+Math.sin(a)*350*spread;return <g key={s} opacity={p(.2+i*.08)} transform={`translate(${cx} ${cy})`}>{i%3===0?<circle r="105" fill={P.purple}/>:i%3===1?<path d="M-110-80H70L110-40V80H-110Z" fill={P.lime}/>:star(0,0,110,P.pink,i*9)}{tx(0,-25,'0'+(i+1),27,P.blue,'middle')}{tx(0,42,s,59,P.ink,'middle')}</g>})}
    <g {...show(1.8)}><circle cx="540" cy="1080" r="137" fill={P.paper}/>{line('M540 1145V1010m-35 40 35-40 35 40',2,P.blue,9)}{tx(540,1230,'向上游',49,P.blue,'middle')}</g>{footer('把判断力放喺工具前面')}
   </>}
  </g>
 </svg>,binding?{...binding,elapsed:time}:undefined)
}
