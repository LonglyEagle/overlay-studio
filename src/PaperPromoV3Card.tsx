import {useEffect,useId,useRef,type ReactNode} from 'react'
import type {ScriptContent,ScriptTemplate} from './arrangement'
import './paperPromoV3.css'
import {paperSticker} from './placeholderMedia'

const C={paper:'#FFF8E8',ink:'#242638',blue:'#385CFA',yellow:'#FFD45C',coral:'#FF775E',lilac:'#C9B4FF',mint:'#BCE7CE',white:'#FFFFFF',muted:'#6E6D7A'}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const E=(t:number,a=0,d=.55)=>1-(1-clamp((t-a)/d))**3
const S=(t:number,a=0,d=.75)=>{const p=clamp((t-a)/d);return p*p*(3-2*p)}
const L=(a:number,b:number,p:number)=>a+(b-a)*p

// Adapted from Wise Motion catalog/effects/attention.js and transition.js.
// Copyright (c) 2026 Wise Wong. Apache-2.0; source+LICENSE are archived with this project.
// Preserve the focus ratios and one shared object's identity; edit-clock timings replace catalog milliseconds.
const focusZoom=(p:number,selected:boolean,direction=1)=>({scale:selected?1+.38*p:1-.08*p,opacity:selected?1:1-.58*p,x:selected?0:direction*18*p})
const sharedObject=(time:number,at:number,from:{x:number;y:number;scale:number},to:{x:number;y:number;scale:number})=>{const p=S(time,at,1.2);return {x:L(from.x,to.x,p),y:L(from.y,to.y,p),scale:L(from.scale,to.scale,p),oldOpacity:1-p,newOpacity:p}}

function Clip({url,time}:{url:string;time:number}){
 const ref=useRef<HTMLVideoElement>(null)
 const sync=()=>{const v=ref.current;if(!v||v.readyState<1)return;const at=Math.max(0,Math.min(time,v.duration-.04));if(Math.abs(v.currentTime-at)>.12)v.currentTime=at;const main=document.querySelector<HTMLVideoElement>('.presenter-window video');if(main&&!main.paused&&time<v.duration)void v.play().catch(()=>{});else v.pause()}
 useEffect(sync,[time,url])
 return <video ref={ref} src={url} muted playsInline preload="auto" onLoadedMetadata={sync} data-render-time={Math.max(0,time)} style={{width:'100%',height:'100%',objectFit:'contain',background:C.ink}}/>
}

