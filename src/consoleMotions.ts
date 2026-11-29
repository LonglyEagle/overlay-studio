import type {ScriptContent} from './arrangement.ts'
import {networkDefaults} from './skillNetwork.ts'

/** Independently authored Overlay Studio effects; no MotionGit runtime or personal assets. */
export const consoleCatalog = [
  {id:'consoleorb',number:'71',name:'科技 · 能量光球',description:'光球聚焦 · 多层轨道 · 观点揭示'},
  {id:'consolering',number:'72',name:'科技 · 数字圆环',description:'圆环描画 · 数字递增 · 刻度旋转'},
  {id:'consolerail',number:'73',name:'科技 · 光轨清单',description:'光点沿轨移动 · 要点逐行点亮'},
  {id:'consoleflow',number:'74',name:'科技 · 流光流程',description:'曲线路径 · 能量传递 · 节点展开'},
  {id:'consolevs',number:'75',name:'科技 · 玻璃对比',description:'左右滑入 · 中央光球 · 不预设胜负'},
  {id:'consolescan',number:'76',name:'科技 · 扫描检视',description:'扫描光带 · 标记定位 · 说明展开'},
  {id:'consolechapter',number:'77',name:'科技 · 章节描边',description:'空心大字 · 切角标题 · 光线擦入'},
  {id:'consoleterminal',number:'78',name:'科技 · 终端打字',description:'字符逐个出现 · 命令光标 · 分行输出'},
  {id:'consolehub',number:'113',name:'科技 · 中心辐射',description:'中心展开 · 四向连接 · 流光传递'},
  {id:'consolecycle',number:'114',name:'科技 · 循环迭代',description:'圆环描画 · 节点依次点亮 · 闭环流动'},
  {id:'consolechat',number:'115',name:'科技 · AI反馈对话',description:'输入发送 · 回复打字 · 反馈点亮'},
  {id:'consolesnake',number:'116',name:'科技 · 蛇形流程',description:'五步折返 · 箭头生长 · 节点逐个激活'},
  {id:'consoleskillnet',number:'117',name:'科技 · 五路技能网络',description:'中心卡片 · 五分支 · 发光曲线 · 网格背景 · Skill 工作流'},
] as const
export type ConsoleScene = typeof consoleCatalog[number]['id']
export const consoleScenes: readonly ConsoleScene[] = consoleCatalog.map(s=>s.id)
export const isConsoleScene = (id: string): id is ConsoleScene => consoleScenes.some(scene=>scene===id)
const examples:Record<ConsoleScene,Pick<ScriptContent,'title'|'value'|'items'|'note'>> = {
  consoleorb:{title:'让一个观点，成为焦点',value:'',items:['聚焦问题','连接答案'],note:''},
  consolering:{title:'把关键数字讲清楚',value:'25组',items:['示例数字，请按文案修改','补充统计口径与来源'],note:''},
  consolerail:{title:'每一步，都看得清',value:'',items:['明确目标','核对内容','交付结果'],note:''},
  consoleflow:{title:'让过程，连接到结果',value:'',items:['输入','理解','行动','输出'],note:''},
  consolevs:{title:'放在一起，更容易比较',value:'',items:['方案 A\n在此填写对比内容','方案 B\n在此填写对比内容'],note:'比较同一维度，不预设胜负'},
  consolescan:{title:'聚焦需要说明的细节',value:'',items:['定位关键区域','补充具体说明','回到完整结论'],note:'示意检视动效，不是来源截图'},
  consolechapter:{title:'进入下一个重点',value:'01',items:['把问题拆开，再讲清楚'],note:''},
  consoleterminal:{title:'把想法，一步步写出来',value:'',items:['理解需求','组织内容','输出结果'],note:''},
  consolehub:{title:'自动剪辑',value:'',items:['封面','字幕','剪辑','特效'],note:''},
  consolecycle:{title:'持续打磨',value:'',items:['调整提示词','迭代工作流','整理技能'],note:''},
  consolechat:{title:'反馈迭代 · 示意',value:'',items:['直接提出你的意见','一次次进化，越来越贴合你的审美'],note:''},
  consolesnake:{title:'从素材到交付',value:'',items:['准备素材','生成初稿','检查效果','迭代修改','完成交付'],note:''},
  consoleskillnet:{title:'给 AI 配上 5 个 Skill，实现视频全流程',value:'AI Assistant',items:['HyperFrames','Whisper','Remotion\nAgent Skills','video-use','video-shotcraft'],note:'一套完整的 AI 剪辑工作流'},
}
export const consoleDefault = (id:ConsoleScene):ScriptContent => ({...examples[id],items:[...examples[id].items],placement:'left',palette:'blue',motion:1,...(id==='consoleskillnet'?{network:networkDefaults()}: {})})

export const clampConsole = (n:number) => Math.max(0,Math.min(1,n))
export const consoleEase = (n:number) => 1-(1-clampConsole(n))**3
export function consoleFlow(count:number) {
  const nodes=Array.from({length:Math.max(1,Math.min(4,count))},(_,i)=>({x:count===1?450:105+i*690/Math.max(1,count-1),y:count===1?282:282+Math.cos(i/Math.max(1,count-1)*Math.PI*3)*30}))
  const path=nodes.reduce((d,node,i)=>{
    if(!i)return `M${node.x} ${node.y}`
    const previous=nodes[i-1],middle=(previous.x+node.x)/2
    return `${d} C${middle} ${previous.y} ${middle} ${node.y} ${node.x} ${node.y}`
  },'')
  const at=(progress:number)=>{
    if(nodes.length===1)return nodes[0]
    const p=clampConsole(progress)*(nodes.length-1),i=Math.min(nodes.length-2,Math.floor(p)),u=p-i,a=nodes[i],b=nodes[i+1],middle=(a.x+b.x)/2
    return {x:(1-u)**3*a.x+3*(1-u)**2*u*middle+3*(1-u)*u*u*middle+u**3*b.x,y:(1-u)**3*a.y+3*(1-u)**2*u*a.y+3*(1-u)*u*u*b.y+u**3*b.y}
  }
  return {nodes,path,at}
}
/** Preserve the exact submitted value at rest, including units, grouping and trailing zeros. */
export function consoleCount(value:string,progress:number) {
  if(progress>=1)return value
  const match=value.match(/^([^\d+−-]*)([+−-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)([^\d]*)$/)
  if(!match)return value
  const number=Number(match[2].replaceAll(',','').replace('−','-'))
  if(!Number.isFinite(number))return value
  const decimals=match[2].split('.')[1]?.length??0
  const magnitude=Number((number*consoleEase(progress)).toFixed(decimals))
  const formatted=match[2].includes(',')?magnitude.toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals}):magnitude.toFixed(decimals)
  return `${match[1]}${number>=0&&match[2].startsWith('+')?'+':''}${formatted}${match[3]}`
}
