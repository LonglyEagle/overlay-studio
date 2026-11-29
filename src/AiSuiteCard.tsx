import {PortraitMotionCard} from './PortraitReferenceScenes'
import {PortraitMotionControls} from './PortraitMotionControls'
import {isPortraitMotion} from './portraitMotion'
import {ReferencePackCard} from './ReferencePackCard'
import {ReferencePackControls} from './ReferencePackControls'
import {isReferencePack} from './referencePackMotion'
import {ReferenceShowcaseScene} from './ReferenceShowcaseScenes'
import {ReferenceShowcaseControls} from './ReferenceShowcaseControls'
import {isReference} from './referenceShowcaseMotion'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import type {ScriptContent} from './arrangement'
import {aiSuiteCatalog,isAiSuite,suiteThumbnailPath,showcaseSettings,softwareNames,suiteDefault,suiteDuration,type AiSuiteId,type AiShowcaseOptions} from './aiSuiteMotion'
import {phoneTime,phoneUniverseSettings,type PhoneUniverseOptions} from './phoneUniverseMotion'
import {PhoneUniverseScene} from './PhoneUniverseScene'
import {AiCircleFocusScene,AiRankPyramidScene} from './AiShowcaseScenes'

export function AiSuiteCard({scene,content,elapsed,duration}:{scene:AiSuiteId;content:ScriptContent;elapsed:number;duration:number}){
 const host=useRef<HTMLDivElement>(null),[size,setSize]=useState({width:1920,height:1080})
 useLayoutEffect(()=>{const el=host.current;if(!el)return;const measure=()=>setSize(old=>old.width===el.clientWidth&&old.height===el.clientHeight?old:{width:el.clientWidth,height:el.clientHeight});measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[])
 const scale=Math.max(.001,Math.min(size.width/1920,size.height/1080)),time=Math.max(0,Math.min(suiteDuration(scene),elapsed/Math.max(.1,duration)*suiteDuration(scene)))
 if(isReferencePack(scene))return <ReferencePackCard scene={scene} content={content} elapsed={elapsed} duration={duration}/>
 if(isPortraitMotion(scene))return <PortraitMotionCard scene={scene} content={content} elapsed={elapsed}/>
 return <div ref={host} data-ai-suite={scene} style={{position:'absolute',inset:0}}><div data-part-id="ai-suite-scene" data-part-label={aiSuiteCatalog.find(s=>s.id===scene)?.name} style={{position:'absolute',width:1920,height:1080,left:'50%',top:'50%',transform:`translate(-50%,-50%) scale(${scale})`}}>
  {isReference(scene)?<ReferenceShowcaseScene scene={scene} time={time} options={content.referenceShowcase}/>:scene==='phoneuniverse'?<PhoneUniverseScene {...phoneUniverseSettings(content.phoneUniverse)} time={phoneTime(elapsed,duration)}/>:scene==='aicirclefocus'?<AiCircleFocusScene time={time} options={showcaseSettings(content.aiShowcase)}/>:<AiRankPyramidScene time={time} options={showcaseSettings(content.aiShowcase)}/>}
 </div></div>
}
export function AiSuiteThumbnail({scene}:{scene:AiSuiteId}){return <div className="thumb" style={{overflow:'hidden',background:scene==='airankpyramid'?'#e6effe':'#0c1425'}}><img alt={aiSuiteCatalog.find(s=>s.id===scene)?.name} src={suiteThumbnailPath(scene)} style={{width:'100%',height:'100%',objectFit:isPortraitMotion(scene)?'contain':'cover'}}/></div>}
export function AiSuiteControls({scene,content,update}:{scene:string;content:ScriptContent;update:(patch:Partial<ScriptContent>)=>void}){
 if(!isAiSuite(scene))return null
 if(isPortraitMotion(scene))return <PortraitMotionControls scene={scene} content={content} update={update}/>
 if(isReferencePack(scene))return <ReferencePackControls scene={scene} content={content} update={update}/>
 if(isReference(scene))return <ReferenceShowcaseControls scene={scene} content={content} update={update}/>
 const p=phoneUniverseSettings(content.phoneUniverse),o=showcaseSettings(content.aiShowcase)
 const phone=(patch:Partial<PhoneUniverseOptions>)=>update({phoneUniverse:phoneUniverseSettings({...p,...patch})}),show=(patch:Partial<AiShowcaseOptions>)=>update({aiShowcase:showcaseSettings({...o,...patch})})
 return scene==='phoneuniverse'?<>
  <label className="control-field"><span>手机场景背景</span><select value={p.background} onChange={e=>phone({background:e.target.value as PhoneUniverseOptions['background']})}><option value="dark">冷蓝深色</option><option value="transparent">透明</option></select></label>
  <label className="control-field"><span>锁屏时间</span><input type="time" value={p.clock} onChange={e=>phone({clock:e.target.value})}/></label>
  <label className="control-field"><span>图库卡片 {p.cards} 张</span><input type="range" min="8" max="16" step="1" value={p.cards} onChange={e=>phone({cards:Number(e.target.value)})}/></label>
  <label className="control-field"><span>运镜幅度 {Math.round(p.cameraMotion*100)}%</span><input type="range" min="40" max="140" step="1" value={p.cameraMotion*100} onChange={e=>phone({cameraMotion:Number(e.target.value)/100})}/></label>
 </>:<>
  <label className="control-field"><span>场景背景</span><select value={o.background} onChange={e=>show({background:e.target.value as AiShowcaseOptions['background']})}><option value="light">浅蓝</option><option value="dark">深色</option><option value="transparent">透明</option></select></label>
  <label className="control-field"><span>{scene==='airankpyramid'?'从底层升至塔顶的软件':'点击放大的软件'}</span><select value={o.selected} onChange={e=>show({selected:e.target.value})}>{softwareNames.map(n=><option key={n}>{n}</option>)}</select></label>
  <label className="control-field"><span>显示软件名称</span><input type="checkbox" checked={o.labels} onChange={e=>show({labels:e.target.checked})}/></label>
  <label className="control-field"><span>动作开始 {o.actionAt.toFixed(1)} 秒（标准节奏）</span><input type="range" min="2" max="6" step=".1" value={o.actionAt} onChange={e=>show({actionAt:Number(e.target.value)})}/></label>
  {scene==='airankpyramid'&&<details><summary>编辑初始排名</summary><small>本排序用于动画演示，可按自己的评判调整；选中软件固定由底层跃升。</small>{o.order.filter(n=>n!==o.selected).map((name,i)=><label key={i} className="control-field"><span>{i===0?'塔顶':i<3?'第二层':i<6?'第三层':i<10?'第四层':'底层'} · {i+1}</span><select value={name} onChange={e=>{const order=[...o.order],a=order.indexOf(name),b=order.indexOf(e.target.value);[order[a],order[b]]=[order[b],order[a]];show({order})}}>{o.order.filter(n=>n!==o.selected).map(n=><option key={n}>{n}</option>)}</select></label>)}</details>}
 </>
}
export function AiSuiteLibraryPreview({scene,close}:{scene:AiSuiteId;close:()=>void}){
 const length=suiteDuration(scene),[content,setContent]=useState(()=>suiteDefault(scene)),[time,setTime]=useState(0),[playing,setPlaying]=useState(true),clock=useRef(0)
 useEffect(()=>{if(!playing)return;let frame=0,last=performance.now();const tick=(now:number)=>{clock.current=(clock.current+(now-last)/1000)%length;last=now;setTime(clock.current);frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[playing,length])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[close])
 return createPortal(<div style={{position:'fixed',inset:0,zIndex:10000,background:'#020615ce',display:'grid',placeItems:'center'}} onClick={e=>{if(e.target===e.currentTarget)close()}}><div role="dialog" aria-modal="true" aria-label={`${aiSuiteCatalog.find(s=>s.id===scene)?.name}独立预览`} style={{width:isPortraitMotion(scene)?'min(720px,94vw)':isReferencePack(scene)?'min(1100px,94vw,calc((94vh - 185px) * 4 / 3))':'min(1250px,94vw,calc((94vh - 185px) * 16 / 9))',maxHeight:'94vh',boxSizing:'border-box',overflow:'auto',background:'#171d2c',color:'#ecf2ff',padding:20,borderRadius:20,boxShadow:'0 20px 100px #000a'}}>
  <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}><b>{aiSuiteCatalog.find(s=>s.id===scene)?.name}</b><button style={{background:"#35466a",color:"#fff",border:"1px solid #7185ac",borderRadius:7,padding:"7px 15px"}} onClick={close}>关闭预览</button></header>
  <div style={{position:'relative',aspectRatio:isPortraitMotion(scene)?'9/16':isReferencePack(scene)?'4/3':'16/9',width:isPortraitMotion(scene)?'min(100%,calc((88vh - 185px) * 9 / 16))':'100%',margin:'0 auto',background:'repeating-conic-gradient(#7b8393 0% 25%,#a6adba 0% 50%) 0 0/20px 20px',overflow:'hidden',borderRadius:10}}><AiSuiteCard scene={scene} content={content} elapsed={time} duration={length}/></div>
  <div style={{display:'flex',gap:14,alignItems:'center',marginTop:12}}><button style={{background:"#35466a",color:"#fff",border:"1px solid #7185ac",borderRadius:7,padding:"7px 15px"}} onClick={()=>setPlaying(v=>!v)}>{playing?'暂停预览':'播放预览'}</button><label style={{display:'flex',alignItems:'center',gap:12,flex:1}}>预览进度 {time.toFixed(2)} / {length} 秒<input aria-label="动效预览进度" style={{flex:1}} type="range" min="0" max={length} step={1/60} value={time} onChange={e=>{setPlaying(false);clock.current=Number(e.target.value);setTime(clock.current)}}/></label></div>
  <details style={{marginTop:14}}><summary>预览参数</summary>{isReferencePack(scene)&&<div className="rp-controls">{(['title','note',...(scene==='refsplittrain'?['value']:[])] as const).map(field=><label key={field}><span>{field==='title'?'标题':field==='note'?'补充说明':'翻页字牌'}</span><input value={content[field as 'title'|'note'|'value']} onChange={e=>setContent(c=>({...c,[field]:e.target.value}))}/></label>)}{content.items.map((item,i)=><label key={i}><span>内容 {i+1}</span><input value={item} onChange={e=>setContent(c=>({...c,items:c.items.map((v,j)=>i===j?e.target.value:v)}))}/></label>)}</div>}<AiSuiteControls scene={scene} content={content} update={patch=>setContent(c=>({...c,...patch}))}/></details>
  <small>可拖动进度查看任意瞬间；本预览不添加到视频。加入画布后可移动、缩放、改时长并保存。</small>
 </div></div>,document.body)
}
