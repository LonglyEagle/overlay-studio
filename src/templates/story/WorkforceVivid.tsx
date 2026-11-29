import type {CSSProperties,ReactNode} from 'react'
import {MaterialVideo} from '../../MaterialVideo'
import {ease,storyAt,storyCaptionAt,type StoryProject,type StoryScene as SceneData} from './storyModel.mjs'

const P={paper:'#F8F7F3',ink:'#17233F',muted:'#66738B',blue:'#315EFF',orange:'#FF784D',lavender:'#E8E4FF',paleBlue:'#E7EEFF',paleOrange:'#FFE7D7',yellow:'#FFDF75',white:'#FFFFFF'}
const media=(id:string)=>'/__studio/media/'+id
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
const span=(time:number,start:number,duration=.55)=>ease((time-start)/duration)
const inkWeight=600

type AssetMap=Record<string,string>
type Provenance={assets?:AssetMap;stickers?:AssetMap}
type Props={project:StoryProject;time:number;portrait:boolean;playing?:boolean;rendering?:boolean}
function Text({x,y,children,size=40,fill=P.ink,anchor='middle',weight=inkWeight}:{x:number;y:number;children:ReactNode;size?:number;fill?:string;anchor?:'start'|'middle'|'end';weight?:number}){
 return <text x={x} y={y} fill={fill} fontSize={size} fontWeight={weight} textAnchor={anchor}>{children}</text>
}
function Reveal({p,children,x=0,y=24,scale=false}:{p:number;children:ReactNode;x?:number;y?:number;scale?:boolean}){
 return <g opacity={p} transform={`translate(${x*(1-p)} ${y*(1-p)})${scale?` scale(${.96+.04*p})`:''}`}>{children}</g>
}
function Sticker({assets,name,x,y,w=220,h=w,p=1,rotate=0}:{assets:AssetMap;name:string;x:number;y:number;w?:number;h?:number;p?:number;rotate?:number}){
 const id=assets[name]
 if(!id||p<=0)return null
 return <g opacity={p} transform={`translate(${x+w/2} ${y+h/2+22*(1-p)}) rotate(${rotate}) scale(${.86+.14*p}) translate(${-w/2} ${-h/2})`}><image data-sticker={name} href={media(id)} width={w} height={h} preserveAspectRatio="xMidYMid meet" style={{filter:'drop-shadow(0 12px 10px #17233f16)'}}/></g>
}
function Label({x,y,text,color=P.blue,p=1,w}:{x:number;y:number;text:string;color?:string;p?:number;w?:number}){
 const width=w??Math.max(130,[...text].length*31+46)
 return <Reveal p={p} y={14}><rect x={x-width/2} y={y-39} width={width} height={64} rx={18} fill={color}/><Text x={x} y={y+3} size={31} fill={P.white} weight={550}>{text}</Text></Reveal>
}
function Connector({d,p,color=P.blue}:{d:string;p:number;color?:string}){
 return <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1-p}/>
}
function Surface({x,y,w,h,fill=P.white,rotate=0,children}:{x:number;y:number;w:number;h:number;fill?:string;rotate?:number;children?:ReactNode}){
 return <g transform={`rotate(${rotate} ${x+w/2} ${y+h/2})`}><rect x={x} y={y+12} width={w} height={h} rx={32} fill="#17233F09"/><rect x={x} y={y} width={w} height={h} rx={32} fill={fill}/>{children}</g>
}

