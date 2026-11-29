export function WorkspaceModes({mode,onOral,onPpt,disabled=false}:{mode:'oral'|'ppt';onOral?:()=>void;onPpt?:()=>void;disabled?:boolean}){
 return <nav className="workspace-mode-switch" aria-label="剪辑方式"><button type="button" aria-pressed={mode==='oral'} disabled={disabled} onClick={onOral}>口播动效</button><button type="button" aria-pressed={mode==='ppt'} disabled={disabled} onClick={onPpt}>PPT动效</button></nav>
}
