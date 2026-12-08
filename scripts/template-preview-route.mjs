import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {prepareTemplatePreview} from './prepare-template-preview.mjs'

import {paths} from './runtime-paths.mjs'
const directory=paths.videoTemplates

export async function templatePreviewRoute(req,res,path){
  const match=path.match(/^\/__studio\/export\/template-([a-f0-9-]{36})\/payload$/)
  if(!match||req.method!=='GET')return false
  try{
    const record=JSON.parse(await readFile(resolve(directory,`${match[1]}.json`),'utf8'))
    const project=record.referenceProject
    if(record.format!=='overlay-video-template'||!project?.canvas||!Array.isArray(project.canvasLayers))throw Error()
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify(await prepareTemplatePreview(record)))
  }catch{res.statusCode=404;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'模板示例暂时无法读取'}))}
  return true
}
