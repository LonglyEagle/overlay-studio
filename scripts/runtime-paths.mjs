import {resolve} from 'node:path'
import {homedir} from 'node:os'

const easelHome=process.env.EASEL_HOME||resolve(homedir(),'.mosaic')
export const dataHome=resolve(process.env.OVERLAY_STUDIO_DATA_HOME||resolve(easelHome,'data/overlay-studio'))
const directory=(name,fallback)=>resolve(process.env[name]||resolve(dataHome,fallback))
export const paths={
 drafts:directory('OVERLAY_DRAFT_DIR','drafts'),
 plans:directory('OVERLAY_PLANS_DIR','plans'),
 media:directory('OVERLAY_MEDIA_DIR','media'),
 exports:directory('OVERLAY_EXPORT_DIR','exports'),
 videoTemplates:directory('OVERLAY_VIDEO_TEMPLATES_DIR','video-templates'),
 pptTemplates:directory('OVERLAY_PPT_TEMPLATES_DIR','ppt-templates'),
 library:directory('OVERLAY_LIBRARY_ROOT','library'),
}
