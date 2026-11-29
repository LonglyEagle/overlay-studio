// FFmpeg 直接合成加速路径（可选）。
// 返回 null 即表示当前片段不适合直接合成，render-full.mjs 会自动回退到浏览器逐帧渲染。
// 因此这里保守地始终返回 null——保证正确性，浏览器路径为完整实现。

export function directCompositePlan(_project, _start, _end) {
  return null
}

export function compositeSegments(total, fps, _project) {
  const size = Math.max(1, Math.round(fps * 10))
  return Array.from({ length: Math.ceil(total / size) }, (_, i) => ({ start: i * size, end: Math.min(total, (i + 1) * size) }))
}

export function captionIntervals(_project, _start, _end, _fps) {
  return []
}

export function directCompositeArgs(_plan, _options) {
  throw Error('直接合成在当前安装包中不可用，将使用浏览器渲染。')
}
