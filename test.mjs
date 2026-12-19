import assert from 'node:assert/strict'
import {journey} from './dist/journey.js'
import {practice as p} from './dist/practice.js'
for(const type of ['Tamattu’','Ifrad','Qiran'])for(const gender of ['Wanita','Laki-laki'])for(const early of [true,false])for(const nafar of [true,false]){
 const d=journey({type,gender,early,nafar}),a=d.flatMap(x=>x.steps)
 assert.equal(a.filter(x=>x.name==='Sa’i haji').length,1)
 assert.equal(d.length,nafar?9:8)
 assert.equal(a.some(x=>x.name==='Hadyu'),type!=='Ifrad')
 assert.equal(new Set(a.map(x=>x.key)).size,a.length)
}
let err={scrollIntoView(){}},root={querySelector:()=>err}
p.init({b:(_,x)=>x,list:(a,f)=>a.map(f).join('')})
const run=m=>p.run(m,{type:'Tamattu’'},root,'11',null,''),c=(x,i)=>p.click(x,i)
run(0);for(let i=0;i<6;i++)c('lap');c('finish');assert.match(err.textContent,/tujuh/);c('lap');assert.match(root.innerHTML,/zamzam/)
run(1);c('marwa');assert.match(err.textContent,/Shafa/);c('shafa');for(let i=0;i<7;i++)c('lap');assert.match(root.innerHTML,/berakhir di Marwa/)
run(2);c('pre');c('throw',0);assert.match(err.textContent,/zawal/);c('post');c('throw',2);assert.match(err.textContent,/Urutan/);for(let i=0;i<3;i++){for(let j=0;j<7;j++)c('throw',i);if(i<2)c('pray')}assert.match(root.innerHTML,/21 \/ 21/)
run(3);c('check');assert.match(root.innerHTML,/diterima/)
console.log('24 profiles and 4 simulations passed')
const state={type:'Tamattu’',gender:'Wanita'}
p.init({b:(_,x)=>x,list:(a,f)=>a.map(f).join(''),save:()=>{}})
const start=m=>p.run(m,state,root,'11',null,'')
start(0);c('lap');start(1);start(0);assert.match(root.innerHTML,/Putaran 1 \/ 7/)
start(2);c('date',12);c('throw',0);c('date',11);assert.match(root.innerHTML,/0 \/ 21/)
c('date',12);start(0);start(2);assert.match(root.innerHTML,/1 \/ 21/)
console.log('Resume and separate day counters passed')

import {angle0,track,spawn,pass,tau} from './dist/track.js'
import {landscape} from './dist/landscape.js'
{
 const [x,z]=spawn(0,0), q={x,z,n:0,arc:0}
 function walkAt(i){
  const a=angle0-i*tau/360,X=8*Math.cos(a),Z=8*Math.sin(a)
  assert(pass(0,X,Z))
  track(0,q,X,Z)
 }
 for(let i=1;i<=280;i++)walkAt(i)
 for(let i=279;i>=0;i--)walkAt(i)
 for(let i=1;i<=2520;i++){walkAt(i);assert.equal(q.n,Math.floor(i/360))}
 assert(!pass(0,0,0)&&!pass(0,5.6,-1)&&!pass(0,0,-5))
 q.n=0
 for(let i=1;i<=7;i++){
  const end=i%2?15:-15
  track(1,q,end*.99,0);assert.equal(q.n,i-1)
  track(1,q,end,0);track(1,q,end,0);assert.equal(q.n,i)
 }
 assert(!pass(1,16,0)&&!pass(2,0,2))
 for(let m of [0,1,2])for(let one of [true,false]){
  assert(pass(m,...spawn(m,0,one)))
  const l=landscape(m,one,!one)
  l.animate(1,true)
  l.scene.traverse(o=>{if(o.geometry)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
 }
 console.log('Jelajah 3D OK')
}

import {tours} from './dist/courts.js'
import {illuminate} from './dist/light.js'
import * as Three from './dist/three.module.min.js'
assert.equal(tours.length,3)
for(const [k,[name,city,short,points]] of tours.entries()){
 const m=k+3
 assert.equal(points.length,4)
 for(const [title,x,z,X,Z,info] of points){
  assert(pass(m,x,z),title)
  assert(!pass(m,100,100))
  assert(info.length&&Math.hypot(X-x,Z-z)>0)
 }
 const L=landscape(m,false,true)
 L.animate(1,true)
 L.scene.traverse(o=>{if(o.geometry)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
 const gpu={shadowMap:{},setRenderTarget(){},render(){}}
 const light=illuminate(L.scene,gpu,false)
 const shader={...Three.ShaderLib.standard,uniforms:{}}
 L.scene.children[0].material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('metalnessFactor=.69*gild;'))
 assert(shader.fragmentShader.includes('outgoingLight=mix'))
 light.render(new Three.PerspectiveCamera(),800,500)
 light.dispose()
}
console.log('12 viewpoints, mesh buffers and material setup OK')

import {itinerary,accessible,geoPoint} from './dist/pilgrimage.js'
import {districts} from './dist/osm.js'
import {atlas} from './dist/atlas.js'
import './dist/vr.js'
let count360=0
const fakeCtx=new Proxy({},{get:(o,k)=>o[k]??(()=>{})})
assert.equal(itinerary.length,9)
for(const [id,stop] of itinerary.entries()){
 const [lat,lon,r,features]=districts[stop[2]]
 assert(features.length>0&&features.every(a=>a.every(Number.isFinite)&&a.length%2===1))
 for(const [j,p] of stop[4].entries()){
  const mode=stop[3]
  assert(accessible(mode,p[1],p[2]))
  assert(geoPoint(stop,j).every(x=>Math.abs(x)<r))
  const scene=landscape(mode,false,false,j)
  scene.animate(2,true)
  scene.scene.traverse(o=>{if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
  for(const tilt of [false,true])atlas({width:840,height:490,getContext:()=>fakeCtx},id,j,1,tilt)
  count360++
 }
}
assert.equal(count360,26)
console.log(count360,'360° stops, OSM layers, coordinate bounds and geometry OK')
import {glide} from './dist/perspective.js'
import {readFileSync as loadSource} from 'node:fs'
const lensTest=glide()
lensTest.step(3.13,0,55,0)
let result=lensTest.step(-3.13,.5,72,.016)
assert(result.busy && Math.abs(result.yaw)>3 && result.zoom>55 && result.zoom<72)
for(let j=0;j<60;j++)result=lensTest.step(-3.13,.5,72,.016)
assert.deepEqual(result,{yaw:-3.13,pitch:.5,zoom:72,busy:false})
lensTest.reset()
assert(!lensTest.step(0,0,0,.01).busy)
assert(!loadSource(new URL('./dist/app.js',import.meta.url),'utf8').includes('Unduh aplikasi offline'))
