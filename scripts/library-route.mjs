import {createHash} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {copyFile,lstat,mkdir,open,readFile,rename,rm,stat,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {Readable} from 'node:stream'
import {parseByteRange} from './local-media.mjs'
import {dataHome,paths} from './runtime-paths.mjs'

const libraryRoot=paths.library
const INDEX_NAME='index.json'
const ENTRY_NAME='entry.json'
const TEMPLATE_NAME='template.json'
const STATE_NAME='library-state.json'
const INDEX_FORMAT='overlay-template-library'
const ENTRY_FORMAT='overlay-template-library-entry'
const STATE_FORMAT='overlay-template-library-state'
const TEMPLATE_DIRS={'video-template':paths.videoTemplates,'ppt-reference':paths.pptTemplates}
const STUDIO_MEDIA_PREFIX='/__studio/media/'
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/
const versionPattern=/^\d+\.\d+\.\d+$/
const uuidPattern=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
const extensionMime={'.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.svg':'image/svg+xml','.mp4':'video/mp4','.mov':'video/quicktime','.webm':'video/webm','.mp3':'audio/mpeg','.m4a':'audio/mp4','.wav':'audio/wav','.aac':'audio/aac','.ogg':'audio/ogg','.flac':'audio/flac'}
const mimeFor=name=>extensionMime[String(name||'').slice(String(name||'').lastIndexOf('.')).toLowerCase()]||'application/octet-stream'
const typeFor=(item,mime)=>item.role==='sfx'?'audio':mime.startsWith('video/')?'video':mime.startsWith('image/')?'image':mime.startsWith('audio/')?'audio':'file'

const reply=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
const readJson=async path=>JSON.parse(await readFile(path,'utf8'))
const readBody=async req=>{let size=0,body='';for await(const chunk of req){size+=chunk.length;if(size>1e6)throw Error('请求过大');body+=chunk}return body?JSON.parse(body):{}}
const sha256=async path=>{const hash=createHash('sha256');for await(const chunk of createReadStream(path))hash.update(chunk);return hash.digest('hex')}
const atomicWrite=async(path,data)=>{await mkdir(resolve(path,'..'),{recursive:true});const temp=`${path}.${Date.now()}.tmp`;await writeFile(temp,data);await rename(temp,path)}
const writeJson=(path,value)=>atomicWrite(path,`${JSON.stringify(value,null,2)}\n`)
const exists=async path=>{try{await stat(path);return true}catch{return false}}
const transform=(value,replacements)=>Array.isArray(value)?value.map(item=>transform(item,replacements)):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([key,child])=>[key,transform(child,replacements)])):typeof value==='string'?(replacements[value]??value):value
const deepEqual=(left,right)=>{
  if(left===right)return true
  if(Array.isArray(left)||Array.isArray(right))return Array.isArray(left)&&Array.isArray(right)&&left.length===right.length&&left.every((item,index)=>deepEqual(item,right[index]))
  if(left&&right&&typeof left==='object'&&typeof right==='object'){
    const keys=Object.keys(left)
    return keys.length===Object.keys(right).length&&keys.every(key=>key in right&&deepEqual(left[key],right[key]))
  }
  return false
}

const loadState=async()=>{try{const state=await readJson(resolve(dataHome,STATE_NAME));if(state?.format!==STATE_FORMAT||state.version!==1)throw Error();return state}catch{return {format:STATE_FORMAT,version:1,entries:{}}}}
const saveState=state=>writeJson(resolve(dataHome,STATE_NAME),state)

const entryDirectory=(slug,version)=>{if(!slugPattern.test(slug||'')||!versionPattern.test(version||''))throw Error('库条目编号或版本无效');return resolve(libraryRoot,'entries',slug,version)}

const loadEntry=async(slug,version)=>{
  const directory=entryDirectory(slug,version)
  const entry=await readJson(resolve(directory,ENTRY_NAME))
  if(entry?.format!==ENTRY_FORMAT||entry.version!==1||entry.id!==slug||entry.entryVersion!==version)throw Error('库条目格式无效')
  if(!TEMPLATE_DIRS[entry.kind??'video-template'])throw Error('库条目类型无效')
  if(!Array.isArray(entry.media))throw Error('库条目缺少媒体清单')
  return {entry,directory}
}

