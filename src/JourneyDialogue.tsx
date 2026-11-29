import type {ScriptContent} from './arrangement'
/** A continuous source page, not reconstructed chat bubbles. Seek-safe reading movement. */
export function JourneyDialogue({content,t,duration}:{content:ScriptContent;t:number;duration:number}){
 const clamp=(v:number)=>Math.max(0,Math.min(1,v)),p=clamp((t-1.3)/Math.max(1,duration-2.6)),q=p*p*(3-2*p);
 const [url,topText='.10',bottomText='.90']=content.items,top=Number(topText),bottom=Number(bottomText),w=996,h=w*2780/1264,view=1280,travel=Math.max(0,h*(bottom-top)-view),offset=h*top+travel*q;
 return <svg data-journey-mode="source" viewBox="0 0 1080 1920" width="100%" height="100%" style={{fontFamily:'PingFang SC,sans-serif'}}>
 <defs><clipPath id={`dialogue-${content.title.length}-${Math.round(duration*1000)}`}><rect x="42" y="380" width={w} height={view} rx="8"/></clipPath></defs>
 <rect width="1080" height="1920" fill="#eef0f1"/>
 <text x="48" y="104" fontSize="23" letterSpacing="4" fill="#647785">TRAVEL JOURNAL / GPT</text>
 <text x="48" y="285" fontSize="46" fontWeight="650" fill="#1c303b">{content.title}</text>
 <text x="48" y="335" fontSize="25" fill="#566a75">{content.note.slice(9)}</text>
 <g clipPath={`url(#dialogue-${content.title.length}-${Math.round(duration*1000)})`}><rect x="42" y="380" width={w} height={view} fill="white"/><image href={url} x="42" y={380-offset} width={w} height={h}/></g>
 <path d="M48 1710H1032" stroke="#c0cbd0" strokeWidth="2"/><path d={`M48 1710H${48+984*clamp(t/duration)}`} stroke="#bb8456" strokeWidth="3"/>
 </svg>
}
