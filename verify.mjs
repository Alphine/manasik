import {fileURLToPath} from "node:url"
process.chdir(fileURLToPath(new URL(".", import.meta.url)))
import {readFileSync as read, existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {model} from './dist/scenes.js'
const data=JSON.parse(read('dist/data.json'))
assert.equal(data.readings.length,20)
for(const [i,d] of data.readings.entries()){
 assert(d.sources.length&&d.context&&d.title)
 assert.equal(!d.verses.length,[8,12,16].includes(i))
 for(const [a,l,m] of d.verses)assert(/[\u064b-\u0652]/.test(a)&&l&&m)
}
for(let mode=0;mode<4;mode++)for(let alt of [false,true]){
 let g=model(mode,alt,alt).geometry
 assert(g.attributes.position.array.every(Number.isFinite))
 assert.equal(g.attributes.color.count,g.attributes.position.count)
}
for(let [,path] of read('dist/sw.js','utf8').split('files=[')[1].split(']')[0].matchAll(/'([^']+)'/g))assert(existsSync('dist/'+path),path)
console.log('20 readings, geometry, offline files OK')

import {photos} from './dist/photos.js'
import {nearbyImages,photoProvider} from './dist/real.js'
import {itinerary} from './dist/pilgrimage.js'
assert.equal(photos.length,itinerary.length)
assert.equal(photos.flat().length,13)
const license=read('dist/LICENSE-photos.txt','utf8')
for(const [i,items] of photos.entries()){
 assert(items.length)
 for(const f of items){
  assert(license.includes(f.file)&&license.includes(f.author)&&license.includes(f.terms))
  assert.equal(read('dist/'+f.file).readUInt16BE(0),65535-39)
  const mock={DataProviderBase:class{},S2GeometryProvider:class{}}
  const local=photoProvider(mock,f,itinerary[i][4][0])
  const [{node}]=await local.getImages([f.id])
  assert.equal(node.camera_type,'perspective')
  assert.equal(node.thumb.url,f.file)
  assert.deepEqual((await local.getSequence('id')).image_ids,[f.id])
 }
}
assert.deepEqual(nearbyImages([{id:'1',geometry:{coordinates:[39,20]}},{id:'2',geometry:{coordinates:[39,20.004]}},{id:'3'}],20,39).map(x=>x.id),['1'])
console.log('Real View gallery, credits and distance checks passed')
