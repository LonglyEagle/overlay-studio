// Source positions are normalized to the untouched 1264×2780 screenshots.
// These beats follow SRT sentences; they are not claimed to be ASR word timings.
export type EvidenceKind='question'|'recommendation'|'tickets'
export function evidencePose(kind:EvidenceKind,t:number){
 const p=(delay:number,span:number)=>{const q=Math.max(0,Math.min(1,(t-delay)/span));return q*q*(3-2*q)}
 if(kind==='question')return {phase:'question',offset:.105,bottom:.90,label:'先把需求告诉 GPT',highlight:null}
 if(kind==='recommendation')return {phase:'recommendation',offset:.115,bottom:.92,label:'GPT 最初推荐 22:00 的游船',highlight:{x:.04,y:.324,width:.91,height:.062}}
 // Absolute cue starts: screenshot=51.200, reply=52.466, pier=53.600.
 // The source stops at 54.500: operating hours are NOT a restaurant-departure time.
 const reply=52.466-48.966,send=51.2-48.966,pier=53.6-48.966
 const phase=t<send?'options':t<reply?'send':t<pier?'selection':'pier'
 const highlight=phase==='selection'?{x:.04,y:.369,width:.91,height:.064}:phase==='pier'?{x:.055,y:.650,width:.91,height:.075}:null
 return {phase,offset:.135+(.265-.135)*p(reply,.32),bottom:.35+.58*p(reply,.18),label:phase==='options'?'我打开页面：有几个套餐':phase==='send'?'把原截图和「哪个」发给 GPT':phase==='selection'?'GPT 回答：选第三张 ¥89 夜游船':'同一段回答：禹门码头上船',highlight}
}
