import {createReadStream} from 'node:fs'
import {mkdir,readFile,writeFile,realpath,stat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {resolve,basename,extname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {parseSrt,validateCues} from '../src/arrangement.ts'
import {probeVideo} from './probe-video.mjs'
import {paths} from './runtime-paths.mjs'

const root=resolve(import.meta.dirname,'..')
const aspects=['16/9','4/3','1/1','3/4','9/16','4/5']
const ratio=value=>{const [a,b]=value.split('/').map(Number);return a/b}
const digest=async file=>{const h=createHash('sha256');for await(const b of createReadStream(file))h.update(b);return h.digest('hex')}
const save=(dir,name,data)=>writeFile(resolve(dir,name),JSON.stringify(data,null,2)+'\n',{flag:'wx'})

export function makeFreshProject({video,cues,subtitleName,duration,width,height,captionMode,template,arrangementId=''}){
 if(!video?.url?.startsWith('/__studio/media/'))throw Error('需要本次新注册的视频地址')
 if(!['plain','baked'].includes(captionMode))throw Error('请确认原片是否有硬字幕：--captions plain 或 baked')
 if(![duration,width,height].every(n=>Number.isFinite(n)&&n>0))throw Error('新视频时长或尺寸无效')
 const validated=validateCues(cues)
 if(!validated.length||validated.some(c=>c.end>duration+.1))throw Error('SRT 与视频时长不符，请提供同版本字幕')
 const aspectRatio=aspects.reduce((best,value)=>Math.abs(Math.log(ratio(value)/(width/height)))<Math.abs(Math.log(ratio(best)/(width/height)))?value:best,aspects[0])
 const r=ratio(aspectRatio),canvas={width:r>=1?Math.round(1080*r):1080,height:r>=1?1080:Math.round(1080/r),aspectRatio}
 const selectedVideoTemplate=template?{id:template.id,name:template.name,revision:template.revision,recipe:structuredClone(template.recipe)}:null
 const captionOverlayEnabled=captionMode==='plain'
 return {
  version:7,cues:validated,subtitleName,currentTime:0,duration,videoDuration:duration,canvas,
  presenter:{mode:'full',x:50,y:35,zoom:1,size:30},layouts:[],canvasLayers:[],audioClips:[],materials:[],
  captionStyle:{enabled:captionOverlayEnabled,layoutOnly:false,fontFamily:'PingFang SC, sans-serif',fontSize:47,color:'#ffffff',bottom:3.5,strokeWidth:3},
  selectedVideoTemplate,arrangementId,keywordVideoName:video.name,
  draftMedia:{video:{url:video.url,name:video.name},source:null,insert:null},
  partTransforms:{},partTextOverrides:{},cardLayoutPresets:{},metric:{},compare:{},quote:{},rail:{},
  activeScene:'fieldnotes',showOverlayLayers:true,showLayoutGuides:false,editorMode:false,videoMuted:false,videoVolume:100,
 }
}

export async function main(argv=process.argv.slice(2)){
 const {values:v}=parseArgs({args:argv,options:{video:{type:'string'},srt:{type:'string'},title:{type:'string'},captions:{type:'string'},template:{type:'string'},rules:{type:'string'},out:{type:'string'},origin:{type:'string',default:'http://127.0.0.1:5173'},ffprobe:{type:'string',default:'ffprobe'},publish:{type:'boolean',default:false},help:{type:'boolean',default:false}},strict:true})
 if(v.help){console.log('用法：node scripts/create-new-video-draft.mjs --video /绝对路径/新视频.mp4 --srt /绝对路径/同版本.srt --title 名称 --captions plain|baked [--template 用户明确指定的模板ID] [--rules 制作规则Markdown] [--out 新目录] [--publish]\n不带 --publish 只生成快照；带 --publish 注册本次视频并创建全新草稿，不读取旧工程。默认不选整片模板，交接包含当前共用制作规则。');return}
 if(!v.video||!v.srt||!['plain','baked'].includes(v.captions))throw Error('必须提供本次 --video、--srt 和已确认的 --captions plain|baked；不自动寻找历史素材')
 if(!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(v.origin))throw Error('仅连接本机工作台')
 const [videoPath,srtPath]=await Promise.all([realpath(v.video),realpath(v.srt)])
 const mime={'.mp4':'video/mp4','.mov':'video/quicktime','.webm':'video/webm'}[extname(videoPath).toLowerCase()]
 if(!mime||extname(srtPath).toLowerCase()!=='.srt')throw Error('需要 MP4/MOV/WEBM 视频和 SRT 字幕')
 const videoStat=await stat(videoPath)
 if(!videoStat.isFile()||videoStat.size===0||videoStat.size>4*1024**3)throw Error('视频文件须大于0且不超过4GB')
 const [rawSrt,videoSha256,srtSha256]=await Promise.all([readFile(srtPath,'utf8'),digest(videoPath),digest(srtPath)])
 const parsed=parseSrt(rawSrt)
 if(parsed.warnings.some(w=>w.includes('跳过')))throw Error(parsed.warnings.join('；'))
 const info=probeVideo(videoPath,v.ffprobe)
 if(v.template&&!/^[a-f0-9-]{36}$/.test(v.template))throw Error('--template 需要用户明确指定的模板ID')
 const template=v.template?JSON.parse(await readFile(resolve(paths.videoTemplates,`${v.template}.json`),'utf8')):null
 const productionRules=v.rules?{format:'markdown',path:await realpath(v.rules),sha256:await digest(v.rules)}:null
 if(!productionRules)console.error('提示：未提供 --rules，本次交接不包含 Easel 制作策略')
 // Construct only from current inputs. The template referenceProject is never copied.
 const project=makeFreshProject({video:{url:'/__studio/media/00000000-0000-0000-0000-000000000000',name:basename(videoPath)},cues:parsed.cues,subtitleName:basename(srtPath),...info,captionMode:v.captions,template})
 const get=async path=>{const r=await fetch(v.origin+path);const data=await r.json();if(!r.ok)throw Error(data.error||`${path}: ${r.status}`);return data}
 // Acknowledge the existing global delivery marker without importing its content.
 if(v.publish){const incoming=await get('/__studio/arrangement');project.arrangementId=typeof incoming?.id==='string'?incoming.id:''}
 const out=resolve(v.out??resolve(paths.plans,`studio-new-${Date.now()}`))
 await mkdir(out,{recursive:false})
 const manifest={format:'overlay-new-video-inputs',version:1,title:v.title||basename(videoPath,extname(videoPath)),video:{path:videoPath,sha256:videoSha256,bytes:videoStat.size,...info},srt:{path:srtPath,sha256:srtSha256,cues:project.cues.length,warnings:parsed.warnings},captionMode:v.captions,template:template?{id:template.id,name:template.name}:null,additionalAssets:[],status:v.publish?'creating-fresh-draft':'prepared-only',note:'只导入本次视频与字幕；空动效草稿仍需按新文案设计。'}
 await save(out,'input-manifest.json',manifest)
 await save(out,'handoff.json',{format:'overlay-studio-handoff',version:1,productionRules,video:{name:basename(videoPath),duration:info.duration},canvas:project.canvas,cues:project.cues,subtitleName:project.subtitleName,selectedVideoTemplate:project.selectedVideoTemplate})
 if(v.publish){
  const response=await fetch(v.origin+'/__studio/media',{method:'POST',headers:{'Content-Type':mime,'X-Media-Name':encodeURIComponent(basename(videoPath))},body:createReadStream(videoPath),duplex:'half'})
  const media=await response.json();if(!response.ok)throw Error(media.error||'新视频注册失败')
  project.draftMedia.video={url:media.url,name:basename(videoPath)}
  const r=await fetch(v.origin+'/__studio/drafts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:manifest.title,project})})
  const published=await r.json();if(!r.ok)throw Error(published.error||'新草稿创建失败')
  const actual=await get('/__studio/drafts/'+published.id)
  if(JSON.stringify(actual.project)!==JSON.stringify(project))throw Error('新草稿回读与本次输入不一致')
  await save(out,'project.json',project)
  const result={...published,url:v.origin+'/?draft='+published.id,mainMediaId:media.id,directory:out,status:'新素材初始草稿已建立，尚未编排动效'}
  await save(out,'published.json',result);console.log(JSON.stringify(result,null,2))
 }else{
  // No fake playable URL in a preparation-only snapshot.
  project.draftMedia.video=null
  await save(out,'project.json',project)
  console.log(JSON.stringify({directory:out,status:'仅准备输入清单与无视频地址的快照，未注册媒体、未创建草稿',video:videoPath,srt:srtPath,cues:project.cues.length,duration:project.duration},null,2))
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1})
