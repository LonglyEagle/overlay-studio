import {readdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
const root=resolve(import.meta.dirname,'..')
import {paths} from './runtime-paths.mjs'
export async function pptWorkspaceRoute(req,res,path){
 if(path==='/__studio/instance'&&req.method==='GET'){
  res.setHeader('Content-Type','application/json');res.end(JSON.stringify({root,draftDirectory:paths.drafts,mediaDirectory:paths.media,recoveryBase:'2026-11-18',nativePpt:true}));return true
 }
 if(path!=='/__studio/ppt-templates'||req.method!=='GET')return false
 const files=await readdir(paths.pptTemplates).catch(()=>[]),items=[]
 for(const file of files.filter(n=>/^[a-z0-9-]+\.json$/.test(n))){try{items.push(JSON.parse(await readFile(resolve(paths.pptTemplates,file),'utf8')))}catch{}}
 res.setHeader('Content-Type','application/json');res.end(JSON.stringify(items));return true
}
