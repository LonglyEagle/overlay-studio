import {useId,type ReactNode} from 'react'
import type {ScriptContent} from './arrangement'
import type {EnterpriseOptions} from './enterpriseMotion'
import {instructorPlaceholder,placeholderImage,softwarePlaceholder} from './placeholderMedia'

const C={ink:'#14355C',blue:'#3478E5',gold:'#FFCA43',muted:'#6982A3',green:'#2C9C88',coral:'#EE775C',paper:'#FFFFFF',line:'#C3D9F6'}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const E=(t:number,a=0,d=.48)=>1-(1-clamp((t-a)/d))**3
function T({s,x,y,size=38,col=C.ink,mid=false}:{s:string;x:number;y:number;size?:number;col?:string;mid?:boolean}){return <text x={x} y={y} fontSize={size} fill={col} fontWeight="800" textAnchor={mid?'middle':'start'}>{s}</text>}
function Teacher({t,x,y,scale=1,flip=false,instructorAssets}:{t:number;x:number;y:number;scale?:number;flip?:boolean;instructorAssets?:EnterpriseOptions['instructorAssets']}){
 const gesture=Math.sin(t*3.2)*Math.exp(-(t%2.8)*1.1),blink=t%4.6>4.26&&t%4.6<4.4
 const img=(part:'body'|'arm'|'head')=><image href={instructorAssets?.[part]??instructorPlaceholder(part)} width="261" height="345"/>
 return <g data-part-id="mini-teacher" data-part-label="小讲师位置与朝向" transform={`translate(${x} ${y}) scale(${scale})`}><g transform={flip?'translate(261 0) scale(-1 1)':undefined}>
 <ellipse cx="130" cy="343" rx="100" ry="9" fill="#79A4DC" opacity=".2"/>
 <g transform={`translate(0 ${Math.sin(t*2)*1.3})`}><ellipse cx="180" cy="259" rx="16" ry="20" fill="#2864B8"/>{img('body')}<g transform={`rotate(${-5-gesture*14} 179 264)`}>{img('arm')}</g><g transform={`rotate(${Math.sin(t*1.7)*1.5+gesture*1.5} 135 240)`}>{img('head')}{blink&&<g><ellipse cx="112" cy="163" rx="15" ry="24" fill="#FFE5C8"/><ellipse cx="176" cy="172" rx="15" ry="25" fill="#FFE5C8"/><path d="M101 163q10 5 20 0m45 10q10 5 20 0" fill="none" stroke="#222" strokeWidth="4.5" strokeLinecap="round"/></g>}</g></g></g></g>
}
function Worker({x,y,name,col=C.blue,scale=1}:{x:number;y:number;name:string;col?:string;scale?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-68 98q0-72 68-72t68 72v30H-68Z" fill={col}/><path d="M-19 26l19 27 19-27" fill="white"/><rect x="-12" y="7" width="24" height="32" rx="8" fill="#F6CDAE"/><ellipse cy="-22" rx="41" ry="48" fill="#FFE1C5"/><path d="M-41-22q-6-52 41-52t41 50l-18-20q-34 17-61 6Z" fill="#233B59"/><circle cx="-14" cy="-15" r="3.5" fill={C.ink}/><circle cx="14" cy="-15" r="3.5" fill={C.ink}/><path d="M-10 2q10 9 20 0" fill="none" stroke="#B57763" strokeWidth="3"/><T s={name} x={0} y={178} size={34} mid/></g>
}
function Lock({x,y,q=1}:{x:number;y:number;q?:number}){return <g opacity={q} transform={`translate(${x} ${y+35*(1-q)}) scale(${.8+q*.2})`}><path d="M-29-12v-30a29 29 0 0158 0v30" fill="none" stroke="#7493BA" strokeWidth="12"/><rect x="-48" y="-15" width="96" height="76" rx="14" fill={C.ink}/><circle cy="13" r="9" fill={C.gold}/><path d="M0 17v19" stroke={C.gold} strokeWidth="8"/></g>}
function Doc({x,y,title,col=C.blue,scale=1}:{x:number;y:number;title:string;col?:string;scale?:number}){return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-100-97h150l50 50v160h-200Z" fill="white" stroke={C.line} strokeWidth="3"/><path d="M50-97v50h50" fill="#E0EDFF"/><path d="M-67-15H55M-67 12H68M-67 39H36" stroke="#D1E2F6" strokeWidth="9" strokeLinecap="round"/><rect x="-100" y="66" width="200" height="47" fill={col}/><T s={title} x={0} y={99} size={28} col="white" mid/></g>}
const Arrow=({x1,y1,x2,y2,col=C.blue,q=1}:{x1:number;y1:number;x2:number;y2:number;col?:string;q?:number})=>{const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;return <g opacity={q}><path d={`M${x1} ${y1}L${x1+(x2-x1)*q} ${y1+(y2-y1)*q}`} stroke={col} strokeWidth="9" strokeLinecap="round"/><path d="M-17-14 0 0-17 14" fill="none" stroke={col} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x1+(x2-x1)*q} ${y1+(y2-y1)*q}) rotate(${a})`}/></g>}

/** One narration, varied teaching compositions; the supplied screenshots remain complete. */
export function TeamInstructorCard({content:c,elapsed:t}:{content:ScriptContent;elapsed:number}){
 const id=useId().replace(/:/g,''),mode=c.enterprise?.chapter.split('/').at(-1)??'opening',raw=t+({opening:0,repeat:12.733,handoff:16.933,turn:26.166,switches:51.566,cooperation:57,relay:64.9,agents:73,cleanup:78.366,reuse:85.366,end:93.966}[mode]??0),s=mode==='turn'&&raw>=30.32?raw+18.42:raw,a=c.enterprise?.assets??[],url=(name:string)=>a.find(v=>v.label===name)?.url??''
 const show=(at:number,node:ReactNode,dx=0,dy=30)=>{const p=E(s,at);return <g opacity={p} transform={`translate(${dx*(1-p)} ${dy*(1-p)})`}>{node}</g>}
 const chip=(label:string,x:number,y:number,w:number,col=C.blue)=> <g><rect x={x} y={y} width={w} height="60" rx="22" fill={col}/><T s={label} x={x+w/2} y={y+42} size={32} col="white" mid/></g>
 const panel=(x:number,y:number,w:number,h:number,node:ReactNode)=> <g><rect x={x+9} y={y+12} width={w} height={h} rx="35" fill="#A8C8F1" opacity=".45"/><rect x={x} y={y} width={w} height={h} rx="35" fill="white"/>{node}</g>
 const source=(key:string,x:number,y:number,w:number,h:number)=> <image data-part-id={'source-'+key} data-part-label="完整后台原图" href={url(key)||placeholderImage('后台界面',{width:1600,height:900})} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet"/>
 let body:ReactNode=null,teacher={x:45,y:510,scale:1.14,flip:false}
 if(mode==='opening'){
  const locked=E(s,9.7,.55)
  body=<>{[0,1,2].map(i=>{const x=525+i*325,q=E(s,.25+i*.17,.6),from=(1-q)*(i%2?-180:180);return <g key={i} transform={`translate(${from} ${-180*(1-q)})`} opacity={q}><ellipse cx={x} cy="689" rx="135" ry="25" fill="#B6D0F2"/><Worker x={x} y={482} name="" col={[C.blue,C.coral,C.green][i]}/><T s={['销售','运营','设计'][i]} x={x} y={758} size={34} mid/><g transform={`translate(${x-90} 565)`}><rect width="180" height="90" rx="10" fill="#284C7A"/><rect x="8" y="8" width="164" height="70" rx="5" fill="#DBEAFE"/><path d="M-14 90h208l-18 12H0Z" fill="#91B3DF"/></g></g>})}
  {s<3.566&&show(1.3,<><path d="M688 395V740M1013 395V740" stroke="white" strokeWidth="12" strokeDasharray="16 13"/>{chip('各自为战',665,795,400,C.ink)}</>,0,-40)}
  {show(3.566,<g opacity={1-locked*.76}>{panel(372,260,304,135,<><T s="客户跟进话术" x={524} y={316} size={31} mid/><path d="M421 350h188" stroke="#BCD7FA" strokeWidth="9" strokeLinecap="round"/></>)}</g>,-120,-90)}
  {show(7.066,<g opacity={1-locked*.76}>{panel(697,260,304,135,<><T s="爆款拆解流程" x={849} y={316} size={31} mid/><path d="M746 350h188" stroke="#FFD17D" strokeWidth="9" strokeLinecap="round"/></>)}</g>,160,-90)}
  {[525,850,1175].map(x=><Lock key={x} x={x} y={348} q={locked}/>)}{s>=9.7&&show(9.7,chip('经验，锁在个人对话里',440,805,820,C.ink),0,60)}</>
 }
 if(mode==='repeat'){
  teacher={x:1120,y:520,scale:1.07,flip:true};const line='请帮我写客户跟进话术'
  body=<>{[0,1,2].map(i=>{const x=180+i*318,typed=line.slice(0,Math.max(0,Math.floor((s-12.733-i*.15)*9))%15);return <g key={i} opacity={E(s,12.733+i*.12)}><Worker x={x} y={360} name={['同事 A','同事 B','同事 C'][i]} col={[C.blue,C.coral,C.green][i]} scale={.78}/>{panel(x-125,550,260,166,<><T s={s>=15.733?'重写提示词':'又踩同一个坑'} x={x+5} y={597} size={28} mid/><T s={typed.slice(0,7)} x={x-100} y={642} size={24}/><T s={typed.slice(7)} x={x-100} y={678} size={24}/></>)}<path d={`M${x-45} 775a55 55 0 1190 0`} fill="none" stroke={C.coral} strokeWidth="10"/><path d={`M${x+26} 762l23 20 9-29`} fill="none" stroke={C.coral} strokeWidth="9"/></g>})}{show(15.733,chip('相同的工作，重复从零开始',200,860,800,C.coral),0,45)}</>
 }
 if(mode==='handoff'){
  const copying=s>=21.4,p=E(s,22.6,1.2),sent=E(s,24.133,.5)
  teacher={x:40,y:560,scale:1.02,flip:false}
  body=<>{panel(360,255,415,410,<><T s="个人 AI 对话" x={567} y={318} size={37} mid/><Doc x={567} y={482} title="项目方案"/>{!copying&&<Lock x={567} y={510}/>}</>)}{panel(875,255,460,410,<><T s={copying?'项目工作群':'下一个岗位'} x={1105} y={318} size={37} mid/>{copying?<><path d="M943 403h323v150H990l-32 25v-25h-15Z" fill="#B5E79D"/><T s={sent>.3?'粘贴，再转发':'等待复制的内容'} x={1105} y={491} size={30} mid/></>:<Worker x={1105} y={450} name="文案 / 设计" col={C.green} scale={.8}/>}</>)}
  {!copying?<><path d="M795 460h64" stroke={C.line} strokeWidth="9" strokeDasharray="10 10"/><path d="M815 439l27 40m0-40-27 40" stroke={C.coral} strokeWidth="8"/>{chip('同一个会话，接不上',475,785,730,C.coral)}</>:<><g opacity={1-sent}><Doc x={567+p*540} y={480-Math.sin(p*Math.PI)*190} title="复制的内容" scale={.8}/></g>{show(22.6,chip('复制',440,785,200),0,35)}{show(24.133,<>{chip('粘贴',720,785,200,C.green)}<Arrow x1={660} y1={815} x2={700} y2={815}/>{chip('群里倒腾',1000,785,300,C.coral)}</>,0,35)}</>}
  <T s="流程与群聊的关系示意" x={820} y={916} size={24} col={C.muted} mid/></>
 }
 if(mode==='turn'){
  teacher={x:85,y:350,scale:1.65,flip:false};const shared=E(s,49.15,.9)
  body=<>{panel(580,315,755,400,<><T s={shared>.1?'单兵经验':'个人效率高'} x={955} y={405} size={59} mid/><T s={shared>.1?'↓':'≠'} x={955} y={510} size={86} col={C.blue} mid/><T s={shared>.1?'全员战斗力':'团队有合力'} x={955} y={625} size={59} col={shared>.1?C.green:C.coral} mid/></>)}<path d={`M660 660h${575*E(s,49.75,.8)}`} stroke={C.gold} strokeWidth="11" strokeLinecap="round"/>{shared>.5&&chip('把经验，变成团队资产',590,800,730,C.blue)}</>
 }
 if(mode==='switches'){
  teacher={x:55,y:470,scale:1.15,flip:false};const q=E(s,53.7,.55)
  body=<><image href={url('logo')||softwarePlaceholder('AI 工作台')} x="380" y="235" width="320" height="95" preserveAspectRatio="xMinYMid meet"/>{[0,1].map(i=><g key={i} transform={`translate(${(1-E(s,51.566+i*.18))*(i?-240:240)} ${(1-E(s,51.566+i*.18))*-240})`} opacity={E(s,51.566+i*.18)}>{panel(385+i*500,410,440,370,<><circle cx={605+i*500} cy="510" r="52" fill={i?C.gold:'#D9E9FF'}/><T s={String(i+1)} x={605+i*500} y={529} size={54} mid/><T s={i?'方法传得开':'任务接得上'} x={605+i*500} y={645} size={41} mid/><rect x={535+i*500} y="690" width="140" height="58" rx="29" fill={q>.2?C.blue:'#B6C8DE'}/><circle cx={564+i*500+q*81} cy="719" r="23" fill="white"/></>)}</g>)}<T s="两个协同开关" x={860} y={885} size={45} col={C.blue} mid/></>
 }
 if(mode==='cooperation'){
  teacher={x:30,y:645,scale:.84,flip:false}
  body=<>{chip('01  会话协作',60,204,365)}{panel(267,300,1120,560,<>{source('screen6',279,312,1096,536)}<rect x="463" y="586" width="344" height="54" rx="10" fill="none" stroke={C.blue} strokeWidth="5" strokeDasharray="9 6" opacity={E(s,57,.35)}/><g opacity={E(s,58.333,.4)}><circle cx="632" cy="606" r="22" fill="none" stroke={C.blue} strokeWidth="5"/><path d="m651 622 38 54" stroke={C.blue} strokeWidth="5"/></g></>)}{show(60.866,<T s="共同查看 · 共同参与 · 保留上下文" x={839} y={923} size={35} col={C.blue} mid/>,0,30)}<T s="用户提供的后台标注图｜展示设置位置" x={850} y={269} size={23} col={C.muted} mid/></>
 }
 if(mode==='relay'){
  teacher={x:1110,y:530,scale:1.12,flip:true};const q=E(s,64.9,2.2),r=E(s,67.5,1.5),travel=E(s,69.466,2.1)
  body=<>{panel(70,250,1010,625,<><T s="同一个关键会话" x={575} y={326} size={43} mid/>{[0,1,2].map(i=><g key={i}><Worker x={245+i*330} y={464} name={['策划','文案','设计'][i]} col={[C.blue,C.coral,C.green][i]} scale={.8}/><circle cx={245+i*330} cy="460" r="75" fill="none" stroke={[C.blue,C.coral,C.green][i]} strokeWidth="6" opacity={i===0?1-q:i===1?q*(1-r):r}/></g>)}<Arrow x1={335} y1={454} x2={475} y2={454} q={q}/><Arrow x1={665} y1={454} x2={805} y2={454} col={C.green} q={r}/>{['出框架','接着改','看上下文'].map((v,i)=><T key={v} s={v} x={245+i*330} y={704} size={34} col={[C.blue,C.coral,C.green][i]} mid/>)}<path d="M208 780H943" stroke="#D9E7FA" strokeWidth="25" strokeLinecap="round"/><g transform={`translate(${245+travel*660} 780)`}><rect x="-43" y="-16" width="86" height="32" rx="16" fill={C.blue}/><T s="任务" x={0} y={9} size={24} col="white" mid/></g></>)}<T s="上下文一直在，任务接着走" x={575} y={939} size={39} col={C.blue} mid/></>
 }
 if(mode==='agents'){
  teacher={x:1180,y:640,scale:.82,flip:true}
  body=<>{chip('02  智能体管理',62,204,435)}{panel(60,300,1110,560,<>{source('screen7',72,312,1086,536)}<rect x="263" y="419" width="205" height="44" rx="7" stroke={C.blue} strokeWidth="5" fill="none" opacity={E(s,74.933)}/></>)}<T s="查看全员创建的资产状态" x={610} y={928} size={40} col={C.blue} mid/><T s="用户提供的后台标注图｜保留完整页面" x={680} y={284} size={23} col={C.muted} mid/></>
 }
 if(mode==='cleanup'){
  teacher={x:28,y:590,scale:.96,flip:false};const clear=E(s,79.766,.75),share=E(s,83.066,.85)
  body=<>{panel(340,260,490,595,<><T s="搁置的草稿" x={585} y={342} size={40} mid/>{[0,1,2].map(i=>{const p=E(s,79.766+i*.12,.7);return <g key={i} opacity={1-p} transform={`translate(${(570-(440+i*135))*p} ${p*175}) rotate(${p*25} ${440+i*135} 510)`}><Doc x={440+i*135} y={510} title="未完成" scale={.56}/></g>})}<g transform={`translate(530 625) scale(${1+Math.sin(clear*Math.PI)*.1})`}><path d="M0 0H110L98 135H12Z" fill="#8EABCB"/><path d="M-8 0H118M32-18H78" stroke={C.ink} strokeWidth="12" strokeLinecap="round"/><path d="M36 28v75M74 28v75" stroke="white" strokeWidth="7"/></g><T s={clear>.8?'清理完成':'及时清理'} x={585} y={818} size={31} col={C.muted} mid/></>)}{show(81.366,panel(870,260,490,595,<><T s="跑通业务的工具" x={1115} y={342} size={39} mid/><g transform={`translate(0 ${-share*42})`}><Doc x={1115} y={530} title="成熟方法" col={C.green}/><circle cx="1187" cy="437" r="31" fill={C.gold}/><path d="M1172 436l11 11 21-23" stroke={C.ink} strokeWidth="5" fill="none"/></g><g opacity={share}>{chip('机构共享',955,690,320,C.green)}<Arrow x1={1115} y1={645} x2={1115} y2={676} col={C.green}/></g></>),130,0)}<T s="清掉半成品，留下可复用的方法" x={852} y={942} size={35} col={C.blue} mid/></>
 }
 if(mode==='reuse'){
  teacher={x:38,y:550,scale:1.08,flip:false};const all=E(s,91.3,.6)
  body=<><Doc x={850} y={353} title="成熟方法" col={C.green} scale={1.02}/>{[0,1,2].map(i=>{const p=E(s,85.366+i*.55,.7),x=495+i*350;return <g key={i} opacity={p}><Arrow x1={850} y1={484} x2={x} y2={568} q={p} col={C.green}/><Worker x={x} y={666} name={['销售','运营','设计'][i]} col={[C.blue,C.coral,C.green][i]} scale={.9}/><circle cx={x+68} cy="677" r="24" fill={C.gold}/><path d={`M${x+56} 676l8 8 17-18`} fill="none" stroke={C.ink} strokeWidth="4"/></g>})}<g opacity={all}><path d="M495 887H1195" stroke={C.blue} strokeWidth="8" strokeLinecap="round"/><T s="同频协作" x={850} y={953} size={43} col={C.blue} mid/></g>{s<91.3&&<T s="一人跑通，全员复用" x={850} y={946} size={43} col={C.blue} mid/>}</>
 }
 if(mode==='end'){
  teacher={x:555,y:481,scale:1.3,flip:false};const q=E(s,97.133,.6)
  body=<>{panel(60,300,500,480,<><T s="各聊各的" x={310} y={390} size={53} mid/>{[0,1,2].map(i=><g key={i} transform={`translate(${210+i*100} 520)`}><rect x="-38" y="-42" width="76" height="72" rx="14" fill="#D3E2F6"/><path d="M-18 39l18-16" stroke="#D3E2F6" strokeWidth="15"/><Lock x={0} y={69} q={.75}/></g>)}<T s="互不相通" x={310} y={737} size={34} col={C.muted} mid/></>)}{panel(880,300,500,480,<g opacity={q}><T s="共享协作" x={1130} y={390} size={53} col={C.green} mid/>{[0,1,2].map(i=><g key={i}><Worker x={1000+i*130} y={522} name={['销','运','设'][i]} col={[C.blue,C.coral,C.green][i]} scale={.52}/></g>)}<path d="M1000 660H1260" stroke={C.green} strokeWidth="7"/><T s="经验全员复用" x={1130} y={737} size={34} col={C.green} mid/></g>)}{show(99.8,chip('评论区，说说你们的情况',320,927,800),0,40)}</>
 }
 return <svg data-team-instructor={mode} data-source-time={s.toFixed(3)} viewBox="0 0 1440 1080" width="100%" height="100%" style={{position:'absolute',inset:0,fontFamily:'PingFang SC,Arial,sans-serif'}}>
 <defs><linearGradient id={'ti-'+id} x2="1" y2="1"><stop stopColor="#EDF5FF"/><stop offset="1" stopColor="#DAE9FF"/></linearGradient></defs><rect width="1440" height="1080" fill={'url(#ti-'+id+')'}/><path d="M0 916Q720 870 1440 916V1080H0Z" fill="#C7DDFC" opacity=".4"/>
 <g data-part-id="teaching-title" data-part-label="本页重点"><T s={c.title} x={720} y={121} size={c.title.length>19?52:62} mid/><path d="M618 167H822" stroke={C.gold} strokeWidth="10" strokeLinecap="round"/></g>
 {body}<Teacher t={s} {...teacher} instructorAssets={c.enterprise?.instructorAssets}/>
 </svg>
}
