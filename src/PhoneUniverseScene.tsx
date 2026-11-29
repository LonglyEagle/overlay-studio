import {useId,type CSSProperties} from 'react'
import {phoneState,smooth,unit,type PhoneUniverseOptions} from './phoneUniverseMotion'
const PI=Math.PI
const names=['无线网络','蓝牙','屏幕录制','手电筒','相机','扫码','亮度']
const iconColors=['#4195ff','#547bff','#f16d79','#f4c86b','#dfe7f2','#90d8c7','#f6c66b']

export function SystemIcon({kind,color='white'}:{kind:number;color?:string}){
 return <svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {kind===0&&<><path d="M8 24Q32 4 56 24M17 34Q32 21 47 34M26 44Q32 38 38 44"/><circle cx="32" cy="52" r="3" fill={color} stroke="none"/></>}
  {kind===1&&<path d="M22 18L44 42L32 54V10L44 22L22 46"/>}
  {kind===2&&<><circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="13" fill={color} stroke="none"/></>}
  {kind===3&&<><path d="M19 9H45L41 27L37 32V54H27V32L23 27Z"/><path d="M24 19H40M28 41H36"/></>}
  {kind===4&&<><path d="M9 21H20L25 14H39L44 21H55V51H9Z"/><circle cx="32" cy="35" r="11"/><circle cx="48" cy="27" r="2" fill={color}/></>}
  {kind===5&&<><path d="M9 23V10H23M41 10H55V23M55 41V54H41M23 54H9V41M20 20H27V27H20ZM38 20H45V27H38ZM20 38H27V45H20ZM38 38H45V45H38Z"/><path d="M11 32H53" stroke="#a8efff"/></>}
  {kind===6&&<><circle cx="32" cy="32" r="12" fill={color} stroke="none"/>{Array.from({length:8},(_,i)=><path key={i} d="M32 4V10" transform={`rotate(${i*45} 32 32)`}/>)}</>}
  {kind===7&&<g stroke="none">{['#f48f84','#f3c568','#e3d46f','#8ecb98','#74bcce','#8a9ed8','#bb99cc','#e69bc4'].map((c,i)=><ellipse key={i} cx="32" cy="19" rx="10" ry="16" fill={c} fillOpacity=".88" transform={`rotate(${i*45} 32 32)`}/>)}</g>}
 </svg>
}

/** Original vector artworks; no stock photos or unverified people. */
function GalleryArt({index}:{index:number}){
 const uid=useId().replace(/:/g,''),kind=index%6
 const palettes=[['#bfd6e7','#526d8a','#e8c998'],['#e3c4ae','#876e82','#f8ddb3'],['#b5cdbd','#3e6860','#f3e5bb'],['#d4c9d8','#6b728e','#e9a89e'],['#bad0d8','#456c7d','#e3c4a1'],['#e4c7b2','#646f7e','#f7dca7']]
 const [sky,ink,sun]=palettes[kind]
 return <svg viewBox="0 0 240 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-label={kind===3?'原创人物画卡':'原创风景画卡'}>
  <defs><linearGradient id={uid+'-sky'} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor="#f1e6d3"/></linearGradient><pattern id={uid+'-grain'} width="5" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r=".55" fill="#fff" opacity=".23"/><circle cx="4" cy="5" r=".5" fill={ink} opacity=".13"/></pattern></defs>
  <rect width="240" height="300" fill={`url(#${uid}-sky)`}/><circle cx={kind===2?60:175} cy="67" r="31" fill={sun}/>
  {kind===3?<><path d="M35 300Q43 190 119 192Q199 190 215 300Z" fill="#687b88"/><path d="M102 162H139V215Q117 226 99 211Z" fill="#d8ae96"/><ellipse cx="119" cy="125" rx="53" ry="68" fill="#e6bfaa"/><path d="M64 141Q34 48 119 42Q204 44 176 159L158 140Q161 80 119 80Q79 78 77 148Z" fill="#454453"/><path d="M89 122Q98 117 106 123M132 122Q140 118 149 123" fill="none" stroke="#68534f" strokeWidth="2"/><path d="M113 148L123 150M105 168Q119 175 132 166" fill="none" stroke="#a87e75" strokeWidth="2"/></>:
   <><path d="M-20 220L48 98L112 179L161 113L260 222V300H-20Z" fill={ink} opacity=".46"/><path d="M-10 241L66 152L116 208L185 157L255 233V300H-10Z" fill={ink} opacity=".75"/><path d="M0 268Q61 225 130 254T240 248V300H0Z" fill={ink}/>{kind%2===0?<path d="M89 300Q195 267 130 237Q112 220 144 205Q91 226 106 245Q150 278 50 300Z" fill="#d4e2df" opacity=".87"/>:<>{[20,42,190,214].map((x,i)=><g key={x} transform={`translate(${x} ${178+i%2*25})`}><path d="M0 80V0" stroke={ink} strokeWidth="4"/><path d="M-25 43L0 0L24 43M-29 63L0 18L27 63" fill={ink}/></g>)}</>}</>}
  <rect width="240" height="300" fill={`url(#${uid}-grain)`}/>
 </svg>
}

