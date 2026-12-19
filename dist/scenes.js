import {build} from './engine.js'
export function model(mode,one=false,ifrad=false,walk=false){
const B=build(),{box,drum,ring,tri,quad}=B,pi=Math.PI,tau=2*pi,iv=0xfff8e8,gold=0xe0ad54,brass=0xae7438,teal=0x087264,sea=0x27bb92,stone=0xd9c7aa,coal=0x202329,white=0xfffdfa
const disc=(x,z,r,s=1,y=.011,c=0xd8cfc2)=>drum(x,y,z,r,.001,c,48,r,s)
function arrow(x,z,a,size=.6){
 const P=(u,v)=>[x+size*(u*Math.cos(a)-v*Math.sin(a)),.083,z+size*(u*Math.sin(a)+v*Math.cos(a))]
 quad(P(-.65,-.9),P(.65,0),P(.13,0),P(-.97,-.54),teal,1)
 quad(P(-.65,.9),P(.65,0),P(.13,0),P(-.97,.54),teal,1)
}
function arcade(z,count,step,height=6.5,y=0){
 let start=-count*step/2
 box(0,y+height-.2,z,count*step+.5,.4,1.3,iv)
 box(0,y+height+.15,z,count*step+.6,.12,1.45,gold)
 for(let i=0;i<=count;i++){
  let x=start+step*i
  box(x,y,z,.54,height-1.55,.65,iv)
  box(x,y,z,.72,.7,.83,stone)
  box(x,y+height-2.02,z,.86,.22,.94,gold)
  box(x,y+height-1.8,z,.98,.28,.96,iv)
  if(i===count)break
  for(let j=0;j<10;j++){
   let p=(q,dy)=>[x+step/2-(step/2-.25)*Math.cos(q*pi/10),y+height-1.59+1.32*Math.sin(q*pi/10)+dy,z+.36]
   const a=p(j,0),b=p(j+1,0)
   quad(a,b,[b[0],y+height,b[2]],[a[0],y+height,a[2]],iv,.92)
   quad(a,b,p(j+1,.1),p(j,.1),gold,1)
   quad(a,b,[b[0],b[1],z-.32],[a[0],a[1],z-.32],stone,.77)
  }
  box(x+step/2,y+height-1.23,z,.05,1,.05,brass)
  drum(x+step/2,y+height-1.57,z,.18,.45,0xffd883,6)
 }
}
function tower(x,z){
 drum(x,0,z,1.1,8,iv,12,.78)
 for(let j=0;j<2;j++){let y=8+2.55*j;drum(x,y,z,.88,.42,stone,12,1.2);drum(x,y+.42,z,1.2,.22,gold,12);drum(x,y+.64,z,.73,2,iv,12,.63)}
 drum(x,13,z,.83,1.95,teal,12,.08);drum(x,14.9,z,.08,.79,gold,8)
}
function tent(x,z,r){
 box(x,0,z,r*2,1.8,r*2,iv)
 box(x,0,z+r+.01,.9,1.5,.05,teal)
 drum(x,1.8,z,r*1.55,r*1.35,iv,4,.08,1,pi/4)
 drum(x,1.77,z,r*1.56,.1,gold,4,r*1.56,1,pi/4)
 drum(x,1.8+r*1.35,z,.065,.52,brass,6)
}
box(0,-.6,0,138,.6,138,mode===3?0xf1dcb5:0xeee8dc)
for(let i=-28;i<=28;i+=2){
 box(i,.002,0,.024,.002,62,0xd6cebd)
 box(0,.002,i,62,.002,.024,0xd6cebd)
}
function kaaba(x,y,z,k){
 let black=0x1c2128
 function block(X,Y,Z,w,h,l,c){box(x+X*k,y+Y*k,z+Z*k,w*k,h*k,l*k,c)}
 block(0,0,0,6.4,.37,6.9,stone)
 block(0,.37,0,6,6.53,6.5,black)
 block(0,6.91,0,5.66,.03,6.16,0x484846)
 for(let [h,w,c] of [[.36,.12,0xa1a09b],[4.89,.07,brass],[5.09,.45,gold],[5.64,.07,gold],[6.75,.08,0x323638]])block(0,h,0,6.045,w,6.545,c)
 // Stylised embroidery. Small planar motifs keep the cloth silhouette clean.
 for(let axis of [0,1])for(let side of [-1,1]){
  const span=axis?6.5:6
  const point=(u,v,d=.035)=>[x+k*(axis?side*(3+d):u),y+k*v,z+k*(axis?u:side*(3.25+d))]
  const band=(v,h,c,d=.031)=>quad(point(-span/2,v,d),point(span/2,v,d),point(span/2,v+h,d),point(-span/2,v+h,d),c,1)
  band(5.135,.35,0x67482b);band(5.06,.035,0xffda86);band(5.55,.028,0xffdd96)
  band(.48,.05,0x45464a);band(6.69,.032,0x424049)
  for(let i=0;i<18;i++){
   let u=span*((i+.5)/18-.5),w=span/38
   const diamond=(v,r,h,d,c)=>quad(point(u-r,v,d),point(u,v+h,d),point(u+r,v,d),point(u,v-h,d),c,1)
   diamond(5.31,w,.162,.042,0xffda82)
   diamond(5.31,w*.68,.097,.051,0x95612e)
   diamond(5.31,w*.32,.065,.059,0xffe4a2)
   if(i%4===0 && !(axis&&side>0&&Math.abs(u-1.42)<1.04)){
    diamond(4.47,.192,.285,.038,gold)
    diamond(4.47,.14,.196,.05,black)
    diamond(4.47,.072,.104,.062,0xf1c578)
   }
   if(walk){
    let U=u-w
    quad(point(U,.55,.004),point(U+.024,.55,.004),point(U+.009,4.87,.004),point(U,4.87,.004),0x20222b,.76)
   }
  }
 }
 block(3.07,1.2,1.42,.11,3.75,1.86,brass)
 block(3.14,1.28,1.42,.05,3.55,1.73,black)
 block(3.19,1.32,1.42,.06,2.71,1.4,gold)
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
  block(3.23,1.43+i*.85,1.1+j*.65,.04,.72,.58,brass)
  block(3.26,1.5+i*.85,1.1+j*.65,.04,.56,.44,gold)
 }
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
  const ornament=(a,r)=>[x+3.292*k,y+k*(1.78+i*.85+Math.sin(a)*r),z+k*(1.1+j*.65+Math.cos(a)*r)]
  for(let n=0;n<16;n++)tri(ornament(0,0),ornament(n*pi/8,n%2?.105:.196),ornament((n+1)*pi/8,n%2?.196:.105),n%2?0xffdf8f:0xb47930,1)
 }
 block(3.22,4.32,1.42,.04,.25,1.45,gold)
 block(0,6.47,-3.7,.44,.25,1.3,gold)
 // Elliptical rim, angled across the corner.
 const rim=(a,r,d)=>[x+k*(3+d+.245*r*Math.cos(a)),y+k*(1.26+.415*r*Math.sin(a)),z+k*(3.25+d-.245*r*Math.cos(a))]
 for(let i=0;i<32;i++){
  const a=i*pi/16,b=(i+1)*pi/16
  for(const [u,v,D,E,c] of [[1,.92,-.012,.072,0x9d9da0],[.92,.72,.072,.106,0xede7da],[.72,.51,.106,.08,0xb7b7b5],[.51,.43,.08,.045,0x767471]]){
   quad(rim(a,u,D),rim(b,u,D),rim(b,v,E),rim(a,v,E),c,.84+.22*Math.cos(a-.7))
  }
  tri(rim(a,.43,.045),rim(b,.43,.045),rim(0,0,.039),coal,.7)
 }
}
if(mode===0){
 if(!walk){arcade(-14,18,3.8,5);arcade(-14,18,3.8,5,5.3)
 box(0,0,-15.7,74,11,.4,0x918675)
 tower(-13,-13);tower(13,-13)}
 for(let r=10;r<=24;r+=2)ring(0,.009,0,r,.045,0xc7bda6)
 disc(-.65,.4,5.85,.88);disc(-.35,.2,5,.94,.016,0xbeb5a6)
 quad([-3, .023,-3.25],[-7,.023,-.9],[-7,.023,5.6],[2.9,.023,3.25],0xb4ac9e,1)
 kaaba(0,.03,0,1)
 for(let j=0;j<26;j++){
  let a=pi+.24+(pi-.48)*(j+.5)/26
  box(3.14*Math.cos(a),.01,-3.1+3.14*Math.sin(a),.36,1,.42,iv,a+pi/2)
  box(3.14*Math.cos(a),1.01,-3.1+3.14*Math.sin(a),.36,.095,.46,stone,a+pi/2)
 }
 disc(5.5,-1,1.23,.72)
 for(let [y,r,h,c,t] of [[0,.79,.29,iv,.79],[.29,.79,.1,stone,.66],[.39,.66,.16,brass,.66],[.55,.66,.09,gold,.61],[.64,.58,1.22,0x615245,.58],[1.86,.61,.09,gold,.68],[1.95,.68,.09,brass,.68],[2.04,.68,.08,0xffcf71,.61]])drum(5.6,y,-1,r,h,c,8,t)
 for(let i=0;i<8;i++){
  const a=i*pi/4,b=a+pi/4
  const grille=(t,h)=>[5.6+.61*((1-t)*Math.cos(a)+t*Math.cos(b)),h,-1+.61*((1-t)*Math.sin(a)+t*Math.sin(b))]
  drum(...grille(0,.62),.044,1.26,gold,8)
  for(let j=0;j<5;j++){
   let h=.65+j*.24
   for(let sign of [1,-1]){
    let start=sign===1?0:1
    quad(grille(start,h),grille(start,h+.033),grille(1-start,h+.24),grille(1-start,h+.207),0xffcb68,.86)
   }
  }
 }
 for(let j=0;j<10;j++){
  let a=j*pi/20,b=a+pi/20
  drum(5.6,2.12+.49*Math.sin(a),-1,.61*Math.cos(a),.49*(Math.sin(b)-Math.sin(a)),gold,32,.61*Math.cos(b))
 }
 drum(5.6,2.6,-1,.062,.18,brass,12,.029)
 if(!walk){const start=Math.atan2(3.25,3)
 ring(0,.034,0,8.69,1.38,0xb6ded1);ring(0,.052,0,8.73,.058,teal);ring(0,.052,0,7.34,.058,teal)
 for(let j=0;j<16;j++){let a=start-j*tau/16;arrow(8*Math.cos(a),8*Math.sin(a),a-pi/2)}
 box(6.7*Math.cos(start),.085,6.7*Math.sin(start),4.4,.022,.12,brass,start)}
}
if(mode===1){
 if(!walk){arcade(-4.5,14,3.4);arcade(-10,16,3.4,8)
 box(0,0,-11,65,10,.2,0x9d917d)}
 for(let side of [-1,1]){
  box(0,.02,side*2.55,33,.02,.25,gold)
  box(0,.01,side*2.91,33,.04,.12,teal)
  for(let j=0;j<11;j++)box(-15+j*3,0,side*3.34,.2,1.15,.2,stone)
  box(0,1,side*3.34,30.25,.11,.12,gold)
  for(let j=0;j<22;j++){
   let t=j*2.4
   drum(side*(17.75+Math.cos(t)*1.48),0,Math.sin(t)*2,.87,.62+.64*(j%5),[0xaa8462,0xbb9573,0x956f53][j%3],6,.48)
  }
 }
 box(-5,.05,0,7,.025,4.9,0xace6c6)
 for(let x of [-8.5,-1.5]){
  for(let s of [-1,1])box(x,0,s*2.8,.19,4.15,.19,0x087956)
  box(x,4,0,.38,.28,5.85,0x14df86)
 }
 box(0,.081,0,30,.007,.11,teal)
 for(let i=-14;i<=14;i+=2)drum(i,.095,0,.16,.04,teal,12)
 for(let side of [-1,1])drum(side*15,.09,0,1,.12,teal)
}
if(mode===2){
 box(0,.009,0,54,.01,15,0xdfd7c8)
 for(let x=-24;x<=24;x+=6){box(x,0,-7,1.15,9,1.15,iv);box(x,6,-7,1.15,2,1.15,stone);box(x,8,-7,2.4,.7,2.4,stone)}
 box(0,8.6,-8,69,1,6,iv)
 for(let i=0;i<(one?1:3);i++){
  let x=one?0:(i-1)*10
  disc(x-.45,.35,4.78,.54,.024,0xc8c0b2)
  drum(x,0,0,4.42,.82,stone,56,4.55,.55)
  drum(x,.82,0,4.56,.15,iv,56,4.56,.55)
  disc(x,0,4.15,.52,.975,0x867c6c)
  for(let k=0;k<45;k++)drum(x+Math.sin(k*2.4)*3.25,.98,1+(k%4)*.15,.11,.1,stone,6)
  for(let k=0;k<9;k++){
   box(x,1+k*.46,0,5.5,.445,1.35,[0x998776,0xab9886,0x9e8e7c][k%3])
   for(let sign of [-1,1])drum(x+sign*2.75,1+k*.46,0,.674,.445,0xa18f7b,12)
  }
  box(x,5.14,0,5.6,.15,1.38,stone)
 }
}
if(mode===3){
 for(let i=-8;i<=8;i++)for(let j=0;j<3;j++)tent(i*4+j*1.4,-10-j*4,1.77)
 for(let x of [-11,-4,3,10])disc(x,0,3.05,.84,.018,0xc6af83)
 drum(-11,0,0,2.7,.53,iv,32,2.7,.74);box(-11,.54,0,4,3,.88,0x998675)
 if(!ifrad)tent(-4,0,1.87)
 for(let s of [-1,1]){
  ring(3+s*.68,.18,1.35,.68,.21,teal)
  box(3-s*.47,.12,-.45,.38,.15,4.9,0x7d8d96,s*.53)
 }
 drum(3,.28,.25,.21,.1,gold)
 kaaba(10,.04,0,.61)
}
return B.mesh()
}
