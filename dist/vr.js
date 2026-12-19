import * as T from './three.module.min.js'
import {landscape} from './landscape.js'
import {perspective,glide,focusMode} from './perspective.js'
import {itinerary,accessible,valley} from './pilgrimage.js'
import {atlas} from './atlas.js'
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
export function visit360({s,save,modal,close,initial=1,point=0,real}){
 const root=document.createElement('section'),dialog=document.querySelector('dialog')
 root.className='explorer visit360';root.setAttribute('aria-label','Tur 360°')
 root.innerHTML=`<div class="sky"></div><canvas class="land" aria-label="Pemandangan 360°"></canvas>
 <div class="wtop"><button data-v="exit" aria-label="Keluar dari tur">← <span>Keluar</span></button><button data-v="places" class="vplace">Lokasi</button><div class="wgrow"></div><button data-v="sensor">Sensor</button><button data-v="opts" aria-label="Opsi tampilan">☰</button></div>
 <div class="wgoal"><div class="wsub"></div><strong></strong><div class="wbar"><i></i></div><small>Geser untuk menoleh ke segala arah</small></div>
 <button class="vmap" data-v="map" aria-label="Buka peta kawasan"><canvas width="360" height="240"></canvas><span>Peta kawasan</span></button>
 <a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>
 <div class="wtoast" role="status"></div>
 <div class="wfoot"><div class="stick" aria-label="Joystick"><i></i></div><div class="wkeys">WASD · Berjalan　 ↑ ↓ ← → · Menoleh</div>
 <div class="wactions"><div><button data-v="info">Info</button><button data-v="spin">Putar 360°</button></div><button data-v="next" class="wgo">Berikutnya →</button></div></div>`
 const lens=glide(matchMedia('(prefers-reduced-motion: reduce)').matches)
 focusMode(root)
 document.body.append(root);document.body.classList.add('walking')
 const ac=new AbortController(),on=(el,k,f,opts={})=>el.addEventListener(k,f,{...opts,signal:ac.signal}),$=q=>root.querySelector(q),canvas=$('.land'),stick=$('.stick'),camera=new T.PerspectiveCamera(79,1,.065,190)
 let id=0,n=0,stop,p,m,x,z,yaw,pitch,sim,vr,frame,tm,gyro=false,base=null,goal=null,waiting,spin=0,drag,joy,dx=0,dz=0,keys={},t=0,last=0,dirty=true,fast=false,alive=true,immersive=false,fov=78
 function toast(v){clearTimeout(tm);$('.wtoast').textContent=v;tm=setTimeout(()=>$('.wtoast').textContent='',3200)}
 function pause(){keys={};dx=dz=spin=0;drag=joy=null;base=goal=null;stick.firstElementChild.style.transform='';$('[data-v=spin]').textContent='Putar 360°';dirty=true}
 function load(i,j=0){
  pause();lens.reset();id=i;n=j;stop=itinerary[id];m=stop[3];p=stop[4][j]
  x=p[1];z=p[2];yaw=Math.atan2(p[3]-x,z-p[4]);pitch=m===1||m===2?0:m===3&&j===0?-.21:m===5&&j===0?-.27:-.14
  vr?.dispose();sim=landscape(m,false,s.gender==='Wanita',j)
  sim.main.group.visible=sim.route.visible=false
  vr=perspective(canvas,sim.scene,camera,m===9||!!s.nightWalk)
  root.classList.toggle('evening',m===9||!!s.nightWalk);root.classList.toggle('moonlight',m===9)
  $('.vplace').textContent=stop[0]+' ⌄';$('.wsub').textContent='360°  ·  '+stop[1].toUpperCase()+'  ·  '+(n+1)+'/'+stop[4].length
  $('.wgoal strong').textContent=p[0];$('.wbar i').style.width=(n+1)*100/stop[4].length+'%'
  $('[data-v=next]').textContent=n+1<stop[4].length?'Titik berikutnya →':id===8?'Pilih lokasi':id===6?'Kembali ke Makkah':'Ke '+itinerary[id+1][0]+' →'
  atlas($('.vmap canvas'),id,n,1.45)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.animate([{opacity:.4},{opacity:1}],{duration:280})
 }
 function popup(title,html){pause();modal(title,html)}
 function choose(){
  const list=(a,b)=>itinerary.slice(a,b).map(([title,desc,,,pts],k)=>'<button class="vchoice '+(a+k===id?'vcurrent':'')+'" data-place="'+(a+k)+'"><span>'+title+'<small>'+desc+' · '+pts.length+' titik</small></span> →</button>').join('')
  popup('Pilih kunjungan','<div class="vlist"><b>Lokasi haji · Miqat contoh dari Madinah</b>'+list(0,7)+'<b>Tur masjid terpisah</b>'+list(7,9)+'</div><small>Ilustrasi untuk belajar. Lokasi kunjungan tidak menunjukkan urutan wajib atau rute petugas.</small>')
  dialog.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{dialog.close();load(+b.dataset.place)})
 }
 function details(map){
  let zoom=1,tilt=false,pins
  popup(map?'Peta · '+stop[0]:p[0],(map?'<canvas class="geoMap" width="840" height="490"></canvas><div class="row between"><button id="out" aria-label="Perkecil">−</button><button id="angle">Bangunan 3D</button><button id="in" aria-label="Perbesar">+</button></div><small>Penanda oranye menunjukkan acuan lokasi. Tinggi bangunan sebagian perkiraan. Area kosong di tepi peta berada di luar cakupan data.</small>':'<p>'+p[5]+'</p>')+
   '<div class="vcoords"><b>'+p[0]+'</b><br>'+p[6].toFixed(5)+'°, '+p[7].toFixed(5)+'° · <a href="https://www.openstreetmap.org/?mlat='+p[6]+'&mlon='+p[7]+'#map=18/'+p[6]+'/'+p[7]+'" target="_blank" rel="noopener">Buka OSM ↗</a></div><div class="vlist">'+stop[4].map(([title],i)=>'<button class="vchoice '+(n===i?'vcurrent':'')+'" data-point="'+i+'">'+(i+1)+' · '+title+' <span>→</span></button>').join('')+'</div><small>Model 3D ilustratif. Penanda mengacu pada objek atau kawasan, bukan GPS pengunjung. Peta untuk orientasi belajar, bukan navigasi lapangan. <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a></small>')
  function jump(i){dialog.close();load(id,i)}
  dialog.querySelectorAll('[data-point]').forEach(b=>b.onclick=()=>jump(+b.dataset.point))
  if(!map)return
  const el=dialog.querySelector('canvas'),redraw=()=>{pins=atlas(el,id,n,zoom,tilt)}
  redraw();el.onclick=e=>{let r=el.getBoundingClientRect(),pin=pins.find(([a,b])=>Math.hypot(a-e.offsetX*el.width/r.width,b-e.offsetY*el.height/r.height)<26);if(pin)jump(pin[2])}
  dialog.querySelector('#in').onclick=()=>{zoom=Math.min(16,zoom*2);redraw()}
  dialog.querySelector('#out').onclick=()=>{zoom=Math.max(.5,zoom/2);redraw()}
  dialog.querySelector('#angle').onclick=e=>{tilt=!tilt;e.target.textContent=tilt?'Peta datar':'Bangunan 3D';redraw()}
 }
 function sensorOff(){gyro=false;base=goal=null;clearTimeout(waiting);$('[data-v=sensor]').textContent='Sensor'}
 async function sensor(){
  if(gyro){sensorOff();return}
  const D=window.DeviceOrientationEvent
  try{
   if(!D||!isSecureContext)throw Error()
   if(D.requestPermission&&await D.requestPermission()!=='granted')throw Error()
   if(!alive)return
   pause();gyro=true;$('[data-v=sensor]').textContent='Sensor ✓'
   waiting=setTimeout(()=>{if(!base){sensorOff();toast('Sensor tidak tersedia. Geser layar untuk menoleh.')}},3000)
  }catch{toast('Gunakan geser layar. Sensor memerlukan izin dan HTTPS.')}
 }
 on(window,'deviceorientation',e=>{
  if(!gyro||dialog.open||drag||immersive||[e.alpha,e.beta,e.gamma].some(a=>!Number.isFinite(a)))return
  const forward=new T.Vector3()
  const rad=Math.PI/180
  forward.set(0,-1,0).applyEuler(new T.Euler(e.beta*rad,e.alpha*rad,-e.gamma*rad,'YXZ'))
  const a=Math.atan2(forward.x,-forward.z),b=-Math.asin(clamp(forward.y,-1,1))
  if(!base)base=[a,b,yaw,pitch]
  goal=[base[2]+a-base[0],clamp(base[3]+b-base[1],-1.48,1.48)]
 })
 function opts(){
  popup('Tampilan 360°','<p>Seret layar atau gunakan tombol panah untuk menoleh. Berjalan dengan joystick atau WASD. Sensor ponsel bersifat opsional.</p><div class="vlist"><button id="realphotos">Real View · Foto lokasi ini</button><button id="recenter">Atur ulang pandangan</button><button id="wide">Layar penuh</button><button id="people">'+(s.quiet?'Tampilkan':'Sembunyikan')+' jamaah</button><button id="xr">Headset VR · WebXR</button></div><small>Tanpa headset semua titik dapat dijelajahi. Di headset gunakan tombol pilih untuk berganti titik pandang dalam satu lokasi. Gunakan menu perangkat untuk keluar.</small>')
  const bind=(k,f)=>dialog.querySelector('#'+k).onclick=()=>{dialog.close();f()}
  bind('realphotos',()=>{destroy();real(id,n)})
  bind('recenter',()=>{fov=78;load(id,n)})
  bind('wide',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Layar penuh tidak didukung browser ini.')}})
  bind('people',()=>{s.quiet=!s.quiet;save();dirty=true})
  bind('xr',async()=>{
   if(!vr.webgl||!navigator.xr)return toast('Headset tidak terdeteksi. Tur layar tetap aktif.')
   sensorOff();immersive=true
   const model=sim.scene.children[0],original=model.geometry
   let alternate
   function flipPoint(j){
    if(m!==8)return
    if(j!==n&&!alternate){
     const mesh=valley(m,j);alternate=mesh.geometry;alternate.computeVertexNormals();mesh.material.dispose()
    }
    model.geometry=j===n?original:alternate
   }
   const resume=()=>{model.geometry=original;alternate?.dispose();immersive=false;dirty=true}
   try{await vr.headset(stop[4],n,resume,flipPoint)}catch{resume();toast('WebXR tidak tersedia. Gunakan tur layar.')}
  })
 }
 function destroy(){alive=false;pause();sensorOff();clearTimeout(tm);cancelAnimationFrame(frame);ac.abort();vr?.dispose();root.remove();document.body.classList.remove('walking');if(document.fullscreenElement&&!wasFull)document.exitFullscreen().catch(()=>{});close()}
 const wasFull=!!document.fullscreenElement
 on(root,'click',e=>{
  let a=e.target.closest('[data-v]')?.dataset.v
  if(!a||immersive)return
  if(a==='exit')return destroy()
  if(a==='sensor')sensor()
  if(a==='info'||a==='map')details(a==='map')
  if(a==='places')choose()
  if(a==='opts')opts()
  if(a==='spin'){sensorOff();spin=spin?0:Math.PI*2;e.target.textContent=spin?'Berhenti':'Putar 360°'}
  if(a==='next'){if(n+1<stop[4].length)load(id,n+1);else if(id===8)choose();else load(id===6?1:id+1)}
 })
 on(canvas,'pointerdown',e=>{base=goal=null;spin=0;$('[data-v=spin]').textContent='Putar 360°';canvas.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,yaw,pitch]})
 on(canvas,'pointermove',e=>{if(drag?.[0]===e.pointerId){yaw=drag[3]-(e.clientX-drag[1])*.005;pitch=clamp(drag[4]-(e.clientY-drag[2])*.005,-1.52,1.52);dirty=true}})
 on(canvas,'lostpointercapture',()=>{drag=null;dirty=true})
 on(canvas,'wheel',e=>{e.preventDefault();fov=clamp(fov+e.deltaY*.04,43,99);dirty=true},{passive:false})
 function steer(e){let r=stick.getBoundingClientRect(),u=e.clientX-r.x-r.width/2,v=e.clientY-r.y-r.height/2,l=Math.max(r.width*.32,Math.hypot(u,v));dx=u/l;dz=v/l;stick.firstElementChild.style.transform='translate('+dx*31+'px,'+dz*31+'px)'}
 on(stick,'pointerdown',e=>{stick.setPointerCapture(e.pointerId);joy=e.pointerId;steer(e)})
 on(stick,'pointermove',e=>{if(joy===e.pointerId)steer(e)})
 on(stick,'lostpointercapture',()=>{dx=dz=0;joy=null;stick.firstElementChild.style.transform=''})
 on(window,'keydown',e=>{if(dialog.open||immersive||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Escape')return destroy()
  if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){keys[e.code]=1;e.preventDefault()}
 })
 on(window,'keyup',e=>delete keys[e.code]);on(window,'blur',pause);on(window,'resize',()=>dirty=true)
 function tick(now){
  frame=requestAnimationFrame(tick)
  let dt=Math.min(.09,(now-last)/1000);last=now
  if(dialog.open||document.hidden||immersive)return
  const k=a=>keys[a]||0,F=k('KeyW')-k('KeyS')-dz,R=k('KeyD')-k('KeyA')+dx,L=Math.max(1,Math.hypot(F,R)),step=dt*2.8/L
  const u=x+step*(Math.sin(yaw)*F+Math.cos(yaw)*R),v=z+step*(-Math.cos(yaw)*F+Math.sin(yaw)*R)
  if(accessible(m,u,z))x=u
  if(accessible(m,x,v))z=v
  if(goal){let a=goal[0]-yaw,b=goal[1]-pitch,h=1-Math.exp(-dt*13);yaw+=Math.atan2(Math.sin(a),Math.cos(a))*h;pitch+=b*h}
  if(spin){let a=Math.min(spin,dt*.42*Math.min(1,Math.sqrt(.04+4*Math.min(spin,2*Math.PI-spin))));yaw+=a;spin-=a;if(!spin)$('[data-v=spin]').textContent='Putar 360°'}
  yaw+=(k('ArrowRight')-k('ArrowLeft'))*dt*1.5;pitch=clamp(pitch+(k('ArrowDown')-k('ArrowUp'))*dt*1.2,-1.52,1.52)
  const view=lens.step(yaw,pitch,fov,dt)
  const moving=!!(view.busy||goal||spin||F||R||Object.keys(keys).length||vr.webgl&&!s.quiet&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  if(!dirty&&!moving&&!fast)return
  dirty=false;fast=moving;t+=dt;sim.animate(t,!s.quiet)
  camera.position.set(x,1.63,z);camera.rotation.set(-view.pitch,-view.yaw,0,'YXZ');camera.fov=view.zoom+(canvas.clientWidth<canvas.clientHeight?13:0);vr.draw(moving)
 }
 try{load(initial,point);tick(performance.now())}catch(err){destroy();throw err}
}
