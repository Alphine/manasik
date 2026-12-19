import {view} from './engine.js'
import {model} from './scenes.js'
const pi=Math.PI
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
export function createVisit(mode,one,ifrad,failed){
 const el=document.createElement('section')
 el.className='visit'
 el.innerHTML='<div class="world"><canvas aria-label="Model tiga dimensi"></canvas><div class="pins"></div><div class="player"></div><div class="hud"></div></div><div class="cam"><button data-c="home" aria-label="Kembali ke sudut awal">Perspektif</button><button data-c="top">Dari atas</button><button data-c="near" aria-label="Perbesar">＋</button><button data-c="far" aria-label="Perkecil">−</button><button data-c="speed">1×</button><button data-c="pause" hidden>Jeda</button></div><small class="caption">Geser untuk memutar · Model edukasi, tidak berskala</small>'
 const $=q=>el.querySelector(q),world=$('.world'),canvas=$('canvas'),pin=$('.pins'),marker=$('.player'),hud=$('.hud'),pause=$('[data-c=pause]')
 if(mode===3)$('[data-c=speed]').hidden=true
 if(mode===0)hud.classList.add('corner')
 const vr=view(canvas,model(mode,one,ifrad),mode)
 const az0=[.54,.17,.14,.26][mode],el0=[.62,.55,.45,.62][mode]
 let drawn=false,az=az0,elev=el0,zoom=1,start,dirty=0,frame=0,st={},t=0,speed=1,paused=false,busy=false,last,cb,stop=false,act=0
 const names=one?['Aqabah']:['Sughra','Wustha','Kubra']
 const startAngle=Math.atan2(3.25,3)
 document.addEventListener('visibilitychange',visible);function visible(){if(document.hidden&&busy&&!paused)pause.click()}
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 const labelData=[
 [['Hajar Aswad',3,1,3.25],['Hijr Isma’il',0,1,-6.3],['Maqam Ibrahim',5.6,2,-1],['Rukun Yamani',-3,1,3.25]],
 [['Shafa',-15,2,0],['Marwa',15,2,0],['Zona hijau',-5,0,5]],
 names.map((name,i)=>[name,one?0:(i-1)*10,6.4,0]),
 [['Aqabah',-11,4,0],...ifrad?[]:[['Hadyu',-4,5,0]],['Rambut',3,2,0],['Ifadhah',10,5.3,0]]
 ][mode]
 const tags=labelData.map((row,i)=>{let tag=document.createElement('span');tag.textContent=row[0];pin.append(tag);return tag})
 function place(){
  if(!world.clientWidth)return
  let w=world.clientWidth,h=world.clientHeight
  labelData.forEach(([name,x,y,z],i)=>{
   let [u,v]=vr.project(x,y,z),tag=tags[i]
   if(mode===3)tag.textContent=(st.ranks?.[i]??i+1)+' · '+name
   tag.hidden=u<0||u>w||v<0||v>h
   if(mode===0){
    let [cx,cy]=vr.project(0,0,0),dx=u-cx,dy=v-cy
    if(i===1&&elev<.87){tag.hidden=true;return}
    let len=Math.max(.1,Math.hypot(dx,dy))
    let [px,py]=vr.project(0,0,0),[ex,ey]=vr.project(10,0,0)
    let ext=Math.hypot(ex-px,ey-py)
    u=cx+(dx/len)*(Math.min(w/2-20,ext+39))
    v=cy+(dy/len)*Math.min(h*.38,ext*Math.sin(elev)+23)
    const [mx,my]=vr.project(8*Math.cos(startAngle),0,8*Math.sin(startAngle))
    if(i===0&&Math.abs(u-mx)<65&&Math.abs(v-my)<26){u=mx+(mx<w/2?75:-75);v=my-4}
   }
   tag.style.left=clamp(u,tag.offsetWidth/2+4,w-tag.offsetWidth/2-4)+'px'
   tag.style.top=clamp(v,17,h-16)+'px'
   tag.className=(mode===2&&i===Math.floor((st.n-(st.prayer||st.end?1:0))/7)||mode===1&&i===st.n%2||mode===3&&st.pick===i)?'current':''
  })
  move()
 }
 function move(){
  let x=0,y=.3,z=0,message=''
  marker.hidden=mode===3||mode===2&&!busy
  if(mode===0){
   let a=startAngle-t*2*pi;x=8*Math.cos(a);z=8*Math.sin(a)
   message=st.end?'Tujuh putaran lengkap':t>.76?'Rukun Yamani menuju Hajar Aswad':t>0?'Ka’bah di sisi kiri':'Mulai sejajar Hajar Aswad'
  }
  if(mode===1){
   let f=st.n%2?1-t:t
   x=-15+30*f
   message=st.end?'Selesai di Marwa':x>=-8.5&&x<=-1.5?(st.w?'Tetap berjalan':'Berlari kecil bila mampu'):st.started?(st.n%2?'Marwa → Shafa':'Shafa → Marwa'):'Pilih titik awal sa’i'
  }
  if(mode===2){
   x=one?0:(act-1)*10;z=7-5.6*t;y=1.45-.42*t+10.4*t*(1-t)
   message=st.end?'Lontaran lengkap':st.prayer?'Berhenti untuk berdoa':!st.after&&!one?'Tunggu hingga sesudah zawal':'Takbir tiap lemparan'
  }
  if(mode===3)message='Nomor mengikuti susunan kartu Anda'
  if(!marker.hidden){
   const [u,v]=vr.project(x,y,z)
   marker.style.opacity=mode===0&&Math.sin(az)*x+Math.cos(az)*z< -5&&elev<.9?'.52':'1'
   marker.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%)'
   marker.className='player'+(mode===2?' pebble':'')
  }
  if(hud.textContent!==message)hud.textContent=message
 }
 function paint(fast=false){if(stop||!world.clientWidth)return;vr.paint(az,elev,zoom,fast);drawn=true;place()}
 function schedule(){if(!dirty)dirty=requestAnimationFrame(()=>{dirty=0;paint(!!start)})}
 const resize=new ResizeObserver(schedule);resize.observe(world)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!stop)failed()})
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,az,elev]}
 canvas.onpointermove=e=>{if(!start)return;az=start[2]-(e.clientX-start[0])*.008;elev=clamp(start[3]+(e.clientY-start[1])*.006,.31,1.568);schedule()}
 canvas.onpointerup=canvas.onpointercancel=()=>{start=null;schedule()}
 function tick(now){
  if(!busy||paused||stop)return
  let dt=Math.max(0,now-last);last=now
  let dur=mode===2?790:mode===1?4300:st.raml?4600:6000
  let multiplier=mode===1&&!st.w&&((st.n%2?1-t:t)>.217&&(st.n%2?1-t:t)<.45)?1.65:1
  t=reduce?1:Math.min(1,t+dt*speed*multiplier/dur)
  move()
  if(t>=1){busy=false;pause.hidden=true;t=0;el.classList.remove('playing');cb();return}
  frame=requestAnimationFrame(tick)
 }
 function cancel(){cancelAnimationFrame(frame);busy=false;t=0;paused=false;pause.hidden=true;el.classList.remove('playing')}
 el.onclick=e=>{
  let a=e.target.dataset.c;if(!a)return
  if(a==='pause'){paused=!paused;pause.textContent=paused?'Lanjut':'Jeda';if(!paused){last=performance.now();frame=requestAnimationFrame(tick)}else cancelAnimationFrame(frame);return}
  if(a==='speed'){speed=speed===1?2:speed===2?.5:1;e.target.textContent=speed+'×';return}
  if(a==='home'){az=az0;elev=el0;zoom=1}
  if(a==='top'){az=0;elev=1.568;zoom=.9}
  if(a==='near'||a==='far')zoom=clamp(zoom*(a==='near'?1.18:1/1.18),.65,2.2)
  schedule()
 }
 return {el,pause(){if(busy&&!paused)pause.click()},key:[mode,one,ifrad].join(),get busy(){return busy},
 update(state){st=state;act=Math.floor(st.n/7);if(drawn)place();else schedule()},
 play(i,done){if(busy)return;
   if(mode===0&&elev<.91){elev=1.08;zoom=Math.min(zoom,1);schedule()}
   if(mode===1&&zoom>1){zoom=1;schedule()}
   cb=done;act=i;busy=true;paused=false;last=performance.now();t=0;pause.hidden=false;pause.textContent='Jeda';el.classList.add('playing');frame=requestAnimationFrame(tick)},
 cancel,dispose(){stop=true;document.removeEventListener('visibilitychange',visible);cancel();cancelAnimationFrame(dirty);resize.disconnect();vr.dispose();el.remove()}}
}
