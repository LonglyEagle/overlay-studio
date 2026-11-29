import {execFileSync}from'node:child_process'
import ffmpeg from'ffmpeg-static'
export function parseFfmpegMetadata(text){
 const d=/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(text),video=text.split('\n').find(l=>/Stream.*Video:/.test(l)),size=video&&/\b(\d{2,5})x(\d{2,5})(?:\b|\s|\[)/.exec(video)
 if(!d||!size)throw Error('视频缺少可读取的时长或画面尺寸')
 const rotation=Number(/rotation of\s*(-?[\d.]+)\s*degrees/.exec(text)?.[1]??0),swap=Math.abs(rotation%180)>1
 return{duration:Number(d[1])*3600+Number(d[2])*60+Number(d[3]),width:Number(size[swap?2:1]),height:Number(size[swap?1:2])}
}
export function probeVideo(path,ffprobe='ffprobe'){
 try{
  const p=JSON.parse(execFileSync(ffprobe,['-v','error','-show_streams','-show_format','-of','json',path],{encoding:'utf8',maxBuffer:4e6})),s=p.streams?.find(s=>s.codec_type==='video')
  if(!s)throw Error('没有视频轨道')
  const rotation=Number(s.side_data_list?.find(s=>s.rotation!==undefined)?.rotation??s.tags?.rotate??0),swap=Math.abs(rotation%180)>1
  return{duration:Number(s.duration??p.format?.duration),width:swap?s.height:s.width,height:swap?s.width:s.height}
 }catch{
  let output='';try{execFileSync(ffmpeg,['-hide_banner','-i',path],{encoding:'utf8',maxBuffer:4e6,stdio:'pipe'})}catch(e){output=String(e.stderr??'')}
  return parseFfmpegMetadata(output)
 }
}
