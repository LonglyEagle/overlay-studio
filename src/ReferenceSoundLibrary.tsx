import type {AudioClip} from './trackModel'

/** Public source ships no audio catalog; never request or invent missing media. */
export function ReferenceSoundLibrary(_props:{clips:AudioClip[];onChange:(fn:(clips:AudioClip[])=>AudioClip[])=>void;duration:number;time:number}){
 return <div className="reference-sound-library">
  <div className="reference-sound-tools"><input aria-label="搜索音效" placeholder="当前源码未内置音效" disabled/><span className="library-result-count">0种音效</span></div>
  <div className="sound-browser"><details open className="sound-categories"><summary>分类 · 可收起</summary><nav aria-label="音效分类"><button type="button" aria-pressed="true" disabled>全部 · 0</button><button type="button" aria-pressed="false" disabled>★ 我的收藏 · 0</button></nav></details>
   <div className="reference-sound-list"><div role="status" style={{padding:'24px 18px',lineHeight:1.7,color:'#61708a'}}><b style={{display:'block',color:'#26364f'}}>暂无内置音效</b><p style={{margin:'8px 0 0'}}>公开源码未附带音效目录，因此不会加载缺失文件。请通过工作台的音频导入功能添加你有权使用的素材，已有音频轨不受影响。</p></div></div>
  </div>
  <details className="sound-meta"><summary>使用说明 / 来源与授权</summary><p>这里不生成示例音效，也不预设授权来源。导入素材后，请自行核对文件来源与使用许可，并在发布前完成必要的授权确认。</p></details>
 </div>
}