function SceneGraphic({scene:s,time,stickers,assets,brand}:{scene:SceneData;time:number;stickers:AssetMap;assets:AssetMap;brand?:string}){
 const beats=s.beats??[s.start]
 const p=(index=0,delay=0,duration=.55)=>span(time,(beats[index]??s.start)+delay,duration)
 const sticker=(name:string,x:number,y:number,w=220,progress=1,rotate=0)=><Sticker assets={stickers} name={name} x={x} y={y} w={w} p={progress} rotate={rotate}/>
 switch(s.id){
  case 'opening':return <>
   <Reveal p={p(0)} y={-14}><rect x="70" y="68" width="280" height="93" rx="22" fill={P.white}/>{brand&&<image href={media(brand)} x="91" y="84" width="238" height="58" preserveAspectRatio="xMidYMid meet"/>}</Reveal>
   {sticker('robot',1100,694,237,p(1),-7)}
   <Reveal p={p(0,.2)}><rect x="90" y="934" width="762" height="40" rx="12" fill="#ffffffde"/><Text x={110} y={962} anchor="start" size={23} fill={P.muted} weight={450}>所附公告为自愿离职计划，非已确认离职人数</Text></Reveal>
  </>
  case 'clarify':return <>
   {sticker('briefcase',1100,690,212,p(),-5)}
   <Reveal p={p(1)}><circle cx="1272" cy="879" r="45" fill={P.orange}/><Text x={1272} y={897} size={45} fill={P.white}>?</Text></Reveal>
  </>
  case 'hiring':return <>
   <Reveal p={p(0)} x={45}>
    <Surface x={475} y={301} w={890} h={512}>
     {assets.announcement&&<image href={media(assets.announcement)} x="497" y="321" width="846" height="441" preserveAspectRatio="xMidYMid meet"/>}
     <rect x="506" y="324" width={783*p(0,.25)} height="47" rx="7" fill={P.yellow} opacity=".43"/>
     <rect x="503" y="756" width="833" height="42" rx="10" fill={P.paleBlue}/>
     <Text x={919} y={785} size={25} fill={P.blue} weight={550}>Voluntary Exit Offer · 自愿离职计划</Text>
    </Surface>
   </Reveal>
   <Reveal p={p(1)} y={24}><rect x="494" y="846" width="846" height="85" rx="22" fill={P.blue}/><Text x={530} y={898} anchor="start" size={34} fill={P.white}>AI 岗位仍在招聘</Text><Text x={1306} y={898} anchor="end" size={25} fill={P.white} weight={450}>microsoft.ai/careers</Text></Reveal>
  </>
  case 'roles':return <>
   <Reveal p={p(0)}><path d="M540 795Q630 325 930 340Q1260 340 1338 795Z" fill={P.paleBlue}/></Reveal>
   {[{key:'technologist',x:490,y:387,w:280,a:-8,label:s.labels[0]??'AI 工程师',color:P.blue,at:0},{key:'worker',x:790,y:331,w:295,a:0,label:s.labels[1]??'AI 产品经理',color:P.orange,at:1},{key:'technologist',x:1085,y:399,w:275,a:8,label:s.labels[2]??'AI 训练师',color:'#7758C6',at:2}].map((v,i)=><g key={i}>
    {sticker(v.key,v.x,v.y,v.w,p(v.at,i===0?0:.08),v.a*(1-p(v.at,.3)))}
    <Label x={v.x+v.w/2} y={i===1?704:771} text={v.label} color={v.color} p={p(v.at,.2)} w={252}/>
   </g>)}
   <Reveal p={p(0,1.5)}><Text x={923} y={905} size={28} fill={P.muted} weight={450}>不同岗位，需要不同的 AI 使用能力</Text></Reveal>
  </>
  case 'repeat':return <>
   {/* The approved generated office shot remains the main picture. */}
   <Label x={629} y={879} text="反复核对" color={P.orange} p={p(1)} w={228}/>
   <Label x={918} y={879} text="来回搬运" color={P.blue} p={p(1,.16)} w={228}/>
   {sticker('memo',1187,811,130,p(1,.3),lerp(-12,4,p(1,.3)))}
  </>
  case 'ai-person':{
   const transfer=p(1,.05,.65)
   return <>
    <Reveal p={p()}><ellipse cx="925" cy="805" rx="407" ry="89" fill={P.paleBlue}/><circle cx="1159" cy="516" r="192" fill={P.paleOrange}/></Reveal>
    {sticker('technologist',512,392,365,p())}
    {sticker('robot',1008,382,345,p(0,.18),-4)}
    <Connector d="M823 650C910 618 949 618 1021 650" p={p(0,.3)}/>
    {sticker('memo',lerp(777,987,transfer),lerp(627,591,transfer)-Math.sin(transfer*Math.PI)*65,128,p(0,.32),lerp(-10,8,transfer))}
    <Label x={696} y={886} text="会判断的人" color={P.blue} p={p(0,.25)} w={260}/><Label x={1164} y={886} text="用得上的 AI" color={P.orange} p={p(1)} w={272}/>
   </>
  }
  case 'replacement':{
   const change=p(1,.05,1)
   return <>
    <Reveal p={p()}><Surface x={490} y={365} w={865} h={536} fill={P.paleBlue}/></Reveal>
    <g transform={`translate(${lerp(0,-120,change)} 0)`}>{sticker('worker',695,391,390,p())}</g>
    <Reveal p={change}><circle cx="1156" cy="610" r="172" fill={P.white}/></Reveal>
    {sticker('robot',1022,457,285,change,-6)}
    {sticker('laptop',780,610,239,p(1,.25),-3)}
    <Reveal p={p(1,.3)}><Text x={928} y={885} size={36} fill={P.blue}>经验、判断，接上新工具</Text></Reveal>
   </>
  }
  case 'leverage':return <>
   <Label x={665} y={884} text="整理 → 交付" color={P.blue} p={p(1)} w={301}/>
   {sticker('folder',1044,806,135,p(1,.12),-8)}
   {sticker('check',1190,803,132,p(1,.34),4)}
  </>
  case 'value':{
   const delivered=p(1,.2,.75)
   return <>
    <Reveal p={p()}><circle cx="641" cy="568" r="174" fill={P.paleOrange}/><Surface x={889} y={367} w={458} h={478} fill={P.paleBlue}/></Reveal>
    {sticker('clock',507,416,264,p(),-6)}
    {sticker('laptop',505,679,265,p(0,.1),-6)}
    <Connector d="M790 586H959M936 565L959 586L936 607" p={p(1)} color={P.orange}/>
    {sticker('memo',lerp(724,986,delivered),lerp(610,492,delivered),216,p(0,.25),lerp(-11,4,delivered))}
    {sticker('check',1170,624,135,p(1,.7),8)}
    <Label x={645} y={915} text="时间与工具" color={P.orange} p={p(0,.25)} w={280}/><Label x={1115} y={915} text="可检查的交付" color={P.blue} p={p(1,.55)} w={325}/>
   </>
  }
  case 'structure':{
   const regroup=p(1,0,.8)
   return <>
    <Reveal p={p()} x={35}><Surface x={487} y={312} w={864} h={388}>{assets.building&&<image href={media(assets.building)} x="503" y="328" width="832" height="356" preserveAspectRatio="xMidYMid slice"/>}</Surface></Reveal>
    {[{name:'worker',start:580,end:585,label:'岗位',color:P.blue},{name:'robot',start:1100,end:880,label:'协作',color:P.orange},{name:'bulb',start:850,end:1170,label:'能力',color:'#7758C6'}].map((v,i)=><g key={v.name}>
     {sticker(v.name,lerp(v.start,v.end,regroup),714,139,p(0,.15+i*.14),lerp((i-1)*13,0,regroup))}
     <Label x={lerp(v.start,v.end,regroup)+69} y={910} text={v.label} color={v.color} p={p(1,i*.12)} w={192}/>
    </g>)}
   </>
  }
  case 'upgrade':{
   const archive=p(1,0,1),value=p(2,0,.6)
   return <>
    <Reveal p={p()}><Surface x={486} y={359} w={865} h={531} fill={P.paleBlue}/></Reveal>
    {[0,1,2].map(i=><g key={i}>{sticker('memo',lerp(538+i*57,650,archive),lerp(415+i*38,715,archive),170*(1-.45*archive),p(0,i*.1)*(1-archive*.85),lerp(-12+i*12,0,archive))}</g>)}
    {sticker('folder',530,670,250,p(0,.25),-3)}
    {sticker('technologist',835,393,295,p(1,.06))}
    {sticker('robot',1117,480,219,p(1,.28),6)}
    {sticker('bulb',1114,337,133,value,-7)}
    <Reveal p={value}><rect x="848" y="800" width="456" height="65" rx="19" fill={P.orange}/><Text x={1076} y={843} size={32} fill={P.white}>判断 · 创造 · 交付</Text></Reveal>
    <Text x={655} y={931} size={28} fill={P.muted} weight={450}>重复任务归档</Text>
   </>
  }
  case 'output':return <>
   <Reveal p={p()}><path d="M505 832V464Q505 360 609 360H839V832Z" fill={P.paleOrange}/><path d="M855 832V360H1242Q1347 360 1347 464V832Z" fill={P.paleBlue}/></Reveal>
   {sticker('technologist',504,398,315,p())}
   {sticker('robot',685,639,185,p(0,.15),5)}
   {[0,1,2].map(i=><g key={i}>{sticker('memo',934+i*92,423+i*103,178,p(1,i*.2),(i-1)*7)}{sticker('check',1054+i*79,514+i*99,77,p(1,.22+i*.2))}</g>)}
   <Label x={936} y={918} text="更好的协作，更多可用成果" color={P.blue} p={p(1,.65)} w={711}/>
  </>
  case 'anxiety':return <>
   <g opacity={1-p(1)}>{sticker('thinking',1110,688,225,p(),-7)}</g>
   {sticker('bulb',1128,690,218,p(1),8)}
   <Reveal p={p(1,.2)}><rect x="98" y="881" width="536" height="57" rx="18" fill={P.blue}/><Text x={366} y={919} size={28} fill={P.white} weight={550}>把注意力放回能做的事</Text></Reveal>
  </>
  case 'peers':{
   const ready=p(1,.1,.8)
   return <>
    <Reveal p={p()}><Surface x={490} y={369} w={392} h={520} fill={P.paleOrange}/><Surface x={910} y={369} w={440} h={520} fill={P.paleBlue}/></Reveal>
    {sticker('worker',525,412,310,p(),-3)}
    {sticker('technologist',958,393,306,p(0,.16))}
    {sticker('robot',1169,655,173,ready,8)}
    {sticker('laptop',968,666,182,p(1,.15),-4)}
    <Label x={686} y={930} text="同一个起点" color={P.orange} p={p(0,.2)} w={300}/><Label x={1130} y={930} text="新的工作方式" color={P.blue} p={ready} w={335}/>
   </>
  }
  case 'questions':return <>
   <Reveal p={p()}><Text x={495} y={338} anchor="start" size={27} fill={P.muted} weight={450}>可以从这些环节试起</Text></Reveal>
   {[{key:'folder',x:495,y:399,label:s.labels[0]??'整理资料',c:P.paleBlue,ink:P.blue},{key:'laptop',x:782,y:461,label:s.labels[1]??'处理重复工作',c:P.paleOrange,ink:P.orange},{key:'check',x:1070,y:398,label:s.labels[2]??'检查与交付',c:P.lavender,ink:'#7758C6'}].map((v,i)=><Reveal key={v.key} p={p(i)} y={45}>
    <Surface x={v.x} y={v.y} w={268} h={374} fill={v.c} rotate={i===1?0:i===0?-4:4}/>
    {sticker(v.key,v.x+32,v.y+33,202)}<Text x={v.x+134} y={v.y+315} size={31} fill={v.ink}>{v.label}</Text>
   </Reveal>)}
  </>
  case 'close':return <>
   {sticker('briefcase',1119,714,198,p(),-5)}
   {sticker('check',1246,678,118,p(1),9)}
   <Reveal p={p(1,.2)}><rect x="99" y="881" width="514" height="56" rx="17" fill={P.orange}/><Text x={356} y={919} size={28} fill={P.white} weight={550}>今天，先用起来</Text></Reveal>
  </>
  default:return null
 }
}

