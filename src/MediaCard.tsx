import {useEffect,useRef,useState,isValidElement,type CSSProperties,type ReactNode} from 'react'
import {mediaFrames,mediaMotions,type MediaPresentation} from './mediaPresentation'
export function MediaCard({presentation={},children,time}:{presentation?:MediaPresentation;children:ReactNode;time?:number}){
 const screen=useRef<HTMLDivElement>(null),[fit,setFit]=useState({x:0,y:0,width:1,height:1});const c=presentation.crop,mediaKey=isValidElement<{src?:string}>(children)?children.props.src:undefined
 useEffect(()=>{const el=screen.current;if(!el)return;const update=()=>{const media=el.querySelector('img,video') as HTMLImageElement|HTMLVideoElement|null;if(!media||presentation.fit==='cover'||c){setFit({x:0,y:0,width:1,height:1});return}const w=media instanceof HTMLImageElement?media.naturalWidth:media.videoWidth,h=media instanceof HTMLImageElement?media.naturalHeight:media.videoHeight;if(!w||!h||!el.clientWidth||!el.clientHeight)return;const q=Math.min(el.clientWidth/w,el.clientHeight/h),width=w*q/el.clientWidth,height=h*q/el.clientHeight;setFit(previous=>Math.abs(previous.width-width)+Math.abs(previous.height-height)<.00001?previous:{x:(1-width)/2,y:(1-height)/2,width,height})};const observer=new ResizeObserver(update);observer.observe(el);el.addEventListener('load',update,true);el.addEventListener('loadedmetadata',update,true);update();return()=>{observer.disconnect();el.removeEventListener('load',update,true);el.removeEventListener('loadedmetadata',update,true)}},[presentation.fit,mediaKey,c])
 const geometry=c?{x:-c.x/c.width,y:-c.y/c.height,width:1/c.width,height:1/c.height}:fit
 return <div className={`media-card media-card--${presentation.frame??'plain'} ${presentation.captionPlacement==='below'?'media-card--caption-below':''}`} style={{'--media-fit':presentation.fit??'contain','--phone-aspect':presentation.phoneAspect??'9/16'} as CSSProperties}>
  {presentation.frame==='web'&&<div className="media-browser-bar"><i/><i/><i/><span>{presentation.title||'资料引用'}</span></div>}
  <div className="media-card-screen" ref={screen}>{c?<div className="media-card-crop" style={{position:'absolute',left:`${-c.x/c.width*100}%`,top:`${-c.y/c.height*100}%`,width:`${100/c.width}%`,height:`${100/c.height}%`}}>{children}</div>:children}{presentation.highlights?.filter(r=>time===undefined||(r.start===undefined||time>=r.start)&&(r.end===undefined||time<r.end)).map((r,i)=><div key={i} data-media-highlight="true" aria-hidden="true" style={{position:'absolute',pointerEvents:'none',left:`${(geometry.x+r.x*geometry.width)*100}%`,top:`${(geometry.y+r.y*geometry.height)*100}%`,width:`${r.width*geometry.width*100}%`,height:`${r.height*geometry.height*100}%`,background:'rgba(255,212,71,.16)',border:'3px solid #ff6b35',borderRadius:12,boxShadow:'0 0 0 3px rgba(255,255,255,.8), 0 0 22px rgba(255,107,53,.5)'}}/>)}</div>
  {presentation.title&&presentation.frame!=='web'&&<div className={`media-card-title ${presentation.captionPlacement==='below'?'media-card-title--below':''}`}>{presentation.title}</div>}
 </div>
}
export function MediaControls({value={},onChange}:{value?:MediaPresentation;onChange:(p:MediaPresentation)=>void}){
 const patch=(p:MediaPresentation)=>onChange({...value,...p})
 return <div className="media-presentation-controls">
  <label>素材样式<select value={value.frame??'plain'} onChange={e=>patch({frame:e.target.value as MediaPresentation['frame']})}>{mediaFrames.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
  {value.frame==='phone'&&<label>手机比例<select value={value.phoneAspect??'9/16'} onChange={e=>patch({phoneAspect:e.target.value as MediaPresentation['phoneAspect']})}><option value="9/16">9:16</option><option value="9/19.5">9:19.5</option></select></label>}
  <label>画面适配<select value={value.fit??'contain'} onChange={e=>patch({fit:e.target.value as MediaPresentation['fit']})}><option value="contain">完整显示</option><option value="cover">裁切铺满</option></select></label>
  <label>进出动画<select value={value.motion??'none'} onChange={e=>patch({motion:e.target.value as MediaPresentation['motion']})}>{mediaMotions.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
  <label>动画时长（秒）<input type="number" min="0.1" max="2" step="0.1" value={value.motionDuration??.55} onChange={e=>patch({motionDuration:Math.max(.1,Math.min(2,Number(e.target.value)||.55))})}/></label>
  <label>素材标题<input maxLength={160} value={value.title??''} onChange={e=>patch({title:e.target.value})}/></label>
  <label>来源标题位置<select value={value.captionPlacement??'overlay'} onChange={e=>patch({captionPlacement:e.target.value as MediaPresentation['captionPlacement']})}><option value="overlay">图内底部</option><option value="below">图外下方（不遮正文）</option></select></label>
 </div>
}
