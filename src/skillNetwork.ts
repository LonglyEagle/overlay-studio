/** Reference-derived icons are cropped from the user's supplied still, not fetched logos. */
export const networkIcons = [
  ['assistant','AI Assistant'],['hyperframes','HyperFrames'],['whisper','Whisper'],
  ['remotion','Remotion Agent Skills'],['video-use','video-use'],['video-shotcraft','video-shotcraft'],
  ['document','文稿'],['video','视频'],['idea','想法'],['render','渲染'],['file','文件'],['animate','动画'],
] as const
export type NetworkIcon = typeof networkIcons[number][0]
export type SkillNetworkOptions = {icons?:string[];theme?:'dark'|'light'|'transparent';accent?:string;direction?:'out'|'in'}
export const networkDefaults = ():SkillNetworkOptions => ({icons:['assistant','hyperframes','whisper','remotion','video-use','video-shotcraft'],theme:'dark',accent:'#39D9BF',direction:'out'})
export const isNetworkMedia = (s:string) => /^\/__studio\/media\/[a-f0-9-]{36}$/.test(s)
export const validNetworkIcon = (s:string) => networkIcons.some(([id])=>id===s)||isNetworkMedia(s)
export function validateSkillNetwork(input:SkillNetworkOptions|undefined){
  if(input===undefined)return
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('技能网络设置无效。')
  if(input.icons!==undefined&&(!Array.isArray(input.icons)||input.icons.length>6||input.icons.some(s=>typeof s!=='string'||!validNetworkIcon(s))))throw Error('技能网络图标需要内置图标或已导入的本地图片。')
  if(input.theme!==undefined&&!['dark','light','transparent'].includes(input.theme))throw Error('技能网络背景无效。')
  if(input.direction!==undefined&&!['out','in'].includes(input.direction))throw Error('技能网络流光方向无效。')
  if(input.accent!==undefined&&!/^#[a-f\d]{6}$/i.test(input.accent))throw Error('技能网络连线颜色无效。')
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>1-(1-clamp(n))**3
export const networkNodes = [
  {x:220,y:233,path:'M375 316 C324 316 324 233 278 233'},
  {x:450,y:161,path:'M450 263 L450 219'},
  {x:680,y:233,path:'M525 316 C576 316 576 233 622 233'},
  {x:220,y:414,path:'M375 354 C324 354 324 414 278 414'},
  {x:680,y:414,path:'M525 354 C576 354 576 414 622 414'},
] as const
/** Seeking backwards reproduces the exact same state. All timing is in source seconds. */
export function skillNetworkState(elapsed:number,duration:number){
  const t=Math.max(0,elapsed),pace=Math.min(1,Math.max(.08,(duration-.35)/2.8)),u=t/pace
  return {core:ease(u/.55),title:ease((u-.08)/.45),exit:ease((duration-t)/.25),nodes:networkNodes.map((_,i)=>{
    const delay=.32+[1,0,2,3,4][i]*.22,wire=ease((u-delay)/.6)
    const flow=Math.max(0,t-(delay+.6)*pace)/1.9
    return {card:ease((u-delay-.3)/.48),wire,pulse:flow%1,pulseOpacity:t>(delay+.6)*pace?Math.sin((flow%1)*Math.PI):0}
  })}
}
