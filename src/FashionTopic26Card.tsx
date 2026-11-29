import {useEffect,useRef,type ReactNode} from 'react'
import type {ScriptContent} from './arrangement'

const C={paper:'#FFF9F3',ink:'#302E45',orange:'#E96538',blue:'#3F65A4',purple:'#7B5895',line:'#E4DACC',muted:'#857D87',mint:'#357C72',yellow:'#F8CB65'}
const clamp=(v:number)=>Math.max(0,Math.min(1,v)),ease=(t:number,a:number,d=.4)=>1-(1-clamp((t-a)/d))**3
const pop=(t:number,a:number)=>t<a?0:1-Math.exp(-8*(t-a))*Math.cos(12*(t-a))
const T=(text:string,x:number,y:number,size=48,color=C.ink,mid=false)=><text x={x} y={y} fontSize={size} fontWeight="800" fill={color} textAnchor={mid?'middle':'start'}>{text}</text>
function Clip({url,time}:{url:string;time:number}){
 const ref=useRef<HTMLVideoElement>(null),rendering=new URLSearchParams(location.search).has('renderJob')
 const sync=()=>{const v=ref.current;if(!v||v.readyState<1||rendering)return;const at=Math.min(Math.max(0,time),v.duration-.04);if(Math.abs(v.currentTime-at)>.18)v.currentTime=at;const main=document.querySelector<HTMLVideoElement>('.presenter-window video');if(main&&!main.paused&&time<v.duration)void v.play().catch(()=>{});else v.pause()}
 useEffect(sync,[time,url]);return <video ref={ref} src={url} muted playsInline preload="auto" onLoadedMetadata={sync} data-render-time={time} style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}}/>
}
const Arrow=({x,y,w=140,color=C.orange}:{x:number;y:number;w?:number;color?:string})=><path d={`M${x} ${y}h${w}m-23-19 23 19-23 19`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
const Tick=({x,y}:{x:number;y:number})=><g transform={`translate(${x} ${y})`}><circle r="28" fill={C.mint}/><path d="m-14 0 10 10 19-23" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/></g>
const Cross=({x,y,size=45}:{x:number;y:number;size?:number})=><path d={`M${x-size} ${y-size}l${size*2} ${size*2}m0-${size*2}l-${size*2} ${size*2}`} stroke={C.orange} strokeWidth="12" strokeLinecap="round"/>
function Search({x,y,w=700,text='',color=C.blue}:{x:number;y:number;w?:number;text?:string;color?:string}){return <g transform={`translate(${x} ${y})`}><rect x="5" y="8" width={w} height="104" rx="48" fill="#302E4513"/><rect width={w} height="104" rx="48" fill="#fff" stroke={color} strokeWidth="3"/><circle cx="46" cy="47" r="17" fill="none" stroke={color} strokeWidth="5"/><path d="m60 61 15 15" stroke={color} strokeWidth="6" strokeLinecap="round"/>{T(text,100,67,40)}</g>}
function Chat({x,y,text,w=580,color='#EEE8F4'}:{x:number;y:number;text:string;w?:number;color?:string}){return <g transform={`translate(${x} ${y})`}><path d={`M27 0h${w-54}q27 0 27 27v63q0 27-27 27H60l-34 23V117Q0 117 0 90V27Q0 0 27 0`} fill={color}/>{T(text,32,72,39)}</g>}
export function FashionTopic26Card({content:c,elapsed:t}:{content:ScriptContent;elapsed:number}){
 const s=(Number(c.note.split('|')[0])||0)+t,mode=c.enterprise?.chapter.split('/').at(-1)??'hook',a=c.enterprise?.assets??[]
 const url=(k:string)=>a.find(x=>x.label===k||x.label==='video:'+k)?.url??''
 const image=(key:string,x:number,y:number,w:number,h:number)=><image href={url(key)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet"/>
 const enter=(at:number,node:ReactNode,dx=0,dy=100,rotate=0)=>{const q=pop(s,at);return <g key={'fashion26-'+at} opacity={ease(s,at,.18)} transform={`translate(${dx*(1-q)} ${dy*(1-q)}) rotate(${rotate*(1-q)} 960 540)`}>{node}</g>}
 const label=(text:string,x:number,y:number,w:number,color=C.ink,size=44)=><g><rect x={x+5} y={y+7} width={w} height="77" rx="23" fill="#302E4515"/><rect x={x} y={y} width={w} height="77" rx="23" fill={color}/>{T(text,x+w/2,y+53,size,'#fff',true)}</g>
 const heading=(title:string,sub='')=><g>{T(title,78,117,59)}<path d="M80 152h130" stroke={C.orange} strokeWidth="8" strokeLinecap="round"/>{sub&&T(sub,80,205,29,C.muted)}</g>
 const rail=(active:number)=><g>{['抓公域','找顾虑','交叉筛选'].map((text,i)=><g key={text}><circle cx={125+i*480} cy="81" r="36" fill={i===active?C.orange:'#E8DEDC'}/>{T(String(i+1),125+i*480,94,37,i===active?'#fff':C.muted,true)}{T(text,182+i*480,98,43,i===active?C.ink:C.muted)}{i<2&&<path d={`M${400+i*480} 82h110`} stroke={C.line} strokeWidth="4"/>}</g>)}</g>
 const contentTitle=(fallback:string)=>c.title||fallback
 let body:ReactNode=null
 const paper=['inputs','step1','step2','step3','filter','result','cta'].includes(mode)
 if(mode==='hook')body=<><foreignObject x="0" y="0" width="1920" height="1080"><Clip url={url('hook')} time={t}/></foreignObject><defs><linearGradient id="fashion-hook-shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#302E4550"/><stop offset="1" stopColor="#302E4500"/></linearGradient></defs><rect width="1920" height="300" fill="url(#fashion-hook-shade)"/>{enter(.15,label('服饰短视频',72,60,420,C.ink,52),-450,-60,-6)}{s>=4.2&&enter(4.2,<g><text x="960" y="950" textAnchor="middle" fontSize="104" fontWeight="900" fill="#fff" stroke={C.ink} strokeWidth="12" paintOrder="stroke">{contentTitle('今天，到底拍什么？')}</text></g>,0,350,-4)}{T('情境演示',72,1030,25,'#fff')}</>
 if(mode==='boring')body=<>
  {enter(5.8,image('rack',55,320,500,570),-600,0,-8)}
  {enter(5.8,label('新款上身',1470,345,340,C.blue),500,0)}
  {enter(7.933,label('面料质感好',1460,458,360,C.purple),0,-200)}
  {s>=9.066&&enter(9.066,<g>{Cross({x:1635,y:664,size:50})}{label('带不动款',1430,775,420,C.orange,54)}</g>,500,70)}
 </>
 if(mode==='wrong')body=<>
  {s>=12.666&&enter(12.666,<g>{T('衣服没错',285,420,67,C.ink,true)}<path d="M105 450h360" stroke={C.yellow} strokeWidth="12"/>{image('dress',110,480,350,450)}</g>,-500,0)}
  {s>=14.166&&enter(14.166,<g>{label('选题思路',1420,380,410,C.orange,58)}{s>=16.1&&Cross({x:1625,y:604,size:66})}</g>,450,-60,-5)}
 </>
 if(mode==='guess')body=<>
  {enter(17.133,<g>{T('拍脑袋猜',285,380,62,C.ink,true)}<text x="285" y="670" fontSize="205" fontWeight="900" textAnchor="middle" fill={C.purple}>?</text></g>,-450,120)}
  {s>=19.066&&<g opacity={ease(s,19.066)}>{Cross({x:286,y:570,size:100})}</g>}
  {enter(19.066,<g>{T('从数据找',1625,380,60,C.blue,true)}{image('topics',1400,440,450,390)}{Tick({x:1635,y:890})}</g>,450,150,-5)}
 </>
 if(mode==='viewer')body=<>
  {enter(26.766,<g><circle cx="280" cy="535" r="170" fill="#FFF9F3F2" stroke={C.orange} strokeWidth="4"/>{T('与我',280,515,66,C.orange,true)}{T('有关吗',280,597,66,C.ink,true)}</g>,-520,-30,-5)}
  {enter(28.466,<g><circle cx="1620" cy="560" r="190" fill="#FFF9F3F2" stroke={C.blue} strokeWidth="4"/>{T('能解决',1620,545,63,C.blue,true)}{T('问题吗',1620,625,63,C.ink,true)}</g>,520,50,5)}
 </>
 if(mode==='swipe'){
  const sw=ease(s,33.166,.6)
  body=<>{enter(30.8,<g transform={`translate(${-sw*570} ${-sw*170}) rotate(${-sw*16} 280 540)`}><rect x="60" y="230" width="430" height="670" rx="55" fill={C.ink}/><rect x="74" y="246" width="402" height="634" rx="42" fill="#F7E5DC"/>{image('dress',100,290,350,490)}{T('又是款式展示',274,831,39,C.ink,true)}</g>,-550,0)}{s>=33.166&&enter(33.166,label('1秒划走',1430,490,400,C.orange,63),450,0)}</>
 }
 if(mode==='inputs')body=<>{heading(contentTitle('选题依据，来自两端'))}
  {enter(38.7,<g><Search x={95} y={335} w={600} text="大家正在搜什么"/>{image('dress',215,465,350,375)}{T('公域搜索',390,920,52,C.blue,true)}</g>,-750,-30,-8)}
  {enter(40.866,<g><Chat x={925} y={335} w={600} text="买之前，在犹豫什么？"/>{image('hesitant',1015,485,430,400)}{T('自家客户',1220,920,52,C.purple,true)}</g>,700,50,7)}
  {s>=43.733&&enter(43.733,<g><path d="M680 570h95q50 0 50 50v120m105-170h-5q-50 0-50 50v120" fill="none" stroke={C.orange} strokeWidth="7"/><circle cx="850" cy="770" r="76" fill={C.ink}/>{T('AI',850,791,56,'#fff',true)}</g>,0,240)}
  {s>=45.7&&enter(45.7,label('有依据的选题',540,945,630,C.mint,53),0,220)}
 </>
 if(mode==='step1'){
  const precise=s>=57.933,second=s>=61.366
  body=<>{rail(0)}{T(contentTitle('先抓高频搜索和评论'),80,215,55)}
   {enter(48.3,<g><Search x={90} y={290} w={1070} text="高频搜索词"/><Chat x={105} y={430} w={600} text="爆款评论：大家在问什么？"/>{s>=52.133&&<g opacity={ease(s,52.133)}><path d="M1190 330h118q75 0 75 80v90" fill="none" stroke={C.orange} strokeWidth="7"/>{T('提取',1330,575,38,C.orange,true)}</g>}</g>,-850,0,-4)}
   {s<55.933&&image('rack',910,480,530,460)}
   {s>=55.933&&<g><g opacity={1-ease(s,57.933,.25)}>{Search({x:115,y:650,w:790,text:'连衣裙'})}</g>
    {precise&&enter(57.933,<g><Search x={115} y={650} w={1080} text="155小个子显高连衣裙" color={C.orange}/><path d="M280 740h680" stroke={C.yellow} strokeWidth="10" strokeLinecap="round"/>{image('dress',1240-20*ease(s,61.366,.45),465,430-180*ease(s,61.366,.45),485-65*ease(s,61.366,.45))}</g>,-600,60)}
    {second&&enter(61.366,<g><Search x={115} y={800} w={1080} text="梨形身材遮胯怎么选" color={C.purple}/>{image('pear',1490,490,220,420)}</g>,0,230)}
    {s>=65.666&&enter(65.666,label('具体需求 = 高意向选题',245,948,1050,C.mint,49),0,200)}
   </g>}
  </>
 }
 if(mode==='step2'){
  body=<>{rail(1)}{T(contentTitle('从自家记录里，找共同顾虑'),80,215,55)}
   {s<80.8?<>
    {enter(67.8,<g><Chat x={100} y={325} text="客服 / 导购聊天记录" w={650}/><Chat x={100} y={492} text="退换货原因" w={650} color="#FAE4D9"/></g>,-800,80,-4)}
    {enter(72.333,<g><Arrow x={820} y={475} w={150}/><circle cx="1110" cy="470" r="105" fill={C.ink}/>{T('AI归纳',1110,486,42,'#fff',true)}</g>,600,-70)}
    {s>=74&&<g opacity={ease(s,74)}>{Array.from({length:10},(_,i)=><g key={i} transform={`translate(${180+i*134} 790)`}><circle r="35" fill={s>=77.933&&i<8?C.orange:'#CEC7CD'}/><path d="M-40 65q0-44 40-44q40 0 40 44" fill={s>=77.933&&i<8?C.orange:'#CEC7CD'}/></g>)}{T('口播举例：10位客户',80,690,32,C.muted)}{s>=77.933&&enter(77.933,label('8位卡在共同顾虑',470,925,870,C.orange,53),0,200)}</g>}
   </>:<>
    {['怕显胖','怕洗后变形','怕场景不搭'].map((v,i)=>{const at=[80.8,82.066,83.6][i],x=95+i*525;return enter(at,<g key={v}>{image(['pear','wash','outfits'][i],x,330,450,445)}{T(v,x+225,838,49,i===1?C.orange:C.ink,true)}{s>=85.733&&<g opacity={ease(s,85.733)}><path d={`M${x+225} 872v45m-15-15 15 15 15-15`} stroke={C.orange} strokeWidth="5" fill="none"/>{T(['怎么穿不显胖','洗后如何保持版型','通勤 / 日常怎么搭'][i],x+225,977,37,C.mint,true)}</g>}</g>,i===0?-600:i===2?600:0,i===1?-400:180,(i-1)*6)})}
   </>}
  </>
 }
 if(mode==='step3')body=<>{rail(2)}{T(contentTitle('把两份需求交叉，再让AI出方向'),80,215,54)}
  {enter(89.933,<g><Search x={85} y={305} w={620} text="公域搜索词"/>{T('小个子 / 显高 / 遮胯',95,485,37,C.blue)}</g>,-750,0)}
  {enter(92.5,<g><Chat x={950} y={305} w={600} text="自家客户顾虑"/>{T('显胖 / 变形 / 场景不搭',955,485,37,C.purple)}</g>,700,0)}
  {s>=93.1&&<g opacity={ease(s,93.1)}><path d="M700 365q115 0 115 168v55m140-223q-115 0-115 168v55" fill="none" stroke={C.orange} strokeWidth="7"/><circle cx="830" cy="635" r="79" fill={C.ink}/>{T('AI',830,658,57,'#fff',true)}</g>}
  {['身材','场景','穿搭痛点'].map((v,i)=>enter(94.466+i*.53,<g key={v}><circle cx={385+i*450} cy="825" r="78" fill={['#DFE8F7','#FAE3D5','#EBE1F0'][i]}/>{T(v,385+i*450,842,40,C.ink,true)}</g>,0,250))}
  {s>=96.733&&enter(96.733,<g>{T('一组可拍的选题方向',830,1005,51,C.mint,true)}<path d="M505 1027h650" stroke={C.yellow} strokeWidth="8"/></g>,0,160)}
 </>
 if(mode==='filter'){
  const stage=s<101.4?0:s<103.333?1:s<106.666?2:3
  const examples=[['小个子显高怎么穿',true],['跟风同款照着拍',false],['通勤与周末一衣两穿',true],['和账号风格不搭',false]]
  body=<>{rail(2)}{T(contentTitle('AI列方向，你来做最后筛选'),80,215,54)}
   <path d="M95 279h1460" stroke={C.line} strokeWidth="3"/>
   {examples.map(([v,good],i)=>{const x=120+(i%2)*770,y=345+Math.floor(i/2)*230,selected=stage>=1&&(good||stage>=2),fade=stage>=2&&!good?.24:1;return <g key={String(v)} opacity={fade}>{enter(99+i*.15,<g><path d={`M${x} ${y}h650l30 30v140H${x}Z`} fill="#fff" stroke={good&&selected?C.mint:C.line} strokeWidth={selected?4:2}/>{T(String(v),x+36,y+85,42)}{selected&&(good?Tick({x:x+610,y:y+133}):Cross({x:x+610,y:y+133,size:18}))}</g>,i%2?700:-700,-50,(i-1)*3)}</g>})}
   {enter(101.4,label('差异化',115,895,380,C.blue,46),0,180)}{enter(103.333,label('符合账号人设',535,895,520,C.purple,46),0,180)}{enter(104.933,label('符合表达习惯',1095,895,530,C.mint,46),0,180)}
   {stage===3&&<g opacity={ease(s,106.666)}>{T('避开撞题，也别跑偏',865,1030,42,C.orange,true)}</g>}
  </>
 }
 if(mode==='result')body=<>{heading(contentTitle('从憋选题，到有依据的选题表'))}
  {enter(110,<g>{T('以前',325,332,47,C.muted,true)}<text x="325" y="605" textAnchor="middle" fill={C.purple} fontSize="180" fontWeight="900">?</text>{T('憋半天，想不出一条',325,790,40,C.muted,true)}</g>,-650,0)}
  {enter(112.133,<g><Arrow x={630} y={575} w={140}/><g><rect x="825" y="320" width="910" height="420" rx="22" fill="#fff" stroke={C.line} strokeWidth="3"/><path d="M825 405h910M1210 320v420M825 515h910M825 625h910" stroke={C.line} strokeWidth="3"/>{T('需求依据',875,375,39,C.blue)}{T('可拍方向',1260,375,39,C.mint)}{[['155显高','显高款怎么选'],['怕洗后变形','洗后版型怎么看'],['通勤 / 日常','一衣两穿怎么搭']].map(([a,b],i)=><g key={a} opacity={ease(s,112.133+i*.35)}>{T(a,875,475+i*110,38)}{T(b,1260,475+i*110,38)}</g>)}{T('方法示意',825,785,25,C.muted)}</g>{label('10分钟',935,825,430,C.orange,62)}</g>,800,0,-5)}
  {s>=114.4&&enter(114.4,<g>{T('有数据依据的选题表',1145,980,50,C.mint,true)}</g>,0,200)}
 </>
 if(mode==='conclusion')body=<>
  {enter(118.9,<g>{T('瞎编文案',290,510,62,C.ink,true)}{Cross({x:290,y:660,size:55})}</g>,-450,40)}
  {enter(121.066,<g>{T('理清需求',1620,510,63,C.mint,true)}{Tick({x:1620,y:675})}</g>,450,70)}
 </>
 if(mode==='cta')body=<>
  {enter(126.1,<g data-part-id="fashion-customer-chat" data-part-label="客服对话示意"><rect x="70" y="80" width="1370" height="885" rx="28" fill="#ECEDEE" stroke="#D1D5D5" strokeWidth="3"/><path d="M98 80h1314q28 0 28 28v92H70v-92q0-28 28-28" fill="#FAFBFA"/>{T('店铺客服 · 服饰咨询',130,156,44,C.ink)}{T('对话示意',1270,153,28,C.muted,true)}
   <circle cx="142" cy="290" r="38" fill="#C7A7D7"/>{T('客',142,306,32,'#fff',true)}<rect x="208" y="240" width="930" height="127" rx="18" fill="#fff"/>{T('我155，小个子穿这条会不会压身高？',243,316,40)}
   <circle cx="1360" cy="475" r="38" fill="#8BAF9A"/>{T('服',1360,491,32,'#fff',true)}<rect x="422" y="416" width="860" height="127" rx="18" fill="#A9E97C"/>{T('您平时通勤穿，还是日常穿得更多？',457,493,40)}
   <circle cx="142" cy="660" r="38" fill="#C7A7D7"/>{T('客',142,676,32,'#fff',true)}<rect x="208" y="602" width="1050" height="180" rx="18" fill="#fff"/>{T('都想穿，也怕显胖。',243,674,41)}{T('洗一次会不会变形？',243,738,41)}
   <path d="M105 840h1295" stroke="#D5D9D8" strokeWidth="2"/><rect x="126" y="870" width="1200" height="55" rx="10" fill="#fff"/>
  </g>,-1500,90,-3)}
  {s>=127.733&&enter(127.733,<g>{T('你的品类',1675,490,48,C.ink,true)}{T('能拍什么',1675,567,55,C.orange,true)}</g>,500,-80)}
  {s>=131.966&&enter(131.966,<g><circle cx="1675" cy="770" r="100" fill={C.orange}/>{T('1',1675,818,132,'#fff',true)}</g>,0,350)}
 </>
 return <svg data-fashion26={mode} data-source-time={s.toFixed(3)} viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0,fontFamily:'PingFang SC,Arial,sans-serif'}}><style>{'.canvas-screen:has([data-fashion26]){background:#FFF9F3!important}'+(['wrong','guess','conclusion'].includes(mode)?'[data-fashion26] text{paint-order:stroke;stroke:#fff9f3;stroke-width:3.5px;stroke-linejoin:round}':'')}</style>{paper&&<><rect width="1920" height="1080" fill={C.paper}/><path d="M1820 1080h100v-260q-100 75-100 260" fill="#FAE4DA"/><path d="M0 0h24v1080H0Z" fill={C.orange}/></>}{body}</svg>
}
