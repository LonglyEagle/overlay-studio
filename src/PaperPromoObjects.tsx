const P=(t:number,a=0,d=.55)=>Math.max(0,Math.min(1,(t-a)/d))
const E=(t:number,a=0,d=.55)=>1-(1-P(t,a,d))**3
const smooth=(t:number,a=0,d=.55)=>{const v=P(t,a,d);return v*v*(3-2*v)}
type V=[number,number,number]
const rx=([x,y,z]:V,a:number):V=>[x,y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)]
const ry=([x,y,z]:V,a:number):V=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)]
const rz=([x,y,z]:V,a:number):V=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z]
/** Real projected cubies. Every face is evaluated from timeline time, including layer twists. */
export function MotionCube({time:t,x,y,size}:{time:number;x:number;y:number;size:number}){
 const faces:{p:V[];z:number;color:string}[]=[],colors=['#285CFF','#FF7652','#FFD84D','#11BCAD','#A575F8','#F5F8FF']
 const axes:V[]=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
 const palette=E(t,.42,.7),twist=Math.PI/2*smooth(t,.15,.65),twist2=-Math.PI/2*smooth(t,1.0,.55)
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)for(let f=0;f<6;f++){
  const normal=axes[f],basis:V=Math.abs(normal[0])?[0,1,0]:[1,0,0],cross:V=[normal[1]*basis[2]-normal[2]*basis[1],normal[2]*basis[0]-normal[0]*basis[2],normal[0]*basis[1]-normal[1]*basis[0]]
  const transformed=([u,v,w]:V)=>{let p:V=[u,v,w];if(b===-1)p=ry(p,twist);if(a===1)p=rx(p,twist2);return rz(rx(ry(p,.6+t*.66),-.4),-.08)}
  const n=transformed(normal),origin=transformed([0,0,0]);if(n[2]-origin[2]>.02)continue
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>transformed([a+normal[0]*.47+basis[0]*u*.455+cross[0]*v*.455,b+normal[1]*.47+basis[1]*u*.455+cross[1]*v*.455,c+normal[2]*.47+basis[2]*u*.455+cross[2]*v*.455]))
  faces.push({p:pts,z:pts.reduce((s,p)=>s+p[2],0)/4,color:colors[palette>.65?f:(a+b+c+9)%2?0:5]})
 }
 faces.sort((a,b)=>b.z-a.z)
 return <g data-part-id="motion-cube" data-part-label="魔方重组" transform={`translate(${x} ${y})`}><ellipse cy={size*1.48} rx={size*1.13} ry={size*.12} fill="#142B5319"/>{faces.map((f,i)=><polygon key={i} points={f.p.map(([a,b,c])=>{const q=5.7/(5.7+c);return `${a*size*q},${b*size*q}`}).join(' ')} fill={f.color} stroke="#16213d" strokeWidth="2" strokeLinejoin="round"/>)}</g>
}
function Target({t,color}:{t:number;color:string}){const p=E(t,.08,.4);return <g><circle r="88" fill={color}/>{[61,40,18].map((r,i)=><circle key={i} r={r} fill={i===2?'#FFD84D':'none'} stroke="#fff" strokeWidth="4" opacity=".95"/>)}<g transform={`translate(${-110*(1-p)} ${82*(1-p)})`}><path d="M-83 67L4 -3M-9 -3L7 -5L3 11" fill="none" stroke="#FFD84D" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/><path d="M-71 55L-89 53L-83 70L-64 72" fill="#FFD84D"/></g><circle r={20+35*((t*.9)%1)} fill="none" stroke="#fff" strokeWidth="3" opacity={.4*(1-(t*.9)%1)}/></g>}
function Voice({t,color}:{t:number;color:string}){return <g><path d="M-89 -69Q-89 -89 -64 -89H64Q89 -89 89 -64V43Q89 66 64 66H-18L-59 97V66H-64Q-89 66 -89 43Z" fill={color}/>{Array.from({length:11},(_,i)=><path key={i} d={`M${(i-5)*12} ${-10-(12+Math.abs(Math.sin(t*5-i*.7))*43)}V${-10+12+Math.abs(Math.sin(t*5-i*.7))*43}`} stroke={i%3?'#fff':'#FFD84D'} strokeWidth="7" strokeLinecap="round"/>)}</g>}
function Thought({t,color}:{t:number;color:string}){const nodes=[[-57,-40],[-15,-67],[30,-60],[62,-27],[49,23],[17,54],[-26,52],[-65,9],[-14,-17],[29,7],[-28,19],[6,15]];return <g><path d="M-28 -80Q-70 -92 -81 -48Q-114 -9 -78 22Q-86 67 -38 66Q-1 97 28 68Q79 83 86 34Q119 1 82 -31Q82 -79 41 -77Q8 -103 -28 -80Z" fill={color}/>{nodes.map(([x,y],i)=><g key={i} opacity={E(t,i*.025)}><path d={`M${x} ${y}L${nodes[(i+3)%nodes.length][0]} ${nodes[(i+3)%nodes.length][1]}`} stroke="#ffffff83" strokeWidth="2"/><circle cx={x} cy={y} r={i===11?11:5+Math.sin(t*3-i)*1.6} fill={i%3?'#fff':'#FFD84D'}/></g>)}<path d="M-23 93H24M-15 107H16" stroke={color} strokeWidth="9" strokeLinecap="round"/></g>}
export function MeaningTrio({time:t,labels,times,compact=false}:{time:number;labels:string[];times:number[];compact?:boolean}){
 const cols=['#285CFF','#FF7652','#12AFA0'],latest=times.reduce((r,a,i)=>t>=a?i:r,-1),busy=latest>=0?1-E(t,times[latest]+.15,.35):0,y=compact?490:470
 return <g data-part-id="meaning-trio" data-part-label="观点表达思考形象动画">{labels.map((s,i)=>{if(t<times[i])return null;const at=times[i],p=E(t,at,.58),q=E(t,at+.16,.4),x=550+([-310,0,310][i])*q,scale=(1.7-.7*q)*p,active=t-at;return <g key={s} opacity={i<latest?1-.82*busy:1} transform={`translate(${x} ${y-70*(1-q)}) scale(${scale})`}><circle r="112" fill={cols[i]} opacity=".07"/>{i===0?<Target t={active} color={cols[i]}/>:i===1?<Voice t={active} color={cols[i]}/>:<Thought t={active} color={cols[i]}/>}<text y="171" textAnchor="middle" fontSize={s.length>3?34:41} fontWeight="800" fill="#20242F">{s}</text></g>})}{t>=times[2]+.7&&<path d={`M240 ${y+215}Q550 ${y+255} 860 ${y+215}`} pathLength="1" strokeDasharray={`${E(t,times[2]+.7)} 1`} fill="none" stroke="#285CFF" strokeWidth="4"/>}</g>
}
