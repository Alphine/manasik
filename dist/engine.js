// Three.js orthographic scene. Pre-lit geometry keeps both render paths consistent.
import * as T from './three.module.min.js'
export function build(){
 const verts=[],colors=[],V=T.Vector3,L=new V(.3,.84,-.45).normalize(),cache=new Map()
 const color=c=>{if(!cache.has(c))cache.set(c,new T.Color(c));return cache.get(c)}
 let a=new V(),b=new V(),d=new V()
 function tri(p,q,r,c,light){
  a.fromArray(p);b.fromArray(q).sub(a);d.fromArray(r).sub(a)
  let N=b.cross(d).normalize()
  if(N.y<-.01)N.negate()
  let k=light??(.63+.43*Math.max(0,N.dot(L))+.08*N.y)
  let col=color(c)
  verts.push(...p,...q,...r)
  for(let j=0;j<3;j++)colors.push(Math.min(1,col.r*k),Math.min(1,col.g*k),Math.min(1,col.b*k))
 }
 function quad(p,q,r,t,c,k){tri(p,q,r,c,k);tri(p,r,t,c,k)}
 function box(x,y,z,w,h,l,c,rot=0){
  let co=Math.cos(rot),si=Math.sin(rot),p=(u,v,H)=>[x+co*u-si*v,y+H,z+si*u+co*v],u=w/2,v=l/2
  let pts=[[-u,-v],[u,-v],[u,v],[-u,v]].map(([u,v])=>[p(u,v,0),p(u,v,h)])
  for(let i=0;i<4;i++){let [a,b]=pts[i],[d,e]=pts[(i+1)%4];quad(a,b,e,d,c)}
  quad(...pts.map(p=>p[1]),c,1.08)
 }
 function drum(x,y,z,r,h,c,n=24,top=r,s=1,rot=0){
  const at=(i,R,H)=>[x+R*Math.cos(rot+i*2*Math.PI/n),y+H,z+R*s*Math.sin(rot+i*2*Math.PI/n)]
  for(let i=0;i<n;i++){
   const A=at(i,r,0),B=at(i,top,h),C=at(i+1,top,h),D=at(i+1,r,0)
   quad(A,B,C,D,c);if(top)tri([x,y+h,z],B,C,c,1.04)
  }
 }
 function ring(x,y,z,r,width,c,s=1,from=0,to=2*Math.PI,n=96){
  const p=(a,r)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r*s]
  for(let i=0;i<n;i++){let a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;quad(p(a,r),p(b,r),p(b,r-width),p(a,r-width),c,1)}
 }
 function mesh(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 return {box,drum,ring,quad,tri,mesh}
}
// Rasterize the same orthographic triangle buffer on devices without WebGL.
// Keep the last frame while only the route marker is moving.
function software(canvas,mesh){
 let ctx=canvas.getContext('2d',{alpha:false}),pos=mesh.geometry.attributes.position.array,rgb=mesh.geometry.attributes.color.array
 let palette=new Uint32Array(pos.length/9),col=new T.Color()
 for(let i=0;i<palette.length;i++){
  let v=col.fromArray(rgb,i*9).getHex()
  palette[i]=0xff000000|((v&255)<<16)|(v&65280)|(v>>16)
 }
 let zbuf,img,pixels
 return (camera,w,h)=>{
  if(!img||w!==img.width||h!==img.height){
   canvas.width=w;canvas.height=h;img=ctx.createImageData(w,h);pixels=new Uint32Array(img.data.buffer);zbuf=new Float32Array(w*h)
  }
  zbuf.fill(2);pixels.fill(0xffebf4fa)
  const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements
  let ax,ay,az,bx,by,bz,cx,cy,cz
  for(let i=0;i<pos.length;i+=9){
   for(let j=i;j<i+9;j+=3){
    let x=pos[j],y=pos[j+1],z=pos[j+2]
    ax=bx;ay=by;az=bz;bx=cx;by=cy;bz=cz
    cx=(m[0]*x+m[4]*y+m[8]*z+m[12]+1)*w*.5
    cy=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*h*.5
    cz=m[2]*x+m[6]*y+m[10]*z+m[14]
   }
   let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
   if(l>r)continue
   let u=Math.max(0,Math.ceil(Math.min(ay,by,cy))),v=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
   if(u>v)continue
   bx-=ax;cx-=ax;by-=ay;cy-=ay;bz-=az;cz-=az
   let det=bx*cy-by*cx
   if(Math.abs(det)<.00001)continue
   let dx=cy/det,dy=-cx/det,ex=-by/det,ey=bx/det,C=palette[i/9]
   for(let py=u;py<=v;py++){
    let A=(l-ax)*dx+(py-ay)*dy,B=(l-ax)*ex+(py-ay)*ey,j=py*w+l
    for(let px=l;px<=r;px++,A+=dx,B+=ex,j++){
     if(A<-.00001||B<-.00001||A+B>1.00001)continue
     let z=az+A*bz+B*cz
     if(z<=zbuf[j]){pixels[j]=C;zbuf[j]=z}
    }
   }
  }
  ctx.putImageData(img,0,0)
 }
}
export function view(canvas,mesh,m,small){
 let renderer,draw,scene=new T.Scene(),cam=new T.OrthographicCamera(-20,20,10,-10,.1,300),point=new T.Vector3()
 scene.background=new T.Color(0xfaf4eb);scene.add(mesh)
 let gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
 if(gl)try{renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})}catch{}
 if(!renderer)draw=software(canvas,mesh)
 let W,H
 function paint(az,el,zoom,fast=false){
  W=canvas.clientWidth;H=canvas.clientHeight
  if(!W||!H)return
  const aspect=W/H,wide=m===1?40:m===2?32:m===3?34:26
  const size=Math.max([20,17,17,19][m],wide/aspect)/zoom
  cam.left=-size*aspect/2;cam.right=-cam.left;cam.top=size/2;cam.bottom=-cam.top
  const center=[2.1,1.2,1.5,1.6][m]
  cam.position.set(80*Math.cos(el)*Math.sin(az),center+80*Math.sin(el),80*Math.cos(el)*Math.cos(az))
  cam.lookAt(0,center,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const scale=renderer?Math.min(devicePixelRatio,2):fast?.68:Math.min(2,1600/W)
  let w=Math.round(W*scale),h=Math.round(H*scale)
  if(renderer){if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);renderer.render(scene,cam)}
  else draw(cam,w,h)
 }
 function project(x,y,z){point.set(x,y,z).project(cam);return [(point.x+1)*W/2,(1-point.y)*H/2]}
 return {paint,project,dispose(){renderer?.dispose();mesh.geometry.dispose();mesh.material.dispose()},gpu:!!renderer}
}
