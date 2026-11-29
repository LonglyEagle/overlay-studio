import {useId,type CSSProperties} from 'react'
import type {ScriptContent} from './arrangement'
import {consoleEase as ease,clampConsole as clamp} from './consoleMotions'
import './consoleDiagrams.css'

const ids=['consolehub','consolecycle','consolechat','consolesnake'] as const
type Diagram=typeof ids[number]
export const isConsoleDiagram=(id:string):id is Diagram=>ids.some(s=>s===id)
const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
function Glyph({text='',index=0}:{text?:string;index?:number}){
 const kind=/自动/.test(text)?'cpu':/技能|skill/i.test(text)?'code':/特效/.test(text)?'spark':/封面|图片|素材/.test(text)?'image':/字幕|稿|整理|交付/.test(text)?'file':/迭代|修改|持续/.test(text)?'cycle':/提示|意见|反馈/.test(text)?'chat':/剪辑|视频/.test(text)?'video':/检查|试错/.test(text)?'tool':/每天|上新/.test(text)?'calendar':['spark','file','cycle','chat','video'][index%5]
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 {kind==='cpu'?<><rect x="5" y="5" width="14" height="14" rx="1"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v4 M15 1v4 M9 19v4 M15 19v4 M1 9h4 M1 15h4 M19 9h4 M19 15h4"/></>:kind==='code'?<path d="m8 5-6 7 6 7 M16 5l6 7-6 7 M14 2l-4 20"/>:kind==='image'?<><rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="8" cy="9" r="1.5"/><path d="m4 18 6-6 4 3 3-5 4 7"/></>:kind==='file'?<><path d="M6 3h8l4 4v14H6Z M14 3v5h4 M9 12h6 M9 16h6"/></>:kind==='cycle'?<><path d="M20 4v6h-6 M4 20v-6h6 M4 10a8 8 0 0 1 14-5 M20 14A8 8 0 0 1 6 19"/></>:kind==='chat'?<path d="M3 4h18v13H9l-6 5Z"/>:kind==='video'?<><rect x="2" y="5" width="14" height="14" rx="1"/><path d="m16 9 6-4v14l-6-4"/></>:kind==='calendar'?<><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 2v6 M17 2v6 M3 11h18"/></>:kind==='tool'?<path d="m14 3-3 5 4 4 5-3a7 7 0 0 1-8 7l-6 6-4-4 6-6a7 7 0 0 1 6-9Z"/>:<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>}
 </svg>
}
export function ConsoleDiagramCard({scene,content,elapsed,duration,portrait}:{scene:Diagram;content:ScriptContent;elapsed:number;duration:number;portrait:boolean}){
 const uid=useId().replaceAll(':',''),t=Math.max(0,elapsed),m=content.motion??1
 const color=content.palette==='warm'?'#ffbd72':content.palette==='indigo'?'#aa9bff':content.palette==='flow'?'#7ae9bd':content.palette==='symbol'?'#f49dcc':'#79c7ff'
 const en=(delay=0)=>ease((t-delay)/.48)
 const count=scene==='consolesnake'?5:4,items=content.items.slice(0,count)
 // Leave time to read the completed layout even when the card is shortened.
 const step=Math.min(.7,Math.max(.22,(duration-1.7)/Math.max(1,items.length)))
 const style={'--console-accent':color,'--console-base':color,opacity:ease((duration-t)/.25)} as CSSProperties
 const label=(text:string,id:string,x:number,y:number,w:number,h:number,size=27,align='center')=><foreignObject x={x} y={y} width={w} height={h}><div {...part(id,id==='title'?'中心 / 主标题':id.startsWith('text-')?'节点文字':'补充文字')} className="console-diagram-text" style={{fontSize:size,textAlign:align as 'center'|'left'}}>{text}</div></foreignObject>
 const icon=(text:string,i:number,x:number,y:number,size=30)=><foreignObject x={x} y={y} width={size} height={size}><div className="console-diagram-icon"><Glyph text={text} index={i}/></div></foreignObject>
 const wire=(d:string,i:number,x:number,y:number)=>{
   const p=en(.15+i*step),pulse=(Math.max(0,t-.45-i*step)*.48)%1
   return <g key={i} opacity={p} {...part(`wire-${i}`,`连接线 ${i+1}`)}><path d={d} fill="none" stroke={color} opacity=".18" strokeWidth="2"/><path d={d} fill="none" stroke={color} strokeWidth="2" pathLength="1" strokeDasharray={`${p} 1`} markerEnd={p>.98?`url(#${uid}-arrow)`:undefined}/><circle cx={x} cy={y} r="2" fill={color} opacity={.35+.4*Math.sin(t*2+i)}/><path d={d} fill="none" stroke="#effbff" strokeWidth="5" pathLength="1" strokeDasharray=".012 .988" strokeDashoffset={-pulse} opacity={en(.65+i*step)} style={{filter:`drop-shadow(0 0 ${7*m}px ${color})`}}/></g>
 }
 const box=(text:string,i:number,x:number,y:number,w=218,h=76)=> <g key={i} opacity={en(.12+i*step)} transform={`translate(0 ${(1-en(.12+i*step))*12*m})`} {...part(`node-${i}`,`节点 ${i+1}`)}><rect x={x} y={y} width={w} height={h} rx="11" fill={`url(#${uid}-glass)`} stroke={color} strokeOpacity={.22+.4*en(.3+i*step)}/>{icon(text,i,x+17,y+h/2-14,28)}{label(text,`text-${i}`,x+55,y+9,w-65,h-18,Math.min(28,text.length>10?22:28),'left')}</g>
 return <div className={`console-motion console-motion--${scene} console-motion--${portrait?'portrait':content.placement}`} data-console-scene={scene}>
 <section className="console-stage console-diagram-stage" style={style} {...part('panel','科技流程动效整体')}>
 <svg className="console-diagram-svg" viewBox="0 0 900 560">
 <defs><radialGradient id={`${uid}-halo`}><stop stopColor={color} stopOpacity=".3"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient><linearGradient id={`${uid}-glass`} x2="0" y2="1"><stop stopColor="#1c222c"/><stop offset="1" stopColor="#0c1118"/></linearGradient><marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="m0 0 9 5-9 5 3-5Z" fill={color}/></marker></defs>
 <rect width="900" height="560" rx="14" fill="#080d13" opacity={content.minimal?.5:1}/>
 {[...Array(10)].map((_,i)=><path key={i} d={`M${45+i*90} 0v560`} stroke={color} opacity=".04"/>)}
 <ellipse cx="450" cy="280" rx="260" ry="250" fill={`url(#${uid}-halo)`}/>
 {scene==='consolehub'&&<>
 {['M450 218 V120','M512 280 H720','M450 342 V442','M388 280 H180'].slice(0,items.length).map((d,i)=>wire(d,i,450,280))}
 <g opacity={en()} {...part('center','中心模块')}><rect x="388" y="218" width="124" height="124" rx="11" fill={`url(#${uid}-glass)`} stroke={color}/>{icon('自动剪辑',0,432,235,36)}{label(content.title,'title',393,280,114,53,26)}</g>
 {items.map((text,i)=>{const [x,y]=[[350,60],[720,247],[350,444],[12,247]][i];return box(text,i,x,y,i%2?168:200,64)})}
 </>}
 {scene==='consolecycle'&&<>
 {[181,215,249].map((r,i)=><circle key={r} cx="450" cy="275" r={r} fill="none" stroke={color} strokeWidth={i===0?2.5:1.4} opacity={.5-i*.12} pathLength="1" strokeDasharray={`${en(.1+i*.1)} 1`} transform="rotate(-90 450 275)"/>)}
 <circle cx="450" cy="275" r="106" fill={`url(#${uid}-glass)`} stroke={color} strokeOpacity=".35"/>{label(content.title,'title',354,225,192,100,32)}
 {items.map((text,i)=>{const n=items.length,a=(-30+i*360/Math.max(1,n))*Math.PI/180,b=a+360/Math.max(1,n)*Math.PI/180,r=181,x=450+r*Math.cos(a),y=275+r*Math.sin(a),endX=450+r*Math.cos(b-.27),endY=275+r*Math.sin(b-.27),startX=450+r*Math.cos(a+.27),startY=275+r*Math.sin(a+.27);return <g key={i} opacity={en(.18+i*step)} {...part(`node-${i}`,`循环节点 ${i+1}`)}>{wire(`M${startX} ${startY} A181 181 0 ${n===1?1:0} 1 ${endX} ${endY}`,i,x,y)}<circle cx={x} cy={y} r="35" fill={`url(#${uid}-glass)`} stroke={color} strokeWidth="1.8"/>{icon(text,i,x-15,y-15)}{label(text,`text-${i}`,x-100,y+(Math.sin(a)>.4?41:-87),200,47,26)}</g>})}
 </>}
 {scene==='consolesnake'&&<>
 {label(content.title,'title',50,27,800,55,30)}
 {['M283 179 H332','M563 179 H612','M733 219 C855 258 855 296 733 341','M623 390 H573'].slice(0,Math.max(0,items.length-1)).map((d,i)=>wire(d,i,450,280))}
 {items.map((text,i)=>{const [x,y]=[[45,140],[335,140],[625,140],[625,350],[335,350]][i];return box(text,i,x,y,230,80)})}
 </>}
 </svg>
 {scene==='consolechat'&&<div className="console-chat-window" style={{opacity:en()}} {...part('chat','AI对话窗口')}>
 <header><b className="console-chat-avatar">✧</b><div><strong {...part('title','对话标题')}>{content.title}</strong><small><i/> 随时为你解答</small></div></header>
 <div className="console-chat-messages">{items.map((text,i)=>{const start=.35+i*Math.min(1.4,Math.max(.45,(duration-1.6)/Math.max(1,items.length))),letters=Math.floor(Math.max(0,t-start-.18)*Math.max(22,Array.from(text).length/.9));return <div key={i} className={`console-chat-message ${i%2?'is-ai':'is-user'}`} {...part(`node-${i}`,`消息 ${i+1}`)} style={{opacity:en(start),transform:`translateY(${(1-en(start))*10*m}px)`}}>{i%2===1&&<b className="console-chat-avatar">✧</b>}<div><span {...part(`text-${i}`,`消息文字 ${i+1}`)}>{Array.from(text).slice(0,letters).join('')}{letters<Array.from(text).length&&<i className="console-chat-cursor"/>}</span>{i%2===1&&<div className="console-chat-reactions" style={{opacity:en(start+1)}}><i>♡</i><i>↗</i><i>↻</i><b>♥</b></div>}</div></div>})}</div>
 <footer {...part('input','输入栏')}><span>有问题，尽管问…</span><i className="console-chat-cursor" style={{opacity:Math.floor(t*2)%2?.3:1}}/><b>↑</b></footer>
 </div>}
 {content.note&&<div className="console-diagram-note" {...part('note','补充说明')}>{content.note}</div>}
 </section></div>
}
export function ConsoleDiagramThumbnail({scene}:{scene:Diagram}){
 return <div className="thumb thumb--console"><svg viewBox="0 0 100 64" aria-hidden="true">
 {scene==='consolehub'?<><rect x="40" y="23" width="20" height="20" rx="3"/><path d="M50 23V6 M60 33h30 M50 43v16 M40 33H10"/>{[[50,6],[90,33],[50,59],[10,33]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4"/>)}</>:
 scene==='consolecycle'?<><circle cx="50" cy="32" r="24"/><circle cx="50" cy="32" r="13"/><path d="m68 10 4 10-10-2 M30 53l-4-10 10 2"/></>:
 scene==='consolechat'?<><rect x="8" y="7" width="84" height="50" rx="5"/><path d="M44 20h38v11H44Z M18 36h50v10H18Z M18 51h64"/></>:
 <><path d="M12 18H85V47H42"/>{[[12,18],[48,18],[85,18],[85,47],[42,47]].map(([x,y],i)=><rect key={i} x={x-10} y={y-6} width="20" height="12" rx="2"/>)}</>}
 </svg></div>
}
