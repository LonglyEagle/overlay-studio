import {useId,type ReactNode} from 'react'
import type {ScriptContent} from './arrangement'
import './workbenchLaunch.css'

const C={blue:'#245BFF',orange:'#FF6B35',mint:'#00BE9A',ink:'#142B53',paper:'#EDF3FF',white:'#FFFFFF'}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const ease=(v:number)=>1-(1-clamp(v))**3
const en=(t:number,d=0,span=.45)=>ease((t-d)/span)
function Reveal({t,delay=0,x=0,y=0,children}:{t:number;delay?:number;x?:number;y?:number;children:ReactNode}){
 const p=en(t,delay)
 return <g opacity={p} transform={`translate(${x} ${y+24*(1-p)})`}>{children}</g>
}
function Icon({kind,x=0,y=0,size=64,color=C.blue}:{kind:string;x?:number;y?:number;size?:number;color?:string}){
 return <g transform={`translate(${x} ${y}) scale(${size/64})`} fill="none" stroke={color} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
 {kind==='file'?<><path d="M14 5h25l12 13v41H14z" fill="white"/><path d="M39 5v15h12M23 31h19M23 40h19M23 49h12"/></>:kind==='cut'?<><circle cx="16" cy="46" r="9" fill="white"/><circle cx="48" cy="46" r="9" fill="white"/><path d="M21 38 46 7M43 38 20 7"/></>:kind==='play'?<><rect x="5" y="10" width="54" height="44" rx="10" fill="white"/><path d="m27 22 18 10-18 10z" fill={color}/></>:kind==='check'?<><circle cx="32" cy="32" r="28" fill={C.mint} stroke="none"/><path d="m17 32 11 11 20-23" stroke="white" strokeWidth="5"/></>:kind==='image'?<><rect x="5" y="8" width="54" height="47" rx="8" fill="white"/><circle cx="43" cy="22" r="5"/><path d="m9 47 17-21 14 16 7-8 10 13"/></>:kind==='chat'?<><path d="M6 8h52v35H29L15 57V43H6z" fill="white"/><path d="M17 21h29M17 31h19"/></>:kind==='package'?<><path d="m6 18 26-13 26 13v30L32 61 6 48z" fill="white"/><path d="m6 18 26 14 26-14M32 32v29M19 12l26 14v13"/></>:kind==='send'?<><path d="m5 28 54-21-15 51-13-19z" fill="white"/><path d="m31 39 28-32M31 39l-1 16 9-8"/></>:kind==='spark'?<><path d="m31 5 8 20 20 7-20 8-8 19-8-19-19-8 19-7z" fill="white"/></>:kind==='prompt'?<><rect x="4" y="8" width="56" height="47" rx="8" fill="white"/><path d="m14 22 10 9-10 9M33 41h16"/></>:kind==='repeat'?<><path d="M9 27A24 24 0 0 1 50 13l7 10M55 37A24 24 0 0 1 14 51L7 41M57 9v14H43M7 55V41h14"/></>:kind==='user'?<><circle cx="32" cy="21" r="13" fill="white"/><path d="M8 59v-8a24 24 0 0 1 48 0v8" fill="white"/></>:<><rect x="4" y="7" width="56" height="39" rx="7" fill="white"/><path d="M32 46v12M19 58h26M14 18h24M14 28h35M14 37h16"/></>}
 </g>
}
function Check({x,y,t,delay=0}:{x:number;y:number;t:number;delay?:number}){
 const p=en(t,delay),burst=clamp((t-delay)/.85)
 return <g opacity={p} transform={`translate(${x} ${y}) scale(${.65+.35*p})`}><Icon kind="check" x={-30} y={-30} size={60}/>{Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return <path key={i} d={`M${Math.cos(a)*(40+burst*20)} ${Math.sin(a)*(40+burst*20)}l${Math.cos(a)*11} ${Math.sin(a)*11}`} stroke={i%2?C.orange:C.mint} strokeWidth="4" opacity={1-burst} strokeLinecap="round"/>})}</g>
}
function Tag({x,y,w,text,fill=C.blue,color='white',size=30}:{x:number;y:number;w:number;text:string;fill?:string;color?:string;size?:number}){
 return <g transform={`translate(${x} ${y})`}><rect width={w} height="62" rx="21" fill={fill}/><text x={w/2} y="41" textAnchor="middle" fontSize={size} fontWeight="800" fill={color}>{text}</text></g>
}
function Film({x=0,y=0,w=350,h=200,t=0}:{x?:number;y?:number;w?:number;h?:number;t?:number}){
 return <g transform={`translate(${x} ${y})`}><rect width={w} height={h} rx="22" fill={C.ink}/><rect x="12" y="12" width={w-24} height="31" rx="9" fill="#2C4776"/>{[0,1,2].map(i=><circle key={i} cx={26+15*i} cy="27" r="4" fill={[C.orange,C.mint,C.blue][i]}/>)}
 {[0,1,2].map(row=><g key={row} transform={`translate(20 ${57+row*(h-68)/3})`}><rect width={w-40} height={(h-90)/3} rx="7" fill="#304A76"/>{[0,1,2,3].map(i=><rect key={i} x={i*(w-40)/4} width={Math.max(0,((w-40)/4-6)*en(t,.1+row*.16+i*.08))} height={(h-90)/3} rx="6" fill={[C.blue,C.orange,C.mint][row]}/>)}</g>)}
 <path d={`M${20+(t*.21%1)*(w-40)} 48v${h-58}`} stroke="white" strokeWidth="3"/><path d={`m${20+(t*.21%1)*(w-40)} 47-6-8h12z`} fill="white"/></g>
}
function Header({title,t,icon}:{title:string;t:number;icon?:string}){
 return <Reveal t={t} x={44} y={46}><g data-part-id="title" data-part-label="段落标题"><rect width="414" height="90" rx="27" fill="white" fillOpacity=".96"/>{icon?<image href={icon} x="14" y="10" width="58" height="70" preserveAspectRatio="xMidYMid meet"/>:<Icon kind="spark" x={18} y={18} size={54} color={C.orange}/>}<text x="88" y="57" fontSize="35" fontWeight="850" fill={C.ink}>{title}</text><path d={`M90 72h${270*en(t,.25)}`} stroke={C.orange} strokeWidth="5" strokeLinecap="round"/></g></Reveal>
}

