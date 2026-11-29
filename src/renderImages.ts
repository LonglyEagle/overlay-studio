// document.images includes HTML <img>, but NOT SVG <image>. A successful
// screenshot otherwise silently records Chromium's broken-image placeholder.
const svgDecodes=new Map<string,Promise<void>>()
const shortUrl=(url:string)=>url.startsWith('data:')?'内嵌图片':url.slice(0,180)
export async function waitForRenderImages(root:ParentNode=document):Promise<void>{
 const html=Array.from(root.querySelectorAll<HTMLImageElement>('img'))
 await Promise.all(html.map(async image=>{
  try{await image.decode();if(!image.naturalWidth)throw Error('empty')}
  catch{throw Error(`导出图片加载失败：${shortUrl(image.currentSrc||image.src)}`)}
 }))
 const urls=new Set(Array.from(root.querySelectorAll<SVGImageElement>('svg image')).map(image=>{
  const href=image.getAttribute('href')||image.getAttributeNS('http://www.w3.org/1999/xlink','href')
  if(!href)throw Error('导出 SVG 图片地址为空')
  return new URL(href,image.baseURI).href
 }))
 await Promise.all(Array.from(urls,url=>{
  let pending=svgDecodes.get(url)
  if(!pending){
   pending=(async()=>{
    const probe=new Image();probe.src=url
    try{await probe.decode();if(!probe.naturalWidth)throw Error('empty')}
    catch{svgDecodes.delete(url);throw Error(`导出 SVG 图片加载失败：${shortUrl(url)}`)}
   })()
   svgDecodes.set(url,pending)
  }
  return pending
 }))
}