// 只提供条目自己声明过的文件，避免任意读取库目录。
const declaredFiles=entry=>{
  const files=new Map([[ENTRY_NAME,'application/json'],[TEMPLATE_NAME,'application/json']])
  for(const artifact of [entry.cover,entry.preview])if(artifact?.file)files.set(artifact.file,mimeFor(artifact.file))
  for(const item of entry.media)if(item.file)files.set(item.file,item.mime||mimeFor(item.file))
  return files
}
const resolveEntryFile=async(slug,version,name)=>{
  const {entry,directory}=await loadEntry(slug,version)
  if(typeof name!=='string'||!declaredFiles(entry).has(name))throw Error('库文件不在条目清单内')
  const file=resolve(directory,name)
  if(!file.startsWith(`${directory}/`))throw Error('库文件路径越界')
  const info=await lstat(file)
  if(info.isSymbolicLink()||!info.isFile())throw Error('库文件不可读')
  return {file,mime:declaredFiles(entry).get(name),size:info.size}
}

const fileUrl=(slug,version,name)=>`/__studio/library/file?slug=${encodeURIComponent(slug)}&version=${encodeURIComponent(version)}&file=${encodeURIComponent(name)}`
const ownedPrefix=(slug,version)=>`/library/entries/${slug}/${version}/`
const rewriteOwned=(value,slug,version)=>typeof value==='string'&&value.startsWith(ownedPrefix(slug,version))?fileUrl(slug,version,value.slice(ownedPrefix(slug,version).length)):value

const templatePlan=async(entry,record)=>{
  const kind=entry.kind??'video-template'
  const templateDestination=resolve(TEMPLATE_DIRS[kind],`${record.id}.json`)
  const replacements=Object.fromEntries(entry.media.map(item=>[item.ref,`${STUDIO_MEDIA_PREFIX}${item.uuid}`]))
  const payload=`${JSON.stringify(transform(record,replacements),null,2)}\n`
  let templateAction='write'
  let templateSha256=createHash('sha256').update(payload).digest('hex')
  if(await exists(templateDestination)){
    const existing=await readFile(templateDestination,'utf8')
    // Python 写的记录与这里的字节可能不同（0.0 与 0），按 JSON 语义判断是否同一份。
    let same=false
    try{same=deepEqual(JSON.parse(existing),JSON.parse(payload))}catch{same=false}
    if(same){templateAction='reuse';templateSha256=createHash('sha256').update(existing).digest('hex')}
    else templateAction='conflict'
  }
  return {kind,templateId:record.id,templateAction,templateDestination,templatePayload:payload,templateSha256}
}

const summarize=async(item,state)=>{
  const slug=item.id,version=item.entryVersion
  const record={slug,version,name:item.name,description:item.description??'',tags:item.tags??[],videoType:item.videoType??null,duration:item.duration??null,mediaBytes:item.mediaBytes??0,installed:false,installedVersion:null,templateConflict:false,coverUrl:null,previewUrl:null,broken:null}
  try{
    const {entry,directory}=await loadEntry(slug,version)
    const installed=state.entries?.[slug]
    record.installed=Boolean(installed&&installed.entryVersion===version)
    record.installedVersion=installed?.entryVersion??null
    record.kind=entry.kind??'video-template'
    record.mediaCount=entry.media.length
    record.externalMedia=entry.media.filter(media=>!media.file).length
    record.coverUrl=entry.cover?.file?fileUrl(slug,version,entry.cover.file):null
    record.previewUrl=entry.preview?.file?fileUrl(slug,version,entry.preview.file):null
    const template=await readJson(resolve(directory,TEMPLATE_NAME))
    record.coverUrl=record.coverUrl??rewriteOwned(template.coverUrl,slug,version)
    record.previewUrl=record.previewUrl??rewriteOwned(template.previewUrl,slug,version)
    // 本机已有同名模板且内容不同：安装必须由用户显式选择覆盖。
    record.templateConflict=(await templatePlan(entry,template)).templateAction==='conflict'
  }catch(error){record.broken=String(error.message||error)}
  return record
}