function Phone({time,clock,panel}:{time:number;clock:string;panel:number}){
 const style:CSSProperties={position:'absolute',width:272,height:548,left:824,top:225,transformStyle:'preserve-3d',transform:`perspective(1500px) rotateX(${8+Math.sin(time*.35)*3}deg) rotateY(${-25+Math.sin(time*.22)*21}deg) rotateZ(${-8+Math.sin(time*.3)*2}deg)`}
 return <div data-phone-device style={style}>
  {Array.from({length:15},(_,i)=><div key={i} style={{position:'absolute',inset:0,borderRadius:43,transform:`translateZ(${-15+i}px)`,background:i===0?'#11141b':`linear-gradient(${105+i*3}deg,#080a0f 0%,#626b78 4%,#252b34 11%,#11151b 48%,#778391 95%,#0b0d11 100%)`,boxShadow:i===0?'0 35px 75px #0008':'none'}}/>)}
  <div style={{position:'absolute',left:-3,top:114,width:4,height:54,borderRadius:3,background:'linear-gradient(90deg,#111,#85909a,#151922)',transform:'translateZ(-7px)'}}/>
  <div style={{position:'absolute',right:-3,top:157,width:4,height:69,borderRadius:3,background:'linear-gradient(90deg,#111,#85909a,#151922)',transform:'translateZ(-7px)'}}/>
  <div style={{position:'absolute',inset:2,border:'1px solid #85909b',borderRadius:42,background:'#090b0e',padding:7,boxSizing:'border-box',transform:'translateZ(1px)',boxShadow:'inset 0 0 0 2px #171c24'}}>
   <div style={{position:'relative',height:'100%',borderRadius:33,overflow:'hidden',background:'radial-gradient(ellipse at 80% 70%,#537c96,#1e344b 38%,#0b1625 74%)'}}>
    <svg viewBox="0 0 256 530" width="100%" height="100%" style={{position:'absolute',inset:0}}><path d="M-70 537Q287 368 145 99Q73 -13 313 -23" stroke="#6c9db3" strokeOpacity=".32" strokeWidth="87" fill="none"/><path d="M-67 544Q249 371 135 97Q57 -7 300 -22" stroke="#c0d6d9" strokeOpacity=".14" strokeWidth="2" fill="none"/></svg>
    <div style={{position:'absolute',top:67,width:'100%',textAlign:'center',opacity:1-panel}}><svg viewBox="0 0 30 30" width="20" height="20" fill="none" stroke="#eff5fc" strokeWidth="2.3"><rect x="7" y="13" width="16" height="13" rx="3"/><path d="M11 13V8a5 5 0 0110 0v5"/></svg><div style={{fontSize:61,fontWeight:400,color:'#eff6ff',letterSpacing:-3,marginTop:10,fontVariantNumeric:'tabular-nums'}}>{clock}</div></div>
    <div data-control-panel style={{position:'absolute',inset:0,background:'linear-gradient(160deg,#365068e8,#0c182df2)',backdropFilter:'blur(18px)',opacity:panel,transform:`translateY(${(1-panel)*-70}px)`}}>
     <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:11,padding:'86px 17px 20px'}}>
      <div style={{background:'#98b4d521',borderRadius:22,height:111,display:'grid',gridTemplateColumns:'1fr 1fr',padding:13,boxSizing:'border-box',gap:10}}>{[0,1,5,3].map((kind,i)=><div key={kind} style={{borderRadius:'50%',background:i<2?'#377fd8':'#a0b0c131',padding:7}}><SystemIcon kind={kind}/></div>)}</div>
      <div style={{background:'#91a2be28',borderRadius:22,height:111,display:'flex',alignItems:'center',justifyContent:'center'}}><svg viewBox="0 0 60 60" width="55" height="55" fill="#e5edf6"><path d="M18 12L47 30L18 48Z"/></svg></div>
      <div style={{height:110,background:'#b3c1d43a',borderRadius:22,display:'flex',alignItems:'center',justifyContent:'center',gridColumn:'span 2'}}><div style={{width:185,height:38,borderRadius:20,background:'linear-gradient(90deg,#e4edf8 62%,#203249 62%)',padding:6,boxSizing:'border-box'}}><div style={{width:27,height:27}}><SystemIcon kind={6} color="#344960"/></div></div></div>
      {[2,3,4,5].map(kind=><div key={kind} style={{height:72,borderRadius:19,background:'#adc1df2b',padding:20,boxSizing:'border-box'}}><SystemIcon kind={kind}/></div>)}
     </div>
    </div>
    <div style={{position:'absolute',top:12,left:85,width:77,height:21,borderRadius:20,background:'#020409',boxShadow:'0 1px 0 #66809b22'}}><span style={{display:'block',width:7,height:7,borderRadius:'50%',background:'#132a3d',margin:'7px 0 0 60px'}}/></div>
    <div style={{position:'absolute',bottom:10,left:83,width:88,height:4,borderRadius:4,background:'#e9eff8c9'}}/>
   </div>
  </div>
 </div>
}

