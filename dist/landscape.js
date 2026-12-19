import {valley} from './pilgrimage.js'
import {court} from './courts.js'
import * as T from './three.module.min.js'
import {build} from './engine.js'
import {model} from './scenes.js'
const pi=Math.PI,iv=0xfff6e2,gold=0xd8a34c,gem=0x116956
function gallery(count,depth,level){
 const {box,quad,drum,mesh}=build(),step=4
 const z=-depth,h=level*4.25
 box(0,h,z-1,count*step+1,4.3,.26,level?0x576865:0x887866)
 for(let i=0;i<=count;i++){
  let x=(i-count/2)*step
  box(x,h,z,.52,2.56,.62,iv)
  box(x,h,z,.71,.46,.76,0xd0b99b)
  box(x,h+2.29,z,.83,.19,.86,gold)
  if(i===count)break
  for(let j=0;j<16;j++){
   let P=(k,y=0)=>[x+2-1.77*Math.cos(k*pi/16),h+2.46+1.49*Math.sin(k*pi/16)+y,z+.34+(y?.018:0)]
   let a=P(j),b=P(j+1)
   quad(a,b,[b[0],h+4.25,z+.34],[a[0],h+4.25,z+.34],iv,1)
   quad(P(j,.012),P(j+1,.012),P(j+1,.12),P(j,.12),gold,.95)
   quad(a,b,P(j+1,.012),P(j,.012),0x845333,.85)
   quad(a,b,[b[0],b[1],z-.37],[a[0],a[1],z-.37],0xbba584,.8)
  }
  box(x+2,h+3.15,z,.035,.85,.035,gold)
  drum(x+2,h+3.166,z,.19,.125,gold,8,.046)
  drum(x+2,h+2.73,z,.044,.12,gold,8,.165)
  drum(x+2,h+2.85,z,.14,.32,0xffda76,6,.17)
  if(level===1)for(let k=0;k<6;k++)box(x+k*.67,h+4.45,z,.36,.46,.57,iv)
 }
 box(0,h+4.15,z,count*4+.7,.27,1.2,iv)
 box(0,h+4.26,z,count*4+.7,.09,1.25,gold)
 return mesh()
}
function skyline(){
 const {box,drum,mesh,quad,tri}=build()
 for(let i=0;i<4;i++){
  let x=i%2?14:-14,z=i<2?14:-14
  drum(x,0,z,1.24,9,iv,12,.88)
  for(let y of [9,12,15]){
   drum(x,y,z,.82,.56,0xbda887,12,1.26)
   drum(x,y+.56,z,1.26,.27,gold,12)
   drum(x,y+.83,z,.73,2.17,iv,12,.67)
  }
  drum(x,18,z,.79,2.72,gem,12,.06)
  drum(x,20.72,z,.07,.75,gold,8)
 }
 const x=4,z=-29
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   let X=x+s*(7+i*4),H=16-i*2
   box(X,0,z,4,H,6,0xb9a389);box(X,0,z+3,3.2,H-.53,.15,0x65817f)
   for(let j=9;j<H;j++)box(X,j,z+3.1,3.4,.14,.1,0xe4d4bb)
   box(X,H,z,3.2,.77,5,iv)
  }
 }
 box(x,0,z,8,21,7,0xb79c7a);box(x,0,z+3.6,6,21,.22,0x475f62)
 for(let j=0;j<=6;j++)box(x+j-3,0,z+3.8,.09,21,.16,0xccbb9d)
 box(x,21,z,8.8,.8,8,iv);box(x,21.8,z,7,7,7,gem)
 let face=(a,r,Z=3.58)=>[x+Math.cos(a)*r,25.2+Math.sin(a)*r,z+Z]
 for(let i=0;i<48;i++){
  let a=i*pi/24,b=a+pi/24
  tri(face(0,0),face(a,3),face(b,3),iv,1)
  quad(face(a,3),face(b,3),face(b,3.24),face(a,3.24),gold,1)
  if(i%4===0)quad(face(a,2.5,3.62),face(a+.06,2.5,3.62),face(a+.06,2.9,3.62),face(a,2.9,3.62),gem,1)
 }
 for(let a of [.85,2.61])tri(face(a-1.57,.18,3.67),face(a+1.57,.18,3.67),face(a,2.44,3.67),gem,1)
 box(x,28.8,z,7.3,.5,7.3,gold);drum(x,29.3,z,4.9,4,gem,4,1,1,pi/4);drum(x,33.3,z,.59,4.1,gold,8,.15)
 for(let i=0;i<24;i++){
  const P=(k,r)=>[x+Math.cos(k*pi/16+.75*pi)*r,39+Math.sin(k*pi/16+.75*pi)*r,z]
  quad(P(i,1.55),P(i+1,1.55),P(i+1,1.13),P(i,1.13),gold,1)
 }
 return mesh()
}
function pilgrim(woman,main,tour){
 const group=new T.Group(),skin=0xb87b59,cloth=woman?0x283d47:0xfffcf3
 let {box,drum,mesh,quad}=build()
 drum(0,.24,0,.323,.81,cloth,12,.24,.8)
 drum(0,.97,0,.255,.39,cloth,10,.304,.66)
 drum(0,1.34,0,.3,.105,cloth,12,.16,.65)
 drum(0,1.38,0,.097,.18,skin,8)
 drum(0,1.475,0,.11,.1,skin,10,.173)
 drum(0,1.575,0,.173,.18,skin,10,.16)
 drum(0,1.755,0,.16,.07,skin,10,.092)
 drum(0,1.825,0,.092,.023,skin,10,.01)
 if(woman){
  drum(0,1.25,.045,.365,.46,0x334a57,12,.205,.87)
  drum(0,1.71,.045,.205,.16,0x334a57,12,.075)
 }else{
  drum(0,1.717,0,.183,.097,0x423735,18,.128)
  drum(0,1.814,0,.128,.043,0x423735,18,.026)
  drum(0,.93,0,.28,.085,0xe7dfcf,12,.277,.74)
 }
 if(main){
  quad([-.27,1.417,.199],[-.216,1.455,.199],[.235,1.01,.212],[.154,1.01,.212],gem,.95)
  box(.204,.78,.2,.28,.255,.105,gem);box(.204,.918,.256,.28,.023,.012,gold)
 }
 group.add(mesh())
 let limbs=[]
 for(let sign of [-1,1]){
  let arm=build(),leg=build()
  arm.drum(0,-.54,0,.062,.55,tour||woman||sign<0?cloth:skin,8,.097)
  arm.drum(0,-.67,-.015,.052,.14,skin,8,.062)
  leg.drum(0,-.48,0,.065,.49,woman?cloth:skin,8,.082)
  leg.box(0,-.53,-.055,.14,.065,.273,0x514739)
  leg.box(0,-.47,-.098,.137,.055,.083,0x775f4b)
  let A=arm.mesh(),L=leg.mesh()
  A.position.set(sign*.317,1.34,0);L.position.set(sign*.117,.54,0)
  group.add(A,L);limbs.push([sign,A,L])
 }
 const shadow=build();shadow.drum(-.07,.11,.035,.46,.002,0xb4a996,16,.46,.56)
 const shade=shadow.mesh();group.add(shade)
 return {group,pose(x,z,yaw,phase,weight){group.position.set(x,.035+Math.abs(Math.sin(phase))*.035*weight,z);group.rotation.y=-yaw;shade.position.y=-group.position.y;for(let [sign,A,L] of limbs){A.rotation.x=-sign*Math.sin(phase)*.35*weight-.13;L.rotation.x=sign*Math.sin(phase)*.57*weight}}}
}
export function landscape(mode,one,woman,stop=0){
 const tour=mode>=3;if(mode===3)mode=0
 const scene=new T.Scene(),main=pilgrim(woman,true,tour),people=[]
 scene.userData.dry=mode>=7
 scene.add(mode>=6?valley(mode,stop):mode>=4?court(mode):model(mode,one,false,true),main.group)
 if(mode===0){
  scene.add(skyline())
  for(let i=0;i<4;i++)for(let y=0;y<2;y++){let wall=gallery(8,16,y);wall.rotation.y=i*pi/2;scene.add(wall)}
 }else if(mode===1){
  for(let i of [-1,1]){let wall=gallery(10,4.45,0);wall.rotation.y=i>0?pi:0;scene.add(wall)}
  let B=build()
  B.box(0,6,0,45,.15,12,iv)
  for(let j=-18;j<=18;j+=3){B.box(j,5.33,0,.38,.67,10,iv);B.box(j,5.24,0,.26,.092,10,gold)}
  for(let j of [-1,1]){B.box(20*j,0,0,.7,6,10,0xd2bb99);B.box(0,4.36,j*4.52,45,1.65,.3,iv)}
  scene.add(B.mesh())
 }else if(mode===2){
  let B=build()
  for(let i=0;i<40;i++){
   let t=i*pi/20;B.drum(Math.cos(t)*43,-1,Math.sin(t)*43,10,10+7*Math.sin(t*7),i%2?0xba9980:0xb19280,7,1)
  }
  for(let j=-7;j<=7;j++)for(let s of [-1,1]){
   B.box(j*4,0,15*s,4,1.8,4,iv);B.drum(j*4,1.8,15*s,3,2.8,iv,4,.09,1,pi/4)
  }
  scene.add(B.mesh())
 }
 const guide=build(),green=0x098372,base=Math.atan2(3.25,3)
 if(!tour&&mode===0){
  guide.ring(0,.064,0,8.12,.18,green)
  guide.box(9.6*Math.cos(base),.08,9.6*Math.sin(base),9,.02,.12,gold,base)
  guide.box(13.66,2,15.51,1.2,1.6,.13,0x16d37c)
  for(let j=0;j<20;j++){
   let a=base-j*pi/10
   const pt=(r,v)=>[r*Math.cos(a)+v*Math.sin(a),.079,r*Math.sin(a)-v*Math.cos(a)]
   guide.tri(pt(7.63,-.26),pt(8.37,-.26),pt(8,.49),green,1)
  }
 }
 if(mode===2)for(let i=0;i<(one?1:3);i++)guide.ring(one?0:10*(i-1),.055,4,1.32,.1,green)
 const route=guide.mesh();scene.add(route)
 for(let j=0;j<(mode===0?15:6);j++){let p=pilgrim(j%4===2,false,tour);people.push(p);scene.add(p.group)}
 const pebble=build();pebble.drum(0,0,0,.075,.13,0x473729,8,.055)
 const ball=pebble.mesh();scene.add(ball);ball.visible=false
 function animate(t,show){
  people.forEach(({group,pose},i)=>{
   group.visible=show
   if(!show)return
   let a=i*2.4-t*(.105+.005*(i%4)),r=9.6+(i%3)*1.36
   if(mode===7)pose((i%2?1:-1)*1.5,((t+i*4)%24-10)*(i%2?1:-1),i%2?0:pi,t*4+i,1)
   if(mode>=4&&mode!==7)pose(((t*.86+i*6)%(mode===6?16:36)-(mode===6?8:18))*(i%2?1:-1),i%2?8:2,i%2?pi/2:-pi/2,t*4+i,1)
   if(mode===0)pose(r*Math.cos(a),r*Math.sin(a),a,t*5+i,1)
   if(mode===1)pose(((t*1.12+i*5)%30-15)*(i%2?1:-1),i%2?1.65:-1.65,i%2?pi/2:-pi/2,t*5+i,1)
   if(mode===2)pose(i*4.5-11,6.3,0,0,0)
  })
 }
 return {main,scene,route,animate,ball}
}
