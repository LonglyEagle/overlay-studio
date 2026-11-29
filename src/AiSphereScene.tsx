import {useId} from 'react';
const interpolate=(n:number, xs:number[], ys:number[], _options?:unknown)=>{const x=Math.max(xs[0],Math.min(xs[xs.length-1],n));const i=Math.max(0,xs.findIndex((v,j)=>j<xs.length-1&&x<=xs[j+1]));return ys[i]+(ys[i+1]-ys[i])*(x-xs[i])/(xs[i+1]-xs[i]);};
import {softwareNames,softwarePlaceholder} from './placeholderMedia';

type Vec = {x:number;y:number;z:number};
type Props = {theme:'light'|'dark'|'transparent'; title:string; labels:boolean; time:number; period:number};
const TAU = Math.PI*2;
const clamp = {extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
// Each asset owns one stable point on an evenly spaced Fibonacci sphere.
const logos=softwareNames.map(name=>({name}));
const positions:Vec[] = logos.map((_,i) => {
  const y=1-2*(i+.5)/logos.length;
  const r=Math.sqrt(1-y*y), a=i*Math.PI*(3-Math.sqrt(5));
  return {x:Math.cos(a)*r,y,z:Math.sin(a)*r};
});
function rotate(p:Vec, angle:number):Vec {
  const x=p.x*Math.cos(angle)+p.z*Math.sin(angle);
  const z=-p.x*Math.sin(angle)+p.z*Math.cos(angle);
  const tilt=-.21, roll=-.11;
  const y=p.y*Math.cos(tilt)-z*Math.sin(tilt), zz=p.y*Math.sin(tilt)+z*Math.cos(tilt);
  return {x:x*Math.cos(roll)-y*Math.sin(roll),y:x*Math.sin(roll)+y*Math.cos(roll),z:zz};
}
function project(p:Vec,radius:number) {
  const scale=1550/(1550-p.z*radius);
  return {...p,px:960+p.x*radius*scale,py:505+p.y*radius*scale,scale};
}

export const AiSphereScene = ({theme,title,labels,time,period}:Props) => {
  const uid=useId().replace(/:/g,'');
  const dark=theme==='dark', transparent=theme==='transparent';
  const phase=((time%period)+period)%period;
  const rotation=.25+phase/period*TAU;
  const radius=365, assembled=1;
  const stroke=dark?'#8fafff':'#7598e2';
  const points=positions.map((p,i)=>({...project(rotate(p,rotation),radius),i})).sort((a,b)=>a.z-b.z);
  const ring=(lat:number|null,meridian:number|null)=>Array.from({length:121},(_,i)=>{
    const a=i/120*TAU;
    const p=lat!==null?{x:Math.cos(lat)*Math.cos(a),y:Math.sin(lat),z:Math.cos(lat)*Math.sin(a)}:
      {x:Math.cos(a)*Math.cos(meridian!),y:Math.sin(a),z:Math.cos(a)*Math.sin(meridian!)};
    return project(rotate(p,rotation),radius);
  });
  const grid=[...[-.98,-.49,0,.49,.98].map(lat=>ring(lat,null)),...[0,Math.PI/3,2*Math.PI/3].map(l=>ring(null,l))];
  return <div style={{position:'absolute',inset:0,background:transparent?'transparent':dark?'#080e24':'#f3f6fd',fontFamily:'"PingFang SC", "Helvetica Neue", sans-serif',overflow:'hidden'}}>
    {!transparent&&<div style={{position:'absolute',inset:0,background:dark?'radial-gradient(ellipse at 50% 45%, #1c305c 0%, #101a36 35%, #080e24 75%)':'radial-gradient(ellipse at 50% 45%, #ffffff 0%, #edf3ff 45%, #f7f9fe 82%)'}}/>}
    {!transparent&&<div style={{position:'absolute',left:710,top:870,width:500,height:30,borderRadius:'50%',background:dark?'#314c93':'#5273b9',opacity:dark?.24:.12,filter:'blur(24px)'}}/>}
    <svg width={1920} height={1080} style={{position:'absolute',opacity:assembled}}>
      <defs>
        <radialGradient id={uid+"-orb"}><stop offset="0%" stopColor={dark?'#3961a0':'#aac7ff'} stopOpacity={dark?.14:.07}/><stop offset="85%" stopColor={dark?'#4d78ba':'#7aafff'} stopOpacity={dark?.06:.03}/><stop offset="100%" stopColor={dark?'#7eafff':'#83adf0'} stopOpacity={dark?.22:.16}/></radialGradient>
      </defs>
      <circle cx={960} cy={505} r={radius*1.015} fill={`url(#${uid}-orb)`} stroke={stroke} strokeOpacity={dark?.21:.17}/>
      {grid.map((line,j)=><g key={j}>{line.slice(1).map((p,i)=>{
        const a=line[i],front=(a.z+p.z)/2;
        return <line key={i} x1={a.px} y1={a.py} x2={p.px} y2={p.py} stroke={stroke} strokeWidth={front>0?1.3:.8} opacity={front>0?(dark?.27:.24):.07}/>;
      })}</g>)}
      <ellipse cx={960} cy={505} rx={radius*1.32} ry={radius*.24} fill="none" stroke={stroke} strokeWidth={1.3} opacity={dark?.33:.28} transform="rotate(-19 960 505)"/>
      <ellipse cx={960} cy={505} rx={radius*1.18} ry={radius*.20} fill="none" stroke={dark?'#ffac76':'#ee9565'} strokeWidth={1} opacity={.25} transform="rotate(31 960 505)"/>
    </svg>
    {points.map(p=>{
      const logo=logos[p.i],displayName=logo.name,front=(p.z+1)/2;
      const scale=p.scale*(.88+.17*front);
      const opacity=interpolate(front,[0,.52,.7],[.18,.58,1],clamp)*assembled;
      const size=108;
      return <div key={logo.name} data-logo={displayName} data-depth={p.z.toFixed(3)} style={{position:'absolute',left:p.px-size/2,top:p.py-size/2,width:size,height:size,scale,opacity,zIndex:Math.round((p.z+1)*100)+10}}>
        <div style={{width:size,height:size,borderRadius:29,boxSizing:'border-box',background:'linear-gradient(140deg, #fff 0%, #fff 55%, #f4f6fc 100%)',border:'1.5px solid rgba(255,255,255,.85)',boxShadow:dark?`0 ${8+front*9}px ${20+front*12}px rgba(0,0,0,${.12+.16*front}), inset 0 -2px 2px #e2e8f2`:`0 ${5+front*8}px ${16+front*10}px rgba(35,63,113,${.06+.09*front}), inset 0 -2px 2px #e5ebf6`,display:'flex',alignItems:'center',justifyContent:'center',rotate:`${Math.sin(p.i*2.3)*2.5}deg`}}>
          <img alt={displayName} draggable={false} src={softwarePlaceholder(displayName)} style={{width:logo.name==='ElevenLabs'?53:70,height:logo.name==='ElevenLabs'?53:70,objectFit:'contain'}}/>
        </div>
        {labels&&<div style={{position:'absolute',top:118,left:-40,width:188,textAlign:'center',fontSize:19,fontWeight:600,letterSpacing:0,color:dark?'#e8efff':'#203454',whiteSpace:'nowrap',opacity:interpolate(front,[.73,.9],[0,1],clamp),textShadow:dark?'0 2px 8px #080e24':'0 2px 9px #fff'}}>{displayName}</div>}
      </div>;
    })}
    {[0,1,2].map(i=>{
      const a=phase/period*TAU+i*TAU/3;
      return <div key={i} style={{position:'absolute',width:5,height:5,borderRadius:'50%',background:i===1?'#ef9a65':'#789ce8',left:960+Math.cos(a)*465,top:505+Math.sin(a)*145,opacity:.6}}/>;
    })}
    {title&&<div style={{position:'absolute',bottom:68,left:0,right:0,textAlign:'center',color:dark?'#edf3ff':'#243a62',fontSize:42,fontWeight:600,letterSpacing:6,opacity:assembled}}>{title}</div>}
  </div>;
};
