import {Easing,interpolate,spring} from 'remotion'
export const richModes=[['hook','开场聚焦'],['ticket','票券展开与选中'],['send','截图送入对话'],['busy','事项散开再归位'],['brief','异形偏好联动'],['route','指南针转向'],['boat','时间与行程取舍'],['choices','真实套餐聚焦'],['verify','信息扫描核对'],['understand','操作窗口汇入对话'],['media','真实截图舞台'],['updates','行程持续更新'],['outro','操作收束'],['journey-busy','生活事项聚集'],['journey-focus','重点横向落笔'],['journey-clock','游船倒计时'],['journey-choice','吃饭与行程取舍'],['journey-source','旅行实证舞台'],['journey-steps','需求逐项交接'],['journey-success','游船抵达确认'],['journey-return','把时间还给生活']] as const
export const richColors={ink:'#1c2548',blue:'#5266df',violet:'#a58be8',coral:'#f3a18c',mint:'#9bd8c8',gold:'#f4d688',paper:'#f1f4ff',white:'#ffffff'}
export const richSpring=(time:number,delay=0)=>spring({frame:Math.max(0,(time-delay)*60),fps:60,config:{mass:.8,stiffness:145,damping:18}})
export const richProgress=(time:number,delay=0,span=.55)=>interpolate(time,[delay,delay+span],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,1,.36,1)})
export function richOrbit(time:number,index:number,total:number){
 const spread=richSpring(time,.12+index*.09),settle=richProgress(time,3.8,1),angle=(index/total*Math.PI*2-Math.PI/2)+richProgress(time,1.3,2)*.4
 const x=540+Math.cos(angle)*345*spread,y=1440+Math.sin(angle)*90*spread
 return{x:x+(150+index*260-x)*settle,y:y+(1425-y)*settle,rotation:(index%2?9:-9)*(1-settle),opacity:richProgress(time,index*.09,.3)}
}
