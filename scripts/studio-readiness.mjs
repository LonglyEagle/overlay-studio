// 探测本地工作台是否已运行且可访问。
// 返回 { running, ready, error }：
//   running=false 表示端口上没有服务；
//   running=true, ready=false 表示有服务但不是可用的工作台（error 说明原因）。

export async function probeStudio(url, timeoutMs = 1500, expectedRoot) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  let response
  try {
    response = await fetch(url, { signal: controller.signal })
  } catch {
    return { running: false, ready: false }
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    return { running: true, ready: false, error: `工作台地址 ${url} 返回 HTTP ${response.status}` }
  }

  let html = ''
  try {
    html = await response.text()
  } catch {
    return { running: true, ready: false, error: `无法读取 ${url} 的页面内容` }
  }
  if (!html.includes('id="root"')) {
    return { running: true, ready: false, error: `${url} 返回的不是工作台页面（缺少 #root）` }
  }

  try{
    const r=await fetch(new URL('/__studio/instance',url),{signal:AbortSignal.timeout(timeoutMs)}),data=await r.json()
    if(!r.ok||!data.root)return {running:true,ready:false,error:'该端口不是可用的工作台后端，请改用另一端口。'}
    if(expectedRoot&&data.root!==expectedRoot)return {running:true,ready:false,error:'该端口运行的是另一份工作台。请关闭那份服务，或设置 OVERLAY_STUDIO_PORT=5180 后重试。'}
    return {running:true,ready:true,root:data.root}
  }catch{return {running:true,ready:false,error:'工作台页面可访问，但后端尚未就绪。请查看启动窗口的错误提示。'}}
}
