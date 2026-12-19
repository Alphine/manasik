import {build} from './engine.js'
export const tours=[
 ['Masjidil Haram','Makkah','Haram',[
 ['Pelataran Mataf',2,10,0,0,'Lihat Ka’bah dari pelataran dan menara jam di belakang serambi. Untuk menghitung putaran, pilih Tawaf di peta.'],
 ['Pintu Ka’bah',11,5,3,1.5,'Perhatikan pintu berwarna emas dan penanda Hajar Aswad di sudut Ka’bah.'],
 ['Hijr Ismail',1,-12,0,-3,'Dinding rendah berbentuk lengkung menandai Hijr. Jalur latihan tawaf melewati sisi luarnya.'],
 ['Serambi masjid',-11,7,-16,2,'Deretan lengkung dan pilar mengelilingi pelataran. Geser layar untuk melihat kembali ke arah Ka’bah.']]],
 ['Masjid Nabawi','Madinah','Nabawi',[
 ['Kubah Hijau',-1,10,0,-16,'Kubah hijau dan menara menjadi penanda visual di atas bangunan masjid.'],
 ['Payung pelataran',4,13,10,1,'Amati pola lipatan kain peneduh dan struktur penyangga dari bawah.'],
 ['Serambi',-4,-4,-9,-14,'Lihat susunan pilar dan lengkungan dengan dua warna batu.'],
 ['Menara',4,3,13,-16,'Lihat balkon bertingkat dan puncak menara. Geser vertikal untuk menengadah.']]],
 ['Masjid Al-Aqsa','Al-Quds','Al-Aqsa',[
 ['Kubah Batu',1,4,0,-12,'Qubbat as-Sakhrah atau Kubah Batu memiliki denah segi delapan dan kubah keemasan. Bangunan ini bagian dari kompleks Al-Aqsa.'],
 ['Jami’ Al-Qibli',0,0,0,21,'Ruang salat utama di sisi selatan kompleks ini ditandai kubah abu-abu.'],
 ['Gerbang lengkung',-9,7,-13,-3,'Perhatikan lengkungan batu di tepi pelataran dan Kubah Batu di belakangnya.'],
 ['Pelataran timur',14,1,2,-10,'Bandingkan bentuk sisi-sisi bangunan segi delapan dari sudut pelataran yang berbeda.']]]
]
const pi=Math.PI,iv=0xfff4dc,stone=0xcab18d,gold=0xe4ad48,dark=0x4f413a,green=0x087952
export function court(m){
 const B=build(),{box,drum,quad,tri,ring}=B
 function dome(x,y,z,r,h,c,n=56){
  const point=(j,k)=>{let a=j*2*pi/n,b=k*pi/32;return [x+r*Math.cos(a)*Math.cos(b),y+h*Math.sin(b),z+r*Math.sin(a)*Math.cos(b)]}
  for(let j=0;j<n;j++)for(let k=0;k<16;k++){
   let a=(j+.5)*2*pi/n,b=(k+.5)*pi/32,d=Math.max(0,Math.cos(a-.94)*Math.cos(b)*.85+.5*Math.sin(b))
   quad(point(j,k),point(j,k+1),point(j+1,k+1),point(j+1,k),c,.53+.55*d+.34*d**38+(j%2?.035:0))
  }
  drum(x,y+h,z,.09,.38*r,gold,10,.025)
  for(let k=0;k<3;k++)drum(x,y+h+r*(.02+k*.11),z,r*(.065-.013*k),r*.067,gold,12,.075)
 }
 function tower(x,z){
  drum(x,0,z,1.45,9,iv,8,1.16)
  for(let y of [9,13,17]){
   drum(x,y,z,1,.62,stone,16,1.37);drum(x,y+.62,z,1.39,.14,gold,24)
   drum(x,y+.76,z,1.32,.43,iv,24);drum(x,y+1.19,z,.87,2.81,iv,16,.72)
   for(let j=0;j<16;j++){
    let a=j*pi/8
    drum(x+1.26*Math.cos(a),y+1.14,z+1.26*Math.sin(a),.048,.48,iv,6)
   }
   drum(x,y+1.57,z,1.33,.08,gold,20)
   drum(x,y+3.3,z,.79,.2,green,16)
  }
  drum(x,21,z,.86,3,iv,16,.13);drum(x,24,z,.1,1.2,gold,10,.02)
 }
 function row(x,z,N,w,h,open=false,side=1){
  if(!open)box(x,0,z-side*1.35,N*w+.6,h+1.9,2.5,iv)
  for(let i=0;i<=N;i++){
   let X=x+(i-N/2)*w,r=w*.5-.23
   drum(X,0,z,.24,h,iv,12);box(X,0,z,.68,.52,.72,stone)
   box(X,h-.3,z,.73,.31,.7,gold)
   if(i===N)break
   if(!open){
    box(X+w/2,0,z-side*.08,2*r,h,.17,dark)
    box(X+w/2,0,z,1.5,h-.18,.08,0x835331)
    box(X+w/2,0,z,.05,h-.18,.11,gold)
    for(let sign of [-1,1])for(let k=0;k<3;k++){
     box(X+w/2+sign*.366,.2+k*.99,z+side*.06,.54,.84,.025,0xc38f4c)
     box(X+w/2+sign*.366,.24+k*.99,z+side*.08,.47,.76,.022,0x704223)
     box(X+w/2+sign*.366,.56+k*.99,z+side*.098,.1,.1,.02,gold)
    }
   }
   const P=(k,v=0,u=.36)=>[X+w/2-(r+v)*Math.cos(k*pi/20),h+(r+v)*Math.sin(k*pi/20),z+u*side]
   for(let k=0;k<20;k++){
    let a=P(k),b=P(k+1)
    quad(a,b,P(k+1,.31),P(k,.31),k%2&&m===4?0x635548:iv,1)
    quad(a,b,P(k+1,0,-.36),P(k,0,-.36),stone,.79)
    if(open)quad(P(k,.31),P(k+1,.31),[b[0]+.31*Math.cos((k+1)*pi/20)*(-1),h+w/2+.08,z+.36],[a[0]-.31*Math.cos(k*pi/20),h+w/2+.08,z+.36],iv,1)
    if(!open)tri([X+w/2,h,z],P(k,0,.01),P(k+1,0,.01),dark,.78)
   }
  }
  box(x,h+w/2+.06,z,N*w+.68,.34,.9,iv)
  box(x,h+w/2+.39,z,N*w+.84,.11,1.02,stone)
 }
 box(0,-.25,0,90,.25,90,m===4?0xf4e8d8:0xe6cfaa)
 for(let j=-30;j<=30;j+=2){
  box(j,.002,0,.018,.002,64,stone);box(0,.002,j,64,.002,.018,stone)
 }
 for(let s of [-1,1]){
  box(s*23,0,0,1,3.8,66,stone)
  for(let j=-6;j<=6;j++){box(s*22.45,0,j*4,.55,4.2,.8,iv);box(s*22.4,4.19,j*4,.69,.3,.95,stone)}
  for(let x of [5,15])box(s*x,.006,0,.14,.005,57,0x997e60)
 }
 if(m===4){
  box(0,0,-19,46,6,9,iv)
  row(0,-14,14,3.1,3.5)
  for(let s of [-1,1]){
   tower(13*s,-16);tower(21*s,17)
   for(let i=1;i<4;i++)dome(i*3.3*s,6,-16,1.53,1.41,iv,20)
  }
  drum(0,6,-18,4.3,1.1,iv,16);drum(0,7.1,-18,4.12,.3,green,48)
  dome(0,7.4,-18,4.05,5.1,green,80)
  for(let j=0;j<48;j++){let a=j*pi/24;drum(4.16*Math.cos(a),6.1,-18+4.16*Math.sin(a),.11,.87,stone,6)}
  row(0,21,14,3.1,3.6,false,-1)
  for(let x of [-10,10])for(let z of [-5,6,17]){
   drum(x,0,z,.37,5.9,iv,16,.27)
   for(let y of [.12,1.1,4.53,4.84,5.32])drum(x,y,z,.44,.14,gold,16)
   box(x,0,z,1,1,1,stone);box(x,4.62,z,1.05,.76,1.05,0x495c59)
   box(x,4.7,z,1.08,.54,1.08,0xffdf8a)
   const pt=(j,r)=>{let a=j*pi/32,D=5.36/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))
    return [x+Math.cos(a)*r*D,5.4+2.36*Math.sqrt(r)+.23*Math.sin(j*pi/4)**2*r,z+Math.sin(a)*r*D]}
   for(let j=0;j<64;j++)for(let k=0;k<6;k++){
    const a=k/6,b=(k+1)/6
    quad(pt(j,a),pt(j,b),pt(j+1,b),pt(j+1,a),k===5?0xe7ce96:iv,.74+.18*Math.sin(j*.785)+.09*b)
    if(j%4===0){let p=pt(j,a),q=pt(j,b);quad(p,q,[q[0],q[1]-.09,q[2]],[p[0],p[1]-.09,p[2]],0x766354,1)}
   }
   drum(x,5.5,z,.15,3.8,gold,12,.06)
   ring(x,.016,z,1.7,.1,0x8f6744,1,0,2*pi,12)
  }
 }else{
  const Z=-12
  box(0,0,-27,46,4,1,stone)
  for(let [y,r,h,c] of [[0,7.6,.25,iv],[.25,7.26,3,iv],[3.25,7.27,2.27,0x137595],[5.52,7.34,.15,gold],[5.67,7.26,.43,0x174877],[6.1,7.35,.17,iv],[6.27,4.6,1.83,0x145481],[8.1,4.68,.29,gold]])drum(0,y,Z,r,h,c,y>6.2?48:8,r,1,pi/8)
  for(let j=0;j<8;j++){
   let a=j*pi/4,co=Math.cos(a),si=Math.sin(a)
   const tile=(u,y,d,w,h,c)=>box(co*u-si*d,y,Z+si*u+co*d,w,h,.07,c,a)
   for(let k=-3;k<=3;k++){
    let u=k*.765
    tile(u,3.43,6.75,.52,1.53,0x123558)
    tile(u,3.57,6.8,.36,1.25,0x49a2ab)
    for(let h of [3.37,4.94,5.2])tile(u,h,6.81,.47,.074,gold)
    tile(u+.33,.26,6.73,.065,2.98,stone)
    tile(u+.33,3.25,6.78,.078,2.25,iv)
    tile(u,5.75,6.77,.28,.18,0x7fcaca)
   }
   if(!(j%2)){tile(0,.25,6.84,1.82,2.95,dark);tile(0,3.02,6.89,2.08,.17,gold)}
  }
  for(let j=0;j<32;j++){
   let a=j*pi/16
   box(Math.sin(a)*4.61,6.61,Z-Math.cos(a)*4.61,.32,1.1,.07,0x163956,a)
   box(Math.sin(a)*4.66,6.81,Z-Math.cos(a)*4.66,.17,.76,.06,0x51a0a5,a)
  }
  dome(0,8.38,Z,4.58,4.76,0xf2ac37,96)
  box(0,0,23,31,5.9,8,0xd3bb95);row(0,18.75,7,4,3.66,false,-1)
  drum(0,5.9,22,4.3,1.63,stone,24)
  dome(0,7.53,22,4.16,3.71,0x67717a)
  for(let s of [-1,1]){
   row(s*13,-3,3,3,3.24,true)
   for(let z of [-17,-8,5,11,16]){
    let x=19*s
    drum(x,0,z,.3,2.3,0x735338,9,.18)
    for(let k=0;k<5;k++)drum(x+Math.cos(k*4),1.87+k*.45,z+Math.sin(k*4),1.44,1.89,k%2?0x527654:0x658051,10,.63)
   }
  }
 }
 return B.mesh()
}