type Props=PhoneUniverseOptions&{time:number}
export function PhoneUniverseScene({time,background,clock,cards,cameraMotion}:Props){
 const s=phoneState(time),orbit=s.orbit*PI*2
 const yaw=Math.sin(time*.27)*.14*cameraMotion
 const cameraScale=1+smooth(time,0,4)*.12+s.macro*.32
 const cameraX=Math.sin(time*.32)*21*cameraMotion, cameraY=Math.sin(time*.4)*13*cameraMotion
 const tile=(kind:number)=>{
  const a=kind*2*PI/7-.8+orbit*.7,depth=Math.sin(a+yaw)
  const fly=smooth(time,5.2+kind*.13,7.2+kind*.13),elastic=fly+Math.sin(fly*PI)*.12
  const x=Math.cos(a)*490*elastic,y=Math.sin(a)*265*elastic
  const focus=kind===4?s.macro:0,land=kind===4?s.gallery:0
  return {kind,x:x*(1-focus),y:y*(1-focus),depth,scale:((.86+(depth+1)*.12)*(1-focus)+3.15*focus),opacity:fly*(1-(kind===4?0:s.macro*.85)),land}
 }
 const icons=Array.from({length:7},(_,i)=>tile(i)).sort((a,b)=>a.depth-b.depth)
 const gallery=Array.from({length:cards},(_,i)=>{
  const angle=i*2*PI/cards+orbit,depth=Math.sin(angle)
  const burst=smooth(time,11.8+i*.055,14.2+i*.055),radius=400+(i%3)*95
  return {i,depth,burst,x:Math.cos(angle)*radius*burst,y:Math.sin(angle)*310*burst+(i%2?30:-30),scale:(.68+(depth+1)*.17)*(.1+.9*burst)}
 }).sort((a,b)=>a.depth-b.depth)
 return <div data-phone-universe data-phase={time<3.5?'lock':time<8.7?'controls':time<11.8?'macro':time<15?'gallery':'orbit'} style={{position:'absolute',inset:0,overflow:'hidden',isolation:'isolate',fontFamily:'"Helvetica Neue", "PingFang SC",sans-serif',background:background==='transparent'?'transparent':'#080d17'}}>
  {background!=='transparent'&&<><div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 52% 45%,#223b52 0%,#111f31 35%,#080d17 72%)'}}/><div style={{position:'absolute',left:390,top:815,width:1140,height:200,background:'radial-gradient(ellipse,#4b799b24,transparent 68%)',transform:'rotate(-8deg)'}}/></>}
  <div data-phone-camera style={{position:'absolute',inset:0,transformOrigin:'50% 48%',transform:`translate(${cameraX}px,${cameraY}px) scale(${cameraScale})`}}>
   <div style={{position:'absolute',inset:0,opacity:1-s.macro*.82,scale:1-s.burst*.12,zIndex:50}}><Phone time={time} clock={clock} panel={s.panel}/></div>
   {gallery.map(p=><div key={'art'+p.i} data-gallery-card={p.i} style={{position:'absolute',left:960+p.x-84,top:480+p.y-104,width:168,height:208,opacity:p.burst,scale:p.scale,zIndex:Math.round((p.depth+1)*45)+20,transform:`perspective(1200px) rotateY(${Math.cos(p.i+orbit)*17}deg) rotateZ(${Math.sin(p.i*2.3)*9+Math.sin(time*.4+p.i)*2}deg)`,filter:`blur(${(1-p.burst)*4+Math.max(0,-p.depth)*.65}px)`}}><div style={{position:'absolute',inset:0,borderRadius:12,background:'#f4efe8',padding:6,boxShadow:'0 17px 35px #0007',boxSizing:'border-box',overflow:'hidden'}}><div style={{height:'100%',borderRadius:7,overflow:'hidden'}}><GalleryArt index={p.i}/></div></div></div>)}
   {icons.map(p=><div key={p.kind} data-floating-control={names[p.kind]} style={{position:'absolute',left:960+p.x-46,top:487+p.y-46,width:92,height:92,opacity:p.opacity,scale:p.scale,zIndex:p.kind===4&&s.macro>.1?200:Math.round((p.depth+1)*45)+25,transform:`perspective(1200px) rotateY(${Math.cos(p.kind+time*.2)*14*(1-s.macro)}deg) rotateZ(${Math.sin(p.kind)*8*(1-s.macro)}deg)`,filter:`blur(${(1-s.release)*s.release*1.8}px)`}}>
     <div style={{position:'absolute',inset:0,borderRadius:24,background:p.kind===4?'linear-gradient(145deg,#f3f5f6,#a7b0bd)':'linear-gradient(145deg,#526d8be8,#1e304de8)',boxShadow:'0 15px 30px #0006,inset 0 1px 1px #f4faff70,inset 0 -2px 3px #0a122b',border:'1px solid #c5def43a'}}/>
     <div style={{position:'absolute',inset:20,opacity:1-p.land,transform:`rotate(${p.land*90}deg) scale(${1-p.land*.2})`}}><SystemIcon kind={p.kind} color={p.kind===4?'#243047':iconColors[p.kind]}/></div>
     {p.kind===4&&<div style={{position:'absolute',inset:17,opacity:p.land,transform:`rotate(${(1-p.land)*-90}deg)`}}><SystemIcon kind={7}/></div>}
    </div>)}
  </div>
 </div>
}
