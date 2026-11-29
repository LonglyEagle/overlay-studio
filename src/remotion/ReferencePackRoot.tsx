import {AbsoluteFill,Composition,useCurrentFrame,useVideoConfig} from 'remotion'
import {ReferencePackCard} from '../ReferencePackCard'
import {packDefault,packDuration,type ReferencePackId} from '../referencePackMotion'
import type {ScriptContent} from '../arrangement'
export function ReferenceComposition({scene,content}:{scene:ReferencePackId;content:ScriptContent}){
 const frame=useCurrentFrame(),{fps,durationInFrames}=useVideoConfig()
 return <AbsoluteFill><ReferencePackCard scene={scene} content={content} elapsed={frame/fps} duration={durationInFrames/fps}/></AbsoluteFill>
}
// The same components and props power the workbench preview and export clock.
export function ReferencePackRoot(){return <>
 <Composition id="AngledCards" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={packDuration('refangleflip')*30} defaultProps={{scene:'refangleflip',content:packDefault('refangleflip')}}/>
 <Composition id="ScrollingMediaWall" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={480} defaultProps={{scene:'refupwall',content:packDefault('refupwall')}}/>
 <Composition id="ThreeTickets" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refthreetickets',content:packDefault('refthreetickets')}}/>
 <Composition id="FourAssistants" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refassistantquad',content:packDefault('refassistantquad')}}/>
 <Composition id="PublishingCalendar" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refcalendarfill',content:packDefault('refcalendarfill')}}/>
 <Composition id="SplitFlapTrains" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refsplittrain',content:packDefault('refsplittrain')}}/>
 <Composition id="SearchTrio" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refsearchtrio',content:packDefault('refsearchtrio')}}/>
<Composition id="GalleryFocus" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refgalleryfocus',content:packDefault('refgalleryfocus')}}/>
<Composition id="NewsMarkers" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refnewsmarkers',content:packDefault('refnewsmarkers')}}/>
<Composition id="ScreenBlend" component={ReferenceComposition} width={1440} height={1080} fps={30} durationInFrames={360} defaultProps={{scene:'refscreenblend',content:packDefault('refscreenblend')}}/>
 </>}
