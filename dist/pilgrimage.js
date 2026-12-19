import {build} from './engine.js'
import {pass} from './track.js'
import {tours} from './courts.js'
import {districts} from './osm.js'
// [title, x, z, lookX, lookZ, note, latitude, longitude]. Coordinates mark landmarks, not camera locations.
const P=(s,i,lat,lon)=>[...tours[s][3][i],lat,lon]
export const itinerary=[
 ['Miqat','Dzul Hulaifah','miqat',6,[
 ['Masjid Miqat',0,11,0,-14,'Contoh miqat bagi rombongan dari Madinah. Titik miqat mengikuti rute kedatangan.',24.413985,39.542748],
 ['Halaman miqat',-6,3,9,-14,'Pelataran ini menggambarkan tempat persiapan sebelum meneruskan perjalanan.',24.413985,39.542748]]],
 ['Masjidil Haram','Makkah','haram',3,[P(0,0,21.42252,39.82618),P(0,1,21.42252,39.82618),['Maqam Ibrahim',9,0,5.6,-1,'Lihat penanda berwarna keemasan di dekat Ka’bah.',21.422578,39.826306],P(0,2,21.42252,39.82618),P(0,3,21.42252,39.82618)]],
 ['Sa’i','Shafa dan Marwa','haram',1,[['Shafa',-15,0,15,0,'Pandang sepanjang koridor ke arah Marwa.',21.4218,39.827431],['Marwa',15,0,-15,0,'Dari ujung ini, lihat kembali ke arah Shafa.',21.425175,39.827128]]],
 ['Mina','Perkemahan','mina',7,[['Kawasan tenda',0,13,0,-20,'Amati barisan tenda putih di lembah dan jalan di antaranya.',21.415356,39.892506],['Lorong tenda',-12,0,13,0,'Persimpangan ini membantu mengenali susunan blok tenda. Nomor dan jalur kamp asli dapat berbeda.',21.415356,39.892506]]],
 ['Arafah','Padang Arafah','araf',8,[['Jabal Rahmah',0,10,0,-16,'Bukit ini menjadi salah satu penanda kawasan Arafah. Model ini tidak menandai batas wukuf.',21.3548,39.984102],['Masjid Namirah',-10,-2,-10,-19,'Lihat fasad masjid dari pelataran. Untuk batas wukuf ikuti penanda resmi di lapangan.',21.353188,39.965845]]],
 ['Muzdalifah','Mabit','muz2',9,[['Area mabit',0,11,0,-18,'Amati area terbuka di antara perbukitan dan masjid.',21.386346,39.915147],['Al-Masy’ar Al-Haram',-5,-2,0,-16,'Masjid Al-Masy’ar Al-Haram menjadi penanda kawasan di peta.',21.386301,39.912425]]],
 ['Jamarat','Mina','jam',2,[['Jumrah Sughra',-10,7,-10,0,'Titik pertama pada latihan tiga jumrah.',21.419908,39.874179],['Jumrah Wustha',0,7,0,0,'Titik tengah pada latihan tiga jumrah.',21.42074,39.873],['Jumrah Aqabah',10,7,10,0,'Pilih latihan Jumrah untuk mencoba lontaran dan hitungan sesuai hari.',21.421649,39.870942]]],
 ['Masjid Nabawi','Madinah','nabawi',4,[P(1,0,24.467565,39.611448),...[1,2,3].map(i=>P(1,i,24.468954,39.611154))]],
 ['Masjid Al-Aqsa','Al-Quds','aqsa',5,[P(2,0,31.778044,35.235303),P(2,1,31.776066,35.23578),P(2,2,31.777,35.2353),P(2,3,31.778044,35.235303)]]
]
export function accessible(m,x,z){
 if(m<6)return pass(m,x,z)
 if(Math.abs(x)>14||z< -11||z>15)return false
 if(m===7)return Math.abs(x)<2.4||Math.abs(z)<2.1
 if(m===6)return Math.abs(x)<8
 return true
}
export function valley(mode,point){
 const B=build(),{box,drum,quad,ring}=B,pi=Math.PI,sand=0xe4ceac,iv=0xfff5dc,brass=0xcaa261
 const mz=mode===9,mi=mode===6
 box(0,-.5,0,180,.5,180,mi?0xeee3cf:mz?0xb9aaa0:sand)
 for(let i=0;i<54;i++){
  const a=2*pi*i/54,r=46+6*Math.sin(i*4),h=8+(Math.sin(i*9)+1)*5
  drum(r*Math.cos(a),-.4,r*Math.sin(a),11,h,i%2?0xa27c69:0x987664,7,3.5,1,a)
 }
 function palm(x,z){
  drum(x,0,z,.18,4,0x947353,9,.13)
  for(let j=0;j<12;j++){
   let a=j*2.4,P=(r,d,h)=>[x+r*Math.cos(a)+d*Math.sin(a),h,z+r*Math.sin(a)-d*Math.cos(a)]
   quad(P(0,0,4),P(1,.28,4.8),P(2.3,0,3.7+j%3*.44),P(1,-.28,4.8),j%2?0x51734a:0x819757)
  }
 }
 function mosque(x,z,n){
  box(x,0,z,n*3,5.7,7,iv)
  for(let j=0;j<n;j++){
   let X=x+3*(j-(n-1)/2)
   box(X,0,z+3.51,2.25,3.1,.08,0x514540)
   for(let k=0;k<16;k++){
    const pt=(i,r)=>[X+r*Math.cos(i*pi/16),3.1+r*Math.sin(i*pi/16),z+3.58]
    B.tri(pt(0,0),pt(k,1.125),pt(k+1,1.125),0x514540,1)
    quad(pt(k,1.125),pt(k+1,1.125),pt(k+1,1.29),pt(k,1.29),brass,1)
   }
   box(X,0,z+3.6,1.53,2.91,.08,0x855330);box(X,0,z+3.68,.045,2.9,.04,brass)
   if(mi||j===Math.floor(n/2)){
    for(let k=0;k<10;k++)drum(X,5.7+k*.15,z,1.48*Math.cos(k*pi/20),.15,iv,24,1.48*Math.cos((k+1)*pi/20))
    drum(X,7.2,z,.04,.45,brass,6)
   }
  }
  for(let s of [-1,1]){
   let X=x+s*n*1.5
   drum(X,0,z,1.08,12,iv,12,.7)
   for(let y of [6,9,11]){drum(X,y,z,1.21,.35,brass,16);drum(X,y+.35,z,1.14,.39,iv,16)}
   drum(X,12,z,.74,3,mi?0x669689:iv,16,.06)
  }
  box(x,5,z+3.55,n*3,.14,.22,brass)
 }
 if(mode===7){
  box(0,.01,0,5,.02,72,0x918c82);box(0,.01,0,70,.02,4,0x918c82)
  for(let s of [-1,1])for(let t of [-1,1])for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   let x=s*(5.2+i*5.2),z=t*(4.85+j*5.2)
   box(x,0,z,4.88,2.3,4.86,iv)
   drum(x,2.3,z,3.52,2.35,iv,4,.16,1,pi/4);drum(x,4.65,z,.06,.39,brass,6)
   if(!i){box(x-s*2.45,0,z,.06,1.97,1.38,0x877663);box(x-s*2.5,1.97,z,.09,.29,1.54,0x19695e)}
   if(!j)box(x,0,z-t*2.45,1.3,1.91,.06,0x827965)
  }
 }else if(mode===8&&!point){
  for(let i=0;i<195;i++){
   let a=i*2.4,r=13*Math.sqrt(i/195)
   drum(Math.cos(a)*r,0,-24+Math.sin(a)*r,2.2,10-r*.67+Math.cos(i),[0xb59071,0xab876d,0xbda487,0xa2836a][i%4],7,1.08,1,a)
  }
  box(0,10,-24,1.17,3.3,1.17,iv);box(0,13.3,-24,1.32,.21,1.32,iv)
 }else mosque(mode===8?-10:0,-19,mode===8?11:7)
 if(mi||mode===8)for(let s of [-1,1])for(let j=-2;j<5;j++){palm(s*(mi?10:17),j*6);if(mi)box(s*8.5,.04,j*6,.26,.08,6,brass)}
 if(mi)for(let j=-12;j<=18;j+=2){box(0,.01,j,16,.01,.025,brass);box(j,.01,0,.026,.01,40,brass)}
 if(mz)for(let i=0;i<240;i++){let x=24*Math.sin(i*41),z=20*Math.cos(i*31);drum(x,.01,z,.055+i%4*.015,.056,0x827365,6,.035)}
 if(!mi)for(let s of [-1,1])for(let j=-2;j<=3;j++){
  let x=s*(mode===7?2.2:15),z=j*8
  drum(x,0,z,.065,5.8,0x66706f,8);box(x,5.8,z,.84,.2,.37,0xffecae)
 }
 return B.mesh()
}
export function geoPoint(stop,point){
 const [lat,lon]=districts[stop[2]],p=stop[4][point]
 return [(p[7]-lon)*111320*Math.cos(lat*Math.PI/180),(lat-p[6])*111320]
}
