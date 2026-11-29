import type {ReferencePptPage} from './referencePptModel'
import {PaperWorkflowScenes} from './PaperWorkflowScenes'
import {EmeraldTutorialScenes} from './EmeraldTutorialScenes'
import {MintStoryScenes} from './MintStoryScenes'
export function ReferencePptScenes(props:{page:ReferencePptPage;elapsed:number;duration:number}){
 if(props.page.family==='paper')return <PaperWorkflowScenes {...props}/>
 if(props.page.family==='emerald')return <EmeraldTutorialScenes {...props}/>
 return <MintStoryScenes {...props}/>
}
