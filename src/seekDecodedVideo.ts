/** A seeked event alone does not guarantee that the compositor displays that frame. */
export async function seekDecodedVideo(video:HTMLVideoElement,target:number){
 if(Math.abs(video.currentTime-target)<=.001&&video.readyState>=2)return
 await new Promise<void>((resolve,reject)=>{
  let seeked=false,presented=false,frame=0,done=false
  const hasFrames=typeof video.requestVideoFrameCallback==='function'
  const cleanup=()=>{clearTimeout(timer);video.removeEventListener('seeked',onSeeked);video.removeEventListener('error',onError);if(frame)video.cancelVideoFrameCallback(frame)}
  const finish=()=>{if(!done&&seeked&&presented){done=true;cleanup();resolve()}}
  const onError=()=>{if(!done){done=true;cleanup();reject(Error('视频定位未能解码'))}}
  const onSeeked=()=>{
   seeked=true
   // Low-fps clips often report the nearest decoded frame (for example
   // 0.000s or 0.083s) even though currentTime is the requested 0.067s.
   // Once seeked fires, two compositor frames are enough for capture and
   // avoids rejecting a valid frame just because its mediaTime is quantized.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{presented=true;finish()}))
   finish()
  }
  const onFrame:VideoFrameRequestCallback=(_now,metadata)=>{
   // The source may be 24/25/30fps. Accept the nearest actual frame, not a stale one.
   if(Math.abs(metadata.mediaTime-target)<.055){presented=true;frame=0;finish()}
   else frame=video.requestVideoFrameCallback(onFrame)
  }
  const timer=setTimeout(()=>{if(!done){done=true;cleanup();reject(Error(`视频帧呈现超时（目标 ${target.toFixed(3)}s，当前 ${Number(video.currentTime||0).toFixed(3)}s，时长 ${Number(video.duration||0).toFixed(3)}s，readyState ${video.readyState}，素材 ${video.currentSrc||video.src}）`))}},15000)
  video.addEventListener('seeked',onSeeked,{once:true});video.addEventListener('error',onError,{once:true})
  if(hasFrames)frame=video.requestVideoFrameCallback(onFrame)
  video.currentTime=target
 })
}