const planInstall=async(slug,version)=>{
  const {entry,directory}=await loadEntry(slug,version)
  const templateBytes=await readFile(resolve(directory,TEMPLATE_NAME),'utf8')
  if(createHash('sha256').update(templateBytes).digest('hex')!==entry.template?.sha256)throw Error('模板记录哈希与条目声明不一致')
  const template=await templatePlan(entry,JSON.parse(templateBytes))
  const media=[]
  for(const item of entry.media){
    if(!uuidPattern.test(item.uuid||'')||!item.sha256)throw Error('库条目媒体清单无效')
    if(!item.file&&!item.url)throw Error('库条目媒体缺少文件或下载地址')
    const destination=resolve(paths.media,item.uuid)
    let action
    if(!(await exists(destination)))action=item.file?'copy':'download'
    else action=(await sha256(destination))===item.sha256?'reuse':'conflict'
    media.push({uuid:item.uuid,name:item.name,mime:item.mime,type:item.type,role:item.role,bytes:item.bytes,sha256:item.sha256,source:item.file?resolve(directory,item.file):item.url,action})
  }
  const conflicts=[...media.filter(item=>item.action==='conflict').map(item=>item.uuid),...(template.templateAction==='conflict'?[template.templateId]:[])]
  return {slug,entryVersion:version,...template,media,conflicts}
}

const download=async(url,destination,expected)=>{
  const response=await fetch(url,{headers:{'User-Agent':'easel-overlay-library'}})
  if(!response.ok||!response.body)throw Error(`下载资产失败 (${response.status})`)
  await mkdir(resolve(destination,'..'),{recursive:true})
  const temp=`${destination}.${Date.now()}.tmp`
  const handle=await open(temp,'w'),hash=createHash('sha256')
  try{
    for await(const chunk of Readable.fromWeb(response.body)){hash.update(chunk);await handle.write(chunk)}
  }finally{await handle.close()}
  if(hash.digest('hex')!==expected){await rm(temp,{force:true});throw Error('下载资产哈希不匹配')}
  await rename(temp,destination)
}

const applyInstall=async plan=>{
  if(plan.conflicts.length)throw Error(`安装存在冲突，未覆盖任何文件: ${plan.conflicts.map(item=>item.slice(0,8)).join(', ')}`)
  await mkdir(paths.media,{recursive:true})
  const installed=[]
  for(const item of plan.media){
    const destination=resolve(paths.media,item.uuid)
    if(item.action==='copy')await copyFile(item.source,destination)
    else if(item.action==='download')await download(item.source,destination,item.sha256)
    const mime=item.mime||mimeFor(item.name)
    await writeJson(resolve(paths.media,`${item.uuid}.json`),{id:item.uuid,mime,type:item.type||typeFor(item,mime),name:item.name,url:`${STUDIO_MEDIA_PREFIX}${item.uuid}`})
    installed.push({uuid:item.uuid,sha256:item.sha256,bytes:item.bytes})
  }
  if(plan.templateAction==='write')await atomicWrite(plan.templateDestination,plan.templatePayload)
  const state=await loadState()
  state.entries[plan.slug]={entryVersion:plan.entryVersion,kind:plan.kind,templateId:plan.templateId,templateSha256:plan.templateSha256,installedAt:new Date().toISOString().replace(/\.\d+Z$/,''),media:installed}
  await saveState(state)
  return {slug:plan.slug,templateId:plan.templateId,media:installed.length}
}

const removeInstalled=async slug=>{
  const state=await loadState()
  const record=state.entries?.[slug]
  if(!record)throw Error('条目未安装')
  const removed={template:false,media:[]}
  const templatePath=resolve(TEMPLATE_DIRS[record.kind??'video-template']??paths.videoTemplates,`${record.templateId}.json`)
  if((await exists(templatePath))&&(await sha256(templatePath))===record.templateSha256){await rm(templatePath,{force:true});removed.template=true}
  for(const item of record.media??[]){
    const raw=resolve(paths.media,item.uuid)
    if((await exists(raw))&&(await sha256(raw))===item.sha256){await rm(raw,{force:true});await rm(resolve(paths.media,`${item.uuid}.json`),{force:true});removed.media.push(item.uuid)}
  }
  delete state.entries[slug]
  await saveState(state)
  return removed
}

