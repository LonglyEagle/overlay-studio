import {isValidElement,useEffect,useRef,type ReactNode,type CSSProperties} from 'react'
import {smartCropAt,animatedRect,layoutAt,contentRect,presenterRect,policyPaperBackground,type LayoutClip,type PresenterSettings} from './layoutTimeline'
import {PresenterMirror} from './PresenterMirror'
export function TimedPresenter({settings,children,time,playing,aspect,clips,rendering=false,guides=false}:{settings:PresenterSettings;children:ReactNode;time:number;playing:boolean;aspect:number;clips:LayoutClip[];rendering?:boolean;guides?:boolean}){
 const clip=layoutAt(clips,time),s=clip?.settings??settings
 const windowExit=!clip&&clips.find(c=>c.settings.mode==='window'&&c.end<=time&&time<c.end+c.transition)
 const video=useRef<HTMLVideoElement>(null),offset=clip?Math.max(0,time-clip.start+clip.offset):0
 useEffect(()=>{if(rendering)return;const v=video.current;if(!v)return;if(Number.isFinite(v.duration)&&Math.abs(v.currentTime-offset)>.2)v.currentTime=Math.min(offset,Math.max(0,v.duration-.001));if(playing&&offset<v.duration)void v.play().catch(()=>{});else v.pause()},[offset,playing,clip?.mediaId,rendering])
 const rect=animatedRect(clips,time,settings,aspect)
 const overlayExit=clip?undefined:clips.find(c=>c.settings.aboveEffects&&c.end<=time&&time<c.end+c.transition)
 const style={left:`${rect.left}%`,top:`${rect.top}%`,width:`${rect.width}%`,height:`${rect.height}%`,borderRadius:`${rect.radius}%`,'--presenter-x':`${s.x}%`,'--presenter-y':`${s.y}%`,'--presenter-zoom':s.zoom,transition:clips.length||rendering?'none':undefined,zIndex:windowExit?2:undefined,boxShadow:s.mode==='window'?'0 15px 45px rgba(15,30,50,.23)':undefined,border:s.mode==='window'?'2px solid rgba(255,255,255,.9)':undefined} as CSSProperties
 const url=clip?.mediaId?`/__studio/media/${clip.mediaId}`:undefined
 if(s.mode==='window'&&s.frame?.radius===0){style.border=0;style.boxShadow='none'}
 if(s.aboveEffects||overlayExit){style.zIndex=4;style.boxShadow='0 10px 30px rgba(35,50,85,.18)';style.border='4px solid #fff'}
 // Window exits must honor an explicitly requested dissolve too. Previously only
 // above-effects circles did: a window would stretch back to full despite the flag.
 const exitClip=overlayExit||windowExit||undefined
 const previous=clip?clips.find(c=>Math.abs(c.end-clip.start)<.001):exitClip
 if(s.aboveEffects||previous?.settings.aboveEffects){
  const from=previous?.settings??settings,to=s,transition=clip?.transition??overlayExit?.transition??0
  const progress=transition?Math.min(1,Math.max(0,(time-(clip?.start??overlayExit?.end??time))/transition)):1,ease=1-(1-progress)**3
  Object.assign(style,{'--presenter-x':`${from.x+(to.x-from.x)*ease}%`,'--presenter-y':`${from.y+(to.y-from.y)*ease}%`,'--presenter-zoom':from.zoom+(to.zoom-from.zoom)*ease})
 }
 // The source-first design crossfades full footage and a true circle; never stretches
 // the avatar through a tall rounded rectangle between the two states.
 const entering=clip?.settings.backdrop==='showcase'&&s.mode==='circle'&&!previous&&time<clip.start+clip.transition
 const leaving=overlayExit?.settings.backdrop==='showcase'&&overlayExit.settings.mode==='circle'&&s.mode==='full'
 const mainSrc=isValidElement<{src?:string}>(children)?children.props.src:undefined
 let ghostStyle:CSSProperties|undefined
 const fromPose=previous?.settings??settings,toRect=presenterRect(s,aspect),fromRect=presenterRect(fromPose,aspect)
 const customDissolve=mainSrc&&(clip?.transitionMode==='dissolve'||!clip&&exitClip?.transitionMode==='dissolve')&&JSON.stringify(fromRect)!==JSON.stringify(toRect)&&(clip?time<clip.start+clip.transition:true)
 if(customDissolve){
  const start=clip?.start??exitClip!.end,span=clip?.transition??exitClip!.transition,phase=Math.min(1,Math.max(0,(time-start)/Math.max(.001,span))),fade=phase*phase*(3-2*phase)
  Object.assign(style,{left:`${toRect.left}%`,top:`${toRect.top}%`,width:`${toRect.width}%`,height:`${toRect.height}%`,borderRadius:`${toRect.radius}%`,opacity:fade,'--presenter-x':`${s.x}%`,'--presenter-y':`${s.y}%`,'--presenter-zoom':s.zoom,...(s.mode==='full'?{border:0,boxShadow:'none'}:{})})
  ghostStyle={left:`${fromRect.left}%`,top:`${fromRect.top}%`,width:`${fromRect.width}%`,height:`${fromRect.height}%`,borderRadius:`${fromRect.radius}%`,opacity:1-fade,zIndex:5,border:fromPose.mode==='full'||fromPose.mode==='window'&&fromPose.frame?.radius===0?0:'4px solid #fff','--ghost-x':`${fromPose.x}%`,'--ghost-y':`${fromPose.y}%`,'--ghost-zoom':fromPose.zoom} as CSSProperties
 }else if(mainSrc&&(entering||leaving)){
  const start=entering?clip!.start:overlayExit!.end,span=entering?clip!.transition:overlayExit!.transition
  const phase=Math.max(0,Math.min(1,(time-start)/Math.max(.001,span))),fade=phase*phase*(3-2*phase)
  if(entering){
   const f=s.frame!
   Object.assign(style,{left:`${f.left}%`,top:`${f.top}%`,width:`${f.width}%`,height:`${f.height}%`,borderRadius:'50%',opacity:fade,'--presenter-x':`${s.x}%`,'--presenter-y':`${s.y}%`,'--presenter-zoom':s.zoom})
   ghostStyle={left:0,top:0,width:'100%',height:'100%',opacity:1-fade,zIndex:4}
  }else{
   const old=overlayExit!.settings,f=old.frame!
   Object.assign(style,{left:0,top:0,width:'100%',height:'100%',borderRadius:0,border:0,boxShadow:'none',opacity:fade,'--presenter-x':`${settings.x}%`,'--presenter-y':`${settings.y}%`,'--presenter-zoom':settings.zoom})
   ghostStyle={left:`${f.left}%`,top:`${f.top}%`,width:`${f.width}%`,height:`${f.height}%`,borderRadius:'50%',opacity:1-fade,zIndex:5,border:'4px solid #fff','--ghost-x':`${old.x}%`,'--ghost-y':`${old.y}%`,'--ghost-zoom':old.zoom} as CSSProperties
  }
 }
 const crop=smartCropAt(clips,time,settings,aspect)
 if(crop)Object.assign(style,{'--smart-crop-left':`${-crop.x/crop.width*100}%`,'--smart-crop-top':`${-crop.y/crop.height*100}%`,'--smart-crop-width':`${100/crop.width}%`,'--smart-crop-height':`${100/crop.height}%`})
 const content=contentRect(s)
 const contentStyle={left:`${content.left}%`,top:`${content.top}%`,width:`${content.width}%`,height:`${content.height}%`}
 return <div className={`presenter-layout presenter-layout--${s.mode}`} data-timed={clips.length>0||rendering?true:undefined}>
 {overlayExit&&['paper','mineral','studio','showcase','policy'].includes(overlayExit.settings.backdrop??'')&&<div aria-hidden="true" style={{position:'absolute',inset:0,zIndex:1,background:overlayExit.settings.backdrop==='policy'?policyPaperBackground:overlayExit.settings.backdrop==='showcase'?'#f5f7fc':overlayExit.settings.backdrop==='studio'?'#e2e8e7':overlayExit.settings.backdrop==='mineral'?'#eeeae2':'#edf3fa',opacity:1-Math.min(1,(time-overlayExit.end)/Math.max(.001,overlayExit.transition))}}/>}
 {windowExit&&!(overlayExit&&windowExit.settings.backdrop==='policy')&&<div style={{position:'absolute',inset:0,zIndex:1,background:windowExit.settings.backdrop==='policy'?policyPaperBackground:windowExit.settings.backdrop==='studio'?'#e2e8e7':windowExit.settings.backdrop==='ink'?'#131020':windowExit.settings.backdrop==='paper'?'#f3f1eb':'#f2f0ea',opacity:1-(time-windowExit.end)/windowExit.transition}}/>}
 {s.mode!=='full'&&<div className="presenter-content" style={contentStyle}>
 {url?(clip?.mediaType==='video'?<video key={url} data-render-time={offset} ref={video} src={url} muted playsInline preload="auto"/>:<img src={url} alt={clip?.mediaName??'内容素材'}/>):guides?<span className="presenter-content-guide-copy">动效填充区</span>:null}
 </div>}
 {ghostStyle&&mainSrc&&<div className="presenter-cut-ghost" aria-hidden="true" style={ghostStyle}><PresenterMirror rendering={rendering}/></div>}
 <div className={'presenter-window '+(crop?'has-smart-crop':'')} style={style}>{children}</div>
 {!rendering&&guides&&<><div className="layout-region-guide layout-region-guide--person" style={{left:style.left,top:style.top,width:style.width,height:style.height,borderRadius:style.borderRadius}}><span>人物区</span></div>{s.mode!=='full'&&<div className="layout-region-guide layout-region-guide--content" style={contentStyle}><span>素材区</span></div>}</>}
 </div>
}
