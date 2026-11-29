import {useLayoutEffect,useRef,type ReactNode} from 'react'
import {triggerEnvelope,type KeywordTrigger} from './keywordTriggers'
import './keywordTriggers.css'

const properties=['--kw-scale','--kw-bright','--kw-glow','--kw-color','--kw-opacity']
function clear(node:HTMLElement){node.classList.remove('kw-reacting','kw-colored');node.removeAttribute('data-keyword-active');for(const key of properties)node.style.removeProperty(key)}
/** Independent of wall time: seeking forwards/backwards and MP4/MOV share the same state. */
export function KeywordTriggerHost({triggers,time,children}:{triggers?:KeywordTrigger[];time:number;children:ReactNode}){
 const root=useRef<HTMLDivElement>(null),touched=useRef(new Set<HTMLElement>())
 useLayoutEffect(()=>{
  for(const node of touched.current)clear(node);touched.current.clear()
  if(!root.current||!triggers?.length)return
  const parts=[...root.current.querySelectorAll<HTMLElement>('[data-part-id],[data-editor-part]')]
  const states=new Map<HTMLElement,{scale:number;bright:number;glow:number;opacity:number;color:string;colored:boolean;words:string[]}>()
  const get=(node:HTMLElement)=>{let s=states.get(node);if(!s){s={scale:1,bright:1,glow:0,opacity:1,color:'#a8cfff',colored:false,words:[]};states.set(node,s)}return s}
  const active=triggers.map(t=>({t,weight:triggerEnvelope(t,time)})).filter(e=>e.weight>0)
  const targets=new Set(active.flatMap(({t})=>parts.filter(n=>n.dataset.partId===t.target||n.dataset.editorPart===t.target)))
  for(const {t,weight} of active){
   const nodes=parts.filter(n=>n.dataset.partId===t.target||n.dataset.editorPart===t.target),p=weight*t.strength
   for(const node of nodes){
    const s=get(node);s.words.push(t.keyword);s.color=t.color
    if(t.action==='color'){s.colored=true;s.color=`color-mix(in srgb, ${t.color} ${weight*100}%, ${getComputedStyle(node).color})`;s.bright=Math.max(s.bright,1+.12*p)}
    else if(t.action==='pulse'){s.scale=Math.max(s.scale,1+.12*p*Math.sin(Math.PI*(time-t.start)/(t.end-t.start)));s.glow=Math.max(s.glow,.35*p)}
    else {s.bright=Math.max(s.bright,1+.35*p);s.glow=Math.max(s.glow,.75*p)}
    if(t.action==='focus'){
     for(const sibling of [...(node.parentElement?.children??[])] as HTMLElement[]){
      if(sibling===node||targets.has(sibling)||[...targets].some(n=>sibling.contains(n))||!parts.includes(sibling))continue
      get(sibling).opacity=Math.min(get(sibling).opacity,1-.65*weight)
     }
    }
   }
  }
  for(const [node,s]of states){
   node.classList.add('kw-reacting');node.classList.toggle('kw-colored',s.colored);node.dataset.keywordActive=s.words.join(' / ')
   node.style.setProperty('--kw-scale',String(s.scale));node.style.setProperty('--kw-bright',String(s.bright));node.style.setProperty('--kw-glow',`${s.glow}cqw`);node.style.setProperty('--kw-color',s.color);node.style.setProperty('--kw-opacity',String(s.opacity));touched.current.add(node)
  }
 })
 useLayoutEffect(()=>()=>{for(const node of touched.current)clear(node)},[])
 return triggers?.length?<div className="keyword-trigger-host" ref={root}>{children}</div>:children
}
