import type{ScriptContent}from'./arrangement'
const ease=(t:number,d=0,s=.5)=>1-(1-Math.max(0,Math.min(1,(t-d)/s)))**3
export function ShoppingHookV3Card({content:c,elapsed:t}:{content:ScriptContent;elapsed:number}){
const mode=c.enterprise?.chapter?.split('/').at(-1),a=c.enterprise?.assets??[],ink='#172C3A',mint='#148A75',red='#EF4939',cream='#FFF9F0';
const txt=(s:string,x:number,y:number,z=48,color=ink)=><text x={x} y={y} fill={color} fontSize={z} fontWeight="850" textAnchor="middle">{s}</text>;
const pill=(s:string,x:number,y:number,w:number,color=mint)=><g><rect x={x} y={y} width={w} height="84" rx="42" fill={color}/>{txt(s,x+w/2,y+56,40,'white')}</g>;
const u=Math.max(0,Math.min(.9,t-.35)),settle=ease(t,1.25,.55),drop=ease(t,0,.35),wave=Math.sin(u*Math.PI*2/.9),bounce=Math.abs(wave)*Math.exp(-u*2.2),contact=Math.cos(u*Math.PI*4/.9)*Math.exp(-u*3);
const cx=720+(250-720)*settle,cy=(t<.35?-300+840*drop:540-140*bounce)+(160-540)*settle,scale=1-.54*settle,squash=t>=.35&&t<1.25?1-.19*contact:1,stretch=t>=.35&&t<1.25?1+.11*contact:1;
const exit=1-ease(t,mode==='hook'?4.25:2,.22);
return <svg data-shopping-detail-v3={mode} viewBox="0 0 1440 1080" width="100%" height="100%" style={{position:'absolute',inset:0,fontFamily:'PingFang SC,sans-serif'}}><defs><linearGradient id="detail-bag" x2="1" y2="1"><stop stopColor="#29B89C"/><stop offset="1" stopColor="#086C5B"/></linearGradient><linearGradient id="detail-ticket" x2="1" y2="1"><stop stopColor="#FFFFFF"/><stop offset="1" stopColor="#FFE9D5"/></linearGradient><filter id="detail-shadow" x="-30%" y="-40%" width="170%" height="190%"><feDropShadow dx="0" dy="17" stdDeviation="17" floodColor="#18372E" floodOpacity=".22"/></filter></defs><g opacity={exit}>
{mode==='hook'?<>
<ellipse cx={cx} cy={cy+160*scale} rx={335*scale*(1-bounce*.2)} ry={20*scale} fill="#253529" opacity={(.15-.07*bounce)*drop}/>
<g data-part-id="spring-logo" data-part-label="弹簧落入双11" data-logo-y={cy.toFixed(2)} data-logo-scale={scale.toFixed(3)} transform={`translate(${cx} ${cy}) scale(${scale*stretch} ${scale*squash})`} filter="url(#detail-shadow)"><image href={a[0]?.url} x="-480" y="-176" width="960" height="352" preserveAspectRatio="xMidYMid meet"/></g>
<g opacity={ease(t,1.9,.35)} transform={`translate(${(1-ease(t,1.9))*(-150)} 0)`}>{pill('都在教你买得便宜',45,300,500,ink)}</g>
<g opacity={ease(t,3,.4)} transform={`translate(${(1-ease(t,3)) * 200} 0) rotate(${(1-ease(t,3))*12} 320 500)`}>{pill('我，反着来',45,440,500,red)}<path d="M460 590H150M200 545L150 590L200 635" stroke={mint} strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" fill="none"/></g>
</>:<>
<rect width="1440" height="1080" fill={cream}/><circle cx="1220" cy="150" r="370" fill="#E6F1E9"/><circle cx="70" cy="1000" r="370" fill="#FFECDD"/>{txt('每年双11，都特别神奇',720,150,66)}
<g transform={`translate(720 575) rotate(${(1-ease(t,0,.7))*-14}) scale(${.75+.25*ease(t)})`} filter="url(#detail-shadow)">
<ellipse cy="292" rx="360" ry="36" fill="#163F2D" opacity=".12"/>
<path d="M-285-130L245-130L290-65V260L-245 290L-285 230Z" fill="url(#detail-bag)"/>
<path d="M245-130L290-65V260L245 225Z" fill="#075C4E"/>
<path d="M-285-130L-245-65H290L245-130Z" fill="#93D2BB"/>
<path d="M-230-70Q-45-190 230-70L230-40H-230Z" fill="#063E35"/>
<g transform={`translate(0 -90) rotate(${-18*ease(t,.15,.6)} -250 0)`}><path d="M-285-40H245L285-100H-245Z" fill="#3BAF91" stroke="#89C9AD" strokeWidth="3"/></g>
<path d="M-120-105V-185Q-120-265-20-265Q80-265 80-185V-105" stroke="#D7EEE2" strokeWidth="20" fill="none"/>{txt('惊喜',-30,155,75,'#E2F6EB')}
</g>
{['满减','优惠券','限时折扣'].map((s,i)=>{const q=ease(t,.3+i*.22,.65),x=720+[-370,30,390][i]*q,y=500+[-140,-250,-110][i]*q;return <g opacity={q} transform={`translate(${x} ${y}) rotate(${[-20,8,23][i]*q}) scale(${.35+.65*q})`} filter="url(#detail-shadow)"><path d="M-155-70H155V-23Q125 0 155 23V70H-155V23Q-125 0-155-23Z" fill={i===1?red:'url(#detail-ticket)'} stroke="#DFC9AE" strokeWidth="2"/>{txt(s,0,17,43,i===1?'white':ink)}</g>})}
<g opacity={ease(t,1.45,.5)} transform={`translate(1030 ${610-(ease(t,1.45,.5))*85}) rotate(${8*(1-ease(t,1.45))})`} filter="url(#detail-shadow)"><rect x="-45" y="-25" width="80" height="55" rx="10" fill="#A9CFBD"/><rect x="-70" y="20" width="130" height="210" rx="32" fill="#F4F8EC" stroke="#C4D4C8" strokeWidth="4"/><rect x="-48" y="77" width="86" height="95" rx="15" fill="#B8DFD0"/><path d="M-5 92Q-45 145-5 155Q35 145-5 92" fill={mint}/></g>
<path d="M1080 300L1100 265L1120 300L1155 320L1120 340L1100 375L1080 340L1045 320Z" fill="#F4BA55" opacity={ease(t,.7)}/>
</>}
</g></svg>
}
