import {useLayoutEffect,useRef,useState} from 'react'
import '../public/library/adaptive-motion.js'
export function AdaptiveMotionView({scene,time,width,height}:{scene:any;time:number;width:number;height:number}){
 const ref=useRef<HTMLCanvasElement>(null),images=useRef(new Map<string,HTMLImageElement>()),[revision,bump]=useState(0)
 useLayoutEffect(()=>{let alive=true;for(const asset of scene.assets??[]){if(images.current.has(asset.url))continue;const image=new Image();image.src=asset.url;image.onload=()=>{if(alive){images.current.set(asset.url,image);bump(x=>x+1)}}}return()=>{alive=false}},[scene])
 useLayoutEffect(()=>{const canvas=ref.current,ctx=canvas?.getContext('2d');if(ctx)AdaptiveMotion.draw(ctx,width,height,time,scene,images.current)},[scene,time,width,height,revision])
 return <canvas ref={ref} width={width} height={height} style={{display:'block',width:'100%',height:'100%'}} aria-label={'文案动效：'+scene.title}/>
}
