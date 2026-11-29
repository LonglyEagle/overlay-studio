import {useLayoutEffect,useRef} from 'react'

/** Preview crossfades share the already-decoded main frame; no second decoder. */
export function PresenterMirror({rendering=false}:{rendering?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const canvas=ref.current,video=canvas?.closest('.presenter-layout')?.querySelector<HTMLVideoElement>('.imported-video')
  if(!canvas||!video)return
  const ctx=canvas.getContext('2d');let frame=0
  const draw=()=>{
   if(video.readyState>=2&&video.videoWidth&&ctx){
    const scale=rendering?1:Math.min(1,720/video.videoWidth),w=Math.round(video.videoWidth*scale),h=Math.round(video.videoHeight*scale)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.drawImage(video,0,0,w,h)
   }
   frame=requestAnimationFrame(draw)
  }
  draw();return()=>cancelAnimationFrame(frame)
 },[rendering])
 return <canvas ref={ref} aria-hidden="true"/>
}
