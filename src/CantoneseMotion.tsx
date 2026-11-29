import {useId} from 'react'
export type CantoneseEffect=`canton-${string}`
const P={paper:'#edf3fa',ink:'#171326',purple:'#9468f5',lime:'#d6ff69',pink:'#f18fc5',blue:'#514bec',muted:'#71758a',line:'#cbd3e0'}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))

/** Portrait adaptation of the approved paper-card language. Pure timeline time. */
export function CantoneseMotion({effect,text,time:t,duration}:{effect:CantoneseEffect;text:string;time:number;duration:number}){
 const kind=effect.slice(7),id=useId().replace(/:/g,''),words=text.split('|')
 const p=(delay=0,length=.48)=>1-(1-clamp((t-delay)/length))**3
 const val=(i:number,fallback:string)=>words[i]||fallback
 const full=!['intro','audience','three','phone','judgement','career','identity'].includes(kind)
 const comparison=kind==='compare'||kind==='outro'
 const font={fontFamily:'PingFang SC, sans-serif',fontWeight:850}
 const tx=(x:number,y:number,s:string,size=52,color=P.ink,anchor:'start'|'middle'|'end'='start')=><text x={x} y={y} fill={color} fontSize={size} textAnchor={anchor} {...font}>{s}</text>
 const show=(delay=0,x=0,y=45)=>({opacity:p(delay),transform:`translate(${x*(1-p(delay))} ${y*(1-p(delay))})`})
 const draw=(d:string,delay=0,color=P.ink,width=5,length=.65)=><path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray={`${p(delay,length)} 1`}/>
 const heading=(small:string,big:string,sub='')=><g {...show(.16)}>{tx(60,160,small,25,P.blue)}{tx(60,390,big,Math.min(74,960/Math.max(1,big.length)))}{sub&&tx(63,485,sub,33,P.muted)}{draw('M60 540H1020',.3,P.line,2)}</g>
 const footer=(s:string)=><g opacity={p(.5)}>{tx(60,1645,s,27,P.muted)}<path d="M60 1690H1020" stroke={P.line}/></g>
 const film=(x:number,y:number,w:number,h:number,color:string,delay=0)=><g {...show(delay,0,70)}><rect x={x+8} y={y+13} width={w} height={h} rx="12" fill={P.ink} opacity=".13"/><rect x={x} y={y} width={w} height={h} rx="12" fill={color}/>{[0,1,2,3].map(i=><g key={i}><rect x={x+18+i*(w-48)/4} y={y+14} width="19" height="10" rx="2" fill={P.ink}/><rect x={x+18+i*(w-48)/4} y={y+h-24} width="19" height="10" rx="2" fill={P.ink}/></g>)}<path d={`M${x+w*.4} ${y+h*.28}v${h*.44}l${w*.28}-${h*.22}z`} fill={P.ink}/></g>
 const paper=(x:number,y:number,w:number,h:number,color:string,label:string,number:string,delay:number,angle=0)=><g opacity={p(delay)} transform={`translate(${x} ${y+80*(1-p(delay))}) rotate(${angle+16*(1-p(delay))} ${w/2} ${h/2})`}>
  <rect x="8" y="14" width={w} height={h} rx="9" fill={P.ink} opacity=".14"/><rect width={w} height={h} rx="9" fill={color}/>{tx(22,45,number,27)}{tx(w/2,h*.56,label,Math.min(64,(w-38)/Math.max(1,label.length)),P.ink,'middle')}{draw(`M24 ${h-48}q${w*.22}-50 ${w*.44} 0t${w*.35}0`,delay+.18,P.ink,4)}
 </g>
 const arrow=(x:number,y:number,delay=0)=><g opacity={p(delay)}>{draw(`M${x} ${y}h120m-27-25 27 25-27 25`,delay,P.blue,7)}</g>
 // The end card is the final held composition, not a transition to another scene.
 const leave=full&&kind!=='outro'?p(duration-.25,.25):0
 return <svg viewBox="0 0 1080 1920" className="reference-motion" data-cantonese={kind} aria-label={text}>
  <defs>
   <pattern id={`${id}-grid`} width="108" height="108" patternUnits="userSpaceOnUse"><path d="M0 0V108" stroke={P.ink} opacity=".05"/></pattern>
   <mask id={`${id}-holes`} maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="white"/>{comparison&&[40,560].map(x=><rect key={x} x={x} y="700" width="480" height="270" rx="5" fill="black"/>)}</mask>
   <clipPath id={`${id}-page`}><rect x={-1080*leave} y={1920*(1-p(0,.3))} width="1080" height="1920"/></clipPath>
  </defs>
  <g clipPath={full?`url(#${id}-page)`:undefined}>
   {full&&<g mask={`url(#${id}-holes)`}><rect width="1080" height="1920" fill={P.paper}/><rect width="1080" height="1920" fill={`url(#${id}-grid)`}/></g>}

   {kind==='intro'&&<g transform="translate(0 1120)">
    {film(75,70,270,240,P.purple,.1)}{film(395,120,270,240,P.lime,.32)}
    <g {...show(.42)}><path d="M682 263l80-80 89 80-89 80z" fill={P.pink}/>{tx(106,455,val(0,'AI 剪辑'),83)}{tx(532,455,'大模型先得？',49,P.blue)}{draw('M100 485H935',.7,P.blue,4)}</g>
   </g>}

   {kind==='question'&&<>
    {heading('AI EDITING / 一个问题',val(0,'一定要超大模型？'),'大部分日常剪辑，需要几大嘅模型？')}
    {[0,1,2].map(i=>paper(100+i*35,710-i*28,520,410,[P.pink,P.lime,P.purple][i],['超大','大','小'][i],'MODEL / 0'+(3-i),.5+i*.14,-8+i*9))}
    <g {...show(1.7,90,0)}>{tx(780,1120,'？',240,P.blue,'middle')}{draw('M755 1210H920',1.9,P.blue,6)}</g>
    {footer('先睇实际剪辑效果，再讨论模型大小')}
   </>}

   {comparison&&<>
    {heading(kind==='outro'?'YOUR PICK / 睇完再揀':'A / B TEST · 同一个剪辑任务',kind==='outro'?'你觉得边条剪得好？':'两条片，同屏比较',kind==='outro'?'两种模型，各自完成同一个任务':t>=9.267?'答案揭晓 · 再睇标准操作':'先睇效果，答案随后揭晓')}
    {[40,560].map((x,i)=><g key={x} opacity={p(.15)}><rect x={x-5} y="695" width="490" height="280" rx="8" fill="none" stroke={i?P.purple:P.blue} strokeWidth="4"/><rect x={x} y="1010" width="480" height="112" rx="8" fill={i?P.purple:P.lime}/>
     {tx(x+240,1081,kind==='outro'||t>=(i?9.267:7.1)?(i?val(2,'千问小模型'):val(1,'Claude · Opus')):(i?'B / 右边':'A / 左边'),i?40:39,P.ink,'middle')}
    </g>)}
    {kind==='compare'?<>
     <g opacity={1-p(11.75)}>{tx(540,1290,t>=7.1?'答案揭晓':'你分唔分得出？',62,P.blue,'middle')}{draw('M300 1340q230 115 480-10',1,P.purple,6)}</g>
     <g opacity={p(11.75)}>{['转场','卡点','调色'].map((s,i)=><g key={s} {...show(11.75+i*.65)}><rect x={55+i*325} y="1240" width="290" height="220" rx="9" fill={[P.purple,P.lime,P.pink][i]}/>{tx(200+i*325,1330,s,50,P.ink,'middle')}{draw(`M${95+i*325} 1390h${190*p(12+i*.65)}`,12+i*.65,P.ink,5)}</g>)}</g>
    </>:<g {...show(.5)}><path d="M200 1230H880V1445H500L400 1525V1445H200Z" fill={P.lime}/>{tx(540,1320,'评论区',66,P.ink,'middle')}{tx(540,1400,'话我知',63,P.blue,'middle')}</g>}
    {footer(kind==='outro'||t>=9.267?'左：Claude（Opus） · 右：千问小模型':'同一任务 · 等面积 · 同步播放')}
   </>}

   {kind==='cost'&&<>
    {heading('RESULT / 呢次测试',val(0,'常规操作接近'),'转场、卡点、调色，两版差唔多')}
    {film(105,680,340,300,P.lime,.25)}{film(625,680,340,300,P.purple,.4)}
    <g opacity={p(.6)}>{tx(540,890,'≈',95,P.blue,'middle')}</g>
    <g {...show(1.5)}><rect x="80" y="1125" width="920" height="300" rx="10" fill={P.pink}/>{tx(125,1210,'但成本',48)}<g opacity={p(1.5)}>{tx(540,1355,'相差十几倍',100,P.ink,'middle')}</g></g>
    {footer('同一次剪辑测试 · 常规操作比较')}
   </>}

   {kind==='audience'&&<g transform="translate(0 1150)">
    {paper(70,50,420,330,P.lime,val(0,'做视频嘅老细'),'TEST / 01',.15,-5)}
    {paper(565,75,420,330,P.purple,val(1,'剪辑师'),'TEST / 02',.55,5)}
    <g {...show(1)}><rect x="70" y="405" width="940" height="105" rx="5" fill={P.paper}/>{tx(540,475,val(2,'都值得睇下'),Math.min(65,880/Math.max(1,val(2,'都值得睇下').length)),P.ink,'middle')}</g>
   </g>}

   {kind==='three'&&<g transform="translate(0 1130)">
    {['标准化','取舍','角色'].map((s,i)=>paper(58+i*330,60,300,310,[P.purple,P.lime,P.pink][i],s,`0${i+1}`,.1+i*.14,i===0?-5:i===2?5:0))}
    <g {...show(1.7)}><rect x="60" y="420" width="945" height="85" fill={P.lime}/>{tx(85,481,val(0,'01 / 常规部分，系标准化功夫'),45)}</g>
   </g>}

   {kind==='standards'&&<>
    {heading('01 / 标准化功夫',val(0,'规矩写清楚'),'常规操作，可以拆成清晰步骤')}
    {['转场 · 效果库','卡点 · 自动对齐','调色 · 预设'].map((s,i)=><g key={s} {...show([0,2.1,3.733][i],40,0)}>
     <rect x="90" y={680+i*275} width="900" height="230" rx="10" fill={[P.purple,P.lime,P.pink][i]}/>{tx(128,750+i*275,`0${i+1}`,31)}{tx(302,773+i*275,s,49)}
     {i===0?<>{draw('M130 820h55l35-50 35 50h30',.35)}<rect x={137+105*p(.4)} y="788" width="48" height="57" fill={P.ink}/></>:i===1?<>{[0,1,2,3,4].map(j=><rect key={j} x={130+j*28} y={1065-45*Math.abs(Math.sin(j*1.6+t*2))} width="14" height={45+45*Math.abs(Math.sin(j*1.6+t*2))} fill={P.ink}/>)}{draw('M302 1110H920',2.4,P.ink,3)}</>:<>{[0,1,2].map(j=><g key={j}><path d={`M130 ${1378+j*23}h130`} stroke={P.ink} strokeWidth="4"/><circle cx={153+j*36+20*p(4.6)} cy={1378+j*23} r="8" fill={P.ink}/></g>)}</>}
    </g>)}{footer('有清晰规则，先至有稳定执行')}
   </>}

   {kind==='assembly'&&<>
    {heading('01 / 小模型 + 模板',val(0,'将做法装配起来'),'规矩清楚嘅嘢，先交畀模型执行')}
    {paper(90,700,365,330,P.purple,'小模型','MODEL',.2,-7)}{paper(620,700,365,330,P.lime,'模板','RULES',.45,7)}{tx(540,910,'+',89,P.blue,'middle')}
    <g opacity={p(1.2)}>{draw('M270 1080v100h540v-100',1.2,P.blue,6)}{draw('M540 1180v95m-25-30 25 30 25-30',1.6,P.blue,6)}</g>
    <g {...show(1.9)}><rect x="250" y="1325" width="580" height="195" rx="9" fill={P.pink}/>{tx(540,1405,'稳定执行',59,P.ink,'middle')}<g opacity={p(4.1)}>{tx(540,1483,'又稳 · 又慳 Token',36,P.blue,'middle')}</g></g>
    {footer('模板负责方法；模型按规则执行')}
   </>}

   {kind==='phone'&&<g transform="translate(0 1120)">
    <g opacity={p(.1)} transform={`translate(${150+410*p(5.6)} 50) rotate(${-7+7*p(5.6)}) scale(${1-.65*p(5.6)})`}><rect width="320" height="360" rx="8" fill={P.purple}/>{tx(160,170,'Skill',70,P.ink,'middle')}{draw('M50 230H270M50 265H210',.2,P.ink,4)}</g>
    <g {...show(5.4,100,0)}><rect x="680" y="0" width="250" height="440" rx="35" fill={P.ink}/><rect x="694" y="20" width="222" height="398" rx="25" fill={P.lime}/><circle cx="805" cy="360" r="25" fill={P.paper}/><rect x="740" y="65" width="130" height="95" rx="18" fill={P.purple}/><circle cx="805" cy="112" r="28" fill={P.paper}/>{draw('M720 232H890',5.7)}<circle cx={740+110*p(5.9,1.3)} cy="232" r="14" fill={P.ink}/>{tx(805,300,'自动美颜',30,P.ink,'middle')}</g>
    <g {...show(.3)}><rect x="55" y="475" width="970" height="80" fill={P.paper}/>{tx(80,531,t>5.5?'好似手机影相，变成日常功能':'我估：打包嘅做法，会逐渐内建',39)}</g>
   </g>}

   {kind==='judgement'&&<g transform="translate(0 1140)">
    <rect x="60" y="35" width="960" height="490" rx="15" fill={P.paper}/>{tx(95,115,val(0,'02 / 取舍'),54,P.blue)}
    {['特效位置','效果分寸','节奏快慢'].map((s,i)=><g key={s} {...show(.25+i*2.1)}>{tx(98,205+i*116,s,39)}<path d={`M390 ${190+i*116}H950`} stroke={P.line} strokeWidth="10"/><circle cx={425+450*p(.45+i*2.1,1.3)} cy={190+i*116} r="25" fill={[P.purple,P.lime,P.pink][i]}/></g>)}
   </g>}

   {kind==='choice'&&<>
    {heading('02 / 判断与取舍',val(0,'效果系加分，定抢戏？'),'同一个效果，放喺唔同位置就唔同')}
    <g {...show(.2)}><rect x="100" y="665" width="400" height="400" rx="12" fill={P.lime}/>{tx(300,758,'加分',67,P.ink,'middle')}{draw('M190 885l80 80 120-150',.6,P.ink,14)}</g>
    <g {...show(.45)}><rect x="580" y="665" width="400" height="400" rx="12" fill={P.pink}/>{tx(780,758,'抢戏',67,P.ink,'middle')}{[0,1,2].map(i=><rect key={i} x={620+i*62} y={850+i*24} width="155" height="97" fill={P.purple} transform={`rotate(${10*(i-1)} ${700+i*50} 900)`}/>)}</g>
    <g {...show(.7)}>{tx(540,1230,'唔只系规矩',69,P.ink,'middle')}{draw('M260 1205H820',1.25,P.purple,7)}</g>
    <g {...show(1.5,0,70)}><rect x="190" y="1345" width="700" height="170" rx="7" fill={P.purple}/>{tx(540,1460,'系取舍',100,P.ink,'middle')}</g>
    {footer('模板定死；内容需要判断')}
   </>}

   {kind==='career'&&<g transform="translate(0 1140)">
    {paper(80,30,535,390,P.pink,val(0,'剪辑师嘅饭碗'),'03 / 角色变化',.1,-5)}
    <g {...show(.4)}>{tx(800,385,'？',220,P.blue,'middle')}<rect x="85" y="435" width="910" height="105" rx="5" fill={P.paper}/>{tx(540,505,'系咪冇咗？',61,P.ink,'middle')}</g>
   </g>}

   {kind==='skills'&&<>
    {heading('03 / 以后比什么',val(0,'能力，往上移'),'由整特效，到设计、调教同验收')}
    {['整特效','设计模板','调教小模型','验收成片'].map((s,i)=><g key={s} {...show([.1,2.566,5.833,7.533][i],i%2?70:-70,0)}><rect x={100+i*42} y={650+i*215} width="720" height="165" rx="9" fill={[P.paper,P.purple,P.pink,P.lime][i]} stroke={i?undefined:P.line} strokeWidth="2"/>{tx(140+i*42,755+i*215,`0${i+1}`,32)}{tx(247+i*42,755+i*215,s,60)}{i<3&&draw(`M${450+i*42} ${830+i*215}v35`,[.4,2.9,6.1][i],P.blue,6)}</g>)}
    {footer('模板设计 → 模型调教 → 成片验收')}
   </>}

   {kind==='roles'&&<>
    {heading('ROLE SHIFT / 工作重新分工',val(0,'由剪片，到定标准'),'再由标准，走到成片验收')}
    {paper(100,700,400,350,P.purple,'定标准','01',.1,-6)}{paper(580,1010,400,350,P.lime,'验收成片','02',2.434,6)}
    {draw('M300 1110v200h220m-25-25 25 25-25 25',2.5,P.blue,7)}
    {footer('为剪辑师增加判断与验收的职责')}
   </>}

   {kind==='identity'&&<g transform="translate(0 1230)">
    {paper(90,0,430,330,P.purple,'十几年','IT 交付',.1,-4)}{paper(570,20,410,330,P.lime,'三年','专注 AI',3.167,4)}
   </g>}

   {kind==='upstream'&&<>
    {heading('TAKEAWAY / 我的判断',val(0,'标准化越高'),'人，越要往上游走')}
    {['剪辑','模板','调教','标准','判断','验收'].map((s,i)=>{
     const a=(i*60-115+26*p(1.5,2.4))*Math.PI/180,spread=p(.4+i*.06,1.1),cx=540+Math.cos(a)*330*spread,cy=1050+Math.sin(a)*360*spread
     return <g key={s} opacity={p(.3+i*.08)} transform={`translate(${cx} ${cy}) rotate(${Math.sin(a)*16*spread}) scale(${Math.cos((1-spread)*1.05)}) translate(-95 -125)`}><rect x="8" y="12" width="190" height="250" rx="8" fill={P.ink} opacity=".12"/><rect width="190" height="250" rx="8" fill={[P.purple,P.lime,P.pink,P.purple,P.lime,P.pink][i]}/>{tx(20,42,'0'+(i+1),27)}{tx(95,140,s,60,P.ink,'middle')}{draw('M20 200q40-40 77 0t70 0',.8+i*.06,P.ink,3)}</g>
    })}
    <g {...show(1.9)}><rect x="375" y="990" width="330" height="110" fill={P.paper}/>{tx(540,1070,'向上游',70,P.blue,'middle')}</g>
    {footer('把判断力放喺工具前面')}
   </>}
  </g>
 </svg>
}
