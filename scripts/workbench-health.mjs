import{access,stat}from'node:fs/promises'
import{constants}from'node:fs'
import{resolve}from'node:path'
import ffmpeg from'ffmpeg-static'
import{chromium}from'playwright'
import{findWhisperPython,whisperModelDir,whisperModelName}from'./whisper-runtime.mjs'
import{paths}from'./runtime-paths.mjs'
export async function healthReport(){
 const checks=[],add=(id,name,ready,detail)=>checks.push({id,name,state:ready?'ready':'attention',detail})
 const available=async p=>Boolean(p)&&await stat(p).then(s=>s.isFile(),()=>false)
 add('node','Node.js',Number(process.versions.node.split('.')[0])>=22,process.versions.node+' / '+process.platform+' '+process.arch)
 add('ffmpeg','MP4 / 透明MOV导出编码器',await available(ffmpeg),ffmpeg?'本机 FFmpeg；Mac 可选原生 ProRes 编码。':'请重新运行安装工作台。')
 add('chromium','逐帧渲染浏览器',await available(chromium.executablePath()),'缺失时重新运行安装工作台下载 Chromium。')
 const writable=await Promise.all([paths.drafts,paths.media,paths.exports].map(directory=>access(directory,constants.W_OK))).then(()=>true,()=>false)
 add('storage','本机草稿与素材存储',writable,writable?'保存于独立数据目录；请保留整个数据文件夹。':'请确认工作台数据目录可写。')
 const python=await findWhisperPython().catch(()=>null),model=await available(resolve(whisperModelDir,whisperModelName+'.pt'))
 add('whisper','自动识别字幕（可选）',Boolean(python)&&model,python&&model?'本机 Whisper 已配置。':'可直接导入SRT；自动识别另需Python、Whisper和模型。')
 add('smart','智能微调（可选）',false,'当前安装未包含识别人脸与截图分析组件；基础模板套用可以使用。')
 add('generation','AI视频生成（可选）',false,'需配置自己的视频服务账号和密钥；安装包不含作者账号、额度或密钥。')
 return{checkedAt:new Date().toISOString(),scope:'本机环境检查，不提交生成、不更改草稿',checks}
}
export async function workbenchHealthRoute(req,res,path){
 if(path!=='/__studio/health'||req.method!=='GET')return false
 res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(await healthReport()));return true
}
