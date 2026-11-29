import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {AiSphereScene} from './AiSphereScene'
import {aiSphereDefault,aiSphereSettings,type AiSphereOptions} from './aiSphereMotion'
import type {ScriptContent} from './arrangement'
import {placeholderImage} from './placeholderMedia'

export function AiSphereCard({content,elapsed}:{content:ScriptContent;elapsed:number}){
 const host=useRef<HTMLDivElement>(null),[size,setSize]=useState({width:1920,height:1080})
 useLayoutEffect(()=>{const el=host.current;if(!el)return;const measure=()=>setSize(old=>old.width===el.clientWidth&&old.height===el.clientHeight?old:{width:el.clientWidth,height:el.clientHeight});measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[])
 const scale=Math.max(.001,Math.min(size.width/1920,size.height/1080))
 return <div ref={host} data-ai-sphere-library="ailogosphere" style={{position:'absolute',inset:0}}>
  <div data-part-id="ai-sphere" data-part-label="AI 环绕球体" style={{position:'absolute',left:'50%',top:'50%',width:1920,height:1080,transform:`translate(-50%,-50%) scale(${scale})`}}>
   <AiSphereScene {...aiSphereSettings(content.aiSphere)} title={content.title} time={Math.max(0,elapsed)}/>
  </div>
 </div>
}
export function AiSphereThumbnail(){return <div className="thumb" style={{overflow:'hidden',background:'#080e24'}}><img alt="AI 球形环绕" src={placeholderImage('AI 软件环绕',{width:1920,height:1080,background:'#101A33',foreground:'#F4F7FF',accent:'#6C8DF5'})} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>}
export function AiSphereLibraryPreview({close}:{close:()=>void}){
 const [time,setTime]=useState(0),[playing,setPlaying]=useState(true),[theme,setTheme]=useState<AiSphereOptions['theme']>('dark'),clock=useRef(0)
 useEffect(()=>{if(!playing)return;let frame=0,last=performance.now();const tick=(now:number)=>{clock.current=(clock.current+(now-last)/1000)%16;last=now;setTime(clock.current);frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[playing])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[close])
 const content=aiSphereDefault();content.aiSphere={...aiSphereSettings(),theme}
 return <div className="color-preview-dialog" role="dialog" aria-modal="true" aria-label="AI 软件球形环绕独立预览"><header><b>AI 软件球形环绕 · 29 个 Logo · 16 秒一圈</b><button type="button" onClick={close}>关闭预览</button></header><div className="color-preview-canvas" style={{background:theme==='transparent'?'repeating-conic-gradient(#adb2bc 0% 25%, #e4e6eb 0% 50%) 0 0/20px 20px':'#080e24'}}><AiSphereCard content={content} elapsed={time}/></div><label>预览背景 <select aria-label="AI 环绕预览背景" value={theme} onChange={e=>setTheme(e.target.value as AiSphereOptions['theme'])}><option value="dark">深色</option><option value="light">浅色</option><option value="transparent">透明</option></select></label><label>逐帧预览 {time.toFixed(2)} 秒<input aria-label="AI 环绕独立预览进度" type="range" min="0" max="16" step={1/60} value={time} onChange={e=>{setPlaying(false);clock.current=Number(e.target.value);setTime(clock.current)}}/></label><button type="button" onClick={()=>setPlaying(p=>!p)}>{playing?'暂停预览':'播放预览'}</button><small>立体球面 · 近大远小 · 前清后淡 · 可循环；独立预览不添加到当前视频。</small></div>
}
