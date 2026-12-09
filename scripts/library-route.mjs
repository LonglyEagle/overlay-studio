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
const SOURCE_CONFIG_NAME='library-source.json'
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

// 远程库地址：环境变量 > data 侧 library-source.json（repo+ref 或 rawBase）；都没有就只用本机缓存。
const remoteBase=async()=>{
  const override=process.env.OVERLAY_LIBRARY_RAW_BASE
  let config=null
  try{config=await readJson(resolve(dataHome,SOURCE_CONFIG_NAME))}catch{}
  const raw=String(override||config?.rawBase||'').trim()
  const base=raw||(config?.repo&&config?.ref?`https://raw.githubusercontent.com/${config.repo}/${config.ref}/`:'')
  if(!base)return null
  return base.endsWith('/')?base:`${base}/`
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
  if(expected&&hash.digest('hex')!==expected){await rm(temp,{force:true});throw Error('下载资产哈希不匹配')}
  await rename(temp,destination)
}

const entryFileName=name=>{
  if(typeof name!=='string'||!name)throw Error('库条目声明了无效文件名')
  const parts=name.split('/')
  if(name.startsWith('/')||parts.some(part=>!part||part==='.'||part==='..'))throw Error(`库条目文件路径越界: ${name}`)
  return name
}

const refreshIndex=async base=>{
  await mkdir(libraryRoot,{recursive:true})
  await download(`${base}${INDEX_NAME}`,resolve(libraryRoot,INDEX_NAME))
  const index=await readJson(resolve(libraryRoot,INDEX_NAME))
  if(index?.format!==INDEX_FORMAT||index.version!==1)throw Error('库索引格式无效')
  return index
}

// 按需把条目声明过的文件拉进本机缓存；已存在且哈希一致的文件不重复下载。
const ensureEntry=async(base,slug,version,{withMedia=false,index=null}={})=>{
  if(!slugPattern.test(slug||'')||!versionPattern.test(version||''))throw Error('库条目编号或版本无效')
  const relative=`entries/${slug}/${version}`
  const directory=resolve(libraryRoot,relative)
  const entryPath=resolve(directory,ENTRY_NAME)
  if(!(await exists(entryPath))){
    const declared=index?.entries?.find(item=>item.id===slug&&item.entryVersion===version)?.entrySha256
    await download(`${base}${relative}/${ENTRY_NAME}`,entryPath,declared)
  }
  const entry=await readJson(entryPath)
  if(entry?.format!==ENTRY_FORMAT||entry.version!==1||entry.id!==slug||entry.entryVersion!==version)throw Error('远程条目身份与路径不一致')
  const wanted=[[TEMPLATE_NAME,entry.template?.sha256]]
  for(const artifact of [entry.cover,entry.preview])if(artifact?.file)wanted.push([artifact.file,artifact.sha256])
  if(withMedia)for(const item of entry.media??[])if(item.file)wanted.push([item.file,item.sha256])
  for(const [name,sha] of wanted){
    const file=resolve(directory,entryFileName(name))
    if((await exists(file))&&(!sha||(await sha256(file))===sha))continue
    await download(`${base}${relative}/${name}`,file,sha)
  }
  return entry
}

// 单个文件按需补齐：只接受条目 media 清单里声明过的媒体，封面/预览已由 ensureEntry 拉过。
const ensureEntryFile=async(base,slug,version,name)=>{
  const relative=`entries/${slug}/${version}`
  const directory=resolve(libraryRoot,relative)
  const entry=await ensureEntry(base,slug,version)
  const file=resolve(directory,entryFileName(name))
  if(await exists(file))return
  const declared=(entry.media??[]).find(item=>item.file===name)
  if(!declared)throw Error('库文件不在条目清单内')
  await download(`${base}${relative}/${name}`,file,declared.sha256)
}

// 远程不可达时退回本机缓存并提示；连缓存都没有才报错。
const withFallback=async(action,hasCache,label)=>{
  try{return await action()}catch(error){
    if(!(await hasCache()))throw Error(`远程库不可达且本机没有${label}缓存: ${error.message||error}`)
    console.warn(`[library] 远程库不可达，改用本机缓存${label}: ${error.message||error}`)
    return null
  }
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

const templatePlan=async(entry,record,previous=null)=>{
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
    else if(previous?.templateId===record.id&&(await sha256(templateDestination))===previous.templateSha256)templateAction='write'
    else templateAction='conflict'
  }
  return {kind,templateId:record.id,templateAction,templateDestination,templatePayload:payload,templateSha256}
}

