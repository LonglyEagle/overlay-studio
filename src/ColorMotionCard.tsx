import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {ColorIcon} from './ColorIcon'
import {colorIcons,colorCatalog,colorDefault,isColorIcon,colorEase as ease,colorClamp as clamp,colorSettle as settle,mosaicTiles,type ColorScene,type ColorIconId} from './colorMotions'
import type {ScriptContent} from './arrangement'
import './colorMotions.css'
import {iconBadgeSvg,svgDataUri} from './placeholderMedia'

const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
/** All geometry depends on the supplied frame clock, including the idle motion. */
export function ColorMotionCard({scene,content,elapsed,duration,portrait,trackTimes}:{scene:ColorScene;content:ScriptContent;elapsed:number;duration:number;portrait:boolean;trackTimes?:readonly number[]}){
 const t=Math.max(0,elapsed),m=content.motion??1,exit=ease((duration-t)/.28)
 const enter=(delay=0)=>ease((t-delay)/.6)
 const items=content.items.slice(0,4),text=(i:number)=>items[i]??''
 const coreIcon=colorIcons.find(i=>i.id===content.value)?.id??(scene==='reforbit'?'idea':'video')
 const label=(i:number,x:number,y:number,size=24)=><text x={x} y={y} textAnchor="middle" fill="var(--part-color,#f7fbff)" fontSize={size} fontWeight="650" {...part(`text-${i}`,`步骤文字 ${i+1}`)}>{text(i)}</text>
 const icon=(kind:ColorIconId,x:number,y:number,size:number,delay=0,id:string=kind)=>{const a=enter(delay);return <foreignObject x={x-size/2} y={y-size/2+(1-a)*25*m} width={size} height={size} opacity={a} {...part(`icon-${id}`,`${colorIcons.find(i=>i.id===kind)?.label} 图标`)}><div className="ref-icon-object"><ColorIcon kind={kind} time={Math.max(0,t-delay)} motion={m}/></div></foreignObject>}
 const node=(i:number,x:number,y:number,kind:ColorIconId)=> <g {...part(`node-${i}`,`流程节点 ${i+1}`)} opacity={enter(.15+i*.18)}>{icon(kind,x,y,86,.15+i*.18,`node-${i}`)}{label(i,x,y+74)}</g>
 const connector=(d:string,delay=0)=><><path d={d} fill="none" stroke="#84d9e7" strokeOpacity=".22" strokeWidth="3"/><path d={d} fill="none" stroke="#8fe9df" strokeWidth="3" pathLength="1" strokeDasharray={`${enter(delay)} 1`}/></>
 if(isColorIcon(scene)){
  const kind=scene.slice(6) as ColorIconId,a=settle(t/.65)
  return <div className={`color-motion color-motion--single ${portrait?'color-motion--portrait':''}`} data-color-scene={scene}>
   <section className="color-single" style={{opacity:exit}} {...part('panel','独立彩色图标')}>
    <div className="color-single-object" {...part('icon','图标主体')} style={{opacity:enter(),transform:`translateY(${(1-enter())*24*m+Math.sin(t*1.7)*1.6*m}px) scale(${1+(a-1)*.15*m})`}}><ColorIcon kind={kind} time={t} motion={m}/></div>
    {content.title&&<strong className="color-single-caption" {...part('title','图标名称')} style={{opacity:enter(.12)}}>{content.title}</strong>}
    {content.note&&<small className="color-single-note" {...part('note','补充说明')}>{content.note}</small>}
   </section>
  </div>
 }
 const revealStyle={opacity:exit} as CSSProperties
 return <div className={`color-motion ${portrait?'color-motion--portrait':''}`} data-color-scene={scene}>
 <section className="color-ref-stage" style={revealStyle} {...part('panel','参考重制动效整体')}>
  {content.title&&<header {...part('title','主标题')} style={{opacity:enter(.05),transform:`translateY(${(1-enter(.05))*18*m}px)`}}>{content.title}</header>}
  <svg viewBox="0 0 900 560" className="color-ref-vector" aria-label={content.title}>
   {scene==='refmosaic'&&<g {...part('wall','素材墙')}>
    {mosaicTiles.map((tile,i)=>{const p=enter(.02+(i%7)*.06+tile.row*.06),spread=ease((t-.5)/1.3),depth=.72+tile.row*.08,x=450+(tile.x-450)*(.3+.7*spread)*depth,y=300+(tile.y-266)*(.2+.6*spread)+tile.row*3;return <g key={i} opacity={p*(.6+.4*(1-Math.abs(3-i%7)/5))} transform={`translate(${x} ${y+(1-p)*90*m}) skewX(${(-8-9*(1-spread))*m}) scale(${(.55+.45*spread)*depth})`}>
     <rect x="-50" y="-30" width="100" height="62" rx="6" fill="#16333c" stroke={tile.color} strokeOpacity=".6"/>
     {icon(tile.icon,-25,-5,36,0,`tile-${i}`)}<path d="M0 -17H40 M0 -8H30 M0 1H36 M-41 21H33" stroke="#d6e9ef" strokeOpacity=".65" strokeWidth="3"/>
    </g>})}
    <g opacity={enter(1.25)} transform={`translate(450 305) scale(${.8+.2*enter(1.25)})`}><rect x="-106" y="-68" width="212" height="136" rx="15" fill="#f3f8fa" stroke="#7bded1" strokeWidth="3"/>{icon(coreIcon,0,-8,78,1.25)}<text y="50" textAnchor="middle" fill="var(--part-color,#173a49)" fontSize="20" {...part('text-0','中心说明')}>{text(0)}</text></g>
   </g>}
   {scene==='reforbit'&&<g {...part('orbit','环绕画面组')}>
    <ellipse cx="450" cy="300" rx="320" ry="130" fill="none" stroke="#9bd9e7" strokeOpacity=".25" strokeDasharray="3 10"/>
    {Array.from({length:12},(_,i)=>{const a=i*Math.PI/6+t*.15*m,z=Math.sin(a),x=450+Math.cos(a)*315,y=300+z*105,p=enter(i*.05);return {i,x,y,z,p}}).sort((a,b)=>a.z-b.z).map(({i,x,y,z,p})=><g key={i} opacity={p*(.55+.45*(z+1)/2)} transform={`translate(${x} ${y+(1-p)*60*m}) scale(${.55+(z+1)*.22}) rotate(${Math.cos(t*.7+i)*3*m})`}>
     <rect x="-52" y="-40" width="104" height="80" rx="10" fill="#f3f8fa" stroke={colorIcons[i%17].color} strokeWidth="2"/>{icon((['document','picture','video','idea'] as const)[i%4],0,-2,58,0,`orbit-${i}`)}
    </g>)}
    <g {...part('core','中心聚焦')} opacity={enter(.25)}><circle cx="450" cy="298" r="76" fill="#102e39" stroke="#8fdfd5" strokeWidth="2"/>{icon(coreIcon,450,298,112,.2)}</g>
   </g>}
   {scene==='refmanual'&&<g {...part('manual','执行手册')} opacity={enter(.1)} transform={`translate(${(1-enter(.1))*50*m} 0)`}>
    <rect x="185" y="112" width="530" height="365" rx="20" fill="#f4f8f9" stroke="#bdd5de"/>
    <path d="M220 155H680" stroke="#c7d7df" strokeWidth="2"/>{icon('document',244,150,54,.1)}
    {items.map((item,i)=>{const p=enter(.35+i*.43);return <g key={i} {...part(`row-${i}`,`执行步骤 ${i+1}`)} opacity={enter(.2+i*.16)}>
     <rect x="216" y={184+i*62} width="467" height="51" rx="9" fill={i===Math.min(items.length-1,Math.floor(Math.max(0,t-.35)/.43))?'#dff4eb':'#e9eff1'}/>
     <rect x="235" y={199+i*62} width="21" height="21" rx="6" fill={p>.95?'#39ac8f':'#d6e1e6'}/><path d={`M240 ${209+i*62}L245 ${214+i*62}L252 ${204+i*62}`} fill="none" stroke="white" strokeWidth="2.8" pathLength="1" strokeDasharray={`${p} 1`}/>
     <text x="275" y={218+i*62} fill="var(--part-color,#1e4050)" fontSize="24" {...part(`text-${i}`,`步骤文字 ${i+1}`)}>{item}</text>
     <path d={`M275 ${227+i*62}H${275+340*p}`} stroke="#49b69b" strokeWidth="2" opacity=".5"/>
    </g>})}
   </g>}
   {scene==='refhandoff'&&<g {...part('handoff','三路汇入')}>
    {[0,1,2].map(i=><g key={i}>{connector(`M235 ${176+i*123}C420 ${176+i*123} 450 298 626 298`,.3+i*.2)}{node(i,200,176+i*123,(['text','idea','file'] as const)[i])}<circle cx={235+390*clamp((t-.35-i*.2)/1.1)} cy={176+i*123+(298-176-i*123)*clamp((t-.35-i*.2)/1.1)} r="5" fill="#befbed" opacity={enter(.35+i*.2)}/></g>)}
    {node(3,696,298,'generatevideo')}
   </g>}
   {scene==='refpipeline'&&<g {...part('pipeline','学习提炼路径')}>
    {connector('M125 290H775',.22)}
    {items.map((_,i)=>node(i,125+i*650/Math.max(1,items.length-1),290,(['file','idea','document','video'] as const)[i]))}
    <circle cx={125+650*clamp((t-.2)/2)} cy="290" r="6" fill="#bffff1"/>
   </g>}
   {scene==='refmultitrack'&&<g {...part('timeline','可视剪辑轨道')} opacity={enter(.12)}>
    <rect x="70" y="133" width="760" height="330" rx="17" fill="#0c2833" stroke="#647f8a" strokeOpacity=".6"/>
    {Array.from({length:15},(_,i)=><g key={i}><path d={`M${170+i*43} 161V446`} stroke="#acd1dd" strokeOpacity=".09"/><path d={`M${170+i*43} 160V169`} stroke="#acd1dd" strokeOpacity=".6"/></g>)}
    {items.map((item,i)=>{
     const delay=trackTimes?.[i]
     if(delay!==undefined&&t<delay)return null
     const clipEnter=(j:number)=>delay===undefined?enter(.18+i*.15+j*.12):ease((t-delay-j*.07)/.25)
     return <g key={i} {...part(`row-${i}`,`剪辑轨道 ${i+1}`)} data-track-start={delay} opacity={delay===undefined?1:ease((t-delay)/.18)}><text x="91" y={214+i*63} fill="var(--part-color,#d2e4ea)" fontSize={trackTimes?42:21} {...part(`text-${i}`,`轨道名称 ${i+1}`)}>{item}</text>{[0,1,2,3].map(j=><g key={j} opacity={delay===undefined?enter(.15+i*.15+j*.1):clipEnter(j)}><rect x={(trackTimes?270:179)+j*(trackTimes?127:151)+(i%2)*22} y={186+i*63} width={((trackTimes?110:130)-j*6)*clipEnter(j)} height="43" rx="6" fill={['#577fed','#9a78de','#4fbaab','#ddab65'][i]}/>{i===3?<path d={`M${185+j*151} ${210+i*63}q15 -13 30 0t30 0t30 0`} stroke="white" strokeOpacity=".45" fill="none"/>:null}</g>)}</g>
    })}
    <g transform={`translate(${172+625*clamp((t-.2)/3)} 0)`}><path d="M0 173V447" stroke="#f6fbff" strokeWidth="2"/><path d="M-6 162H6V170L0 176L-6 170Z" fill="#f6fbff"/></g>
   </g>}
   {scene==='refstairs'&&<g {...part('stairs','阶梯路径')}>
    {connector('M100 435H270V352H440V269H610V186H780',.12)}
    {items.map((_,i)=><g key={i} opacity={enter(.2+i*.35)}>{icon((['file','storyboard','animate','render'] as const)[i],170+i*170,390-i*83,62,.2+i*.35,`step-${i}`)}{label(i,170+i*170,478-i*83,23)}<circle cx={170+i*170} cy={435-i*83} r="4" fill="#9df0dd"/></g>)}
   </g>}
   {scene==='reftimer'&&<g {...part('timer','环形时间')} opacity={enter(.1)}>
    <circle cx="450" cy="290" r="153" fill="#102f3c" stroke="#7caab6" strokeOpacity=".25"/>
    {Array.from({length:48},(_,i)=>{const a=i*Math.PI/24,x=Math.cos(a),y=Math.sin(a);return <path key={i} d={`M${450+x*169} ${290+y*169}L${450+x*(i%4===0?183:176)} ${290+y*(i%4===0?183:176)}`} stroke={i<48*clamp(t/3)?'#96f1d7':'#66808a'} strokeWidth={i%4===0?3:1.2}/>})}
    <circle cx="450" cy="290" r="152" fill="none" stroke="#8de8d3" strokeWidth="4" pathLength="1" strokeDasharray={`${clamp(t/3)} 1`} transform="rotate(-90 450 290)"/>
    <text x="450" y="314" textAnchor="middle" fill="var(--part-color,#f8feff)" fontSize="64" fontWeight="700" {...part('value','时间原文')}>{t>=1.6?content.value:content.value.replace(/\d+(\.\d+)?/,s=>String(Math.round(Number(s)*ease(t/1.6))))}</text>
   </g>}
   {scene==='reftextvideo'&&<g {...part('transform','文稿转影像')}>
    {connector('M255 285H386M514 285H645',.35)}{node(0,190,285,'document')}{node(1,450,285,'picture')}{node(2,710,285,'render')}
    {Array.from({length:6},(_,i)=>{const p=clamp((t-.35-i*.08)/1.1);return <rect key={i} x={240+420*p} y={264+Math.sin(p*Math.PI)*(-65+i*24)} width="9" height="4" rx="2" fill={['#7493ef','#38bdd9','#a97ae7'][i%3]} opacity={Math.sin(p*Math.PI)}/>})}
   </g>}
   {scene==='refskillhub'&&<g {...part('workflow','四步创作')}>
    {connector('M270 220H630C710 220 710 305 630 305H270C195 305 195 390 270 390H630',.3)}
    {items.map((_,i)=>{const x=i%2?630:270,y=i<2?220:390;return <g key={i} opacity={enter(.12+i*.2)} {...part(`row-${i}`,`创作步骤 ${i+1}`)}>
     <rect x={x-151} y={y-56} width="302" height="112" rx="19" fill="#f4f8fa" stroke={colorIcons[5+i].color} strokeWidth="1.5"/>{icon((['storyboard','picture','animate','render'] as const)[i],x-94,y,70,.12+i*.2,`work-${i}`)}
     <text x={x-40} y={y+9} fill="var(--part-color,#254153)" fontSize="25" fontWeight="650" {...part(`text-${i}`,`创作文字 ${i+1}`)}>{text(i)}</text><path d={`M${x-37} ${y+29}H${x-37+154*enter(.3+i*.45)}`} stroke={colorIcons[5+i].color} strokeWidth="3"/>
    </g>})}
   </g>}
  </svg>
  {content.note&&<footer {...part('note','补充说明')}>{content.note}</footer>}
 </section></div>
}

