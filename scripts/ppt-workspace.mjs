import {readdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
const root=resolve(import.meta.dirname,'..')
export async function pptWorkspaceRoute(req,res,path){
 if(path==='/__studio/instance'&&req.method==='GET'){
  res.setHeader('Content-Type','application/json');res.end(JSON.stringify({root,draftDirectory:resolve(root,'drafts'),mediaDirectory:resolve(root,'media'),recoveryBase:'2026-11-18',nativePpt:true}));return true
 }
 if(path!=='/__studio/ppt-templates'||req.method!=='GET')return false
 const files=await readdir(resolve(root,'ppt-templates')).catch(()=>[]),items=[]
 for(const file of files.filter(n=>/^[a-z0-9-]+\.json$/.test(n))){try{items.push(JSON.parse(await readFile(resolve(root,'ppt-templates',file),'utf8')))}catch{}}
 res.setHeader('Content-Type','application/json');res.end(JSON.stringify(items));return true
}