const summarize=async(item,state,latest=null)=>{
  const slug=item.id,version=item.entryVersion
  const record={slug,version,name:item.name,description:item.description??'',tags:item.tags??[],videoType:item.videoType??null,duration:item.duration??null,mediaBytes:item.mediaBytes??0,installed:false,installedVersion:null,templateConflict:false,coverUrl:null,previewUrl:null,broken:null,latest:latest?version===latest:true}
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
    // 本机已有同名模板且内容不同：安装必须由用户显式选择覆盖（旧版本回执登记过的除外）。
    record.templateConflict=(await templatePlan(entry,template,state.entries?.[slug])).templateAction==='conflict'
  }catch(error){record.broken=String(error.message||error)}
  return record
}

const versionKey=value=>String(value||'').split('.').map(part=>Number(part)||0)
const newerVersion=(left,right)=>{const a=versionKey(left),b=versionKey(right);for(let i=0;i<3;i++){if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)}return false}
const latestVersions=index=>{
  const latest=new Map()
  for(const item of index?.entries??[]){if(!latest.has(item.id)||newerVersion(item.entryVersion,latest.get(item.id)))latest.set(item.id,item.entryVersion)}
  return latest
}

const planInstall=async(slug,version)=>{
  const {entry,directory}=await loadEntry(slug,version)
  const templateBytes=await readFile(resolve(directory,TEMPLATE_NAME),'utf8')
  if(createHash('sha256').update(templateBytes).digest('hex')!==entry.template?.sha256)throw Error('模板记录哈希与条目声明不一致')
  const previous=(await loadState()).entries?.[slug]
  const template=await templatePlan(entry,JSON.parse(templateBytes),previous)
  const previousMedia=new Map((previous?.media??[]).map(item=>[item.uuid,item.sha256]))
  const media=[]
  for(const item of entry.media){
    if(!uuidPattern.test(item.uuid||'')||!item.sha256)throw Error('库条目媒体清单无效')
    if(!item.file&&!item.url)throw Error('库条目媒体缺少文件或下载地址')
    const destination=resolve(paths.media,item.uuid)
    let action
    if(!(await exists(destination)))action=item.file?'copy':'download'
    else{
      const current=await sha256(destination)
      // 同一条目的旧版本装过这份媒体且用户没改过：升级直接覆盖。
      if(current===item.sha256)action='reuse'
      else if(previousMedia.get(item.uuid)===current)action='update'
      else action='conflict'
    }
    const source=item.file?resolve(directory,item.file):item.url
    if(action==='copy'&&!(await exists(source)))throw Error(`库条目媒体未缓存，先刷新库或检查远程库: ${item.file}`)
    media.push({uuid:item.uuid,name:item.name,mime:item.mime,type:item.type,role:item.role,bytes:item.bytes,sha256:item.sha256,external:!item.file,source,action})
  }
  const conflicts=[...media.filter(item=>item.action==='conflict').map(item=>item.uuid),...(template.templateAction==='conflict'?[template.templateId]:[])]
  return {slug,entryVersion:version,...template,media,conflicts}
}

