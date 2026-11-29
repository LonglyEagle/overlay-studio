import assert from 'node:assert/strict'
import test from 'node:test'
import {makeVideoRecipe,videoTemplateFamily,videoTemplateMotionKey} from '../src/videoTemplates.ts'

const project=(canvasLayers)=>({canvasLayers})
const enterpriseLayer=(chapter,value='flow')=>({visible:true,type:'card',script:{treatment:'enterprise',value,enterprise:{chapter}}})


test('detects the three public video template families',()=>{
 assert.equal(videoTemplateFamily(project([{keywordEffect:'canton-v2-assembly'}])),'canton')
 assert.equal(videoTemplateFamily(project([{script:{treatment:'paperpromo',value:'hook',enterprise:{chapter:'motion-v2'}}}])),'paperpromo')
 assert.equal(videoTemplateFamily(project([enterpriseLayer('teamteacher/opening')])),'teamteacher')
 assert.equal(videoTemplateFamily(project([{script:{treatment:'paperpromo',value:'hook',enterprise:{chapter:'other'}}}])),'')
 assert.equal(videoTemplateFamily(project([{script:{treatment:'enterprise',value:'flow',enterprise:{chapter:'other/opening'}}}])),'')
})

test('gives teamteacher chapters distinct motion keys instead of flow',()=>{
 const chapters=['opening','repeat','handoff','turn','switches','cooperation','relay','agents','cleanup','reuse','end']
 const keys=chapters.map(chapter=>videoTemplateMotionKey(enterpriseLayer(`teamteacher/${chapter}`)))
 assert.deepEqual(keys,chapters.map(chapter=>`team-instructor-${chapter}`))
 assert.equal(new Set(keys).size,chapters.length)
})

test('keeps existing canton and paper motion keys',()=>{
 assert.equal(videoTemplateMotionKey({keywordEffect:'canton-v2-assembly'}),'canton-v2-assembly')
 assert.equal(videoTemplateMotionKey({script:{treatment:'paperpromo',value:'hook',enterprise:{chapter:'motion-v2'}}}),'paper-v2-hook')
})

test('keeps every teamteacher chapter in a generated recipe',()=>{
 const chapters=['opening','repeat','handoff']
 const reference=project(chapters.map((chapter,index)=>({
  ...enterpriseLayer(`teamteacher/${chapter}`),id:`synthetic-${index}`,start:index*4,end:(index+1)*4,
  x:index*10,y:20,width:300,height:200,textColor:'#14355C',
 })))
 reference.version=7
 reference.canvas={width:1440,height:1080,aspectRatio:'4/3'}
 const recipe=makeVideoRecipe(reference)
 assert.deepEqual(recipe.motions.map(motion=>motion.key),chapters.map(chapter=>`team-instructor-${chapter}`))
 assert.ok(recipe.motions.every(motion=>motion.role&&motion.role!=='按新文案改写的视觉组件'))
})
