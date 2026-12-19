import {illuminate} from './light.js'
import * as T from './three.module.min.js'
// Same geometry and camera on both paths, including near plane clipping on CPU.
export function perspective(canvas,scene,camera,evening){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 let gpu
 if(gl)gpu=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
 const release=gpu&&illuminate(scene,gpu,evening)
 const ctx=gpu?null:canvas.getContext('2d')
 let depth,image,buf,w,h,reflect=false,shadow,mirror,mirDepth
 const m=new T.Matrix4(),vp=new T.Matrix4(),col=new T.Color(),palette=new WeakMap()
 function fill(ax,ay,az,bx,by,bz,cx,cy,cz,c){
  ax=(ax*az+1)*w*.5;ay=(1-ay*az)*h*.5
  bx=(bx*bz+1)*w*.5;by=(1-by*bz)*h*.5
  cx=(cx*cz+1)*w*.5;cy=(1-cy*cz)*h*.5
  let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
  if(l>r)return
  let u=Math.max(0,Math.ceil(Math.min(ay,by,cy))),v=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
  if(u>v)return
  bx-=ax;cx-=ax;by-=ay;cy-=ay;bz-=az;cz-=az
  let det=bx*cy-by*cx
  if(Math.abs(det)<1e-7)return
  let dx=cy/det,dy=-cx/det,ex=-by/det,ey=bx/det
  for(let y=u;y<=v;y++){
   let A=(l-ax)*dx+(y-ay)*dy,B=(l-ax)*ex+(y-ay)*ey,j=y*w+l
   for(let x=l;x<=r;x++,A+=dx,B+=ex,j++){
    if(A<-.00001||B<-.00001||A+B>1.00001)continue
    let z=az+A*bz+B*cz
    if(z>=depth[j]){depth[j]=z;buf[j]=c}
   }
  }
 }
 const a=new Float64Array(9),p=new Float64Array(15)
 function renderObject(o){
  if(!o.isMesh)return
  const e=m.multiplyMatrices(vp,o.matrixWorld).elements,geo=o.geometry,pos=geo.attributes.position.array
  if(!palette.has(geo)){
   let rgb=geo.attributes.color.array,colors=new Uint32Array(pos.length/9)
   for(let i=0;i<colors.length;i++){let v=col.fromArray(rgb,i*9).getHex();colors[i]=0xff000000|((v&255)<<16)|(v&65280)|(v>>16)}
   palette.set(geo,colors)
  }
  let colors=palette.get(geo),near=camera.near
  for(let i=0;i<pos.length;i+=9){
   if(reflect&&Math.max(pos[i+1],pos[i+4],pos[i+7])<.12)continue
   let mask=31,clipped=false
   for(let k=0;k<9;k+=3){
    let x=pos[i+k],y=pos[i+k+1],z=pos[i+k+2]
    let X=a[k]=e[0]*x+e[4]*y+e[8]*z+e[12],Y=a[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13],W=a[k+2]=e[3]*x+e[7]*y+e[11]*z+e[15]
    mask&=(X<-W?1:0)|(X>W?2:0)|(Y<-W?4:0)|(Y>W?8:0)|(W<near?16:0)
    if(W<near)clipped=true
   }
   if(mask)continue
   const c=colors[i/9]
   if(!clipped){fill(a[0],a[1],1/a[2],a[3],a[4],1/a[5],a[6],a[7],1/a[8],c);continue}
   let n=0
   for(let k=0,j=6;k<9;j=k,k+=3){
    let prev=a[j+2]>=near,cur=a[k+2]>=near
    if(prev!==cur){let f=(near-a[j+2])/(a[k+2]-a[j+2]);p[n++]=a[j]+(a[k]-a[j])*f;p[n++]=a[j+1]+(a[k+1]-a[j+1])*f;p[n++]=1/near}
    if(cur){p[n++]=a[k];p[n++]=a[k+1];p[n++]=1/a[k+2]}
   }
   for(let j=6;j<n;j+=3)fill(p[0],p[1],p[2],p[j-3],p[j-2],p[j-1],p[j],p[j+1],p[j+2],c)
  }
 }
 // Project static geometry onto the pavement once per location.
 function bake(){
  shadow=new Uint32Array(512*512);buf=shadow;depth=new Float32Array(512*512);w=h=512
  const k=evening?1.24:.56
  scene.children.forEach(o=>{
   if(!o.isMesh||!o.visible)return
   const pos=o.geometry.attributes.position.array,e=o.matrixWorld.elements
   const pt=i=>[(pos[i]*e[0]+pos[i+2]*e[8]-pos[i+1]*k)/32,-(pos[i]*e[2]+pos[i+2]*e[10]-pos[i+1]*k*.69)/32,1]
   for(let i=0;i<pos.length;i+=9){
    if(Math.max(pos[i+1],pos[i+4],pos[i+7])<.34)continue
    fill(...pt(i),...pt(i+3),...pt(i+6),255)
   }
  })
  for(let r of [1,512,1,512])for(let i=2*r;i<shadow.length-2*r;i++)shadow[i]=(shadow[i-r]+shadow[i]*2+shadow[i+r])/4
  w=h=0
 }
 function blend(a,b,t){
  let q=256-t
  return ((((a&0xff00ff)*q+(b&0xff00ff)*t)>>>8)&0xff00ff)|((((a&65280)*q+(b&65280)*t)>>>8)&65280)
 }
 function floorFX(moving){
  const main=buf,dist=depth,W=w,H=h
  w=Math.ceil(W/5);h=Math.ceil(H/5)
  if(!mirror||mirror.length!==w*h){mirror=new Uint32Array(w*h);mirDepth=new Float32Array(w*h)}
  buf=mirror;depth=mirDepth;buf.fill(0xfffaffff);depth.fill(0)
  reflect=true;vp.scale(new T.Vector3(1,-1,1));scene.traverseVisible(renderObject);reflect=false
  const mw=w,mh=h
  if(!moving)for(let step of [1,mw]){
   for(let i=step;i<mirror.length-step;i++){
    let l=mirror[i-step],v=mirror[i],r=mirror[i+step]
    mirror[i]=0xff000000|((((l&0xff00ff)+2*(v&0xff00ff)+(r&0xff00ff))>>>2)&0xff00ff)|((((l&65280)+2*(v&65280)+(r&65280))>>>2)&65280)
   }
  }
  buf=main;depth=dist;w=W;h=H
  let e=camera.matrixWorld.elements,F=camera.projectionMatrix.elements[5],p=camera.position
  for(let y=1;y<h;y++){
   let t=(1-2*y/h)/F,d=(e[9]-t*e[5])/p.y
   if(d<.022)continue
   const X=p.x+(e[4]*t-e[8])/d,Z=p.z+(e[6]*t-e[10])/d
   const sy=y*mh/h,iy=Math.floor(sy),row=iy*mw,next=Math.min(iy+1,mh-1)*mw,ty=(sy-iy)*256|0
   for(let x=0,j=y*w;x<w;x++,j++){
    if(Math.abs(depth[j]-d)>d*.003)continue
    let u=(2*x-w)/(h*F*d),xx=X+u*e[0],zz=Z+u*e[2]
    let shade=Math.max(Math.abs(xx),Math.abs(zz))<32?shadow[(256+xx*8|0)+512*(256+zz*8|0)]:0
    let sx=x*mw/w,ix=Math.floor(sx),end=Math.min(ix+1,mw-1),tx=(sx-ix)*256|0
    const c=main[j],v=blend(blend(mirror[row+ix],mirror[row+end],tx),blend(mirror[next+ix],mirror[next+end],tx),ty)
    let glint=scene.userData.dry?0:.17+Math.min(.14, .014/d)
    let k=(1-glint)*(1-.00085*shade)
    if(!moving)k-=.033*Math.pow(Math.abs(Math.sin(xx*4+zz*2+Math.sin(zz*4)+.1*Math.sin(xx*13))),14)
    main[j]=0xff000000|((c&255)*k+(v&255)*glint)|(((c>>>8&255)*k+(v>>>8&255)*glint)<<8)|(((c>>>16&255)*k+(v>>>16&255)*glint)<<16)
   }
  }
 }
 let motionWidth=800,samples=0,cost=0
 function draw(moving){
  const start=performance.now()
  const W=canvas.clientWidth,H=canvas.clientHeight
  if(!W||!H)return
  camera.aspect=W/H;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  let scale=gpu?Math.min(Math.max(1.25,devicePixelRatio),2,Math.sqrt(3200000/(W*H))):Math.min(2.25,(moving?motionWidth:2160)/Math.max(W,H),Math.sqrt(2450000/(W*H)))
  let width=Math.round(W*scale),height=Math.round(H*scale)
  if(gpu){if(width!==w||height!==h)gpu.setSize(w=width,h=height,false);release.render(camera,w,h);return}
  if(!shadow){scene.updateMatrixWorld();bake()}
  if(w!==width||h!==height){
   canvas.width=w=width;canvas.height=h=height
   depth=new Float32Array(w*h);image=ctx.createImageData(w,h);buf=new Uint32Array(image.data.buffer)
  }
  buf.fill(0);depth.fill(0);scene.updateMatrixWorld()
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  scene.traverseVisible(renderObject)
  floorFX(moving)
  // Software mode: subtle contact shading and atmospheric extinction.
  {
   for(let y=2;y<h-2;y++)for(let x=2,j=y*w+2;x<w-2;x++,j++){
    if(!depth[j])continue
    let c=buf[j],d=depth[j],fog=Math.min(.42,.00017/(d*d+.00026)),occ=0
    if(depth[j-2*w]>d*1.075)occ++
    if(depth[j-2]>d*1.075)occ++
    if(depth[j+2]>d*1.075)occ++
    let k=(1-fog)*(1-occ*.044)
    buf[j]=0xff000000|((c&255)*k+250*fog)|(((c>>>8&255)*k+233*fog)<<8)|(((c>>>16&255)*k+214*fog)<<16)
   }
  }
  ctx.putImageData(image,0,0)
  if(moving){
   cost+=performance.now()-start
   if(++samples===12){
    if(cost>456)motionWidth=Math.max(560,motionWidth-120)
    else if(cost<208)motionWidth=Math.min(1160,motionWidth+120)
    samples=cost=0
   }
  }
 }
 async function headset(points,index,done,switchPoint){
  const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']})
  const rig=new T.Group(),eye=new T.PerspectiveCamera(78,1,.05,190),bg=scene.background
  rig.add(eye);scene.add(rig)
  scene.background=new T.Color(evening?0x584461:0xbbdef2)
  const reset=()=>{
   switchPoint(index)
   let [,x,z,X,Z]=points[index]
   rig.position.set(x,0,z);rig.rotation.y=-Math.atan2(X-x,z-Z)
  }
  reset()
  gpu.xr.enabled=true;gpu.xr.setReferenceSpaceType('local-floor')
  session.addEventListener('select',()=>{index=(index+1)%points.length;reset()})
  session.addEventListener('end',()=>{
   gpu.setAnimationLoop(null);gpu.xr.enabled=false;scene.remove(rig);scene.background=bg;release.xr(false);done()
  },{once:true})
  try{
   await gpu.xr.setSession(session)
   release.xr(true)
   gpu.setAnimationLoop(()=>gpu.render(scene,eye))
  }catch(err){await session.end();throw err}
 }
 return {draw,headset,dispose(){release?.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});gpu?.dispose()},webgl:!!gpu}
}