/** All motion uses the edit clock. Foreground stays left of the presenter rail. */
export function PaperPromoV3Card({content:c,elapsed:t,duration,native}:{content:ScriptContent;elapsed:number;duration:number;native:(scene:ScriptTemplate,content:ScriptContent,time:number)=>ReactNode}){
 const mode=c.value,assets=c.enterprise?.assets??[],uid=useId().replaceAll(':','')
 const asset=(key:string)=>assets.find(a=>a.label===key)
 const part=(id:string,label?:string)=>({'data-part-id':`${mode}-${id}`,'data-part-label':label??id})
 const txt=(x:number,y:number,s:string,size=38,color=C.ink,id?:string,anchor:'start'|'middle'|'end'='start')=><text x={x} y={y} fontSize={size} fontWeight="650" fill={color} textAnchor={anchor} {...(id?part(id,s):{})}>{s}</text>
 const enter=(at=0,shift=18)=>({opacity:E(t,at,.4),transform:`translate(0 ${shift*(1-E(t,at,.55))})`})
 const line=(d:string,at=0,color=C.ink,width=5,seconds=.65)=><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1-E(t,at,seconds)}/>
 const plate=(x:number,y:number,w:number,h:number,children:ReactNode,fill=C.white,at=0,angle=0,id='surface')=><g {...part(id)} opacity={E(t,at,.35)} transform={`translate(${x} ${y+16*(1-E(t,at,.5))}) rotate(${angle} ${w/2} ${h/2})`}><rect x="6" y="8" width={w} height={h} rx="23" fill={C.ink}/><rect width={w} height={h} rx="23" fill={fill} stroke={C.ink} strokeWidth="4"/>{children}</g>
 const sticker=(name:string,x:number,y:number,w:number,at=0,angle=0,id=name)=><g {...part(id,name)} opacity={E(t,at,.3)} transform={`translate(${x+w/2} ${y+w/2+26*(1-E(t,at,.55))}) rotate(${angle}) translate(${-w/2} ${-w/2})`}><image href={paperSticker(name)} width={w} height={w} preserveAspectRatio="xMidYMid meet"/></g>
 const pill=(s:string,x:number,y:number,w=280,fill=C.blue,at=0,id='label')=>plate(x,y,w,64,txt(w/2,43,s,29,fill===C.blue?C.white:C.ink,`${id}-text`,'middle'),fill,at,0,id)
 const title=(fallback:string,small='AI 剪辑工作台 / 2.0',exact=false)=><g {...enter(-.25,8)}>{txt(74,147,small,19,C.muted,'kicker')}{txt(70,217,exact?fallback:c.title||fallback,(exact?fallback:c.title||fallback).length>16?45:52,C.ink,'title')}<path d="M74 245H168" stroke={C.coral} strokeWidth="9" strokeLinecap="round"/></g>
 const memo=(x:number,y:number,w=220,at=0,label='文案',angle=0,id='memo')=>plate(x,y,w,w*1.17,<>{txt(23,49,label,28,C.ink,`${id}-label`)}{[0,1,2,3].map(i=><path key={i} d={`M24 ${82+i*31}H${24+(w-48)*(i===3?.58:1)*E(t,at+.1+i*.08,.35)}`} stroke={i===1?C.blue:'#C3C6CE'} strokeWidth="9" strokeLinecap="round"/>)}</>,C.white,at,angle,id)
 const window=(key:string,x:number,y:number,w:number,h:number,at=0,label='实际演示',offset=0,id=key)=>{const a=asset(key);return a?plate(x,y,w,h,<><path d={`M0 49H${w}`} stroke={C.ink} strokeWidth="3"/>{[C.coral,C.yellow,C.mint].map((v,i)=><circle key={i} cx={25+i*23} cy="25" r="7" fill={v} stroke={C.ink} strokeWidth="2"/>)}{txt(w-20,33,label,20,C.ink,`${id}-label`,'end')}<foreignObject x="12" y="61" width={w-24} height={h-73}><Clip url={a.url} time={Math.max(0,t-at)+offset}/></foreignObject></>,C.white,at,0,id):null}
 const picture=(key:string,x:number,y:number,w:number,h:number,at=0,angle=0)=>{const a=asset(key);return a?plate(x,y,w,h,<image href={a.url} x="10" y="10" width={w-20} height={h-20} preserveAspectRatio="xMidYMid meet"/>,C.white,at,angle,`picture-${key}`):null}
 const nativeCard=(scene:ScriptTemplate,label:string,items:string[],value:string,x:number,y:number,w:number,h:number,at=0,id:string=scene)=>{const scale=Math.min((w-24)/900,(h-24)/560);return plate(x,y,w,h,<foreignObject x="12" y="12" width={w-24} height={h-24}><div className="paper-v3-native" aria-label={label}><div style={{width:900,height:560,transform:`scale(${scale})`,transformOrigin:'0 0',position:'absolute',left:((w-24)-900*scale)/2,top:((h-24)-560*scale)/2}}>{native(scene,{title:label,items,value,note:'',placement:'bottom',palette:'blue'},Math.max(0,t-at))}</div></div></foreignObject>,C.white,at,0,id)}
 const arrow=(x:number,y:number,w:number,at=0)=>line(`M${x} ${y}H${x+w}M${x+w-18} ${y-16}L${x+w} ${y}L${x+w-18} ${y+16}`,at,C.blue)
 const star=(x:number,y:number,r:number,at=0,color=C.yellow)=>{const p=E(t,at,.35);return <g opacity={p} transform={`translate(${x} ${y}) rotate(${-18+18*p})`}><path d={`M0 ${-r}L${r*.3} ${-r*.3}L${r} 0L${r*.3} ${r*.3}L0 ${r}L${-r*.3} ${r*.3}L${-r} 0L${-r*.3} ${-r*.3}Z`} fill={color} stroke={C.ink} strokeWidth="3"/></g>}
 const progress=clamp(t/duration)
 let body:ReactNode=null
 switch(mode){
  case 'hook':{
   const settle=S(t,1.3,.8)
   body=<>{title('新手也能轻松剪视频','AI SKILL / 创作搭档')}
    <g {...part('skill-object')} transform={`translate(${L(365,155,settle)} ${L(350,375,settle)}) rotate(${L(-6,0,settle)})`}>
     {plate(0,0,L(390,330,settle),L(330,300,settle),<>{txt(L(195,165,settle),110,'AI',100,C.blue,undefined,'middle')}{txt(L(195,165,settle),202,'剪辑 Skill',45,C.ink,undefined,'middle')}<path d={`M68 ${L(267,247,settle)}H${L(322,262,settle)}`} stroke={C.coral} strokeWidth="14" strokeLinecap="round"/></>,C.yellow,0,0,'skill-card')}
    </g>
    {sticker('robot',605,340,350,1.3,-5)}{star(957,355,34,1.6,C.coral)}{star(583,693,28,1.8,C.lilac)}
    {pill('把剪辑，交给 AI',210,813,650,C.blue,2.1)}
   </>;break
  }
  case 'pain':{
   body=<>{title('每一句，都要自己纠结')}
    {window('aiPain',72,270,940,610,0,'AI 生成画面 · 痛点递进',0,'ai-pain-scene')}
   </>;break
  }
  case 'release':{
   const q=S(t,.35,1)
   body=<>{title('这些琐事，交给工作台')}
    {[0,1,2].map(i=><g key={i} opacity={1-q} transform={`translate(${L(130+i*270,530,q)} ${L(420+(i%2)*65,535,q)}) scale(${1-q*.7})`}>{memo(0,0,180,0,['找素材','调动效','排版'][i],(i-1)*8,`task-${i}`)}</g>)}
    {sticker('folder',410,380,300,.2,0)}{sticker('robot',721,404,250,.4,0)}{sticker('check',591,387,130,1.2,8)}
    {pill('你来表达  ·  AI 来执行',170,815,740,C.mint,1.2)}
   </>;break
  }
  case 'workbench':{
   const works=[
    {key:'work1',label:'01 剪辑',x:430,y:296,color:C.yellow},
    {key:'work2',label:'02 技能',x:615,y:296,color:C.mint},
    {key:'work3',label:'03 AI',x:800,y:296,color:C.lilac},
    {key:'work4',label:'04 表格',x:430,y:505,color:C.coral},
    {key:'work5',label:'05 初稿',x:615,y:505,color:'#A8D9FF'},
    {key:'work6',label:'06 素材',x:800,y:505,color:'#FFB6D9'},
   ]
   body=<>{title('给口播，自动剪成片')}{sticker('technologist',80,372,290,0,-3)}
    <g {...part('finished-grid')}>
     <rect x="411" y="277" width="579" height="432" rx="32" fill="#FFFFFF" stroke={C.ink} strokeWidth="4" opacity=".92"/>
     <path d="M430 271H970" stroke={C.blue} strokeWidth="10" strokeLinecap="round" opacity={E(t,.15,.3)}/>
     {works.map((w,i)=><g key={w.key} opacity={E(t,.25+i*.12,.35)}>
      <rect x={w.x-7} y={w.y-7} width="179" height="197" rx="20" fill={w.color} stroke={C.ink} strokeWidth="3" opacity=".92" transform={`rotate(${i%2?1.2:-1.2} ${w.x+82} ${w.y+90})`}/>
      {window(w.key,w.x,w.y,165,183,0,w.label,0,`workbench-${w.key}`)}
     </g>)}
    </g>
    {arrow(384,483,30,1.5)}
    {pill('口播素材',100,819,330,C.yellow,0,'input')}{pill('自动成片 · 6 条作品',624,819,330,C.blue,2.2,'output')}{sticker('check',946,706,75,2.8,8)}
   </>;break
  }
  case 'upgrade':{
   const scan=E(t,.3,.65),roller=L(108,561,scan)
   body=<>{title('2.0，让剪辑再退一步')}
    <g {...part('version-repaint')}>
     <defs><clipPath id={uid+'-upgrade-paint'}><rect x="100" y="330" width={459*scan} height="445"/></clipPath></defs>
     {plate(100,330,450,430,<>{txt(225,200,'1.0',126,C.blue,undefined,'middle')}{txt(225,300,'自动剪辑',40,C.ink,undefined,'middle')}</>,C.white,0,0,'old-version')}
     <g clipPath={`url(#${uid}-upgrade-paint)`}>{plate(100,330,450,430,<>{txt(225,200,'2.0',126,C.ink,undefined,'middle')}{txt(225,300,'创意升级',40,C.ink,undefined,'middle')}</>,C.yellow,0,0,'new-version')}</g>
     <g {...part('paint-roller')} opacity={E(t,.2,.1)*(1-E(t,1.15,.25))} transform={`translate(${roller} 360)`}><path d="M-4 0H30V182H12V267" stroke={C.ink} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none"/><rect x="-21" y="-35" width="47" height="215" rx="16" fill={C.coral} stroke={C.ink} strokeWidth="4"/><rect x="-3" y="236" width="30" height="84" rx="11" fill={C.blue} stroke={C.ink} strokeWidth="4"/></g>
    </g>
    {['AI 视频','动效样式','PPT 剪辑'].map((label,i)=>plate(619,320+i*177,366,135,<>{txt(29,81,String(i+1).padStart(2,'0'),42,C.blue)}{txt(102,81,label,35,C.ink)}</>,[C.mint,C.lilac,C.coral][i],1.25+i*.65,0,`upgrade-${i}`))}
   </>;break
  }
  case 'v1':{
   const done=E(t,5.2,.6)
   body=<>{title('1.0，先解决从零到一')}{memo(90,310,224,.45,'口播输入',-4,'input-file')}
    {arrow(340,454,100,1.1)}
    {plate(470,306,500,330,<>{txt(33,51,'自动处理',27,C.blue)}{['字幕跟读','画面匹配','剪辑成片'].map((label,i)=><g key={label} opacity={E(t,2.56+i*.65)}><circle cx="53" cy={105+i*77} r="19" fill={[C.yellow,C.lilac,C.mint][i]} stroke={C.ink} strokeWidth="3"/>{line(`M43 ${105+i*77}L51 ${113+i*77}L64 ${97+i*77}`,2.75+i*.65,C.ink,4)}{txt(91,116+i*77,label,31)}</g>)}</>,C.white,1.2,0,'process')}
    {sticker('robot',95,640,227,2.2,-3)}
    <g opacity={done}>{plate(415,738,550,139,<>{txt(275,92,'0 → 1',66,C.blue,'zero-to-one','middle')}</>,C.yellow,5.2,0,'result')}{sticker('check',890,672,105,5.7,8)}</g>
   </>;break
  }
  case 'creativity':{
   const q=S(t,1.1,.8)
   body=<>{title('这次，更关注视频创意')}
    <g {...part('idea-focus')} transform={`translate(${L(325,109,q)} ${L(336,422,q)}) scale(${L(1.35,.92,q)})`}>{sticker('bulb',0,0,300,0,-7)}</g>
    {line('M423 568C490 568 468 376 553 376',1.2,C.blue)}{line('M423 568H553',1.35,C.blue)}{line('M423 568C490 568 468 760 553 760',1.5,C.blue)}
    {['会动的观点','贴切的画面','清楚的表达'].map((label,i)=>pill(label,570,329+i*192,403,[C.lilac,C.coral,C.mint][i],1.2+i*.2,`creative-${i}`))}
    {star(352,349,32,.6)}
   </>;break
  }
  case 'generate':
   body=<>{title('01  AI 生成视频')}{window('rec1',72,280,940,571,.15,'工作台 · 生成视频')}{pill('输入描述 → 生成画面',236,846,610,C.yellow,1,'generation-label')}</>;break
  case 'decision':{
   const scan=E(t,.2,1.3),second=E(t,3.23,.4)
   body=<>{title('读懂文案，判断画面')}{memo(85,352,228,0,'读懂文案',0,'script')}
    <g {...part('script-scan')} opacity={E(t,.2)}><rect x="107" y={L(430,582,scan)} width="183" height="30" rx="7" fill={C.yellow} opacity=".65"/></g>
    {line('M328 491C390 491 370 393 451 393',1.76,C.blue)}{line('M328 491C390 491 370 726 451 726',3.23,C.coral)}
    {nativeCard('consolerail','适合动效的句子',['观点','步骤','对比'],'',473,284,518,290,1.76,'motion-decision')}
    <g opacity={second}>{window('rec2',473,602,518,275,3.23,'需要实景的句子',0,'footage-decision')}</g>
    {sticker('robot',117,668,203,.15,-5,'decision-agent')}{sticker('check',350,479,85,4.767,6,'decision-confirmed')}
   </>;break
  }
  case 'handoff':{
   const pose=sharedObject(t,2.433,{x:75,y:289,scale:1},{x:383,y:354,scale:625/937}),dock=pose.newOpacity,deliver=S(t,3.05,.8)
   body=<>{title('生成画面，直接进入成片')}
    <g {...part('shared-generated-window')} transform={`translate(${pose.x} ${pose.y}) scale(${pose.scale})`}>{window('generated',0,0,937,575,0,'AI 生成画面',0,'generated-clip')}</g>
    <g opacity={dock}>{sticker('robot',80,403,264,2.35,-4)}{line('M318 603H386',3.1,C.blue)}
     <g {...part('handoff-file')} opacity={E(t,3.1)*(1-E(t,4.2,.3))} transform={`translate(${L(264,528,deliver)} ${L(604,544,deliver)-Math.sin(deliver*Math.PI)*75}) rotate(${L(-12,0,deliver)})`}>{sticker('memo',0,0,136,3.1,0,'delivered-file')}</g>
     {line('M400 804H1000',3.3,C.ink,5,.55)}{[0,1,2,3].map(i=><rect key={i} x={408+i*145} y="768" width={132*E(t,3.5+i*.12,.4)} height="53" rx="9" fill={i===2?C.coral:i%2?C.lilac:C.yellow} stroke={C.ink} strokeWidth="3"/>)}
     {sticker('check',894,661,115,3.95,8,'inserted-check')}{pill('画面与口播，无缝衔接',160,844,805,C.mint,3.7,'handoff-caption')}
    </g>
   </>;break
  }
  case 'library':{
   const focus=E(t,3.73,.6)*(1-E(t,4.78,.6))
   const entries=[{scene:'consolering' as const,label:'数字卡',items:[],value:'3',x:78,y:294,id:'metric'},{scene:'consolevs' as const,label:'对比卡',items:['手动处理','自动匹配'],value:'',x:564,y:294,id:'compare'},{scene:'consolerail' as const,label:'清单',items:['字幕','画面','动效'],value:'',x:78,y:619,id:'list'},{scene:'posterflip' as const,label:'翻面转场',items:['表达观点','展示画面'],value:'',x:564,y:619,id:'flip'}]
   const tileColors={metric:C.yellow,compare:C.coral,list:C.mint,flip:C.lilac}
   body=<>{title('02  动效样式全面上新')}{line('M70 579H1014',.05,C.ink,8,.15)}{line('M70 906H1014',.15,C.ink,8,.15)}
    {[...entries.slice(1),entries[0]].map(e=>{const selected=e.id==='metric',f=focusZoom(focus,selected,e.x<500?-1:1),cx=e.x+219,cy=e.y+133,color=tileColors[e.id as keyof typeof tileColors];return <g key={e.id} {...part('focus-'+e.id)} opacity={f.opacity} transform={`translate(${selected?253*focus:f.x} ${selected?128*focus:0}) translate(${cx} ${cy}) scale(${f.scale}) translate(${-cx} ${-cy})`}>
      <rect x={e.x-14} y={e.y-14} width="466" height="294" rx="34" fill={color} opacity=".82" stroke={C.ink} strokeWidth="4"/>
      <path d={`M${e.x+24} ${e.y+23}H${e.x+190}`} stroke={C.ink} strokeWidth="8" strokeLinecap="round" opacity=".75"/>
      {e.id==='metric'&&<g opacity={E(t,.32,.45)}><circle cx={e.x+374} cy={e.y+55} r="31" fill="none" stroke={C.blue} strokeWidth="9"/><path d={`M${e.x+374} ${e.y+24}V${e.y+55}L${e.x+397} ${e.y+70}`} fill="none" stroke={C.coral} strokeWidth="7" strokeLinecap="round"/></g>}
      {e.id==='compare'&&<path d={`M${e.x+330} ${e.y+20}L${e.x+422} ${e.y+20}L${e.x+422} ${e.y+104}Z`} fill={C.yellow} opacity=".95"/>}
      {e.id==='list'&&<g opacity={E(t,.75,.35)}>{[0,1,2].map(i=><circle key={i} cx={e.x+391} cy={e.y+47+i*25} r="7" fill={[C.coral,C.blue,C.yellow][i]} stroke={C.ink} strokeWidth="2"/>)}</g>}
      {e.id==='flip'&&<g opacity={E(t,1.05,.35)}><path d={`M${e.x+350} ${e.y+30}L${e.x+414} ${e.y+58}L${e.x+350} ${e.y+86}Z`} fill={C.blue} stroke={C.ink} strokeWidth="3"/><path d={`M${e.x+329} ${e.y+58}H${e.x+385}`} stroke={C.coral} strokeWidth="7" strokeLinecap="round"/></g>}
      {nativeCard(e.scene,e.label,e.items,e.value,e.x,e.y,438,266,.25+entries.indexOf(e)*.12,e.id)}
     </g>})}
   </>;break
  }
  case 'matching':{
   const dock=S(t,1.15,1.05)
   body=<>{title('逐句匹配，各就各位')}
    {['观点','数据','步骤'].map((label,i)=>{const x=105+i*305,y=L(340+(i%2)*32,610,dock);return <g key={label} transform={`translate(${x} ${y}) rotate(${(i-1)*10*(1-dock)} 120 90)`}>{plate(0,0,245,179,<>{txt(122,73,label,38,C.ink,undefined,'middle')}<rect x="42" y="105" width={160*E(t,.2+i*.13)} height="16" rx="8" fill={[C.blue,C.coral,C.blue][i]}/></>,[C.yellow,C.lilac,C.mint][i],i*.13,0,`match-${i}`)}</g>})}
    {line('M81 825H999',1.8,C.ink,5,1)}
    <g {...part('playhead')} opacity={E(t,2.3)} transform={`translate(${L(118,961,S(t,2.3,2.2))} 0)`}><path d="M-13 593H13V611L0 624L-13 611Z" fill={C.coral} stroke={C.ink} strokeWidth="2"/><path d="M0 624V842" stroke={C.coral} strokeWidth="4"/></g>
    {pill('不用逐个拖动、反复调参数',115,846,850,C.blue,3.4,'matched-label')}
    {sticker('check',829,310,145,4.1,7)}
   </>;break
  }
  case 'ppt-intro':
   body=<>{title('03  PPT 式自动剪辑')}{Array.from({length:6},(_,i)=>picture(`ppt-${i+1}`,81+(i%3)*314,312+Math.floor(i/3)*269,282,212,.08+i*.1,(i%3-1)*2))}{pill('一页一个重点',315,845,470,C.lilac,1.1,'ppt-claim')}</>;break
  case 'ppt-pages':{
   const flip=S(t,3.767,.6),turn=Math.max(.001,Math.cos(flip*Math.PI/2)),recording=asset('rec3'),page=asset('ppt-2')
   body=<>{title('文案进去，页面出来')}
    {plate(78,282,928,402,<><path d="M0 49H928" stroke={C.ink} strokeWidth="3"/>{[C.coral,C.yellow,C.mint].map((v,i)=><circle key={i} cx={25+i*23} cy="25" r="7" fill={v} stroke={C.ink} strokeWidth="2"/>)}{txt(908,33,flip<1?'PPT 讲解实际示例':'一个重点 · 翻一页',20,C.ink,'ppt-frame-label','end')}
     <defs><clipPath id={uid+'-ppt-body'}><rect x="12" y="61" width="904" height="329"/></clipPath></defs>
     {page&&flip>0&&<image href={page.url} x="12" y="61" width="904" height="329" preserveAspectRatio="xMidYMid meet"/>}
     {recording&&flip<1&&<g clipPath={`url(#${uid}-ppt-body)`}><g {...part('turning-page')} transform={`translate(12 61) skewY(${-5*Math.sin(flip*Math.PI)}) scale(${turn} 1)`}><rect width="904" height="329" fill={C.white}/><foreignObject width="904" height="329"><Clip url={recording.url} time={Math.max(0,t-.05)}/></foreignObject><rect x="880" width="24" height="329" fill={C.ink} opacity={.2*Math.sin(flip*Math.PI)}/></g></g>}
    </>,C.white,.05,0,'ppt-main-page')}
    {[0,1,2].map(i=><g key={i} {...part(`page-${i}`)}>{picture(`ppt-${i+1}`,91+i*309,721,276,177,1.5+i*.38,(i-1)*2)}<g opacity={i===1?flip:i===0?1-flip:0}><path d={`M${129+i*309} 914H${329+i*309}`} stroke={C.coral} strokeWidth="7" strokeLinecap="round"/></g></g>)}
   </>;break
  }
  case 'ppt-use':
   body=<>{title('更适合，把知识讲清楚')}{plate(95,337,397,427,<>{sticker('bulb',86,37,220,0,-4,'knowledge-bulb')}{txt(198,341,'知识科普',42,C.ink,undefined,'middle')}</>,C.yellow,.1,-2,'knowledge')}{plate(585,337,397,427,<>{sticker('laptop',83,31,230,.2,3,'product-laptop')}{txt(198,341,'产品介绍',42,C.ink,undefined,'middle')}</>,C.lilac,.2,2,'product')}{pill('不用再专门做一份 PPT',146,835,791,C.white,1.17,'ppt-use-label')}</>;break
  case 'review':{
   const q=S(t,1.1,.7)
   body=<>{title('从剪辑师，到审核员')}{sticker('technologist',125,392,300,0,-4)}
    <g opacity={1-q}>{memo(577,337,250,0,'剪辑任务',-4,'old-job')}{sticker('clock',777,563,160,.15,0)}</g>
    <g opacity={q}>{plate(548,336,422,416,<>{txt(211,70,'确认结果',40,C.ink,undefined,'middle')}{['内容对应','画面准确','表达完整'].map((s,i)=><g key={s} opacity={E(t,1.12+i*.25)}><circle cx="61" cy={141+i*90} r="20" fill={C.mint} stroke={C.ink} strokeWidth="3"/>{line(`M51 ${141+i*90}L59 ${149+i*90}L74 ${131+i*90}`,1.2+i*.25,C.ink,4)}{txt(105,152+i*90,s,31)}</g>)}</>,C.white,1.1,0,'review-list')}</g>
    {pill('你把关，AI 执行',195,837,690,C.yellow,1.5,'review-label')}
   </>;break
  }
  case 'summary':{
   const q=S(t,1.85,.9),deliver=S(t,3,.8)
   body=<>{title('一句文案，接上完整流程')}{memo(86,349,221,0,'一句文案',-4,'summary-script')}
    {arrow(334,485,124,.9)}{sticker('robot',478,338,315,.9,-4,'summary-robot')}
    <g opacity={q} transform={`translate(${L(692,743,q)} ${L(492,442,q)})`}>{sticker('laptop',0,0,258,1.85,2,'summary-screen')}</g>
    <g {...part('summary-delivery')} opacity={E(t,2.7)*(1-E(t,4,.3))} transform={`translate(${L(616,812,deliver)} ${L(595,518,deliver)-Math.sin(deliver*Math.PI)*80})`}>{sticker('memo',0,0,120,2.7,0,'summary-result')}</g>
    {['剪辑','动效','画面'].map((s,i)=>pill(s,91+i*315,773,272,[C.yellow,C.lilac,C.mint][i],1.05+i*.25,`summary-${i}`))}
    {sticker('check',893,602,106,3.65,6,'summary-check')}{line('M175 884H911',4.4,C.coral,9,.9)}
   </>;break
  }
  case 'group':
   body=<>{title('领取 2.0 完整版')}{sticker('robot',88,397,290,.1,-5)}{plate(435,327,545,435,<><path d="M65 74H480V283H239L167 344V283H65Z" fill={C.yellow} stroke={C.ink} strokeWidth="4"/><g opacity={E(t,1.767,.3)}>{txt(272,163,'评论区群聊',46,C.ink,'group-target','middle')}</g><g opacity={E(t,2.8,.3)}>{txt(272,230,'进群领取',39,C.blue,undefined,'middle')}</g></>,C.white,.2,2,'group-bubble')}{pill('点击群聊 · 进入领取',166,835,774,C.blue,1.77,'group-cta')}</>;break
  case 'comment':{
   const p=E(t,1.56,.45)
   body=<>{title(t<1.567?'领取 2.0 完整版':'评论区，扣 2 发给你','AI 剪辑工作台 / 2.0',true)}{plate(114,332,840,414,<>{txt(53,67,'留言领取',27,C.muted)}<path d="M49 101H790V314H244L166 365V314H49Z" fill={C.lilac} stroke={C.ink} strokeWidth="4"/><g opacity={p}>{txt(420,254,'2',140,C.blue,'comment-number','middle')}</g><g opacity={p}><path d="M678 242L735 213L710 275L702 249Z" fill={C.blue} stroke={C.ink} strokeWidth="3"/></g></>,C.white,.05,-1,'comment-bubble')}{pill('想体验，就在评论区留言',148,839,810,C.yellow,1.57,'comment-cta')}</>;break
  }
  default:body=<>{title('让表达，更进一步')}{sticker('robot',325,350,390,0)}{pill('把剪辑交给工作台',210,830,650,C.yellow,.3)}</>
 }
 return <div className="paper-promo-v3" data-paper-version="3" data-paper-scene={mode}><svg viewBox="0 0 1440 1080" role="img" aria-label={c.title}>
  <defs><pattern id={`paper-v3-dots-${mode}`} width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#D9CDB8"/></pattern></defs>
  <rect width="1440" height="1080" fill={C.paper}/><rect width="1440" height="1080" fill={`url(#paper-v3-dots-${mode})`} opacity=".45"/>
  <path d="M1076 0H1440V1080H1190Q1070 807 1114 506Q1158 211 1076 0Z" fill="#F0E6CD" opacity=".5"/>
  {body}
  <path d={`M72 950H${72+960*progress}`} stroke={C.blue} strokeWidth="3" opacity=".32"/>
 </svg></div>
}
