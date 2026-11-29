import type {ScriptContent} from './arrangement.ts'

/** Selected visual ideas independently recreated for this workbench, not a .motion runtime import. */
export const posterCatalog=[
 {id:'posterflip',number:'79',name:'海报 · 问答翻面',description:'先提问 · 立体翻面 · 答案展开'},
 {id:'postermorph',number:'80',name:'海报 · 异形变奏',description:'圆形 / 菱形 / 多边形 · 连续变形'},
 {id:'posterecho',number:'81',name:'海报 · 回声聚焦',description:'空心字错位 · 逐层回收 · 聚焦主张'},
 {id:'postertorus',number:'82',name:'海报 · 线框圆环',description:'立体线框 · 环绕旋转 · 中心聚焦'},
 {id:'posterbranch',number:'83',name:'海报 · 分支生长',description:'观点居中 · 曲线生长 · 分支展开'},
] as const
export type PosterScene=typeof posterCatalog[number]['id']
export const posterScenes:readonly PosterScene[]=posterCatalog.map(s=>s.id)
export const isPosterScene=(id:string):id is PosterScene=>posterScenes.some(s=>s===id)
const defaults:Record<PosterScene,Pick<ScriptContent,'title'|'items'|'value'|'note'>>={
 posterflip:{title:'先提问，再给答案',items:['怎样把一件事讲清楚？','先说问题，再展开方法'],value:'',note:''},
 postermorph:{title:'同一个观点，多种表达',items:['问题','方法','行动','结果'],value:'',note:''},
 posterecho:{title:'让重点被记住',items:[],value:'',note:'聚焦你真正想表达的内容'},
 postertorus:{title:'围绕一个核心展开',items:['保持方向','连接细节'],value:'',note:''},
 posterbranch:{title:'一个观点，长出分支',items:['原因','依据','方法','行动'],value:'',note:''},
}
export const posterDefault=(id:PosterScene):ScriptContent=>({...defaults[id],items:[...defaults[id].items],placement:'left',palette:'blue',motion:1})
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const posterEase=(n:number)=>{const p=clamp(n);return p*p*(3-2*p)}
/** A fixed point count permits continuous morphing without replacing or flashing the shape. */
export function posterShape(time:number,index:number){
 const phase=Math.max(0,time)*.55+index*.7,step=Math.floor(phase)%3,blend=posterEase((phase%1-.12)/.75)
 const radius=(angle:number,kind:number)=>kind===0?68:kind===1?68/(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle))):58/Math.cos((angle+Math.PI/6)%(Math.PI/3)-Math.PI/6)
 return Array.from({length:60},(_,i)=>{const a=i*Math.PI/30,r=radius(a,step)*(1-blend)+radius(a,(step+1)%3)*blend;return {x:r*Math.cos(a),y:r*Math.sin(a)}})
}
/** Orthographic projection of an authored torus; deterministic and asset-free. */
export function posterTorus(time:number){
 const spin=time*.34,tilt=.65+Math.sin(time*.24)*.25
 const project=(u:number,v:number)=>{
  const r=137+38*Math.cos(v),x=r*Math.cos(u),y=r*Math.sin(u),z=38*Math.sin(v),xx=x*Math.cos(spin)-z*Math.sin(spin),zz=x*Math.sin(spin)+z*Math.cos(spin)
  return {x:xx,y:y*Math.cos(tilt)-zz*Math.sin(tilt),z:y*Math.sin(tilt)+zz*Math.cos(tilt)}
 }
 const path=(points:{x:number;y:number;z:number}[])=>({d:points.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(3)} ${p.y.toFixed(3)}`).join(' '),depth:points.reduce((s,p)=>s+p.z,0)/points.length})
 return [
  ...Array.from({length:22},(_,i)=>path(Array.from({length:37},(_,j)=>project(i*Math.PI/11,j*Math.PI/18)))),
  ...Array.from({length:9},(_,i)=>path(Array.from({length:65},(_,j)=>project(j*Math.PI/32,i*Math.PI/4.5)))),
 ].sort((a,b)=>a.depth-b.depth)
}