// Keep input targets independent from rendered angles. Snap on teleport.
export function glide(reduce=false){
 let state
 return {
  reset(){state=null},
  step(yaw,pitch,zoom,dt){
   if(!state||reduce)return state={yaw,pitch,zoom,busy:false}
   const a=yaw-state.yaw,dx=Math.atan2(Math.sin(a),Math.cos(a)),dy=pitch-state.pitch,dz=zoom-state.zoom
   const left=Math.exp(-19*dt),busy=Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz)*.06)>.00045
   return state=busy?{yaw:yaw-dx*left,pitch:pitch-dy*left,zoom:zoom-dz*left,busy}:{yaw,pitch,zoom,busy}
  }
 }
}
export function focusMode(root){
 const btn=document.createElement('button')
 btn.className='wfocus'
 btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/><circle cx="12" cy="12" r="3"/></svg><span>Fokus</span>'
 function update(active){
  btn.setAttribute('aria-pressed',String(active))
  btn.setAttribute('aria-label',btn.title=active?'Tampilkan kontrol':'Mode fokus')
  btn.lastElementChild.textContent=active?'Kontrol':'Fokus'
 }
 update(false)
 btn.onclick=()=>update(root.classList.toggle('focused'))
 root.querySelector('.wgrow').after(btn)
}
