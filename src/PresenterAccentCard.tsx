import type {ScriptContent} from './arrangement'
import {fieldNotesPalette as P} from './fieldNotesPalette'
const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
const smooth=(n:number)=>{const p=Math.max(0,Math.min(1,n));return p*p*(3-2*p)}
/** Lower-third objects for presenter-led edits. Never paints a full-screen background. */
export function PresenterAccentCard({content,elapsed,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const mode=content.value,metric=mode==='metric-one'||mode==='metric-two',cost=mode==='cost'
 const t=Math.max(0,elapsed),p=smooth(t/.4),exit=mode==='outro'?1:smooth((duration-t)/.2),y=metric?710:cost?1020:1190
 const copy=content.title.split('|'),tx=(x:number,yy:number,s:string,size=48,color=P.ink,anchor:'start'|'middle'='start')=><text x={x} y={yy} fill={color} fontSize={size} fontWeight="750" textAnchor={anchor}>{s}</text>
 const values=content.items[0]?.split('|')??[],number=Number.parseFloat(values[1]??'')
 const cup=<g transform="translate(150 134)"><path d="M-58-55H58L45 55Q0 80-45 55Z" fill={P.white} stroke={P.blue} strokeWidth="6"/><ellipse cy="-55" rx="58" ry="14" fill={P.paper} stroke={P.blue} strokeWidth="6"/><path d="M58-30C118-32 112 58 50 40" stroke={P.blue} strokeWidth="12" fill="none"/></g>
 const icon=mode==='cup-fixed'||mode==='variables'?cup:mode==='short-tasks'?<g><path d="M68 66H220V240H68Z" fill={P.sand}/><path d={`M58 ${115+p*30}H210V${220+p*30}H58Z`} fill={P.white} stroke={P.blue} strokeWidth="5"/><path d={`M110 ${160+p*30}H160`} stroke={P.ink} strokeWidth="7"/></g>:mode==='data'?<g><circle cx="92" cy="112" r="28" fill={P.sand}/><path d="M50 222V170Q92 130 134 170V222" fill={P.blue}/><rect x="184" y="91" width="77" height="70" rx="27" fill={P.ink}/><path d="M167 222V181H277V222" fill={P.sage}/><path d={`M130 141H${130+p*64}`} stroke={P.blue} strokeWidth="6"/><circle cx={137+((t*.35)%1)*43} cy="141" r="6" fill={P.sand}/></g>:<g><circle cx="150" cy="150" r="90" fill={P.sage}/>{tx(150,185,mode==='identity'?'✓':'？',102,P.ink,'middle')}<circle cx="150" cy="150" r="104" fill="none" stroke={P.blue} strokeWidth="2.5" strokeDasharray="6 12" transform={`rotate(${t*8} 150 150)`}/></g>
 return <svg className="field-notes-motion field-notes-motion--minimal" viewBox="0 0 1080 1920" width="100%" height="100%" data-presenter-accent={mode} style={{display:'block',fontFamily:'PingFang SC, sans-serif'}}>
  <g opacity={p*exit} transform={`translate(0 ${y+(1-p)*18})`}>
   <g {...part('panel','人物辅助动效')}>
    {mode==='outro'?<path d="M50 0H1030V300H810L750 353V300H50Z" fill={P.paper}/>:<path d={`M50 0H${metric?935:980}L1030 50V${metric?390:320}H50Z`} fill={P.paper} fillOpacity=".97"/>}
    {metric?<>
     <g {...part('title','指标名称')}>{tx(85,72,values[0]??copy.join(' '),38,P.muted)}</g>
     <g {...part('number-0','成功率')}>{tx(85,235,Number.isFinite(number)?`${(number*smooth((t-.08)/.55)).toFixed(1)}%`:'—',128,mode==='metric-two'?P.sage:P.blue)}</g>
     {tx(85,310,values[2]??'',34,P.muted)}<path d="M85 345H980" stroke={P.line} strokeWidth="8"/><path d={`M85 345H${85+895*Math.max(0,Math.min(100,number||0))/100*smooth((t-.08)/.55)}`} stroke={P.blue} strokeWidth="9"/>
    </>:cost?<>
     {tx(85,70,'真機遙操作數據 · 行業參考',34,P.muted)}
     <g {...part('value','成本区间')}>{tx(85,197,`${values[0]??'—'} ${values[1]??''}`,92,P.ink)}</g>
     {tx(85,277,values[2]??'',38,P.muted)}<path d="M870 35V285" stroke={P.sand} strokeDasharray="7 10" strokeWidth="3"/>
    </>:mode==='digital'||mode==='tasks'?<>
     {content.items.slice(0,3).map((s,i)=><g key={i} {...part(`row-${i}`,`要点 ${i+1}`)} opacity={smooth((t-.12-i*.12)/.35)} transform={`translate(${110+i*325} 45) rotate(${[-4,3,-2][i]})`}><path d="M0 0H190L230 40V230H0Z" fill={[P.sage,P.sand,P.blue][i]}/><path d="M190 0V40H230" fill={P.white}/><path d="M30 65H120M30 95H166" stroke={P.ink} strokeWidth="5" opacity=".35"/>{tx(115,170,s,Math.min(43,190/Math.max(1,s.length)),P.ink,'middle')}</g>)}
    </>:<>
     <g {...part('graphic','辅助物件')}>{icon}</g>
     <g {...part('title','辅助标题')}>{copy.slice(0,2).map((s,i)=><g key={i}>{tx(280,mode==='identity'?115+i*78:112+i*76,s,Math.min(53,710/Math.max(1,s.length)))}</g>)}</g>
     {content.items.length>0&&<g {...part('text-0','补充要点')}>{tx(280,273,content.items.join(' · '),Math.min(33,690/Math.max(1,content.items.join(' · ').length)),P.muted)}</g>}
    </>}
   </g>
  </g>
 </svg>
}
