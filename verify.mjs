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