/** A separate opt-in composition; existing approved videos retain their renderers. */
export function WorkbenchLaunchCard({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const uid=useId().replaceAll(':',''),m=content.value,icon=content.note,exit=ease((duration-t)/.16)
 return <svg className="launch-motion" viewBox="0 0 1440 1080" width="100%" height="100%" style={{display:'block',overflow:'hidden',fontFamily:'PingFang SC, Microsoft YaHei, sans-serif'}} aria-label={content.title}>
 <defs><filter id={`${uid}s`} x="-35%" y="-25%" width="170%" height="165%"><feDropShadow dx="0" dy="13" stdDeviation="13" floodColor="#142B53" floodOpacity=".19"/></filter><linearGradient id={`${uid}shade`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={C.ink} stopOpacity="0"/><stop offset="1" stopColor={C.ink} stopOpacity=".84"/></linearGradient></defs>
 <g opacity={en(t,0,.3)*exit}>
 <Header title={content.title} t={t} icon={m==='engine'||m==='avatar'?icon:undefined}/>
 {m==='hook'?<>
  <Reveal t={t} delay={.08} x={52} y={240}><g data-part-id="input" data-part-label="文案输入"><g transform={`rotate(-7 130 100)`}><rect width="290" height="227" rx="25" fill="white" filter={`url(#${uid}s)`}/><Tag x={18} y={18} w={144} text="文案"/><Icon kind="file" x={24} y={101} size={89}/>{[0,1,2].map(i=><rect key={i} x="134" y={111+i*29} width={(108-i*13)*en(t,.15+i*.14)} height="10" rx="5" fill={i===1?C.orange:'#C3D1EE'}/>)}</g></g></Reveal>
  <Reveal t={t} delay={.4}><path d="M215 492C277 505 287 551 234 590" fill="none" stroke={C.orange} strokeWidth="8" pathLength="1" strokeDasharray="1" strokeDashoffset={1-en(t,.4,.65)} strokeLinecap="round"/><path d="m245 570-11 20 23 0" fill="none" stroke={C.orange} strokeWidth="8" strokeLinecap="round"/></Reveal>
  <Reveal t={t} delay={.65} x={56} y={592}><Film w={350} h={222} t={t-.5}/><Check x={324} y={20} t={t} delay={1.35}/></Reveal>
  <Reveal t={t} delay={.966}><Tag x={1080} y={693} w={305} text="只要几分钟" fill={C.orange} size={37}/><g data-part-id="time" data-part-label="几分钟完成"><circle cx="1231" cy="558" r="88" fill="white" filter={`url(#${uid}s)`}/><circle cx="1231" cy="558" r="69" fill="none" stroke={C.blue} strokeWidth="9" strokeDasharray="4 11"/><path d={`M1231 558v-44m0 44 32 17`} fill="none" stroke={C.ink} strokeWidth="8" strokeLinecap="round" transform={`rotate(${Math.min(290,(t-.966)*190)} 1231 558)`}/></g></Reveal>
 </>:null}
 {m==='engine'?<>
  <Reveal t={t} x={55} y={221}><g data-part-id="workbench" data-part-label="动效工作台标志与执行"><rect width="375" height="645" rx="45" fill="white" fillOpacity=".96" filter={`url(#${uid}s)`}/><image href={icon} x="103" y="26" width="166" height="207" preserveAspectRatio="xMidYMid meet"/><Film x={22} y={264} w={331} h={226} t={t}/><g transform={`translate(${37+en(t,.25,1.1)*228} 415) rotate(${Math.sin(t*7)*9})`} opacity={1-en(t,1.7)}><Icon kind="cut" size={67} color={C.orange}/></g><Tag x={28} y={539} w={319} text="剪辑任务 · 执行中" fill={C.blue} size={27}/><Check x={333} y={263} t={t} delay={2.4}/></g></Reveal>
  <Reveal t={t} delay={1.05} x={1088} y={458}><g data-part-id="execution" data-part-label="流水线执行反馈">{['分镜','配素材','字幕特效'].map((s,i)=><g key={s} opacity={en(t,1.05+i*.45)} transform={`translate(0 ${i*115})`}><rect width="300" height="87" rx="26" fill={[C.blue,C.orange,C.mint][i]}/><Icon kind={['file','image','spark'][i]} x={17} y={17} size={52} color="white"/><text x="87" y="56" fontSize="31" fontWeight="800" fill="white">{s}</text></g>)}</g></Reveal>
  <Reveal t={t} delay={4.366}><Tag x={1057} y={845} w={334} text="本条也由工作流制作" fill={C.ink} size={26}/></Reveal>
 </>:null}
 {m==='pipeline'?<>
  <g data-part-id="pipeline" data-part-label="分镜素材字幕特效成片按口播激活">
  {[{s:'分镜',k:'file',x:50,y:260,d:0,c:C.blue},{s:'素材',k:'image',x:50,y:535,d:1.366,c:C.orange},{s:'字幕',k:'chat',x:1102,y:260,d:2.6,c:C.blue},{s:'特效',k:'spark',x:1102,y:463,d:2.88,c:C.orange},{s:'成片',k:'play',x:1102,y:666,d:3.13,c:C.mint}].map((o,i)=><Reveal key={o.s} t={t} delay={o.d} x={o.x} y={o.y}><g filter={`url(#${uid}s)`}><rect width={i<2?360:292} height={i<2?217:164} rx="35" fill="white"/><rect x="0" y="0" width="12" height={i<2?217:164} rx="6" fill={o.c}/><Icon kind={o.k} x={24} y={33} size={i<2?92:76} color={o.c}/><text x={i<2?143:122} y={i<2?90:85} fontSize="42" fontWeight="850" fill={C.ink}>{o.s}</text>{i<2?<g>{[0,1,2].map(n=><rect key={n} x={26+n*107} y="155" width={94*en(t,o.d+.25+n*.15)} height="25" rx="7" fill={o.c} opacity={.9-n*.2}/>)}</g>:<path d="M28 130h235" pathLength="1" strokeDasharray="1" strokeDashoffset={1-en(t,o.d+.2,.55)} stroke={o.c} strokeWidth="6" strokeLinecap="round"/>}</g></Reveal>)}
  <Reveal t={t} delay={3.98}><path d="M233 794v93q0 25 26 25h934" pathLength="1" strokeDasharray="1" strokeDashoffset={1-en(t,3.98,1.0)} stroke={C.mint} strokeWidth="8" fill="none" strokeLinecap="round"/><Icon kind="repeat" x={1163} y={872} size={63} color={C.mint}/></Reveal>
  </g><Reveal t={t} delay={5.56}><Tag x={57} y={835} w={364} text="工作流自动执行" fill={C.ink} size={33}/></Reveal>
 </>:null}
 {m==='skill'?<>
  <Reveal t={t} x={55} y={278}><g data-part-id="skill" data-part-label="工作流封装成 Skill"><g opacity={1-en(t,1.2)}>{[0,1,2].map(i=><g key={i} transform={`translate(${i*24} ${i*-27}) rotate(${i*4-5} 130 150)`}><rect width="282" height="301" rx="24" fill={[C.paper,'white','#DDF9F2'][i]} stroke="#B9CAEC" strokeWidth="2"/><Icon kind={['file','prompt','repeat'][i]} x={36} y={48} size={90} color={[C.blue,C.orange,C.mint][i]}/><path d="M33 184h201M33 222h159" stroke="#B7C8E7" strokeWidth="12" strokeLinecap="round"/></g>)}</g>
  <g opacity={en(t,.65)} transform={`translate(10 ${100-60*en(t,.65)})`}><path d="m0 53 55-53h246l53 53v365H0z" fill={C.blue} filter={`url(#${uid}s)`}/><path d="M0 53h354M55 0v53m246-53v53" stroke="#87A3FF" strokeWidth="4"/><Icon kind="package" x={100} y={97} size={150} color={C.blue}/><text x="177" y="317" textAnchor="middle" fontSize="69" fontWeight="900" fill="white">Skill</text><text x="177" y="370" textAnchor="middle" fontSize="31" fontWeight="700" fill="#D6E1FF">完整工作流</text></g><Check x={334} y={116} t={t} delay={1.45}/></g></Reveal>
  <Reveal t={t} delay={2.1} x={1084} y={453}><g data-part-id="cta" data-part-label="资料包评论邀请"><path d="M26 0h258q26 0 26 26v243q0 26-26 26H111l-52 43 6-43H26q-26 0-26-26V26Q0 0 26 0" fill={C.orange} filter={`url(#${uid}s)`}/><text x="155" y="59" textAnchor="middle" fontSize="32" fontWeight="800" fill="white">评论区打</text><rect x="17" y="91" width="276" height="111" rx="20" fill="white"/><text x="155" y="164" textAnchor="middle" fontSize="56" fontWeight="900" fill={C.blue}>{Array.from('资料包').slice(0,Math.max(0,Math.floor((t-2.1)*5)))}</text><text x="155" y="251" textAnchor="middle" fontSize="31" fontWeight="800" fill="white">{t>3.93?'直接拿去用':'工作流资料'}</text></g></Reveal>
 </>:null}
 {m==='plugins'?<>
  <Reveal t={t} delay={.5} x={48} y={293}><g data-part-id="plugin-one" data-part-label="HyperFrames 标志"><rect width="384" height="350" rx="44" fill="white" filter={`url(#${uid}s)`}/><image href={content.items[0]} x="103" y="34" width="174" height="174" preserveAspectRatio="xMidYMid meet"/><text x="192" y="268" textAnchor="middle" fontSize="39" fontWeight="850" fill={C.ink}>HyperFrames</text><path d={`M62 303h${260*en(t,.7)}`} stroke={C.orange} strokeWidth="6" strokeLinecap="round"/></g></Reveal>
  <Reveal t={t} delay={1.1} x={1063} y={343}><g data-part-id="plugin-two" data-part-label="用户提供的 Remotion 图片"><rect width="330" height="253" rx="37" fill="white" filter={`url(#${uid}s)`}/><image href={content.items[1]} x="12" y="16" width="306" height="153" preserveAspectRatio="xMidYMid meet"/><text x="165" y="216" textAnchor="middle" fontSize="39" fontWeight="850" fill={C.ink}>Remotion</text></g></Reveal>
  <Reveal t={t} delay={2.434}><Tag x={57} y={711} w={360} text="初期效果 · 未达预期" fill={C.orange} size={29}/><g transform="translate(1091 681)"><path d="M0 63h56l27-35 40 53 39-48 47 30h85" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/><circle cx={Math.min(283,(t-2.434)*133)} cy="63" r="10" fill={C.orange}/></g></Reveal>
 </>:null}
 {m==='iterate'?<>
  <Reveal t={t} x={54} y={239}><g data-part-id="prompt" data-part-label="提示词反复调整"><rect width="378" height="273" rx="34" fill={C.ink} filter={`url(#${uid}s)`}/><Icon kind="prompt" x={25} y={24} size={58} color={C.orange}/><text x="101" y="63" fontSize="35" fontWeight="800" fill="white">提示词</text>{['理解这句文案','设计对应物件动作','核对字幕与衔接'].map((s,i)=><text key={s} x="27" y={124+i*46} fontSize="27" fill={i===1?'#FFAB87':'#C8D8F4'}>{Array.from(s).slice(0,Math.max(0,Math.floor((t-.4-i*.38)*10)))}</text>)}</g></Reveal>
  <Reveal t={t} delay={.6} x={82} y={572}><g data-part-id="iteration" data-part-label="多次迭代工作流"><circle cx="148" cy="148" r="137" fill="white" filter={`url(#${uid}s)`}/><g transform={`rotate(${Math.min(480,t*100)} 148 148)`}><circle cx="148" cy="148" r="111" fill="none" stroke={C.blue} strokeWidth="15" strokeDasharray="155 78"/><path d="m251 104 11 37-36-4M45 192 34 155l36 4" fill={C.orange}/></g><Icon kind={t<3.133?'repeat':'package'} x={100} y={97} size={96} color={t<3.133?C.orange:C.mint}/></g></Reveal>
  <Reveal t={t} delay={1.0}><Tag x={1080} y={415} w={313} text="调提示词" fill={C.blue} size={34}/></Reveal>
  <Reveal t={t} delay={2.266}><Tag x={1080} y={529} w={313} text="迭代工作流" fill={C.orange} size={34}/></Reveal>
  <Reveal t={t} delay={3.133}><Tag x={1080} y={643} w={313} text="完整 Skill" fill={C.mint} color={C.ink} size={34}/><Check x={1358} y={770} t={t} delay={3.9}/></Reveal>
 </>:null}
 {m==='avatar'?<>
  <Reveal t={t}><g data-part-id="sample-frame" data-part-label="上一条 · 数字人成片播放框"><rect x="47" y="194" width="961" height="726" rx="29" fill="none" stroke={C.blue} strokeWidth="5"/><rect x="62" y="160" width="364" height="58" rx="19" fill={C.blue}/><Icon kind="play" x={77} y={171} size={36} color="white"/><text x="126" y="199" fontSize="27" fontWeight="800" fill="white">上一条 · 数字人成片示例</text></g></Reveal>
  <Reveal t={t} delay={1.6}><Tag x={1048} y={861} w={350} text="调用 → 生成画面" fill={C.orange} size={29}/></Reveal>
  <Reveal t={t} delay={2.833}><g transform="translate(1019 705)"><path d="M0 0v-220" stroke={C.mint} strokeWidth="5" strokeDasharray="6 10"/><circle cy={-(t*95%220)} r="8" fill={C.mint}/></g></Reveal>
 </>:null}
 {m==='feedback'?<>
  <Reveal t={t} x={49} y={259}><g data-part-id="feedback" data-part-label="修改意见与输入反馈"><path d="M25 0h332q25 0 25 25v239q0 25-25 25H131l-52 44 7-44H25q-25 0-25-25V25Q0 0 25 0" fill="white" filter={`url(#${uid}s)`}/><Icon kind="chat" x={24} y={24} size={64} color={C.orange}/><text x="106" y="68" fontSize="35" fontWeight="850" fill={C.ink}>我的修改意见</text><rect x="23" y="111" width="336" height="105" rx="22" fill={C.paper}/><text x="41" y="176" fontSize="36" fontWeight="850" fill={C.blue}>{Array.from('动效再丰富一点').slice(0,Math.max(0,Math.floor((t-.25)*9)))}</text><path d="M28 249h270" stroke={C.orange} strokeWidth="5" strokeLinecap="round"/></g></Reveal>
  <Reveal t={t} delay={1.133} x={58} y={675}><g data-part-id="aesthetic" data-part-label="配色与节奏随反馈调整"><rect width="355" height="213" rx="37" fill={C.ink}/>{['配色','动效','节奏'].map((s,i)=><g key={s} transform={`translate(23 ${24+i*61})`}><text x="0" y="31" fontSize="29" fontWeight="750" fill="white">{s}</text><path d="M89 20h199" stroke="#52688F" strokeWidth="7" strokeLinecap="round"/><path d={`M89 20h${(110+i*27)*en(t,1.133+i*.25)}`} stroke={[C.blue,C.orange,C.mint][i]} strokeWidth="7" strokeLinecap="round"/><circle cx={89+(110+i*27)*en(t,1.133+i*.25)} cy="20" r="12" fill={[C.blue,C.orange,C.mint][i]}/></g>)}</g></Reveal>
  <Reveal t={t} delay={2.933} x={1089} y={525}><g data-part-id="editor" data-part-label="懂你审美的剪辑师"><circle cx="145" cy="115" r="110" fill={C.mint} filter={`url(#${uid}s)`}/><Icon kind="user" x={77} y={40} size={138} color={C.ink}/><Check x={235} y={194} t={t} delay={3.35}/><Tag x={-7} y={269} w={306} text="越改，越懂你" fill={C.blue} size={33}/></g></Reveal>
 </>:null}
 </g>
 <rect y="948" width="1440" height="132" fill={`url(#${uid}shade)`}/>
 </svg>
}
