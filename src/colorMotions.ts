import type {ScriptContent} from './arrangement.ts'

/** Content icons only: no social-app chrome, avatar, watermark or reference background. */
export const colorIcons=[
 {id:'hyperframes',label:'HyperFrames',color:'#30c8ac',keywords:'HeyGen HTML 视频 品牌 logo'},
 {id:'document',label:'文稿',color:'#647ff1',keywords:'脚本 文字 文档'},
 {id:'video',label:'视频',color:'#9b70df',keywords:'播放 影像'},
 {id:'arrow',label:'流向箭头',color:'#33b9dc',keywords:'连接 转化 输入 输出'},
 {id:'storyboard',label:'拆分镜',color:'#e7749f',keywords:'剪刀 拆解 分镜'},
 {id:'picture',label:'写画面',color:'#38b7db',keywords:'图片 照片 山峰'},
 {id:'animate',label:'做动画',color:'#e8a64e',keywords:'动效 运动 速度'},
 {id:'render',label:'渲染成片',color:'#a97ae7',keywords:'胶片 输出 导出'},
 {id:'html',label:'HTML',color:'#e88861',keywords:'网页 浏览器 代码'},
 {id:'css',label:'CSS',color:'#52acd9',keywords:'调色板 样式 配色'},
 {id:'javascript',label:'JS',color:'#d6b44b',keywords:'JavaScript 编程 代码'},
 {id:'editvideo',label:'剪视频',color:'#df779e',keywords:'剪辑 时间轴'},
 {id:'generatevideo',label:'生视频',color:'#53b59d',keywords:'生成 视频 AI'},
 {id:'text',label:'一段文字',color:'#6f8be2',keywords:'文 输入'},
 {id:'idea',label:'一个想法',color:'#e8b24c',keywords:'想 灵感 灯泡'},
 {id:'file',label:'一份文件',color:'#55b5bb',keywords:'件 附件 文件夹'},
] as const
export type ColorIconId=typeof colorIcons[number]['id']
export const colorIconScenes=colorIcons.map((icon,i)=>({id:`color-${icon.id}` as `color-${ColorIconId}`,number:String(85+i),name:`彩色图标 · ${icon.label}`,description:icon.keywords}))
export const referenceMotionCatalog=[
 {id:'refmosaic',number:'102',name:'参考动效 · 纵深素材墙',description:'多张画面聚拢 · 透视铺开 · 聚焦中央'},
 {id:'reforbit',number:'103',name:'参考动效 · 环绕画面流',description:'彩色画面环绕 · 前后遮挡 · 回收聚焦'},
 {id:'refmanual',number:'104',name:'参考动效 · 手册逐项执行',description:'文档展开 · 逐行扫描 · 对勾完成'},
 {id:'refhandoff',number:'105',name:'参考动效 · 三路接力',description:'多个输入 · 曲线传递 · 汇入结果'},
 {id:'refpipeline',number:'106',name:'参考动效 · 学习提炼路径',description:'收集 / 理解 / 提炼 · 光点逐站推进'},
 {id:'refmultitrack',number:'107',name:'参考动效 · 剪辑轨道生长',description:'多轨错峰展开 · 播放针推进 · 片段点亮'},
 {id:'refstairs',number:'108',name:'参考动效 · 门槛阶梯',description:'阶梯描画 · 节点攀升 · 终点强调'},
 {id:'reftimer',number:'109',name:'参考动效 · 环形计时',description:'数字推进 · 弧线计时 · 终点锁定'},
 {id:'reftextvideo',number:'110',name:'参考动效 · 文稿转视频',description:'纸页拆解 · 图标交接 · 影像成片'},
 {id:'refskillhub',number:'111',name:'参考动效 · 四步创作',description:'拆分镜 / 写画面 / 做动画 / 渲染 · 顺次点亮'},
] as const
export type ReferenceScene=typeof referenceMotionCatalog[number]['id']
export type ColorScene=`color-${ColorIconId}`|ReferenceScene
export const colorCatalog=[...colorIconScenes,...referenceMotionCatalog]
export const colorScenes:readonly ColorScene[]=colorCatalog.map(s=>s.id)
export const isColorScene=(id:string):id is ColorScene=>colorScenes.some(s=>s===id)
export const isColorIcon=(id:string):id is `color-${ColorIconId}`=>colorIconScenes.some(s=>s.id===id)
const defaults:Record<ReferenceScene,Pick<ScriptContent,'title'|'items'|'value'>>={
 refmosaic:{title:'让素材形成完整视野',items:['精选素材'],value:'video'},
 reforbit:{title:'围绕一个重点展开',items:[],value:'idea'},
 refmanual:{title:'把方法变成可执行步骤',items:['理解需求','拆解步骤','核对结果','完成交付'],value:''},
 refhandoff:{title:'多种输入，汇成一个结果',items:['一段文字','一个想法','一份文件','创作结果'],value:''},
 refpipeline:{title:'从参考到自己的方法',items:['收集','理解','提炼','应用'],value:''},
 refmultitrack:{title:'让剪辑过程看得见',items:['画面','重点词','音效','配乐'],value:''},
 refstairs:{title:'把复杂过程一步步拆开',items:['开始','尝试','掌握','完成'],value:''},
 reftimer:{title:'把时间讲清楚',items:[],value:'30秒'},
 reftextvideo:{title:'一篇文稿，变成视频',items:['文稿','画面','视频'],value:''},
 refskillhub:{title:'四步，把想法做成作品',items:['拆分镜','写画面','做动画','渲染成片'],value:''},
}
export function colorDefault(id:ColorScene):ScriptContent{
 const data=isColorIcon(id)?{title:colorIcons.find(i=>`color-${i.id}`===id)!.label,items:[],value:''}:defaults[id]
 return {...data,items:[...data.items],note:'',placement:'bottom',palette:'blue',motion:1}
}
export const colorClamp=(n:number)=>Math.max(0,Math.min(1,n))
export const colorEase=(n:number)=>1-(1-colorClamp(n))**3
export const colorSettle=(n:number)=>{const p=colorClamp(n);return p===1?1:1-Math.exp(-8*p)*Math.cos(10*p)}
/** Fixed, deterministic tile positions; never randomize on render/seek. */
export const mosaicTiles=Array.from({length:35},(_,i)=>({x:92+(i%7)*118,y:122+Math.floor(i/7)*72,row:Math.floor(i/7),color:colorIcons[(i*7+3)%colorIcons.length].color,icon:colorIcons[(i*7+3)%colorIcons.length].id}))