export function WorkforceVivid({project,time,portrait,playing=false,rendering=false}:Props){
 const state=storyAt(project,time),s=state.scene,hero=s.presenter==='hero'
 const provenance=(project.provenance??{}) as Provenance,assets=provenance.assets??{},stickers=provenance.stickers??{},brand=project.brands?.[0]?.logoMediaId
 const rectangle=(full:boolean)=>full?{x:0,y:0,w:1440,h:1080,r:0}:{x:55,y:620,w:340,h:340,r:170}
 const previousHero=state.previous?state.previous.presenter==='hero':hero,from=rectangle(previousHero),to=rectangle(hero),morph=ease(state.local/.65)
 const r={x:lerp(from.x,to.x,morph),y:lerp(from.y,to.y,morph),w:lerp(from.w,to.w,morph),h:lerp(from.h,to.h,morph),r:lerp(from.r,to.r,morph)}
 const heroAmount=lerp(previousHero?1:0,hero?1:0,morph)
 const pos=(x:number,y:number,w:number,h:number):CSSProperties=>({position:'absolute',left:x/14.4+'%',top:y/10.8+'%',width:w/14.4+'%',height:h/10.8+'%'})
 const caption=storyCaptionAt(project.cues,time,26),base=s.broll,at=base?.startAt??s.start,until=base?.endAt??s.end,showBroll=!!base&&time>=at&&time<until
 const transition=span(state.local,0,.28),headingP=span(state.local,.08,.4),lines=s.title.split('\n'),captionWidth=Math.min(1320,Math.max(200,[...(caption?.text??'')].length*41+58))
 const heroPanelHeight=s.id==='opening'?211:lines.length>1?182:126,heroPanelY=s.id==='opening'?681:lines.length>1?717:738
 const heroPanelWidth=s.id==='opening'?760:Math.min(870,Math.max(555,Math.max(...lines.map(v=>[...v].length))*54+72))
 return <div data-story-stage data-scene={s.id} data-portrait={portrait} className="workforce-vivid" style={{position:'relative',width:'100%',height:'100%',overflow:'hidden',background:P.paper,containerType:'inline-size'}}>
  <style>{'.workforce-vivid .material-canvas-image{width:100%;height:100%;object-fit:cover}.workforce-vivid .vivid-presenter video{object-position:50% 0%}.workforce-vivid text{font-family:"PingFang SC",sans-serif;paint-order:stroke fill}.workforce-vivid .vivid-preload{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}'}</style>
  {Object.values(stickers).map(id=><img className="vivid-preload" key={id} src={media(id)} alt=""/>)}
  {Object.entries(assets).filter(([key])=>key!=='video').map(([key,id])=><img className="vivid-preload" key={key} src={media(id)} alt=""/>)}
  <svg viewBox="0 0 1440 1080" preserveAspectRatio="none" style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
   <path d="M1030 0H1440V545Q1160 450 1030 0Z" fill={P.paleBlue}/><circle cx="1460" cy="135" r="242" fill={P.paleOrange}/><path d="M0 870Q260 790 425 1080H0Z" fill={P.lavender}/><rect x="428" y="135" width="9" height="785" rx="4" fill="#17233f07"/>
  </svg>
  {showBroll&&<div data-ai-broll={base!.jobId} style={{...pos(480,320,890,530),borderRadius:'1.8cqw',overflow:'hidden',boxShadow:'0 16px 36px #17233f20',opacity:ease((time-at)/.25)*ease((until-time)/.18)}}><MaterialVideo src={media(base!.mediaId)} time={time} start={at} end={until} offset={base!.offset} playing={playing} rendering={rendering}/></div>}
  <div className="vivid-presenter" data-presenter-window style={{...pos(r.x,r.y,r.w,r.h),borderRadius:r.r/14.4+'cqw',overflow:'hidden',boxSizing:'border-box',border:heroAmount<.01?'5px solid #ffffff':'none',boxShadow:heroAmount<.01?'0 14px 32px #17233f18':'none'}}>
   <MaterialVideo src={media(project.video!.id)} time={time} start={0} end={project.duration} playing={playing} rendering={rendering}/>
   <div style={{position:'absolute',inset:0,background:`linear-gradient(0deg,rgba(23,35,63,${heroAmount*.56}),transparent 50%)`}}/>
  </div>
  <svg viewBox="0 0 1440 1080" style={{position:'absolute',inset:0,width:'100%',height:'100%',fontFamily:'"PingFang SC",sans-serif'}}>
   {!hero&&<g opacity={headingP}>
    <rect x="491" y="79" width="40" height="8" rx="4" fill={P.orange}/><Text x={547} y={92} size={25} fill={P.muted} anchor="start" weight={450}>工作方式，正在改变</Text>
    {lines.map((line,i)=><Text key={i} x={489} y={200+i*64} anchor="start" size={line.length>17?47:54} weight={600}>{line}</Text>)}
    <Text x={79} y={569} anchor="start" size={24} fill={P.muted} weight={450}>{s.id==='hiring'?'来源：微软官方公告':s.broll?'AI 场景示意':'观点解读'}</Text>
   </g>}
   {hero&&<g opacity={headingP} transform={`translate(0 ${18*(1-headingP)})`}>
    <rect x="80" y={heroPanelY+10} width={heroPanelWidth} height={heroPanelHeight} rx="29" fill="#17233F15"/>
    <rect x="80" y={heroPanelY} width={heroPanelWidth} height={heroPanelHeight} rx="29" fill="#fffdf8f5"/>
    <rect x="80" y={heroPanelY} width="12" height={heroPanelHeight} rx="6" fill={s.id==='close'?P.orange:P.blue}/>
    {lines.map((line,i)=><Text key={i} x={116} y={heroPanelY+(lines.length>1?78:82)+i*69} anchor="start" size={s.id==='opening'&&i?58:53} fill={i?P.blue:P.ink} weight={600}>{line}</Text>)}
   </g>}
   {state.previous&&transition<1&&<g opacity={(1-transition)*.55}><SceneGraphic scene={state.previous} time={state.previous.end-.04} stickers={stickers} assets={assets} brand={brand}/></g>}
   <g opacity={transition}><SceneGraphic scene={s} time={time} stickers={stickers} assets={assets} brand={brand}/></g>
   {showBroll&&<g><rect x="1191" y="335" width="164" height="42" rx="12" fill="#17233fb8"/><Text x={1273} y={364} size={23} fill={P.white} weight={450}>AI 场景示意</Text></g>}
   {caption&&<g data-caption={caption.text}><rect x={(1440-captionWidth)/2} y="997" width={captionWidth} height="67" rx="15" fill="#17233fe6"/><Text x={720} y={1043} size={41} fill={P.white} weight={450}>{caption.text}</Text></g>}
   <rect y="1075" width={1440*time/project.duration} height="5" fill={P.blue}/>
  </svg>
 </div>
}
