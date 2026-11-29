import {useId} from 'react'
import {colorIcons,colorEase as ease,colorClamp as clamp,type ColorIconId} from './colorMotions'

/** Self-drawn vector geometry for every semantic icon; no external brand assets. */
export function ColorIcon({kind,time=2,motion=1}:{kind:ColorIconId;time?:number;motion?:number}){
 const uid=useId().replaceAll(':',''),meta=colorIcons.find(i=>i.id===kind)!,t=Math.max(0,time),p=ease((t-.12)/.7),w='#fffdf9'
 const line={fill:'none',stroke:w,strokeWidth:4.4,strokeLinecap:'round' as const,strokeLinejoin:'round' as const}
 const spark=(x:number,y:number,k=1)=><path d={`M${x} ${y-7*k}Q${x} ${y} ${x+7*k} ${y}Q${x} ${y} ${x} ${y+7*k}Q${x} ${y} ${x-7*k} ${y}Q${x} ${y} ${x} ${y-7*k}`} fill={w}/>
 return <svg viewBox="0 0 100 100" className="colored-icon-vector" aria-label={meta.label} role="img">
 <defs><linearGradient id={`${uid}-tile`} x1="0" y1="0" x2=".8" y2="1"><stop stopColor={meta.color}/><stop offset="1" stopColor={meta.color}/></linearGradient><linearGradient id={`${uid}-shine`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="white" stopOpacity=".4"/><stop offset=".5" stopColor="white" stopOpacity=".03"/><stop offset="1" stopColor="#102030" stopOpacity=".16"/></linearGradient></defs>
 <rect x="5" y="7" width="90" height="89" rx="24" fill="#102433" opacity=".12"/>
 <rect x="5" y="3" width="90" height="90" rx="24" fill={`url(#${uid}-tile)`}/><rect x="7" y="5" width="86" height="86" rx="22" fill={`url(#${uid}-shine)`} stroke="#fff" strokeOpacity=".42" strokeWidth="1.2"/>
 <path d="M20 27Q20 15 34 15H66" {...line} strokeOpacity=".3" strokeWidth="2"/>
 {kind==='hyperframes'&&<g {...line}><rect x="22" y="25" width="56" height="43" rx="6"/><path d="M29 33H39M29 42H39M61 33H71M61 42H71" strokeWidth="2.5"/><path d="M42 37L61 47L42 57Z" fill={w} strokeWidth="2"/><path d={`M27 ${72-8*p}H73`} strokeWidth="3"/><path d="M35 82H65" strokeOpacity=".45" strokeWidth="2.5"/></g>}
 {(kind==='document'||kind==='file'||kind==='text')&&<g {...line}>
  {kind==='file'?<><path d="M23 36V27H43L51 35H77V73H23Z" fill="#fff" fillOpacity=".18"/><path d={`M23 73L${27+5*p} 43H80L77 73Z`} fill={w} fillOpacity=".22"/></>:<path d="M29 23H60L73 36V76H29Z M60 23V36H73"/>}
  {[0,1,2].map(i=><path key={i} d={`M38 ${45+i*10}H${38+(i===2?15:24)*ease((t-.18-i*.13)/.35)}`} strokeWidth="3.5"/>)}</g>}
 {kind==='storyboard'&&<g {...line}><circle cx="32" cy="65" r="9"/><circle cx="68" cy="65" r="9"/><g transform={`rotate(${Math.sin(t*3)*7*motion} 50 47)`}><path d="M38 58L65 26"/></g><g transform={`rotate(${-Math.sin(t*3)*7*motion} 50 47)`}><path d="M62 58L35 26"/></g><circle cx="50" cy="46" r="2" fill={w}/></g>}
 {kind==='picture'&&<g {...line}><rect x="23" y="25" width="55" height="48" rx="5"/><circle cx="62" cy="39" r="5" fill={w}/><path d={`M27 65L43 ${53-6*p}L57 63L66 54L75 65`}/><path d={`M26 ${27+43*((t*.22)%1)}H75`} strokeWidth="1" strokeOpacity=".5"/></g>}
 {(kind==='video'||kind==='render'||kind==='generatevideo')&&<g {...line}>
  <rect x="22" y="27" width="56" height="44" rx="5"/><path d="M44 37L63 49L44 61Z" fill={w} strokeWidth="2"/>
  {kind==='render'&&<>{[31,42,54,66].map(y=><g key={y}><path d={`M27 ${y}H30 M70 ${y}H73`} strokeWidth="3"/></g>)}<path d="M31 80H69" strokeOpacity=".4"/><path d={`M31 80H${31+38*clamp(t/2.2)}`} strokeWidth="3"/></>}
  {kind==='generatevideo'&&<g opacity={.6+.4*Math.sin(t*2)**2}>{spark(76,24,1.1)}{spark(25,74,.7)}</g>}
 </g>}
 {kind==='animate'&&<g {...line}><path d="M50 28L73 49L50 70Z" fill={w} fillOpacity=".15"/>{[0,1,2].map(i=><path key={i} d={`M${24-((t*16+i*8)%10)*motion} ${34+i*15}H${42-((t*16+i*8)%10)*motion}`} strokeWidth="3.5"/>)}</g>}
 {kind==='html'&&<g {...line}><rect x="22" y="24" width="56" height="51" rx="5"/><path d="M24 36H76" strokeWidth="2.5"/><circle cx="31" cy="30" r="1"/><circle cx="38" cy="30" r="1"/><path d="M42 46L33 54L42 62 M58 46L67 54L58 62"/><path d="M53 44L47 65" strokeWidth="2.5" strokeOpacity={.4+.6*Math.sin(t*3)**2}/></g>}
 {kind==='javascript'&&<g {...line}><path d="M35 29H28V70H35 M65 29H72V70H65 M43 40L35 50L43 60 M57 40L65 50L57 60"/><path d="M53 35L47 65" strokeWidth="3" strokeOpacity={.4+.6*Math.sin(t*3)**2}/></g>}
 {kind==='css'&&<g {...line} transform={`rotate(${Math.sin(t)*4*motion} 50 50)`}><path d="M73 59C89 32 64 17 44 24C20 30 18 59 34 72C47 84 57 69 50 63C46 56 61 64 73 59Z"/>{[[37,39,'#ffd87c'],[51,32,'#ff9da7'],[67,39,'#b8efd0'],[33,54,'#c9c0ff']].map(([x,y,c],i)=><circle key={i} cx={x} cy={y} r="4" stroke="none" fill={c as string}/>)}</g>}
 {kind==='editvideo'&&<g {...line}><rect x="21" y="26" width="58" height="48" rx="5"/><path d="M23 39H77 M23 58H77" strokeWidth="2"/><path d="M28 46H44V52H28Z M52 46H71V52H52Z M31 63H62V68H31Z" fill={w} fillOpacity=".35" strokeWidth="1.5"/><path d={`M${29+(t*15)%42} 35V72`} strokeWidth="2.3"/></g>}
 {kind==='idea'&&<g {...line}><path d="M40 64C40 56 31 53 31 42A19 19 0 0 1 69 42C69 53 60 56 60 64 M40 65H60 M41 73H59 M46 80H54"/><path d="M50 63V47M44 43L50 48L56 43" strokeWidth="2.6"/>{[0,1,2,3,4].map(i=>{const a=(i*45+180)*Math.PI/180;return <path key={i} d={`M${50+29*Math.cos(a)} ${42+29*Math.sin(a)}L${50+36*Math.cos(a)} ${42+36*Math.sin(a)}`} opacity={.4+.6*ease((t-.2-i*.1)/.3)} strokeWidth="3"/>})}</g>}
 {kind==='arrow'&&<g {...line}><path d="M23 50H75M58 32L76 50L58 68" strokeWidth="6"/><circle cx={25+(t*30)%47} cy="50" r="3" fill="#fff" stroke="none"/></g>}
 </svg>
}
