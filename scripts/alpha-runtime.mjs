import ffmpeg from 'ffmpeg-static'
export function portableAlphaEncoder(file,fps,total){
 return {command:ffmpeg,args:['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','png','-framerate',String(fps),'-i','pipe:0','-an','-frames:v',String(total),'-c:v','prores_ks','-profile:v','4','-pix_fmt','yuva444p10le','-alpha_bits','16','-vendor','apl0','-f','mov',file]}
}
