import {tours} from './courts.js'
import * as T from './three.module.min.js'
import {landscape} from './landscape.js'
import {perspective,glide,focusMode} from './perspective.js'
import {track,angle0,pass,spawn,tau} from './track.js'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pi=Math.PI
const paths=['Tawaf','Sa’i','Jumrah'],locations=['Mataf','Shafa – Marwa','Mina']
export function explore({s,save,modal,ref,close,initial=0}){
 const root=document.createElement('section')
 root.className='explorer';root.setAttribute('aria-label','Jelajah 3D')
 root.innerHTML=`<div class="sky"></div><canvas class="land" aria-label="Lingkungan 3D"></canvas>
 <div class="wtop"><button data-w="exit" aria-label="Keluar dari jelajah">← <span>Keluar</span></button>
 <button data-w="places" class="wplace">Mataf ⌄</button>
 <div class="wgrow"></div><button data-w="view" title="Ganti kamera (V)">Kamera 3P</button><button data-w="help" aria-label="Bantuan dan pengaturan">☰</button></div>
 <section class="wgoal"><div class="wsub"></div><strong></strong><div class="wbar"><i></i></div><small></small></section>
 <button class="wmap" data-w="places" aria-label="Peta dan lokasi"><canvas width="300" height="300"></canvas></button>
 <div class="wtoast" role="status"></div>
 <div class="wfoot"><div class="stick" aria-label="Joystick"><i></i></div>
 <div class="wkeys">W A S D　•　Geser untuk melihat　•　V Kamera</div>
 <section class="wactions"><div><button data-w="doa">Doa</button><button data-w="align">Arahkan</button></div><button class="wgo" data-w="go"></button></section></div>`
 const lens=glide(matchMedia('(prefers-reduced-motion: reduce)').matches)
 focusMode(root)
 document.body.append(root);document.body.classList.add('walking')
 const $=q=>root.querySelector(q),canvas=$('.land'),stick=$('.stick'),dial=$('.wmap canvas'),ctx=dial.getContext('2d'),go=$('.wgo'),dialog=document.querySelector('dialog')
 const ac=new AbortController(),on=(el,k,f,o={})=>el.addEventListener(k,f,{...o,signal:ac.signal})
 const cam=new T.PerspectiveCamera(63,1,.06,170)
 let m=initial,day=s.exDay||11,one,sim,vr,q,key,total,frame,last=0,phase=0,dist=4.7,pitch=.23,yaw=0,face=0,first=!!s.exFirst,keys={},xJoy=0,yJoy=0,joyId=null,drag=null,auto=false,dirty=true,fast=false,tm,dtSave=0,time=0,cast=null,oldLabel='',paused=false
 const tour=()=>m>=3,entry=()=>tours[m-3],point=()=>entry()[3][q.n],guided=()=>!tour()&&!s.freeMode
 function jump(n){lens.reset()
  const previous=q.n
  q.n=(n+entry()[3].length)%entry()[3].length
  const [name,x,z,X,Z]=point()
  q.x=x;q.z=z;face=yaw=Math.atan2(X-x,z-Z)
  pitch=(first?-.15:-.045)-(name==='Menara'?.18:0)
  if(m===3)pitch=q.n===0?-.17:first?-.1:.022
  if(n!==previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.animate([{opacity:.35},{opacity:1}],{duration:430})
  dirty=true;display();saveNow()
 }
 function info(){
  pop(point()[0],'<p>'+point()[5]+'</p><small>Ilustrasi pelataran '+entry()[0]+'. Posisi, jarak, serta ukuran disederhanakan. Gunakan petunjuk resmi untuk perjalanan.</small><div class="tourStops">'+entry()[3].map(([title],i)=>'<button data-stop="'+i+'">'+(i+1)+' · '+title+'</button>').join('')+'</div>')
  dialog.querySelectorAll('[data-stop]').forEach(el=>el.onclick=()=>{dialog.close();jump(+el.dataset.stop)})
 }
 function notify(t){clearTimeout(tm);$('.wtoast').textContent=t;tm=setTimeout(()=>$('.wtoast').textContent='',2300)}
 function saveNow(){if(!q)return;s.walks??={};s.walks[key]={...q};s.exDay=day;s.exFirst=first;save()}
 function clear(){keys={};xJoy=yJoy=0;drag=joyId=null;stick.firstElementChild.style.transform=''}
 function halt(){clear();auto=false;saveNow();display()}
 function pop(title,html){halt();modal(title,html)}
 function destroy(){cancelAnimationFrame(frame);clearTimeout(tm);saveNow();ac.abort();vr?.dispose();root.remove();document.body.classList.remove('walking');close()}
 function load(id,d=day,reset=false){lens.reset()
  if(q)saveNow()
  clear();notify("");auto=false;cast=null;vr?.dispose();m=id;day=d;one=m===2&&day===10;total=m===2&&!one?21:7
  key=[s.type,s.gender,m,m===2?day:0,tour()||!!s.freeMode].join('/')
  const [x,z]=spawn(m,0,one)
  q=(!reset&&s.walks?.[key])||{n:0,x,z,arc:0,prayer:false}
  sim=landscape(m,one,s.gender==='Wanita')
  vr=perspective(canvas,sim.scene,cam,s.nightWalk)
  yaw=m===0?Math.atan2(-q.x,q.z):m===1?(q.n%2?-pi/2:pi/2):0
  face=yaw;pitch=first?.03:m===0?.105:.19;dirty=true
  $('[data-w=doa]').textContent=tour()?'Info':'Doa'
  $('[data-w=align]').textContent=tour()?'Kembali':'Arahkan'
  $('.wplace').textContent=(tour()?entry()[2]:locations[m])+'  ⌄'
  root.classList.toggle('evening',!!s.nightWalk);oldLabel='';if(tour())jump(q.n);else display()
 }
 function target(){return one?0:(Math.min(2,Math.floor(q.n/7))-1)*10}
 function aim(){return m===0?Math.atan2(q.z,q.x):m===1?(q.n%2?-pi/2:pi/2):Math.atan2(target()-q.x,q.z-4)}
 function ready(){return m===2&&Math.hypot(q.x-target(),q.z-4)<1.5}
 function display(){
  $('.wbar i').style.width=(100*q.n/total)+'%'
  const done=q.n>=total,at=ready(),label=[m,q.n,auto,at,first,q.prayer,!!cast,day,s.freeMode].join()
  if(label===oldLabel)return;oldLabel=label
  $('[data-w=view]').textContent=first?'Kamera 1P':'Kamera 3P'
  if(tour()){
   $('.wsub').textContent=entry()[1].toUpperCase()+'  ·  '+(q.n+1)+' / '+entry()[3].length
   $('.wgoal strong').textContent=point()[0]
   $('.wgoal small').textContent='Jelajah bebas · Ketuk Info untuk detail'
   $('.wbar i').style.width=(q.n+1)*100/entry()[3].length+'%'
   go.textContent=q.n===entry()[3].length-1?'Kembali ke awal':'Titik berikutnya  →'
   go.disabled=false;return
  }
  const name=one?'Aqabah':['Sughra','Wustha','Kubra'][Math.min(2,Math.floor(q.n/7))]
  $('.wsub').textContent=(guided()?'LATIHAN':'JELAJAH BEBAS')+'  ·  '+(m===2?day+' DZULHIJJAH':locations[m].toUpperCase())
  $('.wgoal strong').textContent=!guided()?paths[m]:done?'Latihan selesai':m===2?(q.prayer?'Jeda doa':name+' · '+q.n%7+' / 7'):paths[m]+' · '+q.n+' / 7'
  $('.wgoal small').textContent=!guided()?'Berjalan dengan joystick atau WASD.':done?'Semua hitungan sudah lengkap.':m===0?'Ikuti panah. Ka’bah di sisi kiri.':m===1?(q.n%2?'Kembali ke Shafa':'Berjalan ke Marwa'):q.prayer?'Berdoa setelah '+(q.n===7?'Sughra':'Wustha')+'.':(one?'10 Dzulhijjah':'Sesudah zawal')+' · '+(at?'Bertakbir tiap lemparan':'Dekati lingkaran hijau')
  go.textContent=!guided()?'Mulai latihan':done?'Pilih latihan lain':auto?'Ⅱ  Berhenti':q.prayer?'Lanjut setelah doa':cast?'Melontar…':at?'Lontar satu kerikil':m===2?'Ke '+name:'▶  Jalan otomatis'
  go.disabled=!!cast
 }
 function align(){yaw=aim();pitch=first?.04:.24;dirty=true}
 function action(){
  if(tour())return jump(q.n+1)
  if(!guided()){s.freeMode=false;load(m);return}
  if(q.n>=total)return places()
  if(cast)return
  if(q.prayer){q.prayer=false;saveNow();display();return}
  if(ready()){
   yaw=0;cast={t:0,x:q.x,z:q.z};sim.ball.visible=true;display();return
  }
  if(auto){halt();return}
  auto=true;align();display()
 }
 function advance(x,z){
  if(!pass(m,x,z))return false
  if(guided()&&q.n<total){
   const n=q.n,t=track(m,q,x,z)
   if(t&&$('.wtoast').textContent!==t)notify(t)
   if(q.n!==n){auto=false;saveNow();if(m===1&&q.n<total)align()}
  }else{q.x=x;q.z=z}
  return true
 }
 function move(dt){
  const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-yJoy,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+xJoy
  let len=Math.hypot(f,r),dx=0,dz=0,step=dt*(m===1&&s.gender!=='Wanita'&&q.x>-8.5&&q.x< -1.5?4.25:2.8)
  if(cast){
   cast.t=Math.min(1,cast.t+dt*1.42)
   let a=cast.t;sim.ball.position.set(cast.x+(target()-cast.x)*a,1.49+8*a*(1-a)-.45*a,cast.z+(1.57-cast.z)*a)
   if(a===1){q.n++;q.prayer=!one&&q.n<21&&q.n%7===0;cast=null;sim.ball.visible=false;saveNow()}
   return true
  }
  if(len>.08){
   auto=false
   dx=(Math.sin(yaw)*f+Math.cos(yaw)*r)*step/Math.max(1,len);dz=(-Math.cos(yaw)*f+Math.sin(yaw)*r)*step/Math.max(1,len)
  }else if(auto){
   if(m===0){
    const rad=Math.hypot(q.x,q.z),a=aim(),newR=rad+clamp(8-rad,-step,step)
    const turn=Math.abs(rad-8)>.25?0:Math.min(step/8,tau-q.arc)
    dx=newR*Math.cos(a-turn)-q.x;dz=newR*Math.sin(a-turn)-q.z
    yaw=a-(first?.54:.57)
   }else if(m===1){
    dx=clamp((q.n%2?-15:15)-q.x,-step,step);dz=clamp(-q.z,-step,step);yaw=aim()
   }else{
    if(ready()){auto=false;yaw=0;return true}
    yaw=aim();dx=step*Math.sin(yaw);dz=-step*Math.cos(yaw)
   }
  }else return false
  if(!advance(q.x+dx,q.z+dz)){
   if(auto){auto=false;notify('Jalur terhalang. Geser posisi atau kembali ke jalur.')}
   else if(!advance(q.x+dx,q.z))advance(q.x,q.z+dz)
  }
  let turn=Math.atan2(dx,-dz)-face;face+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*14));phase+=Math.hypot(dx,dz)*3.2
  return true
 }
 function map(){
  ctx.clearRect(0,0,300,300);ctx.save();ctx.translate(150,150);const zoom=m===5?5.2:m===4?6.2:7.6;ctx.scale(zoom,zoom)
  const dot=(x,z,r,c)=>{ctx.beginPath();ctx.arc(x,z,r,0,tau);ctx.fillStyle=c;ctx.fill()}
  ctx.lineWidth=.38;ctx.strokeStyle='#aeddd2';ctx.fillStyle='#fff6dc'
  if(tour()){
   if(m===3)ctx.fillRect(-3,-3.25,6,6.5)
   if(m===4){ctx.fillRect(-16,-17,32,3);dot(0,-16,3,'#30bf92');for(let x of [10,-10])for(let z of [-5,6,17])dot(x,z,1,'#eec08a')}
   if(m===5){dot(0,-12,6,'#efc26c');ctx.fillRect(-14,19,28,3)}
   entry()[3].forEach((p,i)=>dot(p[1],p[2],.77,i===q.n?'#fff':'#fac676'))
  }else if(!m){
   ctx.beginPath();ctx.arc(0,0,8,0,tau);ctx.stroke();ctx.fillRect(-3,-3.25,6,6.5)
   dot(8*Math.cos(angle0),8*Math.sin(angle0),.78,'#f4cb70')
   ctx.beginPath();ctx.arc(0,0,8,angle0,angle0-clamp(q.arc,0,tau),true);ctx.strokeStyle='#ffce72';ctx.lineWidth=.75;ctx.stroke()
  }else if(m===1){ctx.fillRect(-15,-.35,30,.7);ctx.fillStyle='#49df9d';ctx.fillRect(-8.5,-.85,7,1.7);dot(15,0,1,'white');dot(-15,0,1,'white')}
  else for(let x of one?[0]:[-10,0,10]){ctx.fillStyle=x===target()?'#f6c975':'#c8e0d8';ctx.fillRect(x-3,-1,6,2)}
  ctx.translate(q.x,q.z);ctx.rotate(yaw);dot(0,0,1.36,'#fff');dot(0,0,.97,'#08b992')
  ctx.beginPath();ctx.moveTo(-1.1,-1.7);ctx.lineTo(0,-4);ctx.lineTo(1.1,-1.7);ctx.fillStyle='white';ctx.fill();ctx.restore()
 }
 function tick(now){
  frame=requestAnimationFrame(tick)
  const dt=Math.min(.09,(now-last)/1000);last=now
  if(dialog.open||document.hidden||paused)return
  let moving=move(dt)
  if(moving){dtSave+=dt;if(dtSave>1){saveNow();dtSave=0}}
  time+=dt
  if(m===0&&guided()&&q.n<7)$('.wbar i').style.width=(100*(q.n+clamp(q.arc/tau,0,1))/total)+'%' 
  const animate=!s.quiet&&vr.webgl&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  const view=lens.step(yaw,pitch,dist,dt)
  const running=moving||view.busy||animate
  if(!running&&!dirty&&!fast)return
  fast=running;dirty=false
  sim.route.visible=!s.hidePath;sim.main.group.visible=!first
  sim.main.pose(q.x,q.z,face,phase,moving&&!cast?1:0);sim.animate(time,!s.quiet)
  let d=first?0:view.zoom
  for(let t=.2;t<=d;t+=.2)if(!pass(m,q.x-Math.sin(view.yaw)*t,q.z+Math.cos(view.yaw)*t)){d=Math.max(.32,t-.23);break}
  if(d<1.08)sim.main.group.visible=false
  cam.position.set(q.x-d*Math.sin(view.yaw),Math.max(1.63,1.58+d*.37),q.z+d*Math.cos(view.yaw))
  cam.rotation.set(-view.pitch,-view.yaw,0,'YXZ')
  cam.fov=(tour()?(first?86:77):(first?75:64))+(canvas.clientWidth<canvas.clientHeight?12:0)
  vr.draw(running);map();display()
 }
 function places(){
  pop('Pilih lokasi',`<h3>Tur pelataran</h3><div class="tourStops">${tours.map(([name,city],i)=>'<button data-trip="'+(i+3)+'">'+name+' · '+city+'</button>').join('')}</div><h3>Latihan ibadah</h3><div class="walkChoices">${paths.map((v,i)=>'<button data-trip="'+i+'"><span class="art art'+i+'"></span><span>'+v+'<small>'+locations[i]+'</small></span></button>').join('')}</div><label>Hari lontar di Mina<select id="wday">${[10,11,12,13].map(n=>'<option value="'+n+'" '+(n===day?'selected':'')+'>'+n+' Dzulhijjah</option>').join('')}</select></label><small>Hari 10 untuk Aqabah. Hari 11–13 untuk tiga jumrah setelah zawal. Lokasi dan jarak merupakan ilustrasi.</small>`)
  dialog.querySelectorAll('[data-trip]').forEach(e=>e.onclick=()=>{const d=+dialog.querySelector('#wday').value;dialog.close();load(+e.dataset.trip,d)})
 }
 function help(){
  pop('Panduan jelajah',`<div class="notice">Gunakan joystick atau WASD untuk berjalan. Geser pemandangan untuk menoleh. Tekan V untuk mengganti kamera dan spasi untuk aksi utama.</div><p>Ketuk peta untuk berpindah lokasi. Mode latihan menghitung gerakan yang selesai. Jalan otomatis berhenti setiap putaran, lintasan, atau target.</p><div class="walkOpts">${[['freeMode','Jelajah bebas tanpa hitungan'],['nightWalk','Suasana senja'],['quiet','Sembunyikan jamaah lain'],['hidePath','Sembunyikan jalur bantu']].filter(([id])=>!tour()||!['freeMode','hidePath'].includes(id)).map(([id,name])=>'<label class="row"><input type="checkbox" data-opt="'+id+'" '+(s[id]?'checked':'')+'>'+name+'</label>').join('')}</div><button id="wapply" class="primary">Terapkan</button><button id="wreset">Ulangi lokasi ini</button><small>Model latihan tidak berskala. Jalur warna hanya alat bantu. Ikuti pembimbing dan petugas di lokasi sebenarnya.</small>`)
  dialog.querySelector('#wapply').onclick=()=>{dialog.querySelectorAll('[data-opt]').forEach(e=>s[e.dataset.opt]=e.checked);dialog.close();load(m)}
  dialog.querySelector('#wreset').onclick=()=>{if(confirm('Ulangi latihan di lokasi ini dari awal?')){dialog.close();load(m,day,true)}}
 }
 function flip(){lens.reset();first=!first;if(!tour())pitch=first?.02:.19;dirty=true;display();saveNow()}
 on(root,'click',e=>{
  let a=e.target.closest('[data-w]')?.dataset.w
  if(!a)return
  if(a==='exit')return destroy()
  if(a==='go')action()
  if(a==='places')places()
  if(a==='view')flip()
  if(a==='align'){if(tour())return jump(q.n-1);if(m===0&&Math.hypot(q.x,q.z)<7.6){let angle=Math.atan2(q.z,q.x);q.x=Math.cos(angle)*8;q.z=Math.sin(angle)*8}align()}
  if(a==='help')help()
  if(a==='doa'){
   if(tour())return info()
   const ids=m===0?[7,8,9,10]:m===1?q.n?[12,13,11]:[11,12,13]:one?[16]:q.prayer?[17,16,19]:[16,17,19]
   pop('Doa dan dzikir',ids.map(i=>ref(i-1)).join(''));dialog.querySelector('details').open=true
  }
 })
 on(window,'keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Escape'){e.preventDefault();destroy();return}
  if(e.code==='KeyV'&&!e.repeat)flip()
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)action();return}
  if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){keys[e.code]=true;e.preventDefault()}
 })
 on(window,'keyup',e=>keys[e.code]=false)
 on(window,'blur',halt);on(window,'pagehide',halt);on(window,'resize',()=>dirty=true)
 on(document,'visibilitychange',()=>{if(document.hidden)halt()})
 on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId];auto=false})
 on(canvas,'pointermove',e=>{if(drag?.[4]===e.pointerId){yaw=drag[2]-(e.clientX-drag[0])*.006;pitch=clamp(drag[3]-(e.clientY-drag[1])*.005,-.85,1.23);dirty=true}})
 on(canvas,'lostpointercapture',()=>{drag=null;dirty=true})
 on(canvas,'wheel',e=>{e.preventDefault();dist=clamp(dist+e.deltaY*.005,1.4,7.6);dirty=true},{passive:false})
 function steer(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,len=Math.max(r.width*.33,Math.hypot(x,y));xJoy=x/len;yJoy=y/len;stick.firstElementChild.style.transform='translate('+xJoy*32+'px,'+yJoy*32+'px)'}
 on(stick,'pointerdown',e=>{stick.setPointerCapture(e.pointerId);joyId=e.pointerId;steer(e)})
 on(stick,'pointermove',e=>{if(e.pointerId===joyId)steer(e)})
 on(stick,'lostpointercapture',()=>{joyId=null;xJoy=yJoy=0;stick.firstElementChild.style.transform=''})
 try{load(initial);tick(performance.now())}catch(e){destroy();throw e}
}