export function ColorThumbnail({scene}:{scene:ColorScene}){
 const kind=isColorIcon(scene)?scene.slice(6) as ColorIconId:({refmosaic:'picture',reforbit:'hyperframes',refmanual:'document',refhandoff:'arrow',refpipeline:'idea',refmultitrack:'editvideo',refstairs:'animate',reftimer:'render',reftextvideo:'video',refskillhub:'storyboard'} as const)[scene]
 return <div className="thumb thumb--color"><ColorIcon kind={kind}/>{!isColorIcon(scene)&&<span>MG</span>}</div>
}

/** Isolated library preview: never changes a draft, its playhead or its audio. */
export function ColorLibraryPreview({scene,close}:{scene:ColorScene;close:()=>void}){
 const [time,setTime]=useState(0),[playing,setPlaying]=useState(true),clock=useRef(0)
 useEffect(()=>{if(!playing)return;let frame=0,last=performance.now();const tick=(now:number)=>{clock.current=(clock.current+(now-last)/1000)%6;last=now;setTime(clock.current);frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[playing])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[close])
 return <div className="color-preview-dialog" role="dialog" aria-modal="true" aria-label="彩色动效独立预览"><header><b>{colorCatalog.find(c=>c.id===scene)?.name}</b><button type="button" onClick={close}>关闭预览</button></header><div className="color-preview-canvas"><ColorMotionCard scene={scene} content={colorDefault(scene)} elapsed={time} duration={6} portrait={false}/></div><label>逐帧预览 {time.toFixed(2)} 秒<input aria-label="动效独立预览进度" type="range" min="0" max="6" step={1/60} value={time} onChange={e=>{setPlaying(false);clock.current=Number(e.target.value);setTime(clock.current)}}/></label><div><button type="button" onClick={()=>setPlaying(p=>!p)}>{playing?'暂停预览':'播放预览'}</button> <button type="button" onClick={()=>{clock.current=0;setTime(0);setPlaying(true)}}>重播</button> {isColorIcon(scene)&&<a href={svgDataUri(iconBadgeSvg(colorIcons.find(i=>i.id===scene.slice(6))?.label??'图标',colorIcons.find(i=>i.id===scene.slice(6))?.color??'#5577D9'))} download={`${scene.slice(6)}.svg`}>下载独立 SVG</a>}</div><small>透明底组件 · 这里的底色仅供查看 · 未加入当前视频</small></div>
}
