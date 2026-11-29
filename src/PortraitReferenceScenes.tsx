import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {spring} from 'remotion'
import type {ScriptContent} from './arrangement'
import {portraitSettings,type EntryDirection,type PortraitId,type PortraitMedia} from './portraitMotion'
import {portraitPlaceholder} from './placeholderMedia'


const font='"PingFang SC","Microsoft YaHei",sans-serif'
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v))
export type PortraitMediaRenderer=(media:PortraitMedia,time:number,style:CSSProperties)=>ReactNode
type SceneProps={scene:PortraitId;content:ScriptContent;time:number;fps?:number;renderMedia?:PortraitMediaRenderer}

/** Pure, deterministic entrance state shared by the workbench and Remotion. */
export function portraitEntry(time:number,at:number,direction:EntryDirection,strength=1,fps=30):CSSProperties{
 const local=(time-at)*fps
 const p=spring({frame:Math.max(0,local),fps,config:{mass:.9,damping:15,stiffness:145}})
 const from:{[K in EntryDirection]:[number,number,number]}={left:[-1240,20,-7],right:[1240,-25,7],up:[0,-2050,-4],down:[0,2050,4],front:[0,0,-5],'top-left':[-1200,-900,-9],'bottom-right':[1200,900,9]}
 const [x,y,rotate]=from[direction]
 const q=1-p
 return {opacity:local<0?0:clamp(local/3),translate:`${x*q}px ${y*q}px`,rotate:`${rotate*q*strength}deg`,scale:direction==='front'?1+q*.7*strength:1-q*.035*strength}
}

/** Imported videos play normally; large seeks follow the clock, paused edits seek once. */
function ClockMedia({media,time,style}:{media:PortraitMedia;time:number;style:CSSProperties}){
 const ref=useRef<HTMLVideoElement>(null),previous=useRef({time,wall:0})
 const rendering=typeof location!=='undefined'&&new URLSearchParams(location.search).has('renderJob')
 useEffect(()=>{
  const video=ref.current;if(!video||media.type!=='video'||rendering)return
  const now=performance.now(),last=previous.current,dt=time-last.time
  const moving=dt>0&&dt<.3&&now-last.wall<350
  previous.current={time,wall:now}
  const sync=()=>{if(video.readyState<1)return;const target=Math.min(Math.max(0,time),Math.max(0,video.duration-.04));if(Math.abs(video.currentTime-target)>(moving?.2:.025))video.currentTime=target;if(moving&&time<video.duration)void video.play().catch(()=>{});else video.pause()}
  sync();video.addEventListener('loadedmetadata',sync)
  const stop=setTimeout(()=>video.pause(),160)
  return()=>{clearTimeout(stop);video.removeEventListener('loadedmetadata',sync)}
 },[time,media.type,media.url,rendering])
 if(media.type==='image')return <img src={media.url} alt="" draggable={false} style={style}/>
 return <video ref={ref} src={media.url} poster={media.poster} muted playsInline preload="auto" data-render-time={Math.min(time,Math.max(0,(media.duration??time+.04)-.04))} style={style}/>
}
function Media({media,time,style,render}:{media:PortraitMedia;time:number;style:CSSProperties;render?:PortraitMediaRenderer}){
 return <>{render?render(media,time,style):<ClockMedia media={media} time={time} style={style}/>}</>
}
function Badge({n,color,style}:{n:string;color:string;style?:CSSProperties}){return <span style={{display:'inline-flex',width:88,height:47,alignItems:'center',justifyContent:'center',background:color,color:'#071421',borderRadius:30,fontFamily:'Arial,sans-serif',fontWeight:900,fontSize:28,boxShadow:'0 6px 14px #0003',...style}}>{n}</span>}
function BackgroundWord({children,style}:{children:ReactNode;style?:CSSProperties}){return <div aria-hidden style={{position:'absolute',fontFamily:'Arial,sans-serif',fontSize:285,fontStyle:'italic',fontWeight:900,letterSpacing:-14,color:'transparent',WebkitTextStroke:'2px #b6d8ff13',whiteSpace:'nowrap',pointerEvents:'none',...style}}>{children}</div>}
function SlantedTitle({children,size=100,style}:{children:ReactNode;size?:number;style?:CSSProperties}){return <div style={{fontFamily:font,fontSize:size,fontWeight:900,fontStyle:'italic',lineHeight:1.15,letterSpacing:2,transform:'skewX(-7deg)',textShadow:'0 7px 0 #102d4338,0 10px 28px #0003',color:'#fff',...style}}>{children}</div>}

