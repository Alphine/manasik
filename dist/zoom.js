// Penampil foto biasa untuk Real View: zoom mengikuti kursor, geser dibatasi tepi foto.
const style=`.rvzoom{position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:zoom-in;outline:none;user-select:none}
.rvzoom:focus-visible{box-shadow:inset 0 0 0 3px #f6cf86}.rvzoom.big{cursor:grab}.rvzoom.drag{cursor:grabbing}
.rvzoom img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;pointer-events:none}
.rvzoom.ease img{transition:transform .2s ease-out}
.rvzoom div{position:absolute;right:14px;bottom:14px;display:flex;flex-direction:column;gap:6px}
.rvzoom button{width:44px;height:44px;min-height:0;padding:0;display:grid;place-items:center;font:700 20px/1 system-ui,sans-serif;color:#fff;background:#092827e8;border:1px solid #ffffff55;border-radius:12px;box-shadow:none}
.rvzoom button:hover{background:#20665c;color:#fff}.rvzoom button:disabled{opacity:.45}
@media(prefers-reduced-motion:reduce){.rvzoom.ease img{transition:none}}`
export function bounds(W,H,w,h,k,x,y){
 const axis=(V,n,p)=>n*k<=V?(V-n*k)/2:Math.min(0,Math.max(V-n*k,p))
 return [axis(W,w,x),axis(H,h,y)]
}
export function photoZoom(stage,f,message){
 const root=document.createElement('section'),sheet=document.createElement('style'),img=new Image(),tools=document.createElement('div')
 root.className='rvzoom';root.tabIndex=0;root.setAttribute('aria-label',f.title+'. Gunakan tombol plus, minus dan panah untuk memperbesar dan menggeser.')
 sheet.textContent=style;img.alt=f.title;img.draggable=false
 const button=(t,label,run)=>{const el=document.createElement('button');el.textContent=t;el.title=label;el.setAttribute('aria-label',label);el.onclick=run;tools.append(el);return el}
 let k=0,x=0,y=0,fit=1,moved=0,gap=0,last=0,tap=[0,0]
 const points=new Map(),size=()=>[root.clientWidth,root.clientHeight],top=()=>Math.max(fit*8,1.5)
 const paint=()=>{
  [x,y]=bounds(...size(),f.w,f.h,k,x,y)
  img.style.transform='translate('+x+'px,'+y+'px) scale('+k+')'
  root.classList.toggle('big',k>fit*1.01);minus.disabled=whole.disabled=k<=fit*1.01;plus.disabled=k>=top()*.99
 }
 const zoom=(next,cx,cy,ease)=>{
  next=Math.min(top(),Math.max(fit,next));x=cx-(cx-x)*next/k;y=cy-(cy-y)*next/k;k=next
  root.classList.toggle('ease',!!ease);paint()
 }
 const step=n=>zoom(k*n,root.clientWidth/2,root.clientHeight/2,true)
 const toggle=(cx,cy)=>k>fit*1.01?zoom(fit,cx,cy,true):zoom(fit*2.5,cx,cy,true)
 const plus=button('+','Perbesar',()=>step(1.6)),minus=button('−','Perkecil',()=>step(1/1.6)),whole=button('⤢','Tampilkan seluruh foto',()=>step(0))
 const resize=()=>{
  const [W,H]=size();if(!W||!H)return
  const whole=k<=fit*1.01,old=fit,[cx,cy]=[(W/2-x)/k,(H/2-y)/k]
  fit=Math.min(W/f.w,H/f.h);root.classList.remove('ease')
  if(!k||whole)k=fit
  else{k=Math.min(top(),Math.max(fit,k*fit/old));x=W/2-cx*k;y=H/2-cy*k}
  paint()
 }
 const at=e=>{const r=root.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 root.addEventListener('wheel',e=>{e.preventDefault();const d=Math.max(-100,Math.min(100,e.deltaY*(e.deltaMode?30:1)));zoom(k*Math.exp(-d*.0025),...at(e))},{passive:false})
 root.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||e.button)return
  root.setPointerCapture(e.pointerId);points.set(e.pointerId,at(e));gap=0
  if(points.size===1)moved=0
  root.classList.remove('ease');root.classList.add('drag')
 })
 root.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return
  const was=points.get(e.pointerId),now=at(e);points.set(e.pointerId,now)
  if(points.size===1){x+=now[0]-was[0];y+=now[1]-was[1];moved+=Math.hypot(now[0]-was[0],now[1]-was[1]);paint();return}
  const [a,b]=[...points.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=99
  if(gap)zoom(k*d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2)
  gap=d
 })
 const up=e=>{
  if(!points.delete(e.pointerId))return
  gap=0;if(points.size)return
  root.classList.remove('drag')
  if(e.type!=='pointerup'||moved>6)return
  const p=at(e),near=Math.hypot(p[0]-tap[0],p[1]-tap[1])<30
  if(e.timeStamp-last<350&&near){last=0;toggle(...p)}else{last=e.timeStamp;tap=p}
 }
 root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up)
 root.addEventListener('keydown',e=>{
  const move={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key]
  if(move){x+=move[0];y+=move[1];root.classList.add('ease');paint()}
  else if(e.key==='+'||e.key==='=')step(1.6)
  else if(e.key==='-')step(1/1.6)
  else if(e.key==='0')step(0)
  else return
  e.preventDefault()
 })
 img.style.width=f.w+'px';img.style.height=f.h+'px'
 img.onload=()=>{if(root.isConnected)message('')}
 img.onerror=()=>{if(root.isConnected)message('Foto tidak dapat dimuat. Periksa koneksi dan coba lagi.')}
 img.src=f.file;root.append(sheet,img,tools);stage.replaceChildren(root);resize()
 if(window.ResizeObserver){const o=new ResizeObserver(()=>root.isConnected?resize():o.disconnect());o.observe(root)}
}
