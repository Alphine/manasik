import {districts} from './osm.js'
import {itinerary,geoPoint} from './pilgrimage.js'
export function atlas(canvas,id,n,zoom=1,tilt=false){
 const stop=itinerary[id],ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const [lat,lon,r,features]=districts[stop[2]], [x,z]=geoPoint(stop,n)
 const scale=zoom*W/(r*2),sx=q=>W/2+(q-x)*scale,sy=q=>H/2+(q-z)*scale*(tilt?.64:1)
 ctx.fillStyle='#e8e6d6';ctx.fillRect(0,0,W,H)
 function path(a,h=0){
  ctx.beginPath()
  for(let i=1;i<a.length;i+=2)ctx.lineTo(sx(a[i]),sy(a[i+1])-h)
 }
 ctx.lineJoin='round';ctx.lineCap='round'
 for(let i of [-2,-1,0,-3]){
  ctx.lineWidth=Math.max(i===0?1:2,(i===-2?9:i===-1?5:2)*scale)
  ctx.strokeStyle=i===-3?'#8c6063':i===0?'#b6b79e':i===-2?'#fffdf4':'#fff'
  ctx.setLineDash(i===-3?[9,4]:[])
  for(let a of features)if(a[0]===i){path(a);ctx.stroke()}
 }
 ctx.setLineDash([])
 for(let a of features)if(a[0]>0){
  let h=tilt?a[0]*scale*.75:0
  path(a,h);ctx.fillStyle='#c4beac';ctx.fill()
  if(tilt)for(let i=1;i<a.length-2;i+=2){
   let l=sx(a[i]),t=sy(a[i+1]),b=sx(a[i+2]),c=sy(a[i+3])
   if(b>l)continue
   ctx.beginPath();ctx.moveTo(l,t);ctx.lineTo(b,c);ctx.lineTo(b,c-h);ctx.lineTo(l,t-h);ctx.fillStyle=c>t?'#817c70':'#a39e8b';ctx.fill()
  }
  path(a,h);ctx.fillStyle=tilt?'#f3eddf':'#d4cfbd';ctx.fill();ctx.strokeStyle='#b6b09b';ctx.lineWidth=1;ctx.stroke()
 }
 const pins=[]
 for(let [j,p] of stop[4].entries()){
  let [u,v]=geoPoint(stop,j),a=sx(u),b=sy(v)
  if(j===n||Math.hypot(a-W/2,b-H/2)<28||pins.some(k=>Math.hypot(a-k[0],b-k[1])<28))continue
  pins.push([a,b,j]);ctx.fillStyle='#116859';ctx.beginPath();ctx.arc(a,b,16,0,7);ctx.fill()
  ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 19px system-ui';ctx.fillText(j+1,a,b+6)
 }
 ctx.beginPath();ctx.arc(W/2,H/2,17,0,7);ctx.fillStyle='#c35a24';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke()
 ctx.fillStyle='#103f39';ctx.textAlign='left';ctx.font='bold 19px system-ui';ctx.fillText('↑ U',18,30)
 const len=[500,250,100,50,20,10,5].find(v=>v*scale<W*.25)||1
 ctx.fillRect(20,H-20,len*scale,4);ctx.fillText(len+' m',20,H-27)
 return pins
}
