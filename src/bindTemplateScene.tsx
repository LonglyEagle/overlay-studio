import {Children,cloneElement,isValidElement,createElement,type ReactNode,type ReactElement} from 'react'
import type {TemplateBinding} from './templateBinding'
const units=(s:string)=>Array.from(s).reduce((n,c)=>n+(/[^\x00-\xff]/.test(c)?1:/\s/.test(c)?.3:.56),0)
/** Keep the saved vector choreography, replace its content slots before React creates DOM. */
export function bindTemplateScene(tree:ReactNode,binding?:TemplateBinding):ReactNode{
 if(!binding)return tree
 const slots=[...new Set(binding.labels.filter(Boolean))],mapped=new Map<string,string>();let cursor=0
 const label=(raw:string)=>{if(!raw.trim())return raw;if(raw===binding.title||slots.includes(raw))return raw;if(/^0[1-9]$/.test(raw))return raw;if(mapped.has(raw))return mapped.get(raw)!;const value=slots[cursor++]??'';mapped.set(raw,value);return value}
 const gate=(value:string)=>{const at=value===binding.title?binding.titleTime:binding.labelTimes?.[binding.labels.indexOf(value)];return at===undefined||binding.elapsed===undefined?1:Math.max(0,Math.min(1,(binding.elapsed-at)/.12))}
 const visit=(node:ReactNode):ReactNode=>{
  if(!isValidElement(node))return node
  const el=node as ReactElement<Record<string,unknown>>,p=el.props,next:Record<string,unknown>={}
  if(el.type==='svg'&&(binding.stage||binding.evidence)){
   const children=Children.toArray(p.children as ReactNode),defs=children.filter(n=>isValidElement(n)&&n.type==='defs'),content=children.filter(n=>!isValidElement(n)||n.type!=='defs'),box=String(p.viewBox??'0 0 1440 1080').split(/\s+/).map(Number),width=box[2],height=box[3],paper=binding.family==='canton'?'#edf3fa':'#F7F9FF'
   const stage=cloneElement(el,{},createElement('rect',{key:'smart-paper',width,height,fill:paper}),...defs.map(visit),...(binding.evidence?[createElement('text',{key:'smart-title',x:width*.05,y:height*.13,fontSize:Math.min(62,width*.82/Math.max(1,binding.title.length)),fill:'#23233F',fontWeight:850,'data-template-text':true},binding.title),createElement('path',{key:'smart-rule',d:`M${width*.05} ${height*.165}H${width*.83}`,stroke:'#7139E7',strokeWidth:7,strokeLinecap:'round'})]:[createElement('g',{key:'smart-content'},...content.map(visit))]))
   return stage
  }
  if(el.type==='image'){
   if(!binding.assetUrl){const x=Number(p.x)||0,y=Number(p.y)||0,w=Number(p.width)||64,h=Number(p.height)||64;return createElement('text',{key:el.key,x:x+w/2,y:y+h*.7,textAnchor:'middle',fill:'#245BFF',fontSize:Math.min(w,h)*.6,fontWeight:800},binding.title[0]??'')}
   next.href=binding.assetUrl;next['xlinkHref']=undefined
  }
  if(el.type==='text'||el.type==='tspan'){
   const raw=Children.toArray(p.children as ReactNode).map(n=>typeof n==='string'||typeof n==='number'?String(n):'').join('')
   if(raw){const value=label(raw),size=Number(p.fontSize);next.children=value
    if(Number.isFinite(size)&&value!==raw){const width=Math.max(130,units(raw)*size*1.35),long=units(value)>units(raw)*2&&size>=65&&value.length>5
     if(long){const at=Math.ceil(value.length/2),lines=[value.slice(0,at),value.slice(at)],font=Math.min(size,width/Math.max(...lines.map(units)));next.fontSize=font;next.children=lines.map((line,i)=>createElement('tspan',{key:i,x:p.x,dy:i?font*1.08:-font*.3},line))}
     else next.fontSize=Math.min(size,width/Math.max(1,units(value)))
    }
    next.opacity=Number(p.opacity??1)*gate(value);next['data-template-text']=true;return cloneElement(el,next)
   }
  }
  if(typeof p.label==='string'){const value=label(p.label);next.label=gate(value)>0?value:''}
  if(p.children!==undefined)next.children=Children.map(p.children as ReactNode,visit)
  return cloneElement(el,next)
 }
 return visit(tree)
}
