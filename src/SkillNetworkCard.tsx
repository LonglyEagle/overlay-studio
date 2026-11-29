import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {ScriptContent} from './arrangement'
import {ColorIcon} from './ColorIcon'
import {colorIcons,type ColorIconId} from './colorMotions'
import {networkDefaults,networkNodes,skillNetworkState,isNetworkMedia} from './skillNetwork'
import './skillNetwork.css'

const part=(id:string,label:string)=>({'data-part-id':id,'data-part-label':label})
const semanticFallbacks:Record<string,ColorIconId>={hyperframes:'html',whisper:'text',remotion:'video','video-use':'video','video-shotcraft':'storyboard'}
function Icon({id,time,motion}:{id:string;time:number;motion:number}){
  if(isNetworkMedia(id))return <img src={id} alt="" draggable={false}/>
  const kind=colorIcons.some(i=>i.id===id)?id as ColorIconId:semanticFallbacks[id]??'file'
 return <ColorIcon kind={kind} time={time} motion={motion}/>
}
export function SkillNetworkCard({content,elapsed,duration,portrait}:{content:ScriptContent;elapsed:number;duration:number;portrait:boolean}){
  const options={...networkDefaults(),...content.network},state=skillNetworkState(elapsed,duration),m=content.motion??1
  const items=content.items.slice(0,5),icons=options.icons??[],accent=options.accent!,theme=content.minimal?'transparent':options.theme
  const style={'--network-accent':accent,opacity:state.exit} as CSSProperties
  return <div className={`console-motion console-motion--${portrait?'portrait':content.placement}`} data-console-scene="consoleskillnet">
    <section className={`console-stage skill-network skill-network--${theme}`} style={style} {...part('panel','五路技能网络整体')}>
      <div className="skill-network-grid" {...part('grid','网格背景')}/>
      {content.title&&<header {...part('title','网络主标题')} style={{opacity:state.title,transform:`translateY(${(1-state.title)*10*m}px)`}}>{content.title}</header>}
      <svg viewBox="0 0 900 560" className="skill-network-wires" aria-hidden="true">
        {items.map((_,i)=>{const s=state.nodes[i];return <g key={i} {...part(`wire-${i}`,`发光连线 ${i+1}`)} opacity={s.wire}>
          <path className="skill-network-wire-glow" d={networkNodes[i].path} pathLength="1" strokeDasharray={`${s.wire} 1`}/>
          <path className="skill-network-wire" d={networkNodes[i].path} pathLength="1" strokeDasharray={`${s.wire} 1`}/>
          <path className="skill-network-pulse" d={networkNodes[i].path} pathLength="1" strokeDasharray=".055 .945" strokeDashoffset={-(options.direction==='in'?1-s.pulse:s.pulse)} opacity={s.pulseOpacity}/>
        </g>})}
      </svg>
      <div className="skill-network-core-enter" style={{opacity:state.core,transform:`translateY(${(1-state.core)*16*m}px) scale(${1-(1-state.core)*.09*m})`}}>
        <div className="skill-network-core" {...part('center','中心卡片')}>
          <div className="skill-network-core-icon" {...part('icon-center','中心图标')}><Icon id={icons[0]??'html'} time={elapsed} motion={m}/></div>
          <strong {...part('value','中心名称')}>{content.value}</strong>
        </div>
      </div>
      {items.map((text,i)=>{const s=state.nodes[i],node=networkNodes[i];return <div key={i} className="skill-network-node-enter" style={{left:`${node.x/9}%`,top:`${node.y/5.6}%`,opacity:s.card,transform:`translate(-50%,-50%) translate(${(450-node.x)*(1-s.card)*.09*m}px,${(334-node.y)*(1-s.card)*.09*m}px) scale(${1-(1-s.card)*.08*m})`}}>
        <div className="skill-network-node" {...part(`node-${i}`,`分支卡片 ${i+1}`)}>
          <div className="skill-network-node-icon" {...part(`icon-${i}`,`分支图标 ${i+1}`)}><Icon id={icons[i+1]??'file'} time={elapsed} motion={m}/></div>
          <strong {...part(`text-${i}`,`分支名称 ${i+1}`)} style={{fontSize:text.length>22?'1.35cqw':text.length>10?'1.45cqw':'1.7cqw'}}>{text}</strong>
        </div>
      </div>})}
      {content.note&&<footer {...part('note','网络补充说明')} style={{opacity:state.nodes[Math.max(0,items.length-1)].card}}>{content.note}</footer>}
    </section>
  </div>
}
export function SkillNetworkThumbnail(){return <div className="thumb skill-network-thumb"><svg viewBox="0 0 100 64" aria-hidden="true"><path d="M42 33C30 33 33 23 22 23 M50 29V16 M58 33C70 33 67 23 78 23 M42 40C30 40 33 49 22 49 M58 40C70 40 67 49 78 49"/>{[[14,17,16,13],[43,5,14,13],[70,17,16,13],[14,43,16,13],[70,43,16,13],[40,28,20,19]].map(([x,y,w,h],i)=><rect key={i} x={x} y={y} width={w} height={h} rx="3"/>)}</svg></div>}
export function SkillNetworkPreview({close}:{close:()=>void}){
  const [time,setTime]=useState(0),[playing,setPlaying]=useState(true),clock=useRef(0)
  const scrub=(value:string)=>{setPlaying(false);clock.current=Number(value);setTime(clock.current)}
  useEffect(()=>{if(!playing)return;let frame=0,last=performance.now();const tick=(now:number)=>{clock.current=(clock.current+(now-last)/1000)%7;last=now;setTime(clock.current);frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[playing])
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[close])
  const content:ScriptContent={title:'给 AI 配上 5 个 Skill，实现视频全流程',value:'AI 工作流',items:['HyperFrames','Whisper','Remotion\nAgent Skills','video-use','video-shotcraft'],note:'一套完整的 AI 剪辑工作流',placement:'bottom',network:networkDefaults()}
  return <div className="color-preview-dialog" role="dialog" aria-modal="true" aria-label="五路技能网络独立预览"><header><b>科技 · 五路技能网络</b><button type="button" onClick={close}>关闭预览</button></header><div className="color-preview-canvas skill-network-preview"><SkillNetworkCard content={content} elapsed={time} duration={7} portrait={false}/></div><label>逐帧预览 {time.toFixed(2)} 秒<input aria-label="动效独立预览进度" type="range" min="0" max="7" step={1/60} value={time} onInput={e=>scrub(e.currentTarget.value)} onChange={e=>scrub(e.currentTarget.value)}/></label><div><button type="button" onClick={()=>setPlaying(p=>!p)}>{playing?'暂停预览':'播放预览'}</button> <button type="button" onClick={()=>{clock.current=0;setTime(0);setPlaying(true)}}>重播</button></div><small>中心与分支可替换 · 曲线生长与流光 · 这里不会改动当前视频</small></div>
}
