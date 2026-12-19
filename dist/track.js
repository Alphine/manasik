export const angle0=Math.atan2(3.25,3),tau=2*Math.PI
export function pass(m,x,z){
 if(m>=3)return clearCourt(m,x,z)
 if(m===0)return Math.max(Math.abs(x),Math.abs(z))<14.6&&!(Math.abs(x)<3.68&&Math.abs(z)<3.86)&&Math.hypot(x,z+3.1)>3.73&&Math.hypot(x-5.6,z+1)>1.14
 if(m===1)return Math.abs(x)<15.4&&Math.abs(z)<2.36
 return Math.abs(x)<14.6&&z>2.88&&z<9
}
export function track(m,q,x,z){
 let message=''
 if(m===0){
  const delta=Math.atan2(q.z*x-q.x*z,q.x*x+q.z*z)
  q.arc+=delta
  if(q.arc>=tau-1e-6){q.arc=Math.max(0,q.arc-tau);q.n++;message='Putaran '+q.n+' lengkap'}
  if(delta<-.0003)message='Balik arah agar Ka’bah di kiri'
 }else if(m===1&&((q.n%2===0&&x>=15)||(q.n%2===1&&x<=-15))){
  q.n++;message='Tiba di '+(q.n%2?'Marwa':'Shafa')
 }
 q.x=x;q.z=z
 return message
}
export function spawn(m,n,one=false){
 if(!m)return [8*Math.cos(angle0),8*Math.sin(angle0)]
 if(m===1)return [n%2?15:-15,0]
 return [one?0:(Math.min(2,Math.floor(n/7))-1)*10,4]
}

export function clearCourt(m,x,z){
 if(m===3)return pass(0,x,z)&&!(Math.abs(x)>12.6&&Math.abs(z)>12.6)
 if(Math.abs(x)>17.8)return false
 if(m===4)return z>-12.6&&z<19.7&&Math.hypot(Math.abs(x)-10,z-Math.round((z+5)/11)*11+5)>.91
 return z>-23&&z<17.3&&Math.hypot(x,z+12)>7.75&&!(Math.abs(z+3)<.7&&[8.5,11.5,14.5,17.5].some(X=>Math.abs(Math.abs(x)-X)<.57))
}
