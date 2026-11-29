import {readFile,writeFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {referencePptIds,validateReferencePptPage} from '../src/referencePptModel.ts'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')

export const pptDemoModes={
 'paper-workflow-v1':['counter','compare','grid','flow','chapter','input','storyboard','tracks','chapter','voice','controls','chapter','slots','preview','render','chapter','captions','hub','replace','loop','outro'],
 'emerald-tutorial-v1':['hero','hero','checklist','hero','steps','upload','prompt','steps','result','outro'],
 'mint-story-v1':['hook','problem','problem','timeline','cost','tool','upload','features','checklist','progress','outro'],
}

const copy={
 'paper-workflow-v1':[
  ['把内容整理成清晰流程','从输入到输出，逐步完成','明确目标','组织素材','稳定输出'],
  ['从输入到输出，一套流程','减少重复切换，保持上下文','分散处理','统一流程','持续复用'],
  ['四项能力，各司其职','围绕同一个目标协同','整理|收集输入','编排|组织顺序','动效|呈现重点','输出|检查成片'],
  ['从选题到成片','每一步都清楚可见','选题','整理','制作','检查','输出'],
  ['先搭好内容框架','让后续制作有据可依','核心结论','支持要点','输出目标'],
  ['放入素材与要求','把事实和约束放在一起','口播素材','参考画面','输出要求'],
  ['拆成六个画面','一屏一个重点','开场','问题','方法','步骤','结果','收束'],
  ['建立三层内容骨架','标题、主体和提示分层','标题层','内容层','提示层','输出层'],
  ['准备旁白声音','先确认表达，再调整节奏','完整文案','清晰发音','统一语速'],
  ['文案变成清晰旁白','声音服务于内容','原始文案','中性旁白','节奏检查'],
  ['三个参数都能调整','保留控制，也保留重点','音量|适中','语速|自然','停顿|清楚'],
  ['让重点动起来','动作只强调一个信息','出现','移动','强调','收束'],
  ['按分镜放入素材','位置和顺序保持可编辑','画面一','画面二','画面三'],
  ['组合动态效果','先预览，再决定是否保留','位置变化','节奏变化','重点强调'],
  ['检查渲染进度','逐项确认输出状态','画面','声音','字幕'],
  ['补齐同步字幕','字幕跟随当前口播','识别','校对','对齐'],
  ['字幕自动对齐','重点词仍然可以手动调整','起始时间','结束时间','重点强调'],
  ['工作流在中间编排','连接素材、动作和输出','素材','动效','声音','字幕'],
  ['只替换两类内容','结构保持，事实更新','当前文案','授权素材'],
  ['整套流程继续运行','每次只调整需要变化的部分','输入','处理','检查','输出'],
  ['把重复交给工作流','把时间留给判断与表达','模板辅助','人工检查','专注创作'],
 ],
 'emerald-tutorial-v1':[
  ['分步完成一个清晰教程','用页面结构降低理解成本','结构清楚','节奏稳定','便于修改'],
  ['从准备到结果','一页只讲一个操作','准备素材','按步执行','检查结果'],
  ['动手之前，先准备','逐项确认，不漏步骤','当前视频','对应文案','输出规格'],
  ['不知道从哪里开始？','先列出需要完成的动作','明确目标','拆分步骤','逐项执行'],
  ['三步完成基础编排','每一步都可以单独调整','导入素材','设置页面','检查输出'],
  ['上传素材，说出要求','文件和要求放在同一流程','当前视频','目标尺寸','页面风格'],
  ['发送指令之后','等待处理，同时保留编辑权','生成页面','调整顺序','确认结果'],
  ['不用推倒重来','在现有结构上继续修改','保留结构','替换内容','检查节奏'],
  ['保存成可复用方法','结果不只是一条视频','页面结构','动效节奏','检查清单'],
  ['把方法用于下一次创作','先替换内容，再核对事实','新文案','新素材','新输出'],
 ],
 'mint-story-v1':[
  ['先停下来','看看流程里有哪些重复工作','重复整理','重复切换','重复检查'],
  ['问题不在素材不够','而是过程缺少清晰结构','目标不清','步骤分散','重点不明'],
  ['面向不同创作场景','同一套方法可以按需调整','知识讲解','操作教程','故事表达'],
  ['录完口播之后','从已经确定的内容开始','确认文案','整理素材','进入编排'],
  ['一晚的工作量','用示例数字说明排版，不代表真实统计','4','小时','仅用于版式演示'],
  ['给你一个清晰入口','把输入、处理和输出连起来','输入文案','选择模板','检查结果'],
  ['把素材放进工作区','位置和顺序都可以调整','口播视频','参考画面','输出要求'],
  ['一条流水线完成','重复动作交给模板，判断留给人','整理','编排','预览'],
  ['这些步骤不用重复操心','仍然逐项检查','页面结构','素材授权','输出规格'],
  ['还在手动重复？','看看当前流程卡在哪里','整理','切换','检查'],
  ['让下一次创作更轻','从结构化示例开始','替换文案','核对素材','完成输出'],
 ],
}

const chapter={
 'paper-workflow-v1':'创作流程',
 'emerald-tutorial-v1':'实操教程',
 'mint-story-v1':'故事表达',
}

function revealTimes(count,duration){
 if(!count)return []
 const last=Math.max(.05,duration*.78)
 const step=count===1?0:Math.min(.42,(last-Math.min(.08,last))/(count-1))
 return Array.from({length:count},(_,index)=>Number((Math.min(.08,last)+index*step).toFixed(4)))
}

export function buildPptDemoProject(record){
 const family=referencePptIds[record.id],modes=pptDemoModes[record.id]
 if(!family||!modes||modes.length!==record.scenes.length)throw Error(`PPT演示模式与场景不一致：${record.id}`)
 const duration=record.scenes.at(-1)?.end
 if(!Number.isFinite(duration)||duration<=0)throw Error(`PPT演示时长无效：${record.id}`)
 const scenes=record.scenes.map((scene,index)=>{
  if(index&&scene.start!==record.scenes[index-1].end)throw Error(`PPT场景时间不连续：${record.id}`)
  const length=scene.end-scene.start,mode=modes[index],row=copy[record.id][index],items=row.slice(2)
  const page=validateReferencePptPage({
   version:1,family,mode,title:row[0],subtitle:row[1],items,itemsAt:revealTimes(items.length,length),
   brand:'通用工作流',chapter:chapter[record.id],accent:record.palette[2]||'#00C99A',
   sceneIndex:index,sceneCount:record.scenes.length,
   ...(mode==='counter'?{number:'03',unit:'步'}:{}),
   ...(mode==='cost'?{number:'4',unit:'小时'}:{}),
   ...(mode==='progress'?{number:'62',unit:'%',progress:.62}:{}),
   ...(mode==='outro'&&family==='mint'?{number:'01',unit:'套流程'}:{}),
  },length)
  return {id:`${record.id}-${index+1}`,start:scene.start,end:scene.end,cueId:`demo-cue-${index+1}`,page}
 })
 const canvasLayers=scenes.map(({id,start,end,cueId,page})=>({
  id,type:'card',sceneId:'metric',paperPpt:page,text:page.title,x:0,y:0,width:1080,height:1920,
  fontSize:48,fontFamily:'PingFang SC, sans-serif',zIndex:3,visible:true,start,end,origin:'assistant',
  cueIds:[cueId],reason:'中性演示工程：保留页面模式、场景顺序与时间轴。',
 }))
 return {
  version:7,cues:scenes.map(scene=>({id:scene.cueId,start:scene.start,end:scene.end,text:scene.page.title})),
  currentTime:0,duration,videoDuration:duration,canvas:{width:1080,height:1920,aspectRatio:'9/16'},
  presenter:{mode:'full',x:50,y:35,zoom:1,size:24},
  layouts:[{id:`${record.id}-layout`,start:0,end:duration,settings:{mode:'full',x:50,y:35,zoom:1,size:24},transition:0,offset:0,cueIds:scenes.map(scene=>scene.cueId),reason:'中性演示使用不透明页面工程。'}],
  canvasLayers,audioClips:[],materials:[],captionStyle:{enabled:false,fontFamily:'PingFang SC, sans-serif',fontSize:54,color:'#FFFFFF',bottom:3.3,strokeWidth:4},
  selectedVideoTemplate:null,draftMedia:{video:null,source:null,insert:null},partTransforms:{},partTextOverrides:{},cardLayoutPresets:{},
  activeScene:'metric',showOverlayLayers:true,showLayoutGuides:false,editorMode:'timeline',videoMuted:true,videoVolume:1,
  templateApplication:{version:3,templateId:record.id,name:record.name,segments:canvasLayers.length,method:'中性页面工程 · 原始场景时序',requirements:[]},
 }
}

export async function writePptDemoProjects(templateRoot=resolve(root,'templates/ppt-templates')){
 const written=[]
 for(const id of Object.keys(pptDemoModes)){
  const path=resolve(templateRoot,`${id}.json`),record=JSON.parse(await readFile(path,'utf8'))
  record.referenceProject=buildPptDemoProject(record)
  await writeFile(path,JSON.stringify(record,null,2)+'\n')
  written.push(path)
 }
 return written
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const index=process.argv.indexOf('--templates')
 const templateRoot=index<0?resolve(root,'templates/ppt-templates'):resolve(process.argv[index+1])
 const written=await writePptDemoProjects(templateRoot)
 console.log(`Updated ${written.length} PPT demo projects`)
}
