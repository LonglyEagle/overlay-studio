import type {ScriptContent} from './arrangement'
import {TravelGlyph} from './TravelMotionCard'
import {JourneyAction} from './JourneyAction'
import {JourneyDialogue} from './JourneyDialogue'
import {CinematicJourney} from './CinematicJourney'
import {IconJourney} from './IconJourney'
import {MatchedJourneyEvidence} from './MatchedJourneyEvidence'
import {softwarePlaceholder} from './placeholderMedia'
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(t:number,d=0,s=.45)=>1-(1-clamp((t-d)/s))**3
const C={ink:'#172d3b',blue:'#347ca5',orange:'#e49a4e',green:'#438d78',paper:'#edf4f5'}
/** New trip narrative. All poses derive from local time, never playback history. */
export function JourneyMotionCard({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 if(content.note.startsWith('evidence:'))return <MatchedJourneyEvidence content={content} t={t} duration={duration}/>;
 if(content.note.startsWith('icons:'))return <IconJourney content={content} elapsed={t} duration={duration}/>;
 if(content.note.startsWith('cinema:'))return <CinematicJourney content={content} elapsed={t} duration={duration}/>;
 if(content.note.startsWith('dialogue:'))return <JourneyDialogue content={content} t={t} duration={duration}/>;
 if(content.note.startsWith('action:'))return <JourneyAction kind={content.note.slice(7)} t={t} duration={duration}/>;
 const mode=content.value.replace('journey-',''),full=['clock','choice','source','success'].includes(mode),alpha=ease(t)*ease(duration-t,0,.22);
 const text=(x:number,y:number,s:string,size=40,color=C.ink)=><text x={x} y={y} fontSize={size} fill={color} fontWeight="700" textAnchor="middle">{s}</text>;
 const icon=(name:string,x:number,y:number,scale=1,color=C.ink)=><g transform={`translate(${x} ${y}) scale(${scale})`} color={color}>{name==='chat'?<image href={softwarePlaceholder('AI 助手')} x="-45" y="-45" width="90" height="90"/>:<TravelGlyph name={name} t={t}/>}</g>;
 const pill=(s:string,i:number,delay:number,y=1450)=>{const q=ease(t,delay),active=t>=delay&&t<delay+1.1;return <g key={i} opacity={q} transform={`translate(${190+i*350} ${y+35*(1-q)}) scale(${active?1+.06*Math.sin(clamp((t-delay)/1.1)*Math.PI):1})`}><rect x="-153" y="-70" width="306" height="140" rx="70" fill={active?C.orange:'#ffffff'} stroke={C.blue} strokeWidth="2"/>{text(0,14,s,40)}</g>};
 return <svg data-journey-mode={mode} viewBox="0 0 1080 1920" width="100%" height="100%" style={{display:'block',fontFamily:'PingFang SC,sans-serif'}}>
  {full&&<>{mode!=='source'&&<><rect width="1080" height="1920" fill={C.paper}/><circle cx="1060" cy="600" r="350" fill="#dcebf0"/></>}<path d="M0 1710H1080" stroke="#cfdee3" strokeWidth="2"/><text x="65" y="100" fontSize="23" fill={C.blue} letterSpacing="4">LIFE / AI / JOURNEY</text></>}
  <g opacity={alpha}>
   {full&&<>{text(400,380,content.title,48)}{content.note&&<text x="65" y="445" fontSize="25" fill="#52717e">{content.note}</text>}</>}
   {mode==='source'&&<><path d="M65 480H1015" stroke={C.blue} strokeWidth="4"/><path d={`M65 1670H${65+950*clamp(t/duration)}`} stroke={C.orange} strokeWidth="6"/></>}
   {mode==='busy'&&<g>{content.items.map((s,i)=>{const [name,label,delay]=s.split('|'),q=ease(t,Number(delay)),x=200+i*225;return <g key={i} opacity={q} transform={`translate(${x} ${1410+50*(1-q)}) rotate(${(i%2?5:-5)*(1-ease(t,3))})`}><path d="M-96-105H70L96-79V100H-96Z" fill={i%2?'#f3d7ad':'#d9eaf0'} stroke="#ffffff" strokeWidth="5"/>{icon(name,0,-20,.9)}{text(0,73,label,32)}<path d="M-50-75H24" stroke={C.blue} strokeWidth="4"/></g>})}</g>}
   {mode==='focus'&&<g transform="translate(540 1420)"><path d={`M-420 82H${-420+840*ease(t,.18,1)}`} stroke={C.orange} strokeWidth="9" strokeLinecap="round"/><rect x="-440" y="-82" width="880" height="145" rx="28" fill={C.ink} opacity=".94"/>{text(0,12,content.title,62,'#fff')}{[-470,470].map(x=><circle key={x} cx={x} cy="-15" r={13+8*(1-ease(t,.2))} fill={C.orange}/>)}</g>}
   {mode==='clock'&&<><g transform="translate(540 950)"><circle r="270" fill="#fff"/><circle r="240" fill="none" stroke="#dce7eb" strokeWidth="13"/><circle r="240" fill="none" stroke={C.orange} strokeWidth="13" pathLength="1" strokeDasharray={`${ease(t,.2,2.1)} 1`} transform="rotate(-90)"/>{Array.from({length:12},(_,i)=><path key={i} d="M0-195V-216" stroke={C.blue} strokeWidth="4" transform={`rotate(${i*30})`}/>)}<g transform={`rotate(${ease(t,.2,2.1)*360})`}><path d="M0 15V-170" stroke={C.ink} strokeWidth="9" strokeLinecap="round"/></g><circle r="14" fill={C.orange}/>{text(0,130,'只剩 1 小时',58)}</g>{['码头？','买票？','多久？'].map((s,i)=>pill(s,i,[.767,1.734,2.234][i],1440))}</>}
   {mode==='choice'&&<>{[0,1].map(i=><g key={i} opacity={ease(t,i*1.7)} transform={`translate(${i?790:290} 980)`}><circle r="195" fill={i?'#f3ddbc':'#d7e8f0'}/>{icon(i?'fork':'route',0,-30,2)}{text(0,120,i?'安心吃饭':'研究路线',44)}<path d={`M0 210V${210+140*ease(t,i*1.7+.4)}`} stroke={C.blue} strokeWidth="5"/>{text(0,430,i?'放弃游船':'打断吃饭',40)}</g>)}{text(540,980,'或',48,C.blue)}</>}
   {mode==='steps'&&<>{content.items.map((s,i)=>{const [name,label,delay]=s.split('|'),q=ease(t,Number(delay));return <g key={i} opacity={q} transform={`translate(${190+i*350} ${1400+35*(1-q)})`}><circle r="115" fill={t<Number(delay)+1.1?'#f3d7ad':'#e1eef1'}/>{icon(name,0,-20,1.25)}{text(0,78,label,34)}{i<2&&<path d={`M125 0H${125+95*ease(t,Number(delay)+.25)}`} stroke={C.blue} strokeWidth="5"/>}</g>})}</>}
   {mode==='success'&&<><g transform={`translate(${240+600*ease(t,.1,1.2)} 950)`}>{icon('boat',0,0,2.8,C.blue)}</g>{[0,1,2].map(i=><path key={i} d={`M90 ${1040+i*40}q100-30 200 0t200 0t200 0t200 0`} fill="none" stroke={C.blue} strokeWidth="4" opacity=".3"/>)}{text(540,680,'22:00',120,C.blue)}{['饭没耽误','船没错过'].map((s,i)=><g key={i} opacity={ease(t,3.3+i*.766)} transform={`translate(${290+i*500} 1390)`}><circle r="65" fill={C.green}/>{icon('check',0,0,.8,'#fff')}{text(0,130,s,43)}</g>)}</>}
   {mode==='return'&&<g><path d="M150 1450H930" stroke="#e2e9ec" strokeWidth="12"/>{content.items.map((s,i)=>{const[label,delay]=s.split('|'),q=ease(t,Number(delay));return <g key={i} opacity={q} transform={`translate(${190+i*350} ${1410-25*q})`}><circle r="110" fill={i===2?C.orange:'#e4eff2'}/>{icon(i===2?'heart':i===1?'clock':'search',0,-20,1.2)}{text(0,76,label,32)}</g>})}<path d={`M170 1580H${170+740*ease(t,.3,2)}`} stroke={C.orange} strokeWidth="7"/></g>}
  </g>
 </svg>
}
