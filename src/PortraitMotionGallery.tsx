import {useEffect,useRef,useState} from 'react'
import {PortraitMotionCard} from './PortraitReferenceScenes'
import {PortraitMotionControls} from './PortraitMotionControls'
import {portraitCatalog,portraitDefault,isPortraitMotion,type PortraitId} from './portraitMotion'

/** A separate preview surface: editing here never writes into an existing draft. */
export default function PortraitMotionGallery(){
 const query=new URLSearchParams(location.search).get('portraitMotions')??''
 const [scene,setScene]=useState<PortraitId>(isPortraitMotion(query)?query:'portraittrio')
 const [content,setContent]=useState(()=>portraitDefault(scene)),[time,setTime]=useState(0),[playing,setPlaying]=useState(true)
 const clock=useRef(0)
 useEffect(()=>{if(!playing)return;let frame=0,last=performance.now();const tick=(now:number)=>{clock.current=(clock.current+(now-last)/1000)%12;last=now;setTime(clock.current);frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[playing])
 function choose(id:PortraitId){setScene(id);setContent(portraitDefault(id));clock.current=0;setTime(0);setPlaying(true);history.replaceState(null,'','?portraitMotions='+id)}
 return <main style={{minHeight:'100vh',background:'#101522',color:'#eef3ff',fontFamily:'"PingFang SC",sans-serif',padding:24,boxSizing:'border-box'}}>
  <header style={{maxWidth:1260,margin:'0 auto 18px',display:'flex',gap:14,alignItems:'center',flexWrap:'wrap'}}><div style={{marginRight:'auto'}}><h1 style={{margin:0,fontSize:24}}>竖屏参考动效 · Remotion</h1><p style={{margin:'6px 0 0',fontSize:14,color:'#bac5db'}}>9:16 · 可替换人物、图片、录屏和文字</p></div><a style={{color:'#bfa9ff'}} href="/">返回工作台</a></header>
  <nav aria-label="选择竖屏动效" style={{maxWidth:1260,margin:'0 auto 18px',display:'flex',gap:12,flexWrap:'wrap'}}>{portraitCatalog.map(s=><button key={s.id} aria-pressed={scene===s.id} onClick={()=>choose(s.id)} style={{padding:'12px 18px',borderRadius:12,border:scene===s.id?'1px solid #b19aff':'1px solid #394359',background:scene===s.id?'#46346b':'#1c2436',color:'#fff',fontSize:15,cursor:'pointer'}}>{s.number} · {s.name}</button>)}</nav>
  <div style={{display:'flex',maxWidth:1260,margin:'auto',gap:28,alignItems:'flex-start',justifyContent:'center',flexWrap:'wrap'}}>
   <section style={{width:'min(100%,430px)',flex:'0 1 430px'}}>
    <div aria-label="竖屏动效画面" style={{width:'100%',aspectRatio:'9/16',position:'relative',overflow:'hidden',boxShadow:'0 18px 55px #0007',borderRadius:10,background:'#040b15'}}><PortraitMotionCard key={scene} scene={scene} content={content} elapsed={time}/></div>
    <div style={{display:'flex',alignItems:'center',gap:12,padding:'15px 0'}}><button style={{padding:'8px 18px',background:'#6652a1',border:'1px solid #a18bd8',borderRadius:7,color:'#fff',whiteSpace:'nowrap'}} onClick={()=>setPlaying(p=>!p)}>{playing?'暂停':'播放'}</button><input aria-label="竖屏动效进度" type="range" min={0} max={12} step={1/30} value={time} style={{flex:1,minWidth:70}} onChange={e=>{setPlaying(false);clock.current=Number(e.target.value);setTime(clock.current)}}/><span style={{fontVariantNumeric:'tabular-nums',fontSize:13}}>{time.toFixed(1)} / 12s</span></div>
    <p style={{color:'#aebcd6',fontSize:13,lineHeight:1.7,margin:0}}>在工作台左侧动效库搜索“竖屏”，点“＋”加入画布。这页的参数试调不会改动已有视频草稿。</p>
   </section>
   <section aria-label="竖屏动效参数" style={{flex:'1 1 330px',maxWidth:500,background:'#1b2334',border:'1px solid #333f58',borderRadius:14,padding:22,boxSizing:'border-box'}}><h2 style={{margin:'0 0 14px',fontSize:18}}>文字与素材</h2><PortraitMotionControls key={scene} scene={scene} content={content} update={patch=>setContent(c=>({...c,...patch}))}/><button style={{marginTop:18,padding:'9px 18px',color:'#d5c8ff',background:'#2a2641',border:'1px solid #5c507b',borderRadius:8}} onClick={()=>{setContent(portraitDefault(scene));clock.current=0;setTime(0)}}>恢复本套示例参数</button></section>
  </div>
 </main>
}
