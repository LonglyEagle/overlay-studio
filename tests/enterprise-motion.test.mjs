import assert from 'node:assert/strict'
import test from 'node:test'
import {isSafeLibraryAssetUrl,validateEnterpriseOptions} from '../src/enterpriseMotion.ts'
import {validateExport,validateExportImages} from '../scripts/export-server.mjs'

const options=(url)=>({layout:'wide',chapter:'motion-v2',assets:[{url,label:'通用素材',start:0,crop:{x:0,y:0,width:1,height:1}}]})

test('accepts safe generic library assets',()=>{
 assert.doesNotThrow(()=>validateEnterpriseOptions(options('/library/paper-promo/generic-screen.svg')))
 assert.doesNotThrow(()=>validateEnterpriseOptions(options('/library/teamteacher/generic-screen.png')))
 assert.doesNotThrow(()=>validateEnterpriseOptions(options('/library/canton/generic-clip.mp4')))
})

test('keeps user-imported enterprise media available in the runtime',()=>{
 const url='/__studio/media/00000000-0000-4000-8000-000000000000'
 assert.doesNotThrow(()=>validateEnterpriseOptions(options(url)))
 assert.equal(isSafeLibraryAssetUrl(url),false)
})

test('rejects unsafe enterprise asset URLs',()=>{
 const unsafe=[
  '/library/../private.svg',
  '/library/%2e%2e/private.svg',
  '/library/a/../../private.svg',
  '/library//private.svg',
  '/library/a.svg?source=private',
  '/library/a.svg#private',
  '/library\\..\\private.svg',
  '//example.invalid/library/private.svg',
  'https://example.invalid/library/private.svg',
 ]
 for(const url of unsafe)assert.throws(()=>validateEnterpriseOptions(options(url)),/企业素材地址/,url)
 assert.equal(isSafeLibraryAssetUrl('/library/.hidden'),false)
 assert.equal(isSafeLibraryAssetUrl('/library/directory.'),false)
})

test('export validation accepts generic library media without private media lookups',async()=>{
 const payload={kind:'mov',fps:30,duration:4,fileName:'synthetic.mov',project:{
  canvas:{width:1440,height:1080,aspectRatio:'4/3'},audioClips:[],canvasLayers:[
   {id:'synthetic-image',type:'image',assetUrl:'/library/paperpromo/generic-screen.svg',x:0,y:0,width:100,height:100,fontSize:1,zIndex:1,visible:true},
   {id:'synthetic-video',type:'image',mediaType:'video',assetUrl:'/library/teamteacher/generic.mp4',sourceOffset:0,x:0,y:0,width:100,height:100,fontSize:1,zIndex:1,visible:true},
  ],
 }}
 assert.doesNotThrow(()=>validateExport(payload))
 await assert.doesNotReject(()=>validateExportImages(payload,()=>{throw Error('private lookup must not run')},()=>{throw Error('private stat must not run')}))
})
