// 本地语音路由占位模块。
// 原始分发包未提供此模块的实现；为避免缺失模块导致整个工作台无法加载，
// 这里返回 false 表示「不处理该请求」，交由 export-server 的其他路由或默认 404 处理。
export async function localVoiceRoute(_req,_res,_path,_origin){
  return false
}
