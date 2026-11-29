import {useState} from 'react'
import type {ScriptContent} from './arrangement'
import {uploadLocalMedia} from './layoutTimeline'
import {readVideoMetadata} from './MaterialVideo'
import {portraitSettings,type EntryDirection,type PortraitId,type PortraitMotionOptions} from './portraitMotion'

const directions:[EntryDirection,string][]=[['left','从左侧进入'],['right','从右侧进入'],['up','从上方进入'],['down','从下方进入'],['front','从正面砸入'],['top-left','从左上角进入'],['bottom-right','从右下角进入']]
export function PortraitMotionControls({scene,content,update}:{scene:PortraitId;content:ScriptContent;update:(patch:Partial<ScriptContent>)=>void}){
 const o=portraitSettings(content.portrait),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const change=(patch:Partial<PortraitMotionOptions>)=>update({portrait:portraitSettings({...o,...patch})})
 async function upload(file:File|undefined,index:number){
  if(!file)return;setBusy(true);setError('')
  let blob=''
  try{
   if(!/^(image|video)\//.test(file.type))throw Error('请选择图片或视频')
   blob=URL.createObjectURL(file)
   const video=file.type.startsWith('video/')
   let extra:{width:number;height:number;duration?:number}
   if(video)extra=await readVideoMetadata(blob)
   else{const bitmap=await createImageBitmap(file);extra={width:bitmap.width,height:bitmap.height};bitmap.close()}
   const saved=await uploadLocalMedia(file,file.name),media=[...o.media]
   while(media.length<=index)media.push({url:'',type:'image'})
   media[index]={url:saved.url,type:video?'video':'image',...extra};change({media})
  }catch(e){setError((e as Error).message)}finally{if(blob)URL.revokeObjectURL(blob);setBusy(false)}
 }
 const titles=scene==='portraittrio'?['第一部分（用 | 换行）','第二部分','第三部分']:['词条一','词条二','词条三']
 const strings=scene==='portraittrio'?[content.title,...content.items.slice(0,2)]:content.items
 const slots=scene==='portraittrio'?['第一部分 · 机器人或其他素材','第二部分 · 团队或其他素材','第三部分 · 录屏或视频']:['中央录屏或视频','上方人物图片或口播视频']
 return <div data-portrait-controls={scene} style={{display:'grid',gap:9}}>
  <small>9:16 竖屏 · 入场时间从图层开始计算。素材视频静音，保留主口播。</small>
  {titles.map((label,i)=><label className="control-field" key={i}><span>{label}</span><input aria-label={label} maxLength={scene==='portraittrio'?32:24} value={strings[i]??''} onChange={e=>{if(scene==='portraittrio'&&i===0)update({title:e.target.value});else{const items=[...content.items],j=scene==='portraittrio'?i-1:i;items[j]=e.target.value;update({items})}}}/></label>)}
  {scene==='portraittrio'&&<details><summary>三个英文副标题</summary>{o.english.map((text,i)=><label className="control-field" key={i}><span>英文 {i+1}</span><input value={text} maxLength={32} onChange={e=>change({english:o.english.map((v,j)=>i===j?e.target.value:v) as [string,string,string]})}/></label>)}</details>}
  {scene==='portraitscreen'&&<label className="control-field"><span>底部短句（留空隐藏）</span><input aria-label="底部短句" maxLength={32} value={content.note} onChange={e=>update({note:e.target.value})}/></label>}
  <details open><summary>{scene==='portraittrio'?'替换三个分区素材':'替换录屏与人物'}</summary>{slots.map((name,i)=><div key={i} style={{margin:'12px 0'}}><label className="control-field"><span>{name}{o.media[i]?.url?' · 已导入':''}</span><input aria-label={name} disabled={busy} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={e=>{void upload(e.target.files?.[0],i);e.target.value=''}}/></label>{o.media[i]?.url&&<button onClick={()=>{const media=[...o.media];media[i]={url:'',type:'image'};change({media})}}>恢复示例素材 {i+1}</button>}</div>)}</details>
  <label className="control-field"><span>素材显示</span><select value={o.fit} onChange={e=>change({fit:e.target.value as 'contain'|'cover'})}><option value="contain">完整显示（等比）</option><option value="cover">铺满窗口（边缘可能裁剪）</option></select></label>
  <details><summary>三个{scene==='portraittrio'?'分区':'词条'}的入场</summary>{o.entries.map((at,i)=><div key={i} style={{borderBottom:'1px solid #ffffff20',padding:'8px 0'}}><label className="control-field"><span>第 {i+1} 项入场（秒）</span><input aria-label={`第 ${i+1} 项入场秒数`} type="number" min={0} max={30} step={.05} value={at} onChange={e=>change({entries:o.entries.map((v,j)=>i===j?Number(e.target.value):v) as [number,number,number]})}/></label><label className="control-field"><span>第 {i+1} 项方向</span><select aria-label={`第 ${i+1} 项切入方向`} value={o.directions[i]} onChange={e=>change({directions:o.directions.map((v,j)=>i===j?e.target.value:v) as [EntryDirection,EntryDirection,EntryDirection]})}>{directions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label></div>)}</details>
  <label className="control-field"><span>入场力度 {o.strength.toFixed(1)}</span><input type="range" min={.5} max={1.5} step={.1} value={o.strength} onChange={e=>change({strength:Number(e.target.value)})}/></label>
  {scene==='portraitscreen'&&<><label className="control-field"><span>词条颜色</span><input aria-label="词条颜色" type="color" value={o.accent} onChange={e=>change({accent:e.target.value})}/></label><details><summary>人物、录屏和词条布局</summary>{([['personSize','人物圆窗大小',210,480],['personY','人物顶部位置',80,300],['screenY','录屏顶部位置',480,760],['screenHeight','录屏窗口高度',420,820],['labelsY','词条顶部位置',650,1250],['labelSize','词条字号',46,92],['wordGap','词条间距',80,130]] as const).map(([key,label,min,max])=><label className="control-field" key={key}><span>{label} {o[key]}</span><input aria-label={label} type="range" min={min} max={max} step={1} value={o[key]} onChange={e=>change({[key]:Number(e.target.value)})}/></label>)}</details></>}
  {busy&&<small>正在导入素材…</small>}{error&&<p role="alert">{error}</p>}
 </div>
}
