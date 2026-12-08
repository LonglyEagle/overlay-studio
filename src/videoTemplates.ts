import {validateCaption,type CaptionStyle} from './trackModel.ts'
export type MotionRecipe={key:string;kind:'keyword'|'card'|'text';role:string;seconds:number;rect:{x:number;y:number;width:number;height:number};fontFamily?:string;textStyle?:string;color?:string}
export type VideoRecipe={version:1;canvas:{width:number;height:number;aspectRatio:string};palette:string[];captionStyle:CaptionStyle;motions:MotionRecipe[];presenters:Record<string,unknown>[];rules:string[]}
export type TemplateSelection={id:string;name:string;revision:number;recipe:VideoRecipe}
export type VideoTemplate=TemplateSelection&{format:'overlay-video-template';version:1;description:string;createdAt:string;source:{draftId?:string;title:string};referenceProject:Record<string,unknown>;coverUrl?:string;previewUrl?:string}
export type TemplateSummary=Omit<VideoTemplate,'referenceProject'|'recipe'>&{palette:string[];motionCount:number;aspectRatio:string;canApply?:boolean}
const roles:Record<string,string>={intro:'开场引题',question:'问题与大小关系',compare:'同屏对比 / 延后揭晓',cost:'结果与成本强调',audience:'两类对象 / 对话气泡',three:'三点提纲',standards:'转场、卡点与调色演示',assembly:'模块装配 / 齿轮咬合',phone:'能力内建 / 扫描演示',judgement:'位置、分寸与节奏判断',choice:'权衡取舍 / 天平',career:'职业变化 / 实物隐喻',skills:'能力链 / 节点推进',roles:'标准与验收 / 印章',identity:'经验与身份',upstream:'环绕展开 / 上游关系',outro:'互动收尾 / 保持末帧'}
const paperV2Roles:Record<string,string>={hook:'字片聚拢成魔方 / 层间拧转 / 中心放大后缩小归位',growth:'版本卡递进 / 连接线推进 / 经核实的数据强调',pain:'内容纸张与时钟 / 时间成本具象化',v1:'节奏扫描 / 原生动效演示',foundation:'三个具象符号 / 底座承托 / 关系连线',upgrade:'工具退到背景 / 人物与能力成为前景',three:'三张卡片扇形展开 / 逐项落位',generate:'真实操作录屏 / 窗口包装', 'generation-flow':'脚本页进入动效组件 / 视频结果放大后归位',library:'数字、对比、清单与翻页组件 / 同屏展览',matching:'素材落入时间线 / 播放头扫描', 'ppt-intro':'讲解页与实际界面 / 分区展示', 'ppt-pages':'操作录屏 / 页面扇形展览',everyone:'人物群像 / 门槛下降',own:'实际成片展示 / 角落流程条',thinking:'前镜末帧短保持 / 支撑物件与三个能力符号',value:'六条真实成片 / 三列两排同步播放 / 固定尺寸',handoff:'稿件交给工具 / 手递物件路径',group:'对话入口 / 简洁行动提示',comment:'评论气泡 / 输入反馈 / 保持末帧'}
const vividRoles:Record<string,string>={opening:'真人开场 / 来源标识 / 简短标题与立体贴纸',clarify:'提问符号与实物贴纸 / 引导重新审视',hiring:'真实资料页 / 关键词色带 / 来源说明',roles:'三类人物贴纸扇形排布 / 依次出现',repeat:'视频示例为主体 / 边缘任务标签', 'ai-person':'人物与机器人协作 / 文件沿连线递送',replacement:'人物腾出协作空间 / 机器人与电脑加入',leverage:'视频示例为主体 / 文件归档与完成反馈',value:'时间与工具投入 / 文件沿路径变成交付结果',structure:'真实场景图片 / 角色、协作与能力重新组合',upgrade:'重复文件收进文件夹 / 人与工具输出新价值',output:'协作者与交付物 / 按节奏递进出现',anxiety:'真人陈述 / 思考贴纸变为灯泡',peers:'两组工作区域 / 工具加入一侧形成对比',questions:'三个实际工作问题 / 对应物件贴纸',close:'真人收尾 / 工作物件与完成标记'}
const teamInstructorRoles:Record<string,string>={opening:'角色各自为战 / 经验进入个人对话',repeat:'相同任务重复踩坑 / 提示词再次输入',handoff:'个人会话复制粘贴 / 流程与群聊脱节',turn:'单兵经验转向全员战斗力',switches:'任务接上 / 方法传开 / 两个协同开关',cooperation:'共同查看与参与 / 保留完整后台上下文',relay:'关键会话在角色间接力 / 任务持续向前',agents:'智能体资产状态 / 保留完整后台页面',cleanup:'清理半成品 / 留下可复用方法',reuse:'一人跑通 / 全员复用 / 同频协作',end:'各聊各的与共享协作对照 / 评论收尾'}
export const isPaperPromoV2Layer=(layer:Record<string,unknown>)=>{const script=layer.script as Record<string,unknown>|undefined;return script?.treatment==='paperpromo'&&(script.enterprise as Record<string,unknown>|undefined)?.chapter==='motion-v2'}
export const teamteacherChapter=(layer:Record<string,unknown>)=>{const enterprise=(layer.script as Record<string,unknown>|undefined)?.enterprise as Record<string,unknown>|undefined;const value=enterprise?.chapter;return typeof value==='string'&&value.startsWith('teamteacher/')?value.slice('teamteacher/'.length):''}
const vividStory=(layer:Record<string,unknown>)=>{const story=layer.story as Record<string,unknown>|undefined;return (story?.provenance as Record<string,unknown>|undefined)?.sceneNarrationVariant==='workforce-vivid'?story:undefined}
export function videoTemplateMotionKey(layer:Record<string,unknown>):string{
 const script=layer.script as Record<string,unknown>|undefined
 if(isPaperPromoV2Layer(layer)&&typeof script?.value==='string'&&Object.hasOwn(paperV2Roles,script.value))return `paper-v2-${script.value}`
 const chapter=teamteacherChapter(layer)
 if(chapter)return `team-instructor-${chapter}`.slice(0,100)
 return String(layer.keywordEffect||layer.sceneId||layer.textStyle||'plain').slice(0,100)
}
const finite=(v:unknown,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?v:fallback
export function makeVideoRecipe(project:Record<string,unknown>):VideoRecipe{
 const canvas=project.canvas as VideoRecipe['canvas'],layers=project.canvasLayers as Record<string,unknown>[]
 if(project.version!==7||!Array.isArray(layers)||layers.length>1000||!canvas||!Number.isFinite(canvas.width)||!Number.isFinite(canvas.height)||canvas.width<2||canvas.height<2||canvas.width>3840||canvas.height>3840||typeof canvas.aspectRatio!=='string')throw Error('模板需要有效的工作台工程和画布')
 const motions:MotionRecipe[]=[],keys=new Set<string>(),palette=new Set<string>()
 const color=(v:unknown)=>{if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))palette.add(v)}
 const paper=layers.some(l=>l&&l.visible!==false&&isPaperPromoV2Layer(l)),vivid=layers.some(l=>l&&l.visible!==false&&vividStory(l))
 if(paper)['#F2F2ED','#285CFF','#20242F','#FFD84D','#F2564F','#FFFFFF'].forEach(color)
 if(vivid)['#F8F7F3','#17233F','#315EFF','#FF784D','#E8E4FF','#E7EEFF','#FFE7D7','#FFDF75','#FFFFFF'].forEach(color)
 if(layers.some(l=>String(l.keywordEffect).startsWith('canton-v2-')))['#edf3fa','#9468f5','#d6ff69','#f18fc5','#514bec','#171326'].forEach(color)
 for(const l of layers){
  if(!l||l.visible===false||l.type==='image')continue
  const story=vividStory(l)
  if(story&&Array.isArray(story.scenes)){
   for(const s of story.scenes as Record<string,unknown>[]){
    const id=String(s.id??''),key=`workforce-vivid-${id}`
    if(!Object.hasOwn(vividRoles,id)||keys.has(key))continue
    keys.add(key)
    motions.push({key,kind:'card',role:vividRoles[id],seconds:Math.max(.5,Math.min(30,finite(s.end,7)-finite(s.start,0))),rect:{x:0,y:0,width:canvas.width,height:canvas.height},fontFamily:'PingFang SC, sans-serif',color:'#17233F'})
   }
   continue
  }
  const kind=l.keywordEffect?'keyword':l.type==='card'?'card':'text',key=videoTemplateMotionKey(l)
  color(l.textColor)
  if(keys.has(key))continue;keys.add(key)
  motions.push({key,kind,role:(key.startsWith('paper-v2-')?paperV2Roles[key.slice(9)]:key.startsWith('team-instructor-')?teamInstructorRoles[key.slice('team-instructor-'.length)]:roles[key.replace(/^canton-(v2-)?/,'')])??'按新文案改写的视觉组件',seconds:Math.max(.5,Math.min(30,finite(l.end,7)-finite(l.start,0))),rect:{x:finite(l.x,0),y:finite(l.y,0),width:finite(l.width,canvas.width),height:finite(l.height,canvas.height)},...(typeof l.fontFamily==='string'?{fontFamily:l.fontFamily.slice(0,200)}:{}),...(typeof l.textStyle==='string'?{textStyle:l.textStyle.slice(0,50)}:{}),...(typeof l.textColor==='string'&&/^#[0-9a-f]{6}$/i.test(l.textColor)?{color:l.textColor}:{})})
 }
 if(!motions.length){
  if(layers.some(l=>l.visible!==false&&(l.type==='image'||l.adaptive)))motions.push({key:'adaptive-semantic',kind:'card',role:'按新文案重编情境物件动作',seconds:6,rect:{x:0,y:0,width:canvas.width,height:canvas.height}})
  else throw Error('当前工程没有可保存的动效或文字样式')
 }
 const transforms=project.partTransforms as Record<string,Record<string,Record<string,unknown>>>|undefined
 for(const group of Object.values(transforms??{}))for(const part of Object.values(group??{})){color(part.color);color(part.background)}
 const layouts=(Array.isArray(project.layouts)?project.layouts:[]) as {settings:Record<string,unknown>;transition:number;transitionMode?:string}[],presenters:Record<string,unknown>[]=[],seen=new Set<string>()
 for(const l of layouts){const example={settings:l.settings,transition:l.transition,...(typeof l.transitionMode==='string'?{transitionMode:l.transitionMode}:{})},signature=JSON.stringify(example);if(!seen.has(signature)){seen.add(signature);presenters.push(example)}}
 if(vivid&&!presenters.length)presenters.push({role:'真人主画面',rect:{x:0,y:0,width:canvas.width,height:canvas.height},shape:'rectangle',transition:.65,transitionMode:'morph'},{role:'动效主体 / 真人辅助',rect:{x:canvas.width*55/1440,y:canvas.height*620/1080,width:canvas.width*340/1440,height:canvas.height*340/1080},shape:'circle',transition:.65,transitionMode:'morph'})
 const rules=['复用配色、物件动作、排版与转场语法，不复用示例字幕、人物、数字、名称和素材。','按新文案选择、改写或新做动效；不是固定顺序套版，也不是自动匹配全文。','同屏视频标注实际名称；截图逐一核对来源、对象、数字和口播是否一致。','避开新视频的人脸与字幕；人物圆窗位置和裁切必须重新核对。','连续全屏动效合并人物布局，避免短间隙里先放大又缩小；一个层级只做一次进退场。','收尾画面保持到最后一帧；不自动启动导出。']
 if(paper)rules.splice(rules.length-1,0,'暖灰白纸面配鲜蓝、亮黄与珊瑚红；用物件层次、局部旋转和大小变化形成节奏。','开场魔方先中心放大、重组再归位；按口播语义编排三点扇形、流程串联、录屏与作品展映，不机械套用示例顺序。','成片展映采用三列两排同时播放且保持尺寸；其他片段仅在信息层级需要时放大，不做无理由缩放。','人物保持一份连续原片，按段落变化圆窗、胶囊和圆角窗口；约 0.65 秒连续变形，新素材必须重设取景。','复杂动作收束后再进入下一段；有需要时延续前镜末帧约 0.65 秒，防止短闪和双重进场。','展示产品能力时优先真实界面与实际成片；新视频必须替换示例录屏、品牌、数字和成片。')
 if(vivid)rules.splice(rules.length-1,0,'暖白底、钴蓝主色、珊瑚橙强调，辅以浅蓝、淡紫和亮黄；避免深色网格、线框芯片和生硬符号人。','按语义选择具有统一材质的透明立体贴纸：人物、机器人、电脑、文件、时钟与灯泡；不以重复文字框代替表达。','动作以物件递送、归档、协作、对比和结果反馈为主；元素错峰出现，保持单一视觉焦点。','人物在全画面与左下圆窗之间约 0.65 秒连续变形；真人、贴纸、标题与底部字幕各占独立区域。','已认可的视频示例保持主体画面，动效只在边缘配合；复用模板时逐条确认示例是否适合新口播，不默用旧片。','资料与截图先核对口播，来源和口径提示跟随对应段落；不匹配的旧图不放入新片。','标题参考 53 像素中等字重，字幕参考 41 像素；全片只保留一套字幕，并检查文字、电脑和贴纸的边界。')
 return {version:1,canvas:{width:canvas.width,height:canvas.height,aspectRatio:canvas.aspectRatio},palette:[...palette].slice(0,12),captionStyle:validateCaption(vivid?{...(project.captionStyle as Record<string,unknown>),enabled:true,fontSize:41,bottom:1.5,strokeWidth:0}:project.captionStyle),motions,presenters,rules}
}
export function templateSelection(record:VideoTemplate):TemplateSelection{return {id:record.id,name:record.name,revision:record.revision,recipe:record.recipe}}
export function readTemplateSelection(value:unknown):TemplateSelection|null{
 const v=value as TemplateSelection|null
 if(!v||typeof v.id!=='string'||!/^[a-f0-9-]{36}$/.test(v.id)||typeof v.name!=='string'||!Number.isInteger(v.revision)||!v.recipe||v.recipe.version!==1||!Array.isArray(v.recipe.motions)||!Array.isArray(v.recipe.rules))return null
 return v
}

export function videoTemplateFamily(project:Record<string,any>):string{
 const layers=Array.isArray(project?.canvasLayers)?project.canvasLayers:[];
 if(layers.some((l:any)=>String(l.keywordEffect).startsWith('canton-v2-')))return 'canton'
 if(layers.some((l:any)=>l&&isPaperPromoV2Layer(l)))return 'paperpromo'
 if(layers.some((l:any)=>l&&teamteacherChapter(l)))return 'teamteacher'
 return ''
}
