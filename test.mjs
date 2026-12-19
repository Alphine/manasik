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
