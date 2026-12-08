import {randomUUID} from 'node:crypto'
import {mkdir,readdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {makeVideoRecipe} from '../src/videoTemplates.ts'

import {paths} from './runtime-paths.mjs'
const directory=paths.videoTemplates
const idPattern=/^[a-f0-9-]{36}$/
const reply=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
const readBody=async req=>{let size=0,body='';for await(const chunk of req){size+=chunk.length;if(size>20e6)throw Error('模板数据超过 20MB');body+=chunk}return JSON.parse(body)}
const readRecord=async id=>JSON.parse(await readFile(resolve(directory,`${id}.json`),'utf8'))
const validRecord=record=>record?.format==='overlay-video-template'&&record.version===1&&idPattern.test(record.id)&&typeof record.name==='string'&&record.name.trim()&&record.recipe?.version===1&&record.referenceProject?.canvas&&Array.isArray(record.referenceProject?.canvasLayers)
const summary=record=>({format:record.format,version:record.version,id:record.id,revision:record.revision,name:record.name,description:record.description,createdAt:record.createdAt,source:record.source,canApply:true,palette:record.recipe.palette??[],motionCount:record.recipe.motions?.length??0,aspectRatio:record.recipe.canvas?.aspectRatio??record.referenceProject.canvas?.aspectRatio??''})

export async function videoTemplateRoute(req,res,path){
  if(path==='/__studio/video-templates'&&req.method==='GET'){
    await mkdir(directory,{recursive:true})
    const names=await readdir(directory),records=[]
    for(const name of names.filter(name=>name.endsWith('.json')&&idPattern.test(name.slice(0,-5))).sort())try{const record=await readRecord(name.slice(0,-5));if(validRecord(record))records.push(summary(record))}catch{}
    reply(res,200,records);return true
  }
  const match=path.match(/^\/__studio\/video-templates\/([a-f0-9-]{36})$/)
  if(match&&req.method==='GET'){
    try{const record=await readRecord(match[1]);if(!validRecord(record))throw Error();reply(res,200,record)}catch{reply(res,404,{error:'模板不存在或数据不完整'})}
    return true
  }
  if(path==='/__studio/video-templates'&&req.method==='POST'){
    try{
      const input=await readBody(req)
      let record
      if(input.format==='overlay-video-template'){
        record=structuredClone(input)
        if(!idPattern.test(record.id))record.id=randomUUID()
      }else{
        if(typeof input.name!=='string'||!input.name.trim()||!input.project?.canvas)throw Error('模板名称或参考工程无效')
        record={format:'overlay-video-template',version:1,id:randomUUID(),revision:1,name:input.name.trim().slice(0,80),description:String(input.description??'').slice(0,1000),createdAt:new Date().toISOString(),source:{title:String(input.source?.title??input.name),...(input.source?.draftId?{draftId:String(input.source.draftId)}:{})},recipe:makeVideoRecipe(input.project),referenceProject:structuredClone(input.project)}
      }
      if(!validRecord(record))throw Error('模板 JSON 缺少配方或参考工程')
      await mkdir(directory,{recursive:true});await writeFile(resolve(directory,`${record.id}.json`),`${JSON.stringify(record,null,2)}\n`,{flag:'wx'})
      reply(res,201,record)
    }catch(error){reply(res,error.code==='EEXIST'?409:400,{error:error.code==='EEXIST'?'同一模板已经存在':error.message})}
    return true
  }
  return false
}
