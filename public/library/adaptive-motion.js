/* Shared deterministic, content-driven animation engine for oral and PPT.
 * Uses current narration only; reference movies are never reused as new facts. */
(function(root){
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),ease=t=>1-Math.pow(1-clamp(t),3);
const brands=[['ChatGPT',/ChatGPT|\bGPT\b|OpenAI/ig],['Claude',/Claude|Anthropic/ig],['Gemini',/Gemini|谷歌/ig],['DeepSeek',/DeepSeek|深度求索/ig],['豆包',/豆包/g],['通义千问',/通义|千问|Qwen/ig],['Kimi',/Kimi|月之暗面/ig],['Cursor',/Cursor/ig],['即梦',/即梦/g],['可灵',/可灵/g],['Sora',/Sora/ig]];
const tests=[
 ['chat',/聊天|微信|对话|回复|回了|回我|谢谢|消息|客户问/],
 ['handoff',/交接|交给|人工|接管|人来|移交|审核|复核|否决/],
 ['news',/新闻|报道|据.*?消息|财报|微博|路透|新华社|裁员|诉讼/],
 ['clock',/小时|分钟|等待|凌晨|次日|晚上|早上|一天|一周|两周|[点时]钟/],
 ['compare',/相比|对比|一半|区别|不是.*而是|一边|另一边/],
 ['money',/报价|价格|成本|销售额|收入|费用|付款|收款|亿|万元/],
 ['process',/第一|第二|第三|首先|然后|最后|步骤|流程|制作|上传|发布|登记/],
 ['tools',/软件|AI工具|模型|ChatGPT|Claude|Gemini|DeepSeek|豆包|千问|Kimi|Cursor|可灵|即梦|Sora/i],
 ['gallery',/图片|照片|素材|视频|录屏|展示|图库/],
 ['document',/资料|文件|文档|知识库|合同|清单|信息/]
];
function kind(text){return tests.find(([,r])=>r.test(text))?.[0]||'process'}
function chunks(text){return text.split(/[，,。！？!?；;：:\n]/).map(s=>s.trim()).filter(Boolean)}
function theme(profile='inquiry',palette=[]){
 const defaults=profile.includes('vendor')?['#F5F1E9','#152C44','#336DF4','#16A889','#F26C54','#8068D9','#E7B94A']:['#F4F1E8','#173A32','#16826C','#BDE4CA','#E87951','#4268C7','#EBC46D'];
 const safe=palette.filter(x=>/^#[0-9a-f]{6}$/i.test(x));const p=safe.length>=3?safe:defaults;
 return {bg:p[0],ink:p[1],accent:p[2],secondary:p[4]||defaults[4],soft:p[3]||defaults[3],gold:p[6]||defaults[6],white:'#FFFEFA',profile};
}
function plan(cues,duration,profile='inquiry',materials=[],palette=[]){
 if(!Array.isArray(cues)||!cues.length)throw Error('请先导入当前文案或SRT，模板才能按文案编排。');
 if(!Number.isFinite(duration)||duration<=0)throw Error('当前视频时长无效。');
 const rows=cues.map((c,i)=>({id:c.id||'cue-'+(i+1),start:Number(c.start??c.startSec),end:Number(c.end??c.endSec),text:String(c.text||'').trim()}));
 if(rows.some(c=>!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end<=c.start||c.end>duration+.2))throw Error('文案时码与视频不一致，请核对SRT。');
 rows.sort((a,b)=>a.start-b.start);
 const groups=[];let group=[];
 for(const c of rows){
  const prev=group.at(-1),span=group.length?c.end-group[0].start:0;
  if(prev&&(span>9||c.start-prev.end>1.1||(c.start-group[0].start>2.2&&kind(c.text)!==kind(group.map(x=>x.text).join(''))))){groups.push(group);group=[]}
  group.push(c)
 }
 if(group.length)groups.push(group);
 const scenes=groups.map((g,i)=>{
  const text=g.map(c=>c.text).join('，'),start=i?g[0].start:0,end=groups[i+1]?.[0].start??duration,role=kind(text);
  const items=g.flatMap(c=>chunks(c.text).map(t=>({text:t,time:c.start,end:c.end}))).slice(0,6);
  const named=brands.filter(([,r])=>{r.lastIndex=0;return r.test(text)}).map(([name])=>name);
  const assets=materials.filter(m=>m.url&&m.kind==='logo'&&named.some(n=>String(m.name).toLowerCase().includes(n.toLowerCase())));
  const numbers=g.flatMap(c=>[...c.text.matchAll(/\d+(?:\.\d+)?\s*(?:亿|万|小时|分钟|天|周|%|％|元|人|倍|个|次)?/g)].map(m=>({text:m[0],time:c.start}))).slice(0,3);
  const requirements=[];
  if(role==='news')requirements.push({kind:'news',query:text,status:'需核对报道截图与来源'});
  for(const name of named)if(!assets.some(a=>String(a.name).toLowerCase().includes(name.toLowerCase())))requirements.push({kind:'logo',query:name,status:'需补充核实Logo'});
  return {id:'semantic-'+i,kind:role,hook:i===0,start,end,text,title:chunks(g[0].text)[0]||g[0].text,items,numbers,brands:named,assets,requirements,cueIds:g.map(c=>c.id),entrance:(i+profile.length)%4,theme:theme(profile,palette)}
 });
 return {version:1,method:'本机语义规则 · 按新文案适配',scenes,requirements:scenes.flatMap(s=>s.requirements.map(r=>({...r,time:s.start})))};
}
function draw(ctx,W,H,time,s,loaded=new Map()){
 if(!s)return;const C=s.theme||theme(),portrait=H/W>1.1,baseW=1080,baseH=portrait?1280:720,t=Math.max(0,time-s.start),span=s.end-s.start;
 ctx.save();ctx.scale(W/baseW,H/baseH);ctx.fillStyle=C.bg;ctx.fillRect(0,0,baseW,baseH);
 const grad=ctx.createRadialGradient(850,100,10,850,100,900);grad.addColorStop(0,C.soft+'65');grad.addColorStop(1,C.bg+'00');ctx.fillStyle=grad;ctx.fillRect(0,0,baseW,baseH);
 const rr=(x,y,w,h,r,fill,shadow=false)=>{ctx.save();if(shadow){ctx.shadowColor=C.ink+'25';ctx.shadowBlur=25;ctx.shadowOffsetY=14}ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.restore()};
 function text(str,x,y,max,size=38,color=C.ink,lines=2,weight=650){
  ctx.font=weight+' '+size+'px "PingFang SC","Heiti SC",sans-serif';ctx.fillStyle=color;ctx.textBaseline='top';let row='',out=[];
  for(const ch of String(str)){if(row&&ctx.measureText(row+ch).width>max){out.push(row);row=''}row+=ch}if(row)out.push(row);
  out.slice(0,lines).forEach((r,i)=>ctx.fillText(r+(i===lines-1&&out.length>lines?'…':''),x,y+i*size*1.35));return Math.min(out.length,lines)*size*1.35
 }
 function enter(at,x,y,fn,i=0){const e=ease((t-at)/.65),directions=[[160,80],[-170,30],[0,-160],[30,180]],d=directions[(s.entrance+i)%4];ctx.save();ctx.globalAlpha=e;ctx.translate(x+d[0]*(1-e),y+d[1]*(1-e)+Math.sin(t*1.6+i)*3);ctx.rotate((1-e)*(.13-i*.04));ctx.scale(.8+.2*e,.8+.2*e);fn();ctx.restore()}
 function paper(label,w=330,h=150,color=C.white){rr(8,12,w,h,20,C.ink+'18');rr(0,0,w,h,20,color,true);text(label,24,27,w-48,32,C.ink,3)}
 function line(x,y,x2,y2,p=1){ctx.strokeStyle=C.accent;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x2-x)*clamp(p),y+(y2-y)*clamp(p));ctx.stroke();if(p>=.98){ctx.beginPath();ctx.moveTo(x2-15,y2-12);ctx.lineTo(x2,y2);ctx.lineTo(x2-15,y2+12);ctx.stroke()}}
 function icon(name,x,y,size=110,color=C.accent){
  ctx.save();ctx.translate(x,y);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
  if(name==='person'){ctx.beginPath();ctx.arc(size/2,size*.25,size*.2,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.roundRect(size*.15,size*.52,size*.7,size*.45,24);ctx.fill();ctx.fillStyle=C.white;ctx.beginPath();ctx.arc(size*.43,size*.23,3,0,7);ctx.arc(size*.57,size*.23,3,0,7);ctx.fill()}
  else if(name==='clock'){ctx.beginPath();ctx.arc(size/2,size/2,size*.43,0,7);ctx.stroke();ctx.translate(size/2,size/2);ctx.rotate(t*.5);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-size*.3);ctx.stroke();ctx.rotate(t*.2);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(size*.23,0);ctx.stroke()}
  else if(name==='phone'){rr(8,0,size*.65,size,15,color);rr(17,15,size*.65-18,size-33,6,C.white);rr(size*.28,5,size*.16,4,2,C.white)}
  else if(name==='folder'){ctx.beginPath();ctx.moveTo(0,size*.25);ctx.lineTo(0,size*.13);ctx.lineTo(size*.4,size*.13);ctx.lineTo(size*.51,size*.3);ctx.lineTo(size,size*.3);ctx.lineTo(size,size*.9);ctx.lineTo(0,size*.9);ctx.closePath();ctx.fill()}
  else{rr(0,0,size*.76,size,12,color);for(let i=0;i<3;i++)rr(14,22+i*22,size*.48,6,3,C.white)}
  ctx.restore()
 }
 const titleY=portrait?70:40;rr(56,titleY,12,58,6,C.accent);text(s.title,94,titleY-3,910,s.hook?55:47,C.ink,3,800);
 const top=portrait?300:230,areaH=baseH-top-100;
 const visible=s.items.filter(i=>time>=i.time-1e-6);const list=visible.length?visible:[];
 // Opening lens move is continuous and deterministic; all objects follow cue onsets.
 ctx.save();if(s.hook){const z=1+.045*ease(t/Math.max(1,span));ctx.translate(540,baseH/2);ctx.scale(z,z);ctx.translate(-540,-baseH/2)}
 if(s.kind==='chat'){
  const ph=portrait?820:385;enter(0,240,top,()=>{rr(-10,-13,620,ph+30,42,C.ink,true);rr(0,0,600,ph,32,C.white);rr(0,0,600,74,22,C.soft);text('情境对话',32,20,500,30);text('按口播还原',355,25,220,23)});
  list.slice(-4).forEach((item,i)=>{const at=item.time-s.start,y=top+100+i*(portrait?150:65);enter(at,i%2?440:290,y,()=>{const w=i%2?360:405;rr(0,0,w,portrait?126:60,18,i%2?C.soft:C.bg,true);text(item.text,18,14,w-36,portrait?30:24,C.ink,portrait?3:1)},i)});
 }else if(s.kind==='clock'){
  const cx=portrait?540:260,cy=top+(portrait?300:175),radius=portrait?180:125;
  enter(0,cx-radius,cy-radius,()=>{rr(-22,-22,radius*2+44,radius*2+44,44,C.white,true);icon('clock',0,0,radius*2)});
  s.numbers.filter(n=>time>=n.time).forEach((n,i)=>enter(n.time-s.start,portrait?290:490,portrait?top+570:top+80+i*95,()=>{text(n.text,0,0,600,70,C.accent,1,800)},i));
  const item=list.at(-1);if(item)text(item.text,portrait?110:490,portrait?top+710:top+220,portrait?860:490,34,C.ink,3);
 }else if(s.kind==='handoff'||s.kind==='process'||s.kind==='document'){
  const entries=list.slice(0,4),count=Math.max(1,Math.min(s.items.length,4));
  for(let i=0;i<count;i++){const vertical=portrait,x=vertical?160:70+i*250,y=vertical?top+i*205:top+80;const item=s.items[i];if(!item||time<item.time)continue;
   enter(item.time-s.start,x,y,()=>{icon(s.kind==='handoff'?(i===count-1?'person':'document'):s.kind==='document'?'folder':'document',0,5,90,i===count-1?C.secondary:C.accent);rr(115,0,vertical?650:115,vertical?145:170,20,C.white,true);text(item.text,vertical?140:123,22,vertical?600:105,vertical?33:24,C.ink,vertical?3:5)},i);
   if(i<count-1){const p=ease((t-(s.items[i+1].time-s.start)+.35)/.55);if(vertical)line(205,y+115,205,y+190,p);else line(x+190,y+90,x+246,y+90,p)}
  }
 }else if(s.kind==='news'){
  enter(0,100,top,()=>{paper('',880,areaH-30);rr(35,28,9,62,4,C.secondary);text('报道重点 · 文案摘录',60,36,750,29,C.accent);list.slice(0,4).forEach((item,i)=>{text(item.text,45,120+i*(portrait?155:58),775,portrait?36:26,C.ink,portrait?3:1);const p=ease((time-item.time-.3)/.6);rr(45,174+i*(portrait?155:58),Math.max(1,740*p),5,2,C.secondary)});text('真实报道截图需核对来源后加入',45,areaH-105,780,24,C.ink,1)});
 }else if(s.kind==='tools'){
  const n=Math.max(1,s.brands.length),cx=540,cy=top+areaH*.45,R=portrait?290:210;
  s.brands.forEach((brand,i)=>{const a=(i/n*2*Math.PI+t*.13),x=cx+Math.cos(a)*R-100,y=cy+Math.sin(a)*(portrait?R:R*.55)-60;enter(i*.12,x,y,()=>{rr(0,0,210,150,28,C.white,true);const asset=s.assets.find(a=>String(a.name).toLowerCase().includes(brand.toLowerCase())),image=asset&&loaded.get(asset.url);if(image){const q=Math.min(95/image.width,85/image.height);ctx.drawImage(image,105-image.width*q/2,12,image.width*q,image.height*q)}else icon('phone',75,9,64);text(brand,18,107,180,27,C.ink,1)},i)});
  if(!s.brands.length)list.slice(0,4).forEach((item,i)=>enter(item.time-s.start,110+i%2*470,top+Math.floor(i/2)*225,()=>paper(item.text,400,180),i));
 }else if(s.kind==='money'||s.kind==='compare'){
  const entries=s.numbers.length?s.numbers:list;
  entries.slice(0,3).forEach((item,i)=>{const x=portrait?140:65+i*335,y=portrait?top+i*245:top+75;enter(item.time-s.start,x,y,()=>{rr(12,15,portrait?800:290,portrait?195:240,24,C.ink+'22');rr(0,0,portrait?800:290,portrait?195:240,24,i%2?C.soft:C.white,true);text(item.text,30,45,portrait?740:235,s.numbers.length?68:34,i%2?C.ink:C.accent,3,800)},i)});
 }else if(s.kind==='gallery'){
  list.slice(0,4).forEach((item,i)=>enter(item.time-s.start,portrait?100+i%2*450:90+i*220,top+(portrait?Math.floor(i/2)*320:50),()=>{ctx.rotate((i%2?1:-1)*.04);paper(item.text,portrait?400:260,portrait?270:250);icon('document',portrait?145:80,130,90,C.secondary)},i));
 }else{
  list.slice(0,4).forEach((item,i)=>enter(item.time-s.start,140,top+i*190,()=>paper(item.text,800,150),i));
 }
 ctx.restore();
 const p=clamp(t/Math.max(.1,span));rr(56,baseH-58,968,5,3,C.ink+'18');rr(56,baseH-58,Math.max(1,968*p),5,3,C.accent);
 ctx.restore();
}
root.AdaptiveMotion={plan,draw,kind,theme};
})(globalThis);