let busy=null
const exclusive=async action=>{if(busy)throw Error('已有库操作正在进行，请稍后再试');busy=action();try{return await busy}finally{busy=null}}

export async function libraryRoute(req,res,path){
  if(!path.startsWith('/__studio/library'))return false
  try{
    const url=new URL(req.url,'http://127.0.0.1')
    if(path==='/__studio/library'&&req.method==='GET'){
      const state=await loadState()
      let index=null
      try{index=await readJson(resolve(libraryRoot,INDEX_NAME))}catch{}
      if(index&&(index.format!==INDEX_FORMAT||index.version!==1))throw Error('库索引格式无效')
      const entries=[]
      for(const item of index?.entries??[])entries.push(await summarize(item,state))
      return reply(res,200,{root:libraryRoot,available:Boolean(index),generatedAt:index?.generatedAt??null,entries}),true
    }
    if(path==='/__studio/library/entry'&&req.method==='GET'){
      const slug=url.searchParams.get('slug'),version=url.searchParams.get('version')
      const {entry,directory}=await loadEntry(slug,version)
      const record=await readJson(resolve(directory,TEMPLATE_NAME))
      const scenes=Array.isArray(record.scenes)?record.scenes.map(scene=>({...scene,previewUrl:rewriteOwned(scene.previewUrl,slug,version),posterUrl:rewriteOwned(scene.posterUrl,slug,version)})):undefined
      return reply(res,200,{entry,record:{...record,coverUrl:rewriteOwned(record.coverUrl,slug,version),previewUrl:rewriteOwned(record.previewUrl,slug,version),scenes}}),true
    }
    if(path==='/__studio/library/file'&&['GET','HEAD'].includes(req.method)){
      const {file,mime,size}=await resolveEntryFile(url.searchParams.get('slug'),url.searchParams.get('version'),url.searchParams.get('file'))
      const range=req.headers.range?parseByteRange(req.headers.range,size):{start:0,end:size-1}
      res.setHeader('Accept-Ranges','bytes')
      if(!range){res.statusCode=416;res.setHeader('Content-Range',`bytes */${size}`);res.end();return true}
      if(req.headers.range){res.statusCode=206;res.setHeader('Content-Range',`bytes ${range.start}-${range.end}/${size}`)}
      res.setHeader('Content-Type',mime);res.setHeader('Content-Length',range.end-range.start+1)
      if(req.method==='HEAD')res.end();else createReadStream(file,{start:range.start,end:range.end}).pipe(res)
      return true
    }
    if(path==='/__studio/library/install'&&req.method==='POST'){
      const body=await readBody(req)
      if(!body.slug)throw Error('缺少条目编号')
      const version=body.version??(await readJson(resolve(libraryRoot,INDEX_NAME))).entries.find(item=>item.id===body.slug)?.entryVersion
      if(!version)throw Error('库中没有这个条目')
      const plan=await planInstall(body.slug,version)
      // 显式允许覆盖时只放行同名模板记录这一项，素材冲突仍然拒绝。
      if(body.replaceTemplate===true&&plan.templateAction==='conflict'){
        plan.templateAction='write'
        plan.conflicts=plan.conflicts.filter(item=>item!==plan.templateId)
      }
      if(plan.conflicts.length)return reply(res,409,{error:`安装存在冲突，未覆盖任何文件: ${plan.conflicts.map(item=>item.slice(0,8)).join(', ')}`,conflicts:plan.conflicts}),true
      return reply(res,200,await exclusive(()=>applyInstall(plan))),true
    }
    if(path==='/__studio/library/remove'&&req.method==='POST'){
      const body=await readBody(req)
      if(!body.slug)throw Error('缺少条目编号')
      return reply(res,200,await exclusive(()=>removeInstalled(body.slug))),true
    }
    reply(res,404,{error:'未知的库接口'});return true
  }catch(error){reply(res,400,{error:String(error.message||error)});return true}
}
