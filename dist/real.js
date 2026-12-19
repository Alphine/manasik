import {photos} from './photos.js'
import {photoZoom} from './zoom.js'
import {clientToken} from './mapillary-config.js'
import {itinerary} from './pilgrimage.js'
import {atlas} from './atlas.js'
let sessionToken=''
export function photoProvider(M,f,point){
 const location={lat:point[6],lng:point[7]},id=f.id
 const item={id,geometry:location,computed_geometry:location,sequence:{id:'gallery-'+id},
  camera_type:f.sphere?'spherical':'perspective',camera_parameters:f.sphere?[]:[.76,0,0],
  compass_angle:0,computed_compass_angle:0,altitude:0,computed_altitude:0,exif_orientation:1,
  height:f.h,width:f.w,creator:{id:'local',username:f.author},captured_at:Date.parse(f.date)||0,
  cluster:{id:null,url:null},owner:{id:null},mesh:{id:null,url:null},thumb:{id,url:f.file}}
 return new class extends M.DataProviderBase{
  constructor(){super(new M.S2GeometryProvider())}
  async getImages(ids){return ids.filter(k=>k===id).map(node_id=>({node_id,node:{...item}}))}
  getSpatialImages(ids){return this.getImages(ids)}
  async getCoreImages(cell_id){return {cell_id,images:cell_id===this.geometry.lngLatToCellId(location)?[item]:[]}}
  async getSequence(key){return {id:key,image_ids:[id]}}
  async getImageBuffer(){const response=await fetch(f.file);if(!response.ok)throw Error('Photo');return response.arrayBuffer()}
  async getMesh(){return {vertices:[],faces:[]}}
  async getImageTiles(){return {node_id:id,node:[]}}
 }()
}
export function nearbyImages(rows,lat,lon){
 return rows.map(r=>{
  const [x,y]=r.geometry?.coordinates||[]
  return {...r,distance:Math.round(Math.hypot((x-lon)*111320*Math.cos(lat*Math.PI/180),(y-lat)*111320))}
 }).filter(r=>/^\d+$/.test(r.id)&&r.distance<=250).sort((a,b)=>a.distance-b.distance)
}
export function realView({initial=1,point=0,close,simulate}){
 const root=document.createElement('section')
 root.className='realView';root.setAttribute('aria-label','Real View')
 root.innerHTML=`<div class="rvbar"><button data-r="exit">← Kembali</button><strong>Real View</strong><select aria-label="Lokasi foto">${itinerary.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></div>
 <div class="rvbody"><div class="rvscene"><div class="rvstage"></div><div class="rvbadge"></div><div class="rvnote" role="status"></div></div>
 <div class="rvside"><div class="rvtitle"></div><div class="rvlist"></div><div class="rvcredit"></div>
 <button data-r="sim" class="rvsim">Jelajah simulasi 360° →</button>
 <div class="rvmap" title="Titik acuan kawasan, bukan posisi kamera"><canvas width="540" height="225"></canvas><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></div><small class="rvlegend">Peta menunjukkan titik acuan kawasan. Posisi kamera foto dapat berbeda.</small>
 <details class="rvsettings"><summary>Mapillary online & foto sendiri</summary>
 <p>Cari foto dalam radius 250 m dari titik acuan. Hasil bergantung pada cakupan kontributor.</p>
 <select aria-label="Titik pencarian" class="rvpoint"></select>
 <label>Client access token<input type="password" autocomplete="off" placeholder="MLY|…" spellcheck="false"></label>
 <small>Hanya token klien publik. Input disimpan sementara di memori tab. <a href="https://www.mapillary.com/dashboard/developers" target="_blank" rel="noopener">Portal Mapillary ↗</a></small>
 <button data-r="online">Cari di Mapillary</button><button data-r="clear">Hapus token sesi</button>
 <button data-r="local">Kembali ke koleksi</button>
 <label>Buka panorama 360° milikmu<input type="file" accept="image/jpeg,image/png,image/webp"></label>
 <small>Foto equirectangular 2:1. Diproses di perangkat tanpa unggahan.</small></details>
 </div></div>`
 document.body.append(root);document.body.classList.add('walking')
 const $=s=>root.querySelector(s),stage=$('.rvstage'),select=$('select'),pick=$('.rvpoint'),token=$('input[type=password]'),note=$('.rvnote'),credit=$('.rvcredit'),badge=$('.rvbadge'),list=$('.rvlist'),M=window.mapillary
 let watch,i=initial,j=point,viewer,epoch=0,request,url,timeout
 token.value=sessionToken;select.value=String(i)
 if(clientToken)token.placeholder='Token situs tersedia'
 const message=t=>note.textContent=t
 function clear(){
  epoch++;watch?.disconnect();clearTimeout(timeout);request?.abort();request=null
  try{viewer?.remove()}catch{}viewer=null;stage.replaceChildren()
  if(url)URL.revokeObjectURL(url);url=null
 }
 function link(label,href){
  const a=document.createElement('a');a.href=href;a.textContent=label;a.target='_blank';a.rel='noopener';return a
 }
 function map(){atlas($('.rvmap canvas'),i,j,1.2)}
 function show(f,live=false){
  clear();message('Memuat foto…');const seq=epoch
  if(f.blob){url=URL.createObjectURL(f.blob);f.file=url}
  const pano=live?f.is_pano:f.sphere
  badge.textContent=live?(pano?'Mapillary · 360°':'Mapillary · Foto'):(pano?'Panorama pribadi · 360°':'Foto dokumentasi')
  credit.replaceChildren()
  if(live)credit.append(link('Lihat di Mapillary ↗','https://www.mapillary.com/app/?pKey='+f.id),' · '+f.distance+' m dari acuan')
  else if(f.blob)credit.textContent='Foto lokal · '+f.title
  else credit.append(link(f.title,f.href),' · '+f.author+' · ',link(f.license,f.terms),' · Wikimedia Commons · Ukuran disesuaikan')
  const mount=document.createElement('div');mount.className='rvhost';stage.append(mount)
  function fallback(){
   if(seq!==epoch)return
   clearTimeout(timeout)
   if(live){message('Tampilan interaktif tidak tersedia. Gunakan tautan Mapillary di bawah.');return}
   try{viewer?.remove()}catch{}viewer=null
   const image=new Image();image.src=f.file;image.alt=f.title;image.className='rvflat';stage.replaceChildren(image)
   image.onclick=()=>image.classList.toggle('rvlarge')
   message(pano?'Panorama datar · WebGL diperlukan untuk berputar':'Ketuk foto untuk memperbesar')
  }
  if(!live&&!pano)return photoZoom(stage,f,message)
  if(!M)return fallback()
  try{
   const gl=M.isSupported()
   if(!gl&&!live&&pano)return fallback()
   if(!gl&&!live)mount.classList.add('rvfit')
   const fit=()=>{if(seq!==epoch||!mount.isConnected||gl||live)return
    let w=Math.min(stage.clientWidth,stage.clientHeight*f.w/f.h);mount.style.width=w+'px';mount.style.height=w*f.h/f.w+'px';viewer?.resize()}
   fit()
   if(!gl&&!live&&window.ResizeObserver){watch=new ResizeObserver(fit);watch.observe(stage)}
   const options=live?{accessToken:sessionToken||clientToken}:{dataProvider:photoProvider(M,f,itinerary[i][4][j])}
   viewer=new M.Viewer({...options,container:mount,imageTiling:live,renderMode:pano?1:0,component:{cover:false,attribution:live,bearing:false,sequence:false,direction:live,keyboard:false,zoom:gl,fallback:{image:!gl,navigation:false}}})
   timeout=setTimeout(fallback,16000)
   viewer.moveTo(f.id).then(()=>{
    if(seq!==epoch||!viewer)return
    clearTimeout(timeout);fit();message(gl?'':live?'Tampilan statis':'')
    if(!gl&&!live){
     mount.title='Klik untuk memperbesar'
     mount.onclick=()=>{fallback();stage.querySelector('img')?.classList.add('rvlarge')}
    }
   }).catch(fallback)
  }catch{fallback()}
 }
 function choices(entries,live=false){
  list.replaceChildren()
  $('.rvtitle').textContent=live?'Hasil Mapillary · '+entries.length:itinerary[i][0]+' · '+entries.length+' foto'
  entries.forEach((f,k)=>{
   const btn=document.createElement('button')
   if(live)btn.textContent=(f.is_pano?'360°':'Foto')+' · '+f.distance+' m'+(f.captured_at?' · '+new Date(f.captured_at).getFullYear():'')
   else if(f.blob)btn.textContent='Foto pribadi'
   else{let img=new Image();img.src=f.file;img.alt=f.title;btn.append(img)}
   btn.setAttribute('aria-pressed',String(k===0))
   btn.onclick=()=>{for(let b of list.children)b.setAttribute('aria-pressed',String(b===btn));show(f,live)}
   list.append(btn)
  });show(entries[0],live)
 }
 function reset(){
  pick.replaceChildren(...itinerary[i][4].map(([title],k)=>new Option(title,k)))
  pick.value=String(j);map();choices(photos[i])
 }
 async function online(){
  const input=token.value.trim()
  if(input&&!/^MLY\|[\w.|\-]+$/.test(input)){message('Gunakan client token berawalan MLY|.');return}
  sessionToken=input
  if(!input&&!clientToken){message('Masukkan client token Mapillary untuk mencari foto.');token.focus();return}
  request?.abort();const q=request=new AbortController()
  const [lat,lon]=itinerary[i][4][j].slice(6),dx=.00226/Math.cos(lat*Math.PI/180)
  const params=new URLSearchParams({fields:'id,geometry,is_pano,captured_at',bbox:[lon-dx,lat-.00226,lon+dx,lat+.00226].join(','),limit:'100'})
  message('Mencari foto Mapillary…')
  const timer=setTimeout(()=>q.abort(),14000)
  try{
   const response=await fetch('https://graph.mapillary.com/images?'+params,{headers:{Authorization:'OAuth '+(input||clientToken)},signal:q.signal})
   if(!response.ok)throw Error(String(response.status))
   const rows=nearbyImages((await response.json()).data,lat,lon)
   if(request!==q)return
   if(!rows.length){message('Tidak ada foto dalam hasil terdekat. Coba titik lain.');return}
   choices(rows.sort((a,b)=>Number(b.is_pano)-Number(a.is_pano)).slice(0,15),true)
  }catch(e){if(request===q)message(['400','401','403'].includes(e.message)?'Periksa client token dan akses API Mapillary.':'Pencarian gagal. Periksa koneksi dan coba lagi.')}
  finally{clearTimeout(timer)}
 }
 function exit(){clear();root.remove();document.body.classList.remove('walking');window.removeEventListener('keydown',key);close()}
 const key=e=>{if(e.key==='Escape'&&e.target.tagName!=='SELECT')exit()}
 window.addEventListener('keydown',key)
 select.onchange=()=>{i=+select.value;j=0;reset()}
 pick.onchange=()=>{j=+pick.value;map();choices(photos[i])}
 $('input[type=file]').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>24*1024*1024)return message('Pilih JPG, PNG atau WebP maksimal 24 MB.')
  const before=epoch
  try{
   const img=await createImageBitmap(file),w=img.width,h=img.height;img.close()
   if(epoch!==before)return
   if(Math.abs(w/h-2)>.025||w>8192)return message('Diperlukan panorama 2:1, maksimal 8192 × 4096.')
   choices([{id:'mine',title:file.name,author:'Lokal',w,h,blob:file,sphere:true}])
  }catch{message('File foto tidak dapat dibuka.')}
 }
 root.onclick=e=>{
  const a=e.target.closest('[data-r]')?.dataset.r
  if(a==='exit')exit()
  if(a==='sim'){exit();simulate(i,j)}
  if(a==='online')online()
  if(a==='local')reset()
  if(a==='clear'){sessionToken=token.value='';reset();message('Token sesi dihapus.')}
 }
 reset()
}
