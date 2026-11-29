import {useId} from 'react'
import type {ScriptContent} from './arrangement'
import {softwarePlaceholder} from './placeholderMedia'
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const smooth=(v:number)=>{const q=clamp(v);return q*q*(3-2*q)}
/** Photographic inserts with deterministic pan, reveal and caption cues. */
export function CinematicJourney({content,elapsed:t,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const id=useId().replace(/:/g,''),kind=content.note.slice(7),progress=clamp(t/duration),enter=smooth(t/.32),exit=smooth((duration-t)/.22),[a,b,c]=content.items;
 const top=kind==='top',full=kind==='full',clear=kind==='clear',identity=kind==='identity'||kind==='name',y=top?0:full?0:944,h=top?890:full?1700:760;
 const [lead='',word='',last='']=content.title.split('|');
 const mainWord=full?(t<.866?'22:00':t<2.233?'赶到码头':'成功登船'):word;
 const finalLine=full?(t<3.3?'':t<4.066?'饭没耽误':'饭没耽误，船也没错过'):last;
 const photo=(url:string,x:number,py:number,w:number,ph:number,phase=progress)=> <svg x={x} y={py} width={w} height={ph} viewBox={`0 0 ${w} ${ph}`} overflow="hidden"><image href={url} x={-w*.035*phase} y={-ph*.022*phase} width={w*(1+.07*phase)} height={ph*(1+.044*phase)} preserveAspectRatio="xMidYMid slice"/></svg>;
 return <svg data-journey-mode="source" data-cinematic-kind={kind} viewBox="0 0 1080 1920" width="100%" height="100%" style={{fontFamily:'PingFang SC,sans-serif'}}>
 <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#071019" stopOpacity="0"/><stop offset="1" stopColor="#071019" stopOpacity=".9"/></linearGradient></defs>
 {!clear&&!identity&&<>
 {!full&&<><rect x="0" y={top?902:0} width="64" height={top?826:922} fill="#0c1720"/><rect x="1016" y={top?902:0} width="64" height={top?826:922} fill="#0c1720"/>{top&&<rect x="0" y="1728" width="1080" height="192" fill="#0c1720"/>}</>}
 <rect x="0" y={y} width="1080" height={top?890:1920-y} fill="#0c1720"/>
 <g opacity={exit*(full?enter:1)} clipPath={full?'none':top?`inset(0 ${100*(1-enter)}% 0 0)`:`inset(${(1-enter)*49}% 0 0 0)`}>{a&&photo(a,0,y,1080,h)}{b&&kind==='sequence'&&<g opacity={smooth((t-duration*.62)/.38)}>{photo(b,0,y,1080,h)}</g>}</g>
 <rect x="0" y={y+h*.40} width="1080" height={h*.60} fill={`url(#${id})`}/>
 <path d={`M0 ${top?900:934}H1080`} stroke="#c39b72" strokeWidth="3"/>
 <g opacity={enter*exit} transform={`translate(60 ${y+h-180+20*(1-enter)})`}>
 <text y="-38" fill="#e3ded7" fontSize="27" letterSpacing="3">{lead}</text>
 <text y="34" fill="#fff" fontSize={mainWord.length>10?56:68} fontWeight="650">{mainWord}</text>
 {finalLine&&<text y="91" fill="#d9d5cf" fontSize="30">{finalLine}</text>}
 <path d={`M0 112H${160*smooth((t-.2)/.7)}`} stroke="#c39b72" strokeWidth="4"/>
 </g><text x="1020" y={top?845:full?1652:1660} textAnchor="end" fill="#eee" fontSize="21" opacity=".8">情境示意</text>
 {kind==='brand'&&<g opacity={smooth((t-.3)/.45)}><rect x="840" y="1000" width="145" height="145" rx="20" fill="white"/><image href={softwarePlaceholder('AI 助手')} x="860" y="1020" width="105" height="105"/></g>}
 </>}
 {clear&&<g opacity={enter*exit}>
 {[a,b,c].filter(Boolean).map((url,i)=>{const q=smooth((t-1.8-i*.25)/.75);return <g key={i} opacity={1-q} transform={`translate(${100+i*300+(540-100-i*300)*q} ${1270-140*q}) scale(${1-.75*q})`}>{photo(url,0,0,280,190)}<rect width="280" height="190" fill="none" stroke="white" strokeWidth="3"/></g>})}
 <g opacity={smooth((t-2.2)/.7)}><rect x="465" y="1260" width="150" height="150" rx="20" fill="white"/><image href={softwarePlaceholder('AI 助手')} x="485" y="1280" width="110" height="110"/></g>
 <text x="540" y="1510" textAnchor="middle" fill="white" stroke="#102432" paintOrder="stroke" strokeWidth="4" fontSize="57" fontWeight="650">{t<1.634?'AI 真正的价值':t<3.434?lead:word}</text>
 </g>}
 {kind==='name'&&<><rect x="0" y="1530" width="1080" height="150" fill="#0c1720"/><text x="540" y="1626" textAnchor="middle" fill="white" fontSize="58" fontWeight="650">我的 AI 实践</text></>}
 {kind==='identity'&&<g opacity={enter*exit} transform={`translate(100 ${1370+30*(1-enter)})`}>
 <path d={`M0-35H${180*smooth(t/.8)}`} stroke="#d4a574" strokeWidth="5"/>
 <text y="27" fill="white" stroke="#17232d" paintOrder="stroke" strokeWidth="3" fontSize="62" fontWeight="650">{lead}</text>
 <text y="83" fill="white" stroke="#17232d" paintOrder="stroke" strokeWidth="3" fontSize="31">{word}</text>
 </g>}
 </svg>
}
