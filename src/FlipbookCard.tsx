import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {FlipbookScene} from '../remotion-flipbook/src/FlipbookScene'
import {BOOK_SECONDS,flipbookDefault,flipbookSettings,flipbookTime} from './flipbookMotion'
import type {ScriptContent} from './arrangement'

/** Same paper/illustration renderer as Remotion; no media, iframe or second clock. */
export function FlipbookCard({content,elapsed,duration}:{content:ScriptContent;elapsed:number;duration:number}){
 const host=useRef<HTMLDivElement>(null),[size,setSize]=useState({width:640,height:360})
 const instanceId=useId().replace(/:/g,'')
 useLayoutEffect(()=>{
  const element=host.current;if(!element)return
  const measure=()=>setSize(old=>old.width===element.clientWidth&&old.height===element.clientHeight?old:{width:element.clientWidth,height:element.clientHeight})
  measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect()
 },[])
 const scale=Math.max(.001,Math.min(size.width/640,size.height/360))
 return <div ref={host} data-flipbook-library="illustrationflipbook" style={{position:'absolute',inset:0}}>
  <div data-part-id="book" data-part-label="翻页书整体" style={{position:'absolute',left:'50%',top:'50%',width:640,height:360,transform:`translate(-50%,-50%) scale(${scale})`}}>
   <FlipbookScene {...flipbookSettings(content.flipbook)} time={flipbookTime(elapsed,duration)} viewportWidth={640} instanceId={instanceId}/>
  </div>
 </div>
}

export function FlipbookThumbnail(){
 return <div className="thumb" style={{background:'#23251f',position:'relative',overflow:'hidden'}}><div style={{position:'absolute',inset:'9px 5px',display:'flex',transform:'rotate(-5deg)',boxShadow:'0 5px 8px #0007',borderRadius:3,background:'#eee8d8'}}><svg width="100%" height="100%" viewBox="0 0 70 42" aria-hidden="true"><defs><pattern id="flipbook-thumb-dots" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".4" fill="#23231f"/></pattern></defs><path d="M35 0V42" stroke="#847b65"/><circle cx="17" cy="18" r="10" fill="url(#flipbook-thumb-dots)"/><circle cx="21" cy="15" r="8" fill="#eee8d8"/><path d="M40 32L50 9L61 26L65 18L69 32Z" fill="url(#flipbook-thumb-dots)"/></svg></div></div>
}

/** Only the preview transport uses wall time; the scene receives pure seconds. */
export function FlipbookLibraryPreview({close}:{close:()=>void}){
 const [time,setTime]=useState(0),[playing,setPlaying]=useState(true),clock=useRef(0)
 useEffect(()=>{if(!playing)return;let frame=0,last=performance.now();const tick=(now:number)=>{clock.current=Math.min(BOOK_SECONDS,clock.current+(now-last)/1000);last=now;setTime(clock.current);if(clock.current<BOOK_SECONDS)frame=requestAnimationFrame(tick);else setPlaying(false)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[playing])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[close])
 return <div className="color-preview-dialog" role="dialog" aria-modal="true" aria-label="插画翻页书独立预览"><header><b>插画翻页书 · 7.60 秒</b><button type="button" onClick={close}>关闭预览</button></header><div className="color-preview-canvas" style={{background:'#171817'}}><FlipbookCard content={flipbookDefault()} elapsed={time} duration={BOOK_SECONDS}/></div><label>逐帧预览 {time.toFixed(2)} 秒<input aria-label="翻页书独立预览进度" type="range" min="0" max={BOOK_SECONDS} step={1/60} value={time} onChange={e=>{setPlaying(false);clock.current=Number(e.target.value);setTime(clock.current)}}/></label><div><button type="button" onClick={()=>{if(clock.current>=BOOK_SECONDS){clock.current=0;setTime(0)}setPlaying(p=>!p)}}>{playing?'暂停预览':'播放预览'}</button> <button type="button" onClick={()=>{clock.current=0;setTime(0);setPlaying(true)}}>重播</button></div><small>固定书脊 · 六幅插画 · 正反纸面 · 最后打开状态停留。默认透明底，深色仅供查看；未加入当前视频。</small></div>
}