export function PortraitTrio({content,time,fps=30,renderMedia}:Omit<SceneProps,'scene'>){
 const o=portraitSettings(content.portrait)
 const media=(i:number,kind:'robot'|'team'|'workspace')=>o.media[i]?.url?o.media[i]:{url:portraitPlaceholder(kind),type:'image' as const}
 const first=content.title.split('|').filter(Boolean)
 const labels=[content.title,content.items[0]??'',content.items[1]??'']
 const bob=(i:number)=>time>o.entries[i]+1.2?Math.sin((time-o.entries[i]-1.2)*1.8)*3:0
 return <div data-part-id="portrait-trio" data-part-label="三联斜切总画面" style={{position:'absolute',inset:0,background:'#050b18',overflow:'hidden',fontFamily:font}}>
  <div data-part-id="trio-top" data-part-label="第一部分 · AI时代" style={{position:'absolute',inset:0,clipPath:'polygon(0 0,100% 0,100% 36.6%,0 29.8%)',background:'radial-gradient(ellipse at 79% 20%,#2b99a5 0%,#125364 39%,#061629 81%)',...portraitEntry(time,o.entries[0],o.directions[0],o.strength,fps)}}>
   <BackgroundWord style={{left:15,top:75,rotate:'8deg'}}>AI ERA</BackgroundWord>
   <div data-part-id="trio-first-title" data-part-label="第一部分文字" style={{position:'absolute',left:62,top:108,width:440,rotate:'8deg',zIndex:2}}>
    <Badge n="01" color="#64caff"/>
    <SlantedTitle size={first.length>1?143:102} style={{marginTop:19}}>{first.map((line,i)=><div key={i}>{line}</div>)}</SlantedTitle>
    {o.english[0]&&<div style={{fontSize:27,fontWeight:800,color:'#80dcff',letterSpacing:9,marginTop:22}}>{o.english[0]}</div>}
   </div>
   <div data-part-id="trio-first-media" data-part-label="第一部分素材" style={{position:'absolute',left:466,top:18,width:610,height:706,translate:`0 ${bob(0)}px`,rotate:'1deg',filter:'drop-shadow(-16px 22px 24px #00102150)'}}><Media media={media(0,'robot')} time={Math.max(0,time-o.entries[0])} render={renderMedia} style={{width:'100%',height:'100%',objectFit:o.fit,objectPosition:'center bottom'}}/></div>
  </div>
  <div data-part-id="trio-middle" data-part-label="第二部分 · 团队" style={{position:'absolute',inset:0,clipPath:'polygon(0 31.1%,100% 37.9%,100% 63.8%,0 57%)',background:'radial-gradient(ellipse at 10% 47%,#8674d2 0%,#4d4c91 44%,#080d20 90%)',...portraitEntry(time,o.entries[1],o.directions[1],o.strength,fps)}}>
   <BackgroundWord style={{left:532,top:735,rotate:'8deg'}}>TEAM</BackgroundWord>
   <div data-part-id="trio-team-media" data-part-label="第二部分素材" style={{position:'absolute',left:-18,top:620,width:645,height:545,translate:`0 ${bob(1)}px`,rotate:'8deg',transformOrigin:'30% 100%',filter:'drop-shadow(10px -8px 14px #09082238)'}}><Media media={media(1,'team')} time={Math.max(0,time-o.entries[1])} render={renderMedia} style={{width:'100%',height:'100%',objectFit:o.fit,objectPosition:'center bottom'}}/></div>
   <div data-part-id="trio-second-title" data-part-label="第二部分文字" style={{position:'absolute',left:624,top:805,width:420,rotate:'8deg'}}><Badge n="02" color="#b59aff"/><SlantedTitle size={Math.min(94,365/Math.max(3,labels[1].length))} style={{marginTop:15,whiteSpace:'nowrap'}}>{labels[1]}</SlantedTitle><div style={{fontSize:25,color:'#c4b5ff',letterSpacing:6,fontWeight:800,marginTop:20}}>{o.english[1]}</div></div>
  </div>
  <div data-part-id="trio-bottom" data-part-label="第三部分 · 工作台" style={{position:'absolute',inset:0,clipPath:'polygon(0 58.3%,100% 65.1%,100% 100%,0 100%)',background:'radial-gradient(ellipse at 83% 85%,#b541bb 0%,#6b2e88 35%,#111329 78%)',...portraitEntry(time,o.entries[2],o.directions[2],o.strength,fps)}}>
   <BackgroundWord style={{left:-35,top:1500,rotate:'8deg'}}>TOGETHER</BackgroundWord>
   <div data-part-id="trio-third-title" data-part-label="第三部分文字" style={{position:'absolute',left:63,top:1200,rotate:'8deg',transformOrigin:'left center',zIndex:2}}><Badge n="03" color="#d189ff"/><SlantedTitle size={Math.min(94,890/Math.max(6,labels[2].length))} style={{marginTop:14,whiteSpace:'nowrap'}}>{labels[2]}</SlantedTitle></div>
   <div data-part-id="trio-screen-media" data-part-label="第三部分 · 界面或视频" style={{position:'absolute',left:106,top:1440,width:860,height:425,rotate:'8deg',translate:`0 ${bob(2)}px`,borderRadius:28,border:'3px solid #cb8cff',overflow:'hidden',background:'#0c1023',boxShadow:'0 0 0 5px #452e6e,0 0 65px #df7beb58,0 35px 35px #02040a80'}}><Media media={media(2,'workspace')} time={Math.max(0,time-o.entries[2])} render={renderMedia} style={{width:'100%',height:'100%',objectFit:o.fit,objectPosition:'center top'}}/></div>
   <div style={{position:'absolute',left:62,top:1870,fontSize:24,color:'#e3a8ff',letterSpacing:6,fontWeight:800,rotate:'0deg'}}>{o.english[2]}</div>
  </div>
  {[{y:572,color:'#6bcfff',index:0},{y:1095,color:'#c18cff',index:1}].map(({y,color,index})=><div key={y} style={{position:'absolute',inset:0,...portraitEntry(time,o.entries[index],o.directions[index],o.strength,fps)}}><div style={{position:'absolute',left:-18,top:y,width:1120,height:3,rotate:'6.9deg',transformOrigin:'left center',background:color,boxShadow:`0 0 10px ${color}50`}}/></div>)}
 </div>
}