const applyInstall=async plan=>{
  if(plan.conflicts.length)throw Error(`安装存在冲突，未覆盖任何文件: ${plan.conflicts.map(item=>item.slice(0,8)).join(', ')}`)
  await mkdir(paths.media,{recursive:true})
  const installed=[]
  for(const item of plan.media){
    const destination=resolve(paths.media,item.uuid)
    if((item.action==='copy'||item.action==='update')&&!item.external){
      if(item.action==='copy')await copyFile(item.source,destination)
      else{
        const temp=`${destination}.${Date.now()}.tmp`
        await copyFile(item.source,temp)
        await rename(temp,destination)
      }
    }
    else if(item.action==='download'||item.action==='update')await download(item.source,destination,item.sha256)
    const mime=item.mime||mimeFor(item.name)
    await writeJson(resolve(paths.media,`${item.uuid}.json`),{id:item.uuid,mime,type:item.type||typeFor(item,mime),name:item.name,url:`${STUDIO_MEDIA_PREFIX}${item.uuid}`})
    installed.push({uuid:item.uuid,sha256:item.sha256,bytes:item.bytes})
  }
  if(plan.templateAction==='write')await atomicWrite(plan.templateDestination,plan.templatePayload)
  const state=await loadState()
  const previous=state.entries?.[plan.slug]
  state.entries[plan.slug]={entryVersion:plan.entryVersion,kind:plan.kind,templateId:plan.templateId,templateSha256:plan.templateSha256,installedAt:new Date().toISOString().replace(/\.\d+Z$/,''),media:installed}
  await saveState(state)
  const result={slug:plan.slug,templateId:plan.templateId,media:installed.length}
  // 换版本后清掉旧版本独占的媒体与旧模板记录；只删回执登记且哈希一致的文件。
  if(previous&&previous.entryVersion!==plan.entryVersion){
    const removed={template:false,media:[]}
    const keep=new Set(installed.map(item=>item.uuid))
    if(previous.templateId&&previous.templateId!==plan.templateId){
      const old=resolve(TEMPLATE_DIRS[previous.kind??'video-template']??paths.videoTemplates,`${previous.templateId}.json`)
      if((await exists(old))&&(await sha256(old))===previous.templateSha256){await rm(old,{force:true});removed.template=true}
    }
    for(const item of previous.media??[]){
      if(!item.uuid||keep.has(item.uuid))continue
      const raw=resolve(paths.media,item.uuid)
      if((await exists(raw))&&(await sha256(raw))===item.sha256){await rm(raw,{force:true});await rm(resolve(paths.media,`${item.uuid}.json`),{force:true});removed.media.push(item.uuid)}
    }
    result.upgradedFrom=previous.entryVersion
    result.removed=removed
  }
  return result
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
      const base=await remoteBase()
      if(base){
        index=await withFallback(()=>refreshIndex(base),()=>exists(resolve(libraryRoot,INDEX_NAME)),'索引')??index
        for(const item of index?.entries??[])await withFallback(()=>ensureEntry(base,item.id,item.entryVersion,{index}),()=>exists(resolve(libraryRoot,`entries/${item.id}/${item.entryVersion}`,ENTRY_NAME)),`条目 ${item.id}@${item.entryVersion} `)
      }
      const entries=[]
      const latest=latestVersions(index)
      for(const item of index?.entries??[])entries.push(await summarize(item,state,latest.get(item.id)))
      return reply(res,200,{root:libraryRoot,remote:base,available:Boolean(index),generatedAt:index?.generatedAt??null,entries}),true
    }
    if(path==='/__studio/library/refresh'&&req.method==='POST'){
      const base=await remoteBase()
      if(!base)throw Error('未配置远程库（data 侧 library-source.json 的 repo/ref 或 rawBase，或 OVERLAY_LIBRARY_RAW_BASE）')
      return reply(res,200,await exclusive(async()=>{
        const index=await refreshIndex(base)
        const entries=[]
        for(const item of index.entries??[]){await ensureEntry(base,item.id,item.entryVersion,{index});entries.push({id:item.id,entryVersion:item.entryVersion})}
        return {base,generatedAt:index.generatedAt??null,entries}
      })),true
    }
    if(path==='/__studio/library/entry'&&req.method==='GET'){
      const slug=url.searchParams.get('slug'),version=url.searchParams.get('version')
      const base=await remoteBase()
      if(base)await withFallback(()=>ensureEntry(base,slug,version),()=>exists(resolve(libraryRoot,`entries/${slug}/${version}`,ENTRY_NAME)),`条目 ${slug}@${version} `)
      const {entry,directory}=await loadEntry(slug,version)
      const record=await readJson(resolve(directory,TEMPLATE_NAME))
      const scenes=Array.isArray(record.scenes)?record.scenes.map(scene=>({...scene,previewUrl:rewriteOwned(scene.previewUrl,slug,version),posterUrl:rewriteOwned(scene.posterUrl,slug,version)})):undefined
      return reply(res,200,{entry,record:{...record,coverUrl:rewriteOwned(record.coverUrl,slug,version),previewUrl:rewriteOwned(record.previewUrl,slug,version),scenes}}),true
    }
    if(path==='/__studio/library/file'&&['GET','HEAD'].includes(req.method)){
      const slug=url.searchParams.get('slug'),version=url.searchParams.get('version'),name=url.searchParams.get('file')
      const base=await remoteBase()
      if(base)await withFallback(()=>ensureEntryFile(base,slug,version,name),()=>exists(resolve(libraryRoot,`entries/${slug}/${version}`,ENTRY_NAME)),`条目 ${slug}@${version} `)
      const {file,mime,size}=await resolveEntryFile(slug,version,name)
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
      const base=await remoteBase()
      const index=base?await withFallback(()=>refreshIndex(base),()=>exists(resolve(libraryRoot,INDEX_NAME)),'索引')??await readJson(resolve(libraryRoot,INDEX_NAME)):await readJson(resolve(libraryRoot,INDEX_NAME))
      const version=body.version??index.entries.find(item=>item.id===body.slug)?.entryVersion
      if(!version)throw Error('库中没有这个条目')
      // 安装前把条目声明过的文件（含媒体）补齐到本机缓存，逐个校验 sha256。
      if(base)await withFallback(()=>ensureEntry(base,body.slug,version,{withMedia:true,index}),()=>exists(resolve(libraryRoot,`entries/${body.slug}/${version}`,ENTRY_NAME)),`条目 ${body.slug}@${version} `)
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
