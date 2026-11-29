import {useId} from 'react'
import {showcaseSettings,circleState,rankState,type AiShowcaseOptions} from './aiSuiteMotion'
import {smooth,unit} from './phoneUniverseMotion'
import {softwarePlaceholder} from './placeholderMedia'

export const softwareAsset=(name:string)=>softwarePlaceholder(name)
const mix=(a:number,b:number,p:number)=>a+(b-a)*p
function TapHand(){return <svg viewBox="0 0 120 160" width="100%" height="100%" fill="#f1d0b6" stroke="#a7745b" strokeWidth="2.6" strokeLinejoin="round"><path d="M35 150L23 111Q12 95 19 87Q25 81 34 91L43 104V21Q43 8 53 8Q63 8 63 21V76Q73 63 82 75Q94 67 101 83Q113 79 116 96V124L104 152Z"/><path d="M63 76V103M82 77V108M101 86V111" fill="none"/><path d="M40 152H104L110 160H42Z" fill="#304260" stroke="#263449"/></svg>}
export function AiCircleFocusScene({time,options}:{time:number;options:AiShowcaseOptions}){
 const o=showcaseSettings(options),s=circleState(time,o.actionAt),dark=o.background==='dark'
 const names=[o.selected,...o.order.filter(n=>n!==o.selected)].slice(0,o.visibleCount??12)
 const endAngle=Math.PI/2,rotation=(s.turn-1)*Math.PI*1.5
 const cards=names.map((name,i)=>{const a=i*2*Math.PI/names.length+endAngle+rotation,selected=i===0,depth=Math.sin(a);return {name,i,selected,x:mix(Math.cos(a)*358,0,selected?s.focus:0),y:mix(Math.sin(a)*358,0,selected?s.focus:0),scale:selected?mix(1,2.65,s.focus):1-s.focus*.16,opacity:selected?1:1-smooth(time,o.actionAt+.7,o.actionAt+2),depth}}).sort((a,b)=>(a.selected&&s.focus>0?10:a.depth)-(b.selected&&s.focus>0?10:b.depth))
 const selected=cards.find(c=>c.selected)!,tx=960+selected.x,ty=525+selected.y
 return <div data-ai-circle data-phase={s.focus===1?'focused':s.focus>0?'focusing':s.tap>.1?'tap':'orbit'} style={{position:'absolute',inset:0,overflow:'hidden',background:o.background==='transparent'?'transparent':dark?'radial-gradient(ellipse at 50% 42%,#243450,#10192b 53%,#080e1a)':'radial-gradient(ellipse at 50% 44%,#fff,#e6edfc)',fontFamily:'"Helvetica Neue","PingFang SC",sans-serif'}}>
  <svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:(1-s.focus)*.6}}><circle cx="960" cy="525" r="358" fill="none" stroke={dark?'#91b1ed':'#748cd0'} strokeWidth="1.5" strokeDasharray="3 11"/><circle cx="960" cy="525" r="293" fill="none" stroke={dark?'#91b1ed':'#748cd0'} strokeWidth=".7" opacity=".25"/></svg>
  {cards.map(c=><div key={c.name} data-software={c.name} data-selected={c.selected} style={{position:'absolute',left:960+c.x-62,top:525+c.y-62,width:124,height:124,opacity:c.opacity,transform:`scale(${c.scale*(1-s.tap*.065*(c.selected?1:0))})`,zIndex:c.selected&&s.focus>0?30:Math.round(c.depth*5+10)}}>
   <div style={{position:'absolute',inset:0,borderRadius:'50%',background:'linear-gradient(145deg,#fff,#e5eafa)',border:dark?'2px solid #d6e3ffdd':'2px solid white',boxShadow:c.selected&&s.focus>0?`0 20px 70px ${dark?'#010715aa':'#5d7ac938'},0 0 0 ${s.focus*5}px #8aaeff30`:'0 10px 25px #030c243b',display:'grid',placeItems:'center',overflow:'hidden'}}><img src={softwareAsset(c.name)} alt={c.name} style={{width:'65%',height:'65%',objectFit:'contain',borderRadius:'50%'}}/></div>
   {o.labels&&<div style={{position:'absolute',top:137,left:-42,width:208,textAlign:'center',fontSize:19,color:dark?'#e0e9ff':'#283c65',fontWeight:500,opacity:c.selected?mix(.8,1,s.focus):.8}}>{c.name}</div>}
  </div>)}
  <div style={{position:'absolute',left:tx-90,top:ty-90,width:180,height:180,borderRadius:'50%',border:'3px solid #a8c9ff',opacity:s.tap,scale:1+s.tap*.55,zIndex:40,boxSizing:'border-box'}}/>
  <div data-tap-hand style={{position:'absolute',left:tx+mix(170,-45,s.hand),top:ty+mix(200,-4,s.hand)+s.tap*9,width:115,height:153,opacity:s.hand,transform:'rotate(-18deg)',transformOrigin:'50% 10%',filter:'drop-shadow(0 8px 12px #0004)',zIndex:50}}><TapHand/></div>
 </div>
}

