export type QualityIssue={kind:string;message:string;time:number}
type Span={id:string;start?:number;end?:number;visible?:boolean;type?:string;text?:string;assetId?:string;assetUrl?:string;cueIds?:string[]}
export function auditTimeline(layers:Span[],layouts:{start:number;end:number;transition:number}[],cues:{id:string}[],duration:number,fps=30):QualityIssue[]{
 const issues:QualityIssue[]=[],ids=new Set(cues.map(c=>c.id));
 for(const l of layers.filter(l=>l.visible!==false)){
  const time=l.start??0;
  if(time<0||(l.end??duration)<=time||(l.end??duration)>duration+.05)issues.push({kind:'时间范围',time,message:`图层 ${l.id} 超出视频范围或时长无效`});
  if(l.type==='text'&&!l.text?.trim())issues.push({kind:'文字缺失',time,message:`文字图层 ${l.id} 没有内容`});
  if(l.type==='image'&&!l.assetUrl&&!l.assetId)issues.push({kind:'资源缺失',time,message:`素材图层 ${l.id} 未绑定资源`});
  for(const id of l.cueIds??[])if(!ids.has(id))issues.push({kind:'字幕关联',time,message:`图层 ${l.id} 关联的字幕 ${id} 已不存在`});
 }
 const sorted=[...layouts].sort((a,b)=>a.start-b.start);
 sorted.forEach((c,i)=>{
  if(c.transition>c.end-c.start)issues.push({kind:'动效时长',time:c.start,message:'入场动画比布局段落更长，可能未完成就开始下一段'});
  if(!i)return;const p=sorted[i-1],gap=c.start-p.end;
  if(gap>0.001&&gap<=3/fps+.001)issues.push({kind:'疑似闪帧',time:p.end,message:`布局之间空出 ${(gap*fps).toFixed(1)} 帧，可能短暂露出口播全屏`});
  if(gap<-.001)issues.push({kind:'布局重叠',time:c.start,message:'两段人物布局重叠，请检查转场边界'});
  if(gap>0.001&&gap<p.transition)issues.push({kind:'转场打断',time:c.start,message:'上一段回场尚未结束，下一段入场已开始'});
 });
 return issues;
}
export function auditVisibleText(root:HTMLElement,time:number):QualityIssue[]{
 const bounds=root.getBoundingClientRect(),issues:QualityIssue[]=[];
 for(const node of root.querySelectorAll<HTMLElement|SVGElement>('text,span,strong,b,p,h1,h2,h3,.canvas-text')){
  const text=node.textContent?.trim();if(!text||text.length>500||node.children.length)continue;
  const style=getComputedStyle(node),r=node.getBoundingClientRect();
  if(style.display==='none'||style.visibility==='hidden'||Number(style.opacity)===0||!r.width||!r.height)continue;
  let parent=node.parentElement,alpha=Number(style.opacity);while(parent&&parent!==root){const computed=getComputedStyle(parent);alpha*=Number(computed.opacity);if(computed.display==='none'||computed.visibility==='hidden'){alpha=0;break}parent=parent.parentElement}if(alpha<.05)continue;
  const outside=r.left<bounds.left-2||r.right>bounds.right+2||r.top<bounds.top-2||r.bottom>bounds.bottom+2;
  const clipped=node instanceof HTMLElement&&((node.scrollWidth>node.clientWidth+2&&['hidden','clip'].includes(style.overflowX))||(node.scrollHeight>node.clientHeight+2&&['hidden','clip'].includes(style.overflowY)));
  if(outside||clipped)issues.push({kind:'疑似文字溢出',time,message:`「${text.slice(0,45)}」${outside?'超出画布':'被自身容器裁切'}（请视觉确认）`});
 }
 return issues;
}
