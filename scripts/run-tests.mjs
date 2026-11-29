import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {readdir} from 'node:fs/promises'
const root=resolve(import.meta.dirname,'..')
const names=["runtime-stability","direct-composite","adaptive-template","export-delivery","ppt-persistence", "web-video","arrangement", "keyword-triggers", "console-motions", "poster-motions", "color-motions", "flipbook", "ai-sphere", "ai-suite", "reference-showcases", "curated-sounds", "field-notes", "tool-practice", "assistant-edit", "enterprise", "policy", "showcase", "travel", "travel-rich", "travel-evidence", "seek-decoded", "render-images", "export", "export-assets", "shapes", "layout", "tracks", "drafts", "video-templates", "template-apply", "smart-template", "local-media", "audio-sync", "audio-sync-loop", "transcription", "keyword-emphasis", "mov-audio", "generation", "scene-narration-plan", "story-template", "review-timeline", "review-template"]
const testsDir=resolve(root,'tests')
let installed
try{
 installed=(await readdir(testsDir)).filter(n=>n.endsWith('.test.mjs')).map(n=>n.slice(0,-9)).sort()
}catch(error){
 if(error.code!=='ENOENT')throw error
 installed=[]
}
if(!installed.length){
 console.log('未找到 tests/ 测试目录，或目录中没有 *.test.mjs 文件；本次未执行测试。')
 process.exit(0)
}
for(const name of installed){
 const child=spawn(process.execPath,[`tests/${name}.test.mjs`],{cwd:root,stdio:'inherit'})
 const [code]=await once(child,'exit')
 if(code!==0)process.exit(code||1)
}
