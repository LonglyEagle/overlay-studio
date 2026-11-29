import {directCompositePlan,compositeSegments,captionIntervals,directCompositeArgs} from './direct-composite.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {stat,unlink,mkdir,readFile,writeFile,rename} from 'node:fs/promises'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import ffmpeg from 'ffmpeg-static'
import {getMedia} from './local-media.mjs'
import {audioClipFilter} from './audio-filter.mjs'

export function nativeSegment(project,start,end){
 const p=project.presenter??{mode:'full',x:50,y:35,zoom:1}
 if(p.mode!=='full'||p.zoom!==1||project.captionStyle?.enabled)return false
 if((project.canvasLayers??[]).some(l=>l.visible!==false&&(l.start??0)<end&&(l.end??Infinity)>start))return false
 if((project.layouts??[]).some(c=>c.start<end&&c.end+(c.transition??0)>start))return false
 return true
}
export function frameSegments(total,fps,seconds=10){const size=Math.max(1,Math.round(fps*seconds));return Array.from({length:Math.ceil(total/size)},(_,i)=>({start:i*size,end:Math.min(total,(i+1)*size)}))}

export async function renderFull(job,origin){
 let browser,child,page,cdp,captionPage,captionCdp
 const silent=job.file+'.silent.mp4',directory=job.directory??job.file+'.work'
 const checkpoint=resolve(directory,'segments');await mkdir(checkpoint,{recursive:true})
 const run=async(args)=>{
  if(job.cancelled)throw Error('已取消')
  child=spawn(ffmpeg,['-hide_banner','-loglevel','error',...args],{stdio:['ignore','ignore','pipe']})
  let errors='';child.stderr.on('data',b=>errors=(errors+b).slice(-3000))
  const [code]=await once(child,'exit');if(code!==0)throw Error(errors||'视频处理失败');if(job.cancelled)throw Error('已取消')
 }
 job.stop=()=>{child?.kill('SIGTERM');void browser?.close()}
 try{
  await stat(ffmpeg).catch(()=>{throw Error('本地 FFmpeg 尚未安装完成')})
  const {project,fps,duration,mainMediaId}=job.payload,{width,height}=project.canvas
  const storyMode=project.canvasLayers.some(l=>l.story)
  let main
  if(mainMediaId)main=await getMedia(mainMediaId)
  else{const file=resolve(directory,'template-background.mp4');await run(['-y','-f','lavfi','-i',`color=c=black:s=${width}x${height}:r=${fps}`,'-t',String(duration),'-an','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p',file]);main={file}}
  const probe=spawn(ffmpeg,['-i',main.file],{stdio:['ignore','ignore','pipe']});let sourceInfo='';probe.stderr.on('data',b=>sourceInfo+=b);await once(probe,'exit')
  const length=sourceInfo.match(/Duration:\s*(\d+):(\d+):([\d.]+)/),sourceDuration=length?Number(length[1])*3600+Number(length[2])*60+Number(length[3]):0
  const sourceFps=Number(sourceInfo.match(/Video:[^\n]*?([\d.]+) fps/)?.[1])
  const compatibleNative=sourceDuration>0&&Math.abs(sourceFps-fps)<.001&&!/rotation of (?!-?0\.00 degrees)/.test(sourceInfo)&&!(/SAR /.test(sourceInfo)&&!/SAR 1:1/.test(sourceInfo))
  const mediaProbeCache=new Map()
  const mediaDimensions=async(file)=>{
   if(mediaProbeCache.has(file))return mediaProbeCache.get(file)
   const proc=spawn(ffmpeg,['-i',file],{stdio:['ignore','ignore','pipe']});let info='';proc.stderr.on('data',b=>info+=b);await once(proc,'exit')
   const video=info.split('\n').find(l=>l.includes('Video:'))??'',size=video.match(/\b(\d{2,5})x(\d{2,5})\b/),result={width:Number(size?.[1]),height:Number(size?.[2]),opaque:!/(?:rgba|yuva|argb|bgra|gbrap|alpha)/i.test(video),normal:!(/rotation of (?!-?0\.00 degrees)/.test(info))&&(!/SAR /.test(info)||/SAR 1:1/.test(info))}
   mediaProbeCache.set(file,result);return result
  }
  const encoding=['-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale',String(fps*1000)]
  const preparePage=async()=>{
   if(page)return
   browser??=await chromium.launch({headless:true});page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
   await page.route('**/*',r=>r.request().url().startsWith(origin+'/')||r.request().url().startsWith('data:')||r.request().url().startsWith('blob:')?r.continue():r.abort())
   await page.goto(`${origin}/?renderJob=${job.id}`,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>window.__overlayReady===true,{},{timeout:45000})
   cdp=await page.context().newCDPSession(page)
  }
  const segments=job.payload.optimization==='browser'?frameSegments(job.total,fps):compositeSegments(job.total,fps,project)
  const captionCache=new Map()
  const foreground=async(plan)=>{
   if(!plan.captions&&!plan.decorations)return []
   if(!captionPage){
    if(!browser)browser=await chromium.launch({headless:true})
    captionPage=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    await captionPage.route('**/*',r=>r.request().url().startsWith(origin+'/')||r.request().url().startsWith('data:')||r.request().url().startsWith('blob:')?r.continue():r.abort())
    await captionPage.goto(origin+'/?renderJob='+job.id+'&captionOnly=1',{waitUntil:'domcontentloaded'})
    await captionPage.waitForFunction(()=>window.__overlayReady===true,{},{timeout:45000})
    captionCdp=await captionPage.context().newCDPSession(captionPage)
    await captionCdp.send('Emulation.setDefaultBackgroundColorOverride',{color:{r:0,g:0,b:0,a:0}})
   }
   const intervals=captionIntervals(project,plan.start,plan.end,fps),result=[]
   for(const interval of intervals){
    const key=JSON.stringify([plan.presenter,interval.key,project.captionStyle?.layoutOnly?plan.start:null])
    let file=captionCache.get(key)
    if(!file){
     file=resolve(checkpoint,'foreground-'+captionCache.size+'.png')
     await captionPage.evaluate(t=>window.__overlayRenderAt(t),interval.start+1e-6)
     const shot=await captionCdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true,captureBeyondViewport:false})
     await writeFile(file,Buffer.from(shot.data,'base64'));captionCache.set(key,file)
     job.foregroundFrames=(job.foregroundFrames??0)+1
    }
    result.push({...interval,file})
   }
   return result
  }
  job.status='rendering';job.frame=0;job.reusedFrames=0;job.nativeFrames=0
  for(const segment of segments){
   if(job.cancelled)throw Error('已取消')
   const {start,end}=segment,file=resolve(checkpoint,`${start}-${end}.mp4`),marker=file+'.json',temporary=file+'.part.mp4'
   let ready=false
   try{const saved=JSON.parse(await readFile(marker,'utf8'));ready=saved.formatVersion===2&&saved.bytes===(await stat(file)).size&&saved.frames===end-start}catch{}
   if(ready){job.frame=end;job.reusedFrames+=end-start;continue}
   const plan=job.payload.optimization==='browser'?null:directCompositePlan(project,start/fps,end/fps)
   let direct=false
   if(plan&&compatibleNative&&end/fps<=sourceDuration+.001){
    try{
     const background=plan.background?await getMedia(plan.background.id):null
     // Fast path requires the pre-rendered clip to match the full canvas.
     if(background){const info=await mediaDimensions(background.file);if(info.width!==width||info.height!==height||!info.opaque||!info.normal)throw Error('素材尺寸或透明通道需使用浏览器适配')}
     const overlays=await foreground(plan)
     await run(directCompositeArgs(plan,{main:main.file,background:background?.file,captions:overlays,width,height,fps,frames:end-start,encoding,output:temporary}))
     job.directFrames=(job.directFrames??0)+end-start;job.frame=end;direct=true
    }catch(e){
     if(job.cancelled)throw e
     job.directFallbacks=(job.directFallbacks??[]).concat({start,end,reason:e.message}).slice(-20)
     await unlink(temporary).catch(()=>{})
    }
   }
   if(direct){/* the same checkpoint below covers either renderer */}
   else if(compatibleNative&&start/fps<sourceDuration&&nativeSegment(project,start/fps,end/fps)){
    const p=project.presenter??{x:50,y:35}
    await run(['-y','-ss',String(start/fps),'-i',main.file,'-an','-vf',`scale=${width}:${height}:force_original_aspect_ratio=increase:out_color_matrix=bt709,crop=${width}:${height}:(iw-ow)*${p.x/100}:(ih-oh)*${p.y/100},setsar=1,fps=${fps},tpad=stop_mode=clone:stop_duration=${(end-start)/fps}`,'-frames:v',String(end-start),...encoding,temporary])
    job.nativeFrames+=end-start;job.frame=end
   }else{
    await preparePage()
    child=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec',storyMode?'mjpeg':'png','-framerate',String(fps),'-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709',...encoding,temporary],{stdio:['pipe','ignore','pipe']})
    let errors='';child.stderr.on('data',b=>errors=(errors+b).slice(-2000));child.stdin.on('error',()=>{})
    const complete=once(child,'exit')
    for(let frame=start;frame<end;frame++){
     if(job.cancelled)throw Error('已取消');if(child.exitCode!==null)throw Error(errors||'编码器提前退出')
     await page.evaluate(t=>window.__overlayRenderAt(t),frame/fps)
     // Fast PNG compression remains lossless; no JPEG quality loss for type/icons.
     const capture=await cdp.send('Page.captureScreenshot',storyMode?{format:'jpeg',quality:95,optimizeForSpeed:true,captureBeyondViewport:false}:{format:'png',optimizeForSpeed:true,captureBeyondViewport:false})
     await new Promise((res,rej)=>child.stdin.write(Buffer.from(capture.data,'base64'),e=>e?rej(e):res()));job.frame=frame+1
    }
    child.stdin.end();if((await complete)[0]!==0)throw Error(errors||'片段编码失败')
   }
   if(job.cancelled)throw Error('已取消')
   await rename(temporary,file)
   await writeFile(marker,JSON.stringify({formatVersion:2,frames:end-start,bytes:(await stat(file)).size}))
  }
  job.status='encoding'
  const list=resolve(checkpoint,'concat.txt')
  await writeFile(list,segments.map(({start,end})=>`file '${start}-${end}.mp4'`).join('\n'))
  await run(['-y','-f','concat','-safe','1','-i',list,'-an','-c:v','copy',silent])
  const sounds=project.audioClips??[];let args=['-y','-i',silent,'-i',main.file]
  if(sounds.length){
   const hasVoice=/Stream.*Audio:/.test(sourceInfo),filters=[],labels=[]
   if(hasVoice){const replacements=(project.canvasLayers??[]).filter(l=>l.visible!==false&&l.review?.project.media.voice).map(l=>`,volume=0:enable='gte(t,${l.start})*lt(t,${l.end})'`).join('');filters.push(`[1:a:0]apad,atrim=duration=${duration},asetpts=PTS-STARTPTS${replacements}[voice]`);labels.push('[voice]')}
   for(let i=0;i<sounds.length;i++){
    const c=sounds[i],media=await getMedia(c.mediaId);if(c.loop!==false)args.push('-stream_loop','-1');args.push('-i',media.file)
    filters.push(audioClipFilter(c,`[${i+2}:a:0]`,`[a${i}]`));labels.push(`[a${i}]`)
   }
   filters.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0,alimiter=limit=0.95:latency=1,apad,atrim=duration=${duration}[mix]`)
   args.push('-filter_complex',filters.join(';'),'-map','0:v:0','-map','[mix]')
  }else args.push('-map','0:v:0','-map','1:a:0?','-af','apad')
  args.push('-c:v','copy','-c:a','aac','-b:a','192k','-t',String(duration),'-movflags','+faststart',job.file)
  await run(args);job.bytes=(await stat(job.file)).size;job.status='done'
 }catch(e){job.status=job.cancelled?'cancelled':'error';job.error=e.message;child?.kill('SIGTERM')}
 finally{await browser?.close().catch(()=>{});await unlink(silent).catch(()=>{});if(job.status!=='done')await unlink(job.file).catch(()=>{});delete job.payload;delete job.stop}
}
