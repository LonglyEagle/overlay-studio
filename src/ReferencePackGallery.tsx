import {useState} from 'react'
import {referencePackCatalog,isReferencePack,type ReferencePackId} from './referencePackMotion'
import {AiSuiteLibraryPreview} from './AiSuiteCard'
import {placeholderImage} from './placeholderMedia'
export default function ReferencePackGallery(){
 const initial=new URLSearchParams(location.search).get('referenceMotions')??''
 const [active,setActive]=useState<ReferencePackId|null>(isReferencePack(initial)?initial:null)
 return <main style={{maxWidth:1250,margin:'auto',padding:'36px 24px',color:'#eef2ff'}}><h1>新参考动效 · 4:3</h1><p>十组已接入工作台动效库。点击播放；文字、素材与节奏可在预览参数里修改。</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:22,marginTop:28}}>{referencePackCatalog.map(s=><button key={s.id} onClick={()=>setActive(s.id)} style={{padding:0,textAlign:'left',background:'#252738',border:'1px solid #444960',borderRadius:16,overflow:'hidden',color:'#eef2ff',cursor:'pointer'}}><img src={placeholderImage(s.name,{width:1440,height:1080,variant:referencePackCatalog.indexOf(s)})} alt={s.name} style={{width:'100%',aspectRatio:'4/3',objectFit:'contain'}}/><div style={{padding:18}}><b>{s.number}　{s.name}</b><p style={{fontSize:13,color:'#c1c9de'}}>{s.description}</p><span>▶ 播放与调整</span></div></button>)}</div><p>回到工作台 → 左侧「新参考动效 10」→ 点 ＋ 加入画布。</p>{active&&<AiSuiteLibraryPreview key={active} scene={active} close={()=>setActive(null)}/>}</main>
}