export function AiRankPyramidScene({time,options}:{time:number;options:AiShowcaseOptions}){
 const o=showcaseSettings(options),id=useId().replace(/:/g,''),rise=rankState(time,o.actionAt),dark=o.background==='dark'
 // Fifteen editable slots: 1 + 2 + 3 + 4 + 5. The selected app swaps from bottom to apex.
 const ranked=o.order.filter(n=>n!==o.selected),slots=[...ranked.slice(0,10),o.selected,...ranked.slice(10)]
 const positions=Array.from({length:5},(_,tier)=>Array.from({length:tier+1},(_,j)=>({tier,x:960+(j-tier/2)*153,y:234+tier*153}))).flat()
 const bottom=positions[10],apex=positions[0],colors=['#bca4f4','#b0cef5','#8dbdf2','#70a5ee','#6589e4']
 const glow=Math.sin(unit((time-o.actionAt-1.8)/1.5)*Math.PI)
 return <svg data-ai-pyramid data-rise={rise.toFixed(4)} viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0,overflow:'hidden',fontFamily:'"Helvetica Neue","PingFang SC",sans-serif'}}>
  <defs>
   <radialGradient id={id+'bg'}><stop stopColor={dark?'#253a60':'#fbfdff'}/><stop offset="1" stopColor={dark?'#080f21':'#e0ecff'}/></radialGradient>
   <filter id={id+'shadow'} x="-40%" y="-40%" width="180%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
   <filter id={id+'smallshadow'} x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#203967" floodOpacity=".24"/></filter>
   {colors.map((c,i)=><linearGradient key={i} id={id+'face'+i} x1="0" y1="0" x2=".9" y2="1"><stop stopColor={i===0?'#e4d6ff':'#d9eeff'}/><stop offset=".36" stopColor={c}/><stop offset="1" stopColor={i===0?'#a78ce9':c}/></linearGradient>)}
   <linearGradient id={id+'side'} x2="1" y2=".3"><stop stopColor="#84aff9"/><stop offset="1" stopColor="#5774d7"/></linearGradient>
  </defs>
  {o.background!=='transparent'&&<rect width="1920" height="1080" fill={`url(#${id}bg)`}/>}
  <ellipse cx="1002" cy="1000" rx="576" ry="35" fill="#2b4eaa" opacity=".22" filter={`url(#${id}shadow)`}/>
  <g transform={`translate(0 ${Math.sin(time*.45)*3})`}>
   {[4,3,2,1,0].map(tier=>{
    const y=162+tier*153,h=139,half=132+tier*105,w=half+39,dx=85,dy=-43
    return <g key={tier} data-rank-tier={tier+1}>
     <path d={`M${960-half} ${y}L${960-half+dx} ${y+dy}H${960+half+dx}L${960+half} ${y}Z`} fill={tier===0?'#e9e0ff':'#c6dfff'} stroke="#e9f3ff" strokeWidth="2"/>
     <path d={`M${960+half} ${y}L${960+half+dx} ${y+dy}L${960+w+dx} ${y+h+dy}L${960+w} ${y+h}Z`} fill={`url(#${id}side)`} stroke="#91b1f1" strokeWidth="2"/>
     <path d={`M${960-half} ${y}H${960+half}L${960+w} ${y+h}Q${960+w} ${y+h+6} ${960+w-8} ${y+h+7}H${960-w+8}Q${960-w-3} ${y+h+7} ${960-w} ${y+h}Z`} fill={`url(#${id}face${tier})`} stroke={tier===0?'#d5c4ff':'#b2d3ff'} strokeWidth="2"/>
     <path d={`M${960-half+5} ${y+3}H${960+half-3}`} stroke="#f6fbff" strokeWidth="3" strokeOpacity=".6"/>
    </g>
   })}
   {slots.map((name,i)=>{
    const p=positions[i],moving=name===o.selected,displaced=i===0
    let x=p.x,y=p.y,scale=1
    if(moving){x=mix(bottom.x,apex.x,rise)-Math.sin(rise*Math.PI)*470;y=mix(bottom.y,apex.y,rise)-Math.sin(rise*Math.PI)*65;scale=1+Math.sin(rise*Math.PI)*.28}
    if(displaced){x=mix(apex.x,bottom.x,rise)+Math.sin(rise*Math.PI)*440;y=mix(apex.y,bottom.y,rise);scale=1-Math.sin(rise*Math.PI)*.12}
    return <g key={name} data-ranked-software={name} data-tier={moving?(rise===1?1:5):displaced?(rise===1?5:1):p.tier+1} transform={`translate(${x} ${y}) scale(${scale})`} filter={`url(#${id}smallshadow)`}>
     {moving&&<rect x={-48-glow*10} y={-48-glow*10} width={96+glow*20} height={96+glow*20} rx="27" fill="none" stroke="#fff" strokeWidth="3" opacity={Math.max(glow,.14+Math.sin(rise*Math.PI)*.7)}/>}
     <rect x="-44" y="-44" width="88" height="88" rx="20" fill="#fff"/>
     <image href={softwareAsset(name)} x="-33" y="-33" width="66" height="66" preserveAspectRatio="xMidYMid meet"/>
     {o.labels&&<text y="67" textAnchor="middle" fill="#152447" fontSize={name.length>12?16:20} fontWeight="500" filter="none">{name==='Google Gemini'?'Gemini':name==='GitHub Copilot'?'Copilot':name}</text>}
    </g>
   }).sort((a,b)=>(a?.key===o.selected?1:0)-(b?.key===o.selected?1:0))}
  </g>
 </svg>
}