function Network({time}:{time:number}){
 const nodes=Array.from({length:28},(_,i)=>({x:((i*263+93)%1200)-60,y:((i*397+33)%2060)-70,r:1.5+(i%3)*.7}))
 return <svg width="1080" height="1920" viewBox="0 0 1080 1920" aria-hidden style={{position:'absolute',inset:0}}>
  <defs><radialGradient id="portrait-nebula"><stop stopColor="#1796cc" stopOpacity=".3"/><stop offset="1" stopColor="#040d20" stopOpacity="0"/></radialGradient></defs>
  <ellipse cx={730+Math.sin(time*.17)*45} cy="500" rx="640" ry="720" fill="url(#portrait-nebula)"/>
  {nodes.map((n,i)=><g key={i} transform={`translate(${Math.sin(time*.25+i)*9},${Math.cos(time*.21+i)*10})`}><circle cx={n.x} cy={n.y} r={n.r} fill="#69caff" opacity={.13+(i%4)*.06}/>{i%2===0&&<path d={`M${n.x} ${n.y}L${nodes[(i+3)%28].x} ${nodes[(i+3)%28].y}L${nodes[(i+6)%28].x} ${nodes[(i+6)%28].y}`} fill="none" stroke="#4b9cfd" strokeWidth="1.5" opacity=".12"/>}</g>)}
  {Array.from({length:100},(_,i)=><circle key={i} cx={(i*173+11)%1080} cy={340+Math.sin(i*.21+time*.2)*160+((i*37)%350)} r={1.1+(i%3)*.4} fill="#46c8ff" opacity={.07+(i%5)*.025}/>)}
 </svg>
}
export function PortraitScreen({content,time,fps=30,renderMedia}:Omit<SceneProps,'scene'>){
 const o=portraitSettings(content.portrait),screen=o.media[0]?.url?o.media[0]:{url:portraitPlaceholder('workspace'),type:'image' as const},person=o.media[1]?.url?o.media[1]:{url:portraitPlaceholder('presenter'),type:'image' as const}
 const personIn=spring({frame:Math.max(0,time*fps),fps,config:{damping:18,stiffness:130}}),screenIn=spring({frame:Math.max(0,(time-.2)*fps),fps,config:{damping:22,stiffness:145}})
 return <div data-part-id="portrait-screen" data-part-label="竖屏人物与录屏总画面" style={{position:'absolute',inset:0,overflow:'hidden',background:'linear-gradient(150deg,#030913,#07182e 53%,#020811)',fontFamily:font}}>
  <Network time={time}/>
  <div data-part-id="portrait-presenter" data-part-label="顶部人物圆窗" style={{position:'absolute',left:(1080-o.personSize)/2,top:o.personY,width:o.personSize,height:o.personSize,borderRadius:'50%',border:'3px solid #f4efff',overflow:'hidden',boxShadow:'0 0 0 10px #ffffff05,0 15px 65px #05142e',opacity:clamp(time*5),scale:.83+.17*personIn,translate:`0 ${(1-personIn)*-140}px`,background:'#10192c'}}><Media media={person} time={time} render={renderMedia} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 42%'}}/></div>
  <div data-part-id="portrait-recording" data-part-label="中央录屏或视频" style={{position:'absolute',left:24,top:o.screenY,width:1032,height:o.screenHeight,overflow:'hidden',borderRadius:7,background:'#0b1121',boxShadow:'0 20px 65px #0007',border:'1px solid #9ab7ef35',opacity:clamp((time-.2)*5),translate:`0 ${(1-screenIn)*160}px`}}><Media media={screen} time={Math.max(0,time-.2)} render={renderMedia} style={{width:'100%',height:'100%',objectFit:o.fit,objectPosition:'center'}}/></div>
  {content.items.slice(0,3).map((text,i)=><div data-part-id={`portrait-ribbon-${i}`} data-part-label={`重点词条 ${i+1}`} key={i} style={{position:'absolute',left:83,top:o.labelsY+i*o.wordGap,...portraitEntry(time,o.entries[i],o.directions[i],o.strength,fps)}}><div style={{position:'relative',maxWidth:914,background:o.accent,borderRadius:39,padding:'6px 32px 9px',boxShadow:'0 4px 0 #452263,0 12px 25px #0003',rotate:'-1deg'}}><span style={{display:'block',fontSize:Math.min(o.labelSize,840/Math.max(1,Array.from(text).reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.55),0))),fontWeight:950,fontStyle:'italic',color:'#fff',lineHeight:1.12,letterSpacing:2,whiteSpace:'nowrap',textShadow:'3px 4px 0 #482a5d',WebkitTextStroke:'1px #fff',transform:'skewX(-8deg)'}}>{text}</span></div></div>)}
  {content.note&&<div data-part-id="portrait-caption" data-part-label="底部补充短句" style={{position:'absolute',left:100,top:1496,width:880,display:'flex',justifyContent:'center',opacity:clamp((time-o.entries[2]-.3)*3),translate:`0 ${(1-clamp((time-o.entries[2]-.3)*3))*30}px`}}><span style={{fontSize:Math.min(64,780/Math.max(1,Array.from(content.note).reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.6),0))),fontWeight:900,fontStyle:'italic',color:'#fff',textShadow:'3px 4px 0 #111',letterSpacing:3,borderRadius:42,padding:'10px 42px',background:'#555963d9',boxShadow:'0 5px 20px #0002',whiteSpace:'nowrap'}}>{content.note}</span></div>}
 </div>
}
export function PortraitScene({scene,...props}:SceneProps){return scene==='portraittrio'?<PortraitTrio {...props}/>:<PortraitScreen {...props}/>}
export function PortraitMotionCard({scene,content,elapsed}:{scene:PortraitId;content:ScriptContent;elapsed:number}){
 const host=useRef<HTMLDivElement>(null),[size,setSize]=useState({width:1080,height:1920})
 useLayoutEffect(()=>{const el=host.current;if(!el)return;const measure=()=>setSize(s=>s.width===el.clientWidth&&s.height===el.clientHeight?s:{width:el.clientWidth,height:el.clientHeight});measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[])
 const scale=Math.max(.001,Math.min(size.width/1080,size.height/1920))
 return <div ref={host} data-portrait-motion={scene} style={{position:'absolute',inset:0}}><div style={{position:'absolute',left:'50%',top:'50%',width:1080,height:1920,translate:'-50% -50%',scale}}><PortraitScene scene={scene} content={content} time={elapsed}/></div></div>
}
