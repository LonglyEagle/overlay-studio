import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash,randomUUID} from 'node:crypto'
import {createReadStream,realpathSync} from 'node:fs'
import {access,cp,mkdir,mkdtemp,readFile,readdir,rm,stat,symlink,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {dirname,extname,resolve,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {build} from 'vite'
import react from '@vitejs/plugin-react'
import ffmpeg from 'ffmpeg-static'

const scriptRoot=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const sceneKey=value=>String(value).replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')
const sha256=async path=>createHash('sha256').update(await readFile(path)).digest('hex')
const exists=async path=>access(path).then(()=>true,()=>false)

export function buildDemoRenderPlan(record){
 const project=record.referenceProject
 if(!project?.canvasLayers?.length)throw Error(`模板缺少演示工程：${record.id}`)
 const duration=Math.max(...project.canvasLayers.map(layer=>Number(layer.end)||0))
 if(!Number.isFinite(duration)||duration<=0)throw Error(`模板演示时长无效：${record.id}`)
 const isPpt=record.format==='overlay-ppt-reference-template'
 const scenes=isPpt?record.scenes:project.canvasLayers.map(layer=>({key:layer.id,start:layer.start,end:layer.end})).sort((a,b)=>a.start-b.start||a.end-b.end)
 if(scenes.length!==project.canvasLayers.length)throw Error(`模板场景与图层不一致：${record.id}`)
 for(const [index,scene] of scenes.entries()){
  if(!(scene.end>scene.start&&scene.end<=duration+.001)||index&&(isPpt?scene.start!==scenes[index-1].end:scene.start<scenes[index-1].start))throw Error(`模板场景时序无效：${record.id}`)
 }
 const coverScene=isPpt?scenes[0]:scenes.reduce((best,scene)=>JSON.stringify(scene).length>JSON.stringify(best).length?scene:best)
 const coverTime=coverScene.start+Math.min(isPpt?.8:1.2,(coverScene.end-coverScene.start)*.6)
 const root=isPpt?`ppt-previews/${record.id}`:`video-previews/oral/${record.id}`
 const targetWidth=isPpt?540:Math.min(960,project.canvas.width)
 const targetHeight=Math.round(targetWidth*project.canvas.height/project.canvas.width/2)*2
 return {
  id:record.id,isPpt,project,duration,scenes,coverTime,renderer:'renderFull/browser',
  previewRelative:`library/${root}/preview.mp4`,coverRelative:`library/${root}/cover.${isPpt?'png':'jpg'}`,
  targetWidth,targetHeight,
  sceneOutputs:isPpt?scenes.map(scene=>({...scene,key:sceneKey(scene.key),clipRelative:`library/${root}/scenes/${sceneKey(scene.key)}.mp4`,posterRelative:`library/${root}/scenes/${sceneKey(scene.key)}.png`})):[],
 }
}

export function argument(name,fallback,argv=process.argv){
 const key=name.replace(/^--/,'')
 const index=argv.indexOf(`--${key}`)
 if(index<0)return fallback
 const value=argv[index+1]
 if(!value||value.startsWith('--'))throw Error(`缺少 --${key} 参数`)
 return value
}

async function run(command,args){
 const child=spawn(command,args,{stdio:['ignore','ignore','pipe']})
 let errors='';child.stderr.on('data',chunk=>{errors=(errors+chunk).slice(-12000)})
 const [code]=await once(child,'exit')
 if(code!==0)throw Error(`${command} 退出码 ${code}\n${errors}`)
}

async function probeAndDecode(path){
 const probe=spawn('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path],{stdio:['ignore','pipe','pipe']})
 let stdout='',stderr='';probe.stdout.on('data',chunk=>stdout+=chunk);probe.stderr.on('data',chunk=>stderr+=chunk)
 const [code]=await once(probe,'exit')
 if(code!==0)throw Error(`ffprobe 失败：${stderr}`)
 const data=JSON.parse(stdout),video=data.streams.find(stream=>stream.codec_type==='video')
 if(!video||video.codec_name!=='h264')throw Error(`预览不是 H.264：${path}`)
 await run(ffmpeg,['-v','error','-i',path,'-f','null','-'])
 return {duration:Number(data.format.duration),width:Number(video.width),height:Number(video.height),codec:video.codec_name,audioStreams:data.streams.filter(stream=>stream.codec_type==='audio').length}
}

async function copyRuntime(root,runtime,library){
 for(const name of ['src','scripts','docs','remotion-flipbook','index.html','package.json','tsconfig.json','tsconfig.app.json','tsconfig.node.json','vite.config.ts']){
  const source=resolve(root,name)
  if(await exists(source))await cp(source,resolve(runtime,name),{recursive:true})
 }
 await symlink(resolve(root,'node_modules'),resolve(runtime,'node_modules'),'dir')
 if(await exists(resolve(root,'public')))await cp(resolve(root,'public'),resolve(runtime,'public'),{recursive:true})
 await cp(library,resolve(runtime,'public/library'),{recursive:true})
 await mkdir(resolve(runtime,'media'),{recursive:true})
}

async function createMainMedia(runtime,id,width,height,fps,duration){
 const file=resolve(runtime,'media',id)
 await run(ffmpeg,['-y','-v','error','-f','lavfi','-i',`color=c=#101827:s=${width}x${height}:r=${fps}`,'-t',String(duration),'-an','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p','-movflags','+faststart','-f','mp4',file])
 await writeFile(`${file}.json`,JSON.stringify({id,mime:'video/mp4',type:'video',name:'中性预览底色',url:`/__studio/media/${id}`})+'\n')
 return file
}

async function renderOne({plan,runtime,web,fps,staged,mediaRoute,parseByteRange,renderFull,validateExport}){
 const id=randomUUID(),mainMediaId=randomUUID(),directory=resolve(runtime,'jobs',id)
 await mkdir(directory,{recursive:true})
 const mainFile=await createMainMedia(runtime,mainMediaId,plan.project.canvas.width,plan.project.canvas.height,fps,plan.duration)
 const payload=validateExport({kind:'mp4',mainMediaId,project:structuredClone(plan.project),duration:plan.duration,fps:25,fileName:`${plan.id}-source.mp4`})
 payload.fps=fps;payload.optimization='browser'
 const mediaIds=new Set(JSON.stringify(payload).match(/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/g)??[])
 let active={id,payload,mediaIds}
 const server=createServer(async(req,res)=>{
  try{
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
   const path=new URL(req.url,'http://localhost').pathname
   if(path===`/__studio/export/${id}/payload`){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(active.payload));return}
   const media=path.match(/^\/__studio\/media\/([a-f0-9-]{36})$/)
   if(media&&active.mediaIds.has(media[1])&&await mediaRoute(req,res,path))return
   if(path.startsWith('/__studio/')){res.writeHead(404);res.end();return}
   const file=resolve(web,path==='/'?'index.html':'.'+decodeURIComponent(path))
   if(!file.startsWith(web+sep)){res.writeHead(403);res.end();return}
   const info=await stat(file);if(!info.isFile())throw Error('not file')
   const range=req.headers.range?parseByteRange(req.headers.range,info.size):{start:0,end:info.size-1}
   res.setHeader('Accept-Ranges','bytes')
   if(!range){res.statusCode=416;res.setHeader('Content-Range',`bytes */${info.size}`);res.end();return}
   if(req.headers.range){res.statusCode=206;res.setHeader('Content-Range',`bytes ${range.start}-${range.end}/${info.size}`)}
   res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm','.wav':'audio/wav','.m4a':'audio/mp4'})[extname(file)]??'application/octet-stream')
   res.setHeader('Content-Length',range.end-range.start+1)
   if(req.method==='HEAD')res.end();else createReadStream(file,{start:range.start,end:range.end}).pipe(res)
  }catch{res.writeHead(404);res.end('Not found')}
 })
 server.listen(0,'127.0.0.1');await once(server,'listening')
 const origin=`http://127.0.0.1:${server.address().port}`
 const sourceOutput=resolve(directory,'source.mp4')
 const job={id,file:sourceOutput,directory,payload,total:Math.ceil(plan.duration*fps),frame:0,status:'queued'}
 const progress=setInterval(()=>{if(job.status==='rendering')console.error(`${plan.id}: ${job.frame}/${job.total} frames`)},15000)
 try{
  await renderFull(job,origin)
  if(job.status!=='done')throw Error(`${plan.id} 真实渲染失败：${job.error||job.status}`)
 }finally{clearInterval(progress);server.closeAllConnections();server.close();active=null}
 const preview=resolve(staged,plan.previewRelative),cover=resolve(staged,plan.coverRelative)
 await mkdir(dirname(preview),{recursive:true})
 await run(ffmpeg,['-y','-v','error','-i',sourceOutput,'-an','-vf',`scale=${plan.targetWidth}:${plan.targetHeight}:flags=lanczos,fps=${fps}`,'-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',preview])
 await run(ffmpeg,['-y','-v','error','-i',preview,'-ss',String(plan.coverTime),'-frames:v','1','-q:v','2',cover])
 const sceneResults=[]
 for(const scene of plan.sceneOutputs){
  const clip=resolve(staged,scene.clipRelative),poster=resolve(staged,scene.posterRelative),duration=scene.end-scene.start
  await mkdir(dirname(clip),{recursive:true})
  await run(ffmpeg,['-y','-v','error','-i',preview,'-ss',String(scene.start),'-t',String(duration),'-an','-vf',`fps=${fps}`,'-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',clip])
  await run(ffmpeg,['-y','-v','error','-i',preview,'-ss',String(scene.start+Math.min(.7,duration*.6)),'-frames:v','1',poster])
  const info=await probeAndDecode(clip)
  if(Math.abs(info.duration-duration)>.15)throw Error(`场景预览时长不一致：${plan.id}/${scene.key}`)
  sceneResults.push({key:scene.key,start:scene.start,end:scene.end,clip:scene.clipRelative,poster:scene.posterRelative,sha256:await sha256(clip),probe:info})
 }
 const info=await probeAndDecode(preview)
 if(info.width!==plan.targetWidth||info.height!==plan.targetHeight||Math.abs(info.duration-plan.duration)>.15||info.audioStreams)throw Error(`完整预览规格不一致：${plan.id}`)
 await rm(mainFile).catch(()=>{})
 return {id:plan.id,renderer:plan.renderer,fps,duration:plan.duration,frameCount:job.total,coverTime:plan.coverTime,preview:plan.previewRelative,cover:plan.coverRelative,previewSha256:await sha256(preview),coverSha256:await sha256(cover),probe:info,scenes:sceneResults,status:'pass'}
}

async function main(){
 const root=resolve(argument('--root',scriptRoot))
 const templatesArg=argument('templates','')
 if(!templatesArg)throw Error('模板已改由通用模板库分发，请用 --templates 指向含模板 JSON 的目录')
 const templates=resolve(templatesArg)
 const library=resolve(argument('--library',resolve(root,'release/v0.3.0/media-source/library')))
 const output=resolve(argument('--output',library))
 const reportPath=resolve(argument('--report',resolve(root,'release/v0.3.0-render-report.json')))
 const fps=Number(argument('--fps','10'))
 if(!Number.isInteger(fps)||fps<1||fps>30)throw Error('预览 fps 必须为 1–30 的整数')
 const records=[]
 for(const kind of ['video-templates','ppt-templates'])for(const name of (await readdir(resolve(templates,kind))).sort())records.push(JSON.parse(await readFile(resolve(templates,kind,name),'utf8')))
 const plans=records.map(buildDemoRenderPlan)
 console.error(`Templates: ${templates} (${plans.map(plan=>plan.id).join(', ')})`)
 await mkdir(dirname(reportPath),{recursive:true})
 const work=await mkdtemp(resolve(dirname(reportPath),'.public-preview-work-'))
 const runtime=resolve(work,'runtime'),web=resolve(work,'web'),staged=resolve(work,'library')
 console.error(`Preview work: ${work}`)
 // 数据布局补丁已烘入源码：媒体与导出目录必须钉在本次临时 runtime 上，不能落进用户数据目录。
 process.env.OVERLAY_MEDIA_DIR??=resolve(runtime,'media')
 process.env.OVERLAY_EXPORT_DIR??=resolve(runtime,'exports')
 try{
  await copyRuntime(root,runtime,library)
  await build({root:runtime,configFile:false,publicDir:false,plugins:[react()],logLevel:'warn',build:{outDir:web,emptyOutDir:true}})
  await cp(resolve(runtime,'public/library'),resolve(web,'library'),{recursive:true})
  const {renderFull}=await import(pathToFileURL(resolve(runtime,'scripts/render-full.mjs')).href)
  const {validateExport}=await import(pathToFileURL(resolve(runtime,'scripts/export-server.mjs')).href)
  const {mediaRoute,parseByteRange}=await import(pathToFileURL(resolve(runtime,'scripts/local-media.mjs')).href)
  const results=[]
  for(const plan of plans)results.push(await renderOne({plan,runtime,web,fps,staged,mediaRoute,parseByteRange,renderFull,validateExport}))
  await mkdir(output,{recursive:true})
  await cp(resolve(staged,'library'),output,{recursive:true,force:true})
  const report={format:'overlay-public-demo-render-report',version:1,renderer:'renderFull/browser',fps,projects:results,status:'pass'}
  await writeFile(reportPath,JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({status:'pass',report:reportPath,projects:results.map(({id,duration,frameCount,previewSha256})=>({id,duration,frameCount,previewSha256}))},null,2))
  await rm(work,{recursive:true,force:true})
 }catch(error){
  console.error(`Preview work retained for diagnosis: ${work}`)
  throw error
 }
}

if(process.argv[1]&&realpathSync(resolve(process.argv[1]))===realpathSync(fileURLToPath(import.meta.url)))await main()
