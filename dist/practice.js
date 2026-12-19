let exitTo,saveState,session
function checkpoint(){
 if(!saveState||mode>=4)return
 s.training??={}
 s.training[session]={n,started,after,prayer,arr:[...arr],day}
 saveState()
}
function restore(){
 let old=s.training?.[session]
 if(!old||!saveState||mode>=4)return
 if(old.arr.length!==order.length||!old.arr.every(x=>order.includes(x)))return
 ;({n,started,after,prayer,arr}=old)
}
let use3d=typeof document!=='undefined',stage,epoch=0
function dispose(){epoch++;stage?.dispose();stage=null}
function fallback(){dispose();use3d=false;render();warn('Tampilan 3D tidak dapat dimuat. Latihan dilanjutkan dalam 2D.')}
async function mount(w,end){
 const id=++epoch,one=mode===2&&day===10,ifrad=s.type==='Ifrad'
 try{
  if(stage?.key!==[mode,one,ifrad].join()){
   const mod=await import('./visit.js')
   if(id!==epoch)return
   stage?.dispose();stage=mod.createVisit(mode,one,ifrad,fallback)
  }
  root.querySelector('#mount').replaceWith(stage.el)
  stage.update({n,w,prayer,after,started,end,raml:!w&&n<3&&(!kind||/umrah|qudum/.test(kind)),pick:order.indexOf(arr[0]),ranks:order.map(x=>arr.indexOf(x)+1)})
 }catch(e){console.error(e);if(id===epoch)fallback()}
}
import {heading,shortcuts} from './art.js'
let b,tile,list,ic,go,root,mode,s,n,day,after,back,arr,order,started,answer,score,kind,prayer,source,drag
const titles=['Tawaf','Sa’i','Lontar jumrah','Hari Nahr','Kuis urutan','Kuis hukum & praktik'],desc=['Tujuh putaran mengelilingi Ka’bah','Dari Shafa menuju Marwa','Berlatih waktu dan urutan lontaran','Susun amalan 10 Dzulhijjah','Uji urutan perjalanan haji','Bedakan rukun, wajib dan sunnah'],icons=['cube','route','target','sun','bag','book'],targets=['Sughra','Wustha','Kubra'],qs=[['Wukuf di Arafah',0,'Wukuf adalah rukun, tidak dapat diganti dengan dam. Muslim 1218, SDD §6.1.'],['Mabit di Mina pada hari Tasyriq',1,'Meninggalkan wajib tanpa uzur dapat berakibat dam. Al-Bukhari 1745.'],['Salat dua rakaat setelah tawaf',2,'Meninggalkan sunnah tidak mewajibkan dam. Muslim 1218, SDD §6.1.'],['Tawaf ifadhah',0,'Haji belum lengkap tanpa rukun ini. Muslim 1218.'],['Setiap putaran tawaf memiliki doa khusus.',1,'Tidak ada ketentuan doa khusus per putaran. Lihat daftar Tidak dimuat, X-01.'],['Shafa ke Marwa dihitung satu lintasan.',0,'Tujuh lintasan berakhir di Marwa. Muslim 1218.']]
const btn=(a,t,c='')=>b('p:'+a,t,c),primary=(a,t)=>btn(a,t,'primary'),svg=x=>'<svg class="map" viewBox="0 0 360 260" fill="#144238" text-anchor="middle" font-size="12">'+x+'</svg>',text=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>',dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="9" fill="#087459" stroke="white" stroke-width="3"/>'
function reset(resume=false){n=score=0;after=true;started=prayer=false;answer=null;order=mode===3?['Lontar Aqabah',...(s.type==='Ifrad'?[]:['Sembelih hadyu']),'Potong rambut','Tawaf ifadhah'+(s.type==='Tamattu’'||!s.early?' dan sa’i':'')]:['Ihram','Wukuf di Arafah','Mabit di Muzdalifah','Lontar Aqabah','Tawaf wada’'];arr=order.slice().reverse();session=JSON.stringify([s.type,s.gender,kind,mode,mode===2?day:0]);if(resume)restore();render()}
function warn(t){let e=root.querySelector('#feedback');e.className='error';e.textContent=t;e.scrollIntoView({block:'nearest'})}
function render(){
checkpoint()
let w=s.gender==='Wanita',g=Math.floor(n/7),goal=day===10?7:21,html='',end=false
if(mode===0){
let first=!kind||/umrah|qudum/.test(kind)
html='<strong>Putaran '+n+' / 7 · '+(kind||'Tawaf umrah / qudum')+'</strong>'+svg('<circle cx="180" cy="130" r="101" fill="none" stroke="#c4dfd3" stroke-width="24"/><circle cx="180" cy="130" r="101" fill="none" stroke="#90c5ad" stroke-width="23" pathLength="7" stroke-dasharray="'+n+' 7" transform="rotate(45 180 130) translate(0,260) scale(1,-1)"/><circle cx="180" cy="130" r="101" fill="none" stroke="#307863" stroke-dasharray="6 5"/><path d="M145 98Q180 38 215 98" fill="none" stroke="#b59862" stroke-width="6"/><rect x="143" y="98" width="74" height="68" rx="2" fill="#253439"/><rect x="194" y="124" width="13" height="27" fill="#e6c683"/><path d="M143 111h74" stroke="#eac179" stroke-width="6"/><path d="M217 166L252 202" stroke="#ad7e28" stroke-dasharray="3 3"/><g fill="#096956" font-size="24">'+text(180,37,'←')+text(79,138,'↓')+text(281,138,'↑')+text(180,238,'→')+'</g>'+text(180,60,'Hijr Isma’il')+text(98,184,'Rukun Yamani')+text(294,226,'Hajar Aswad')+text(295,85,'Maqam Ibrahim')+'<circle cx="242" cy="102" r="6" fill="#bd872b"/>'+dot(252,202)+'<text x="169" y="141" font-size="10" fill="white">Ka’bah</text>')+(n===7?'Salat dua rakaat di belakang Maqam Ibrahim bila memungkinkan, lalu minum zamzam.':'<div>Mulai dan akhiri di Hajar Aswad. Bertakbir dan beri isyarat bila tidak dapat menyentuhnya. Ikuti panah, tetap di luar Hijr. Dari Rukun Yamani ke Hajar Aswad, lihat rujukan D-08.</div><div class="notice">'+(w?'Berjalan biasa tanpa membuka bahu. Tunda tawaf saat haid atau nifas.':first?'Buka bahu kanan selama tawaf ini (idhtiba’). '+(n<3?'Langkah pendek dan cepat (raml) pada tiga putaran pertama.':'Berjalan biasa untuk empat putaran terakhir.'):'Berjalan biasa tanpa raml atau idhtiba’.')+'</div>'+primary('lap','Putaran selesai')+btn('finish','Cek hitungan'));end=n===7
}
if(mode===1){
html='<strong>Lintasan '+n+' / 7</strong>'+svg('<path d="M12 150L22 122 30 119 45 80 60 107 67 109 90 150M270 150L296 106 302 104 315 80 332 105 348 150" fill="#cdb58b"/><path d="M45 150H315" stroke="#a3b4ad" stroke-width="16"/><path d="M106 150H170" stroke="#078555" stroke-width="16"/>'+text(138,178,'Zona hijau')+text(45,65,'Shafa')+text(315,65,'Marwa')+text(180,116,n===7?'Selesai':n%2?'← ← ←':'→ → →')+dot(n%2?315:45,150))+(n===7?'Tujuh lintasan berakhir di Marwa.':!started?'Sa’i dilakukan setelah tawaf yang sah. Di bukit mana Anda mulai?'+btn('marwa','Marwa')+primary('shafa','Shafa')+btn('before','Saya belum tawaf'):'<div>Di kedua bukit, menghadap kiblat untuk berdzikir dan berdoa (D-12). Di perjalanan, doa bebas. '+(w?'Tetap berjalan biasa di zona hijau.':'Berlari kecil di zona hijau.')+'</div>'+primary('lap','Tiba di '+(n%2?'Shafa':'Marwa'))+btn('finish','Cek hitungan'));end=n===7
}
if(mode===2){
end=n===goal
html='<div class="row wrap">'+list([10,11,12,13],d=>btn('date:'+d,d+' Dzulhijjah',day===d?'on':''))+'</div>'+(day===10?'Hanya jumrah Aqabah.':'<div class="row wrap">'+btn('pre','Sebelum zawal',after?'':'on')+btn('post','Sesudah zawal',after?'on':'')+'</div>')+'<strong>'+n+' / '+goal+' kerikil</strong>'+svg(list(day===10?['Aqabah']:targets,(t,i)=>{let x=day===10?180:60+i*120;return '<ellipse cx="'+x+'" cy="162" rx="49" ry="22" fill="#c6b797"/><rect x="'+(x-31)+'" y="72" width="62" height="92" rx="12" fill="'+(i===g?'#116752':'#879b91')+'"/>'+(n>0&&Math.floor((n-1)/7)===i?'<circle class="stone" cx="'+x+'" cy="173" r="6" fill="#383d3d" stroke="white" stroke-width="2"/>':'')+text(x,50,t)+text(x,208,Math.max(0,Math.min(n-i*7,7))+' / 7')}))+(end?'Lontaran selesai. Tidak berhenti untuk doa khusus setelah Kubra.':prayer?'Berhenti setelah '+targets[g-1]+', menghadap kiblat, angkat tangan dan berdoa lama (D-17).'+primary('pray','Lanjut setelah berdoa'):'Bertakbir setiap melempar satu kerikil (D-16). Pilih sasaran.'+'<div class="row wrap">'+list(day===10?['Aqabah']:targets,(t,i)=>btn('throw:'+i,'Lontar '+t,i===g?'primary':''))+'</div>')+'<small>Ikuti jalur satu arah dan arahan petugas. Hindari berdesakan dan gunakan hanya kerikil.</small>'
}
if(mode===3||mode===4){
html=(mode===3?'Susun urutan yang dianjurkan pada 10 Dzulhijjah.':'Susun dari yang paling awal hingga menjelang pulang.')+' Geser kartu atau gunakan panah.'+list(arr,(x,i)=>'<div draggable="true" data-index="'+i+'" class="row notice">'+(i+1)+'. '+x+'<span class="end"></span>'+(i?btn('up:'+i,'↑'):'')+(i<arr.length-1?btn('down:'+i,'↓'):'')+'</div>')+primary('check','Periksa urutan')
if(answer!=null){let ok=answer===arr.length;html+='<div role="status" class="'+(ok?'notice':'error')+'">'+(ok?'Tepat! ':mode===3?'Urutan lain diterima bila lupa atau tidak tahu. Urutan yang lebih utama adalah ':answer+' dari '+arr.length+' posisi benar. Urutan yang dipelajari adalah ')+order.join(' → ')+'. Muslim 1218a.'+(mode===3?' Lihat juga Al-Bukhari 83. Sa’i tetap setelah tawaf yang sah.':'')+'</div>'}
}
if(mode===5){
end=n===qs.length
html=end?'Skor Anda '+score+' / '+qs.length:'Pertanyaan '+(n+1)+' / '+qs.length+'<h3>'+qs[n][0]+'</h3>'+list(n<4?['Rukun','Wajib','Sunnah']:['Benar','Keliru'],(t,i)=>btn('ans:'+i,t,answer===i?'on':''))+(answer!=null?'<div class="notice">'+(answer===qs[n][1]?'Benar. ':'Belum tepat. ')+qs[n][2]+'</div>'+primary('next','Lanjut'):'')
}
const total=mode<2?7:mode===2?goal:mode===5?qs.length:0
if(total)html=html.replace('</strong>','</strong><div aria-hidden="true" class="pips">'+Array.from({length:total},(_,i)=>'<i class="'+(i<n?'filled':'')+'"></i>').join('')+'</div>')
let space=mode<4&&use3d
if(mode<4)html+='<small>Model belajar · '+['Muslim 1218a dan Al-Bukhari 1613','Muslim 1218a dan Al-Bukhari 1645','Muslim 1299b dan Al-Bukhari 1751','Al-Bukhari 83 dan Muslim 1218a'][mode]+'</small>'
const toggles=mode<4?'<div class="switch">'+btn('3d','Simulasi 3D',space?'on':'')+btn('2d',mode===3?'Kartu 2D':'Denah 2D',space?'':'on')+'</div>':''
if(space){
 const holder='<div id="mount" class="notice">Menyiapkan model 3D…</div>'
 html=mode===3?holder+html:html.replace(/<svg[\s\S]*?<\/svg>/,holder)
 html=html.replace('Ikuti panah','Bergerak berlawanan arah jarum jam dengan Ka’bah di kiri').replace('Putaran selesai','Mulai putaran '+(n+1)).replace('Tiba di ','Bergerak ke ')
}
const backButton=btn('back','← Kembali')
const resetButton=btn('reset','Ulangi')
const feedback='<div id="feedback" role="status"></div>'
const complete=end?primary('back','Selesai'):''
if(mode<4){
 const refIds=['7,8,9,10',!started?'11,12,13':'12,13,11',prayer?'17,16,19':day===10?'16':'16,17,19',s.type==='Ifrad'?'16,7,8,9,10':'16,18,7,8,9,10'][mode]
 const doa=b('duas:'+refIds,(ic?.('book')||'')+'Doa terkait','openPrayer')
 const visual=html.match(/<svg[\s\S]*?<\/svg>|<div id="mount"[^>]*>.*?<\/div>/)?.[0]||''
 const [before,afterMap]=visual?html.split(visual):['',html]
 let rest=afterMap
 let act=rest.match(/<button data-a="p:(?:lap|pray)"[^>]*>.*?<\/button>|<div class="row wrap"><button data-a="p:throw:[\s\S]*?<\/div>/)?.[0]||''
 if(act)rest=rest.replace(act,'')
 let info=before
 let controls=''
 if(mode===2){
  controls=before.split('<strong>')[0];info=before.slice(controls.length)
 }
 const lead=end?'Latihan selesai':mode===0?'Ikuti arah tawaf':mode===1?started?(n%2?'Menuju Shafa':'Menuju Marwa'):'Pilih titik awal':mode===2?prayer?'Waktu berdoa':'Pilih sasaran':'Atur urutan'
 const head='<div class="coachhead">'+backButton+'<h2>'+titles[mode]+'</h2>'+resetButton+'</div>'
 root.innerHTML='<section class="sim box guided">'+head+'<div class="viewbar">'+toggles+doa+'</div><div class="lesson"><div class="modelbox"><div aria-live="polite" class="livecount">'+info+'</div>'+visual+'</div><div class="instructions"><h3>'+lead+'</h3>'+controls+act+feedback+rest+complete+'</div></div></section>'
}else root.innerHTML='<div class="sim box stack"><div class="row between wrap">'+backButton+resetButton+'</div>'+heading(mode%4,titles[mode],desc[mode])+html+feedback+complete+'</div>'
if(space)mount(w,end)
if(space&&mode===0&&!end)root.querySelector('[data-a="p:lap"]').setAttribute('aria-label','Mulai putaran '+(n+1))
let map=root.querySelector('.map')
if(mode===1&&map?.querySelector&&n>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)map.querySelector('circle:last-of-type')?.animate([{transform:'translateX('+(n%2?-270:270)+'px)'},{transform:'translateX(0)'}],{duration:630,easing:'ease-in-out'})
if(mode===0&&n<7&&map){
let angle,sum
function pos(e){let r=map.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return [Math.atan2(y,x),Math.hypot(x,y)*260/r.height]}
map.onpointerdown=e=>{let [a,r]=pos(e);if(Math.abs(a-.785)>.42||r<79||r>124)return warn('Mulai dari titik hijau di Hajar Aswad.');map.setPointerCapture(e.pointerId);angle=a;sum=0}
map.onpointermove=e=>{if(angle==null)return;let [a,r]=pos(e),d=Math.atan2(Math.sin(angle-a),Math.cos(angle-a));if(r<77||r>128||d<-.16||Math.abs(d)>.8){angle=null;warn('Ikuti jalur di luar Hijr, berlawanan arah jarum jam.');return}sum+=d;angle=a;let p=map.querySelector('circle:last-of-type');p.setAttribute('cx',180+101*Math.cos(a));p.setAttribute('cy',130+101*Math.sin(a));if(sum>5.95&&Math.abs(a-.785)<.23){angle=null;n++;render()}}
map.onpointerup=map.onpointercancel=()=>{if(angle!=null){angle=null;render();warn('Satu putaran harus lengkap.')}}
}
root.ondragstart=e=>{drag=e.target.dataset.index;e.dataTransfer.setData('text/plain',drag)}
root.ondragover=e=>e.preventDefault()
root.ondrop=e=>{e.preventDefault();let to=e.target.closest('[data-index]');if(to&&drag!=null){arr.splice(+to.dataset.index,0,...arr.splice(+drag,1));drag=null;answer=null;render()}}
}
export const practice={dispose,pause:()=>stage?.pause(),init:o=>{saveState=o.save;({b,tile,list,ic,go}=o)},menu:()=>'<div class="row between wrap"><h2>Latihan manasik</h2></div><p class="mut">Pilih simulasi. Anda bisa berganti antara model 3D dan denah 2D.</p>'+shortcuts(b,ic,list,true)+'<h2>Uji pemahaman</h2><div class="grid">'+list([4,5],i=>b('sim:'+i,tile(icons[i])+titles[i]+'<small>'+desc[i]+'</small>'))+'</div>',run(m,state,r,date,cb,k,exit){use3d=typeof document!=='undefined';exitTo=exit;mode=m;s=state;root=r;back=cb;kind=k;day=cb&&parseInt(date)>=10?parseInt(date):mode===2&&s.lastDay?s.lastDay:11;reset(true)},click(a,v){
let i=+v
if((a==='3d'||a==='2d')&&stage?.busy)return warn('Selesaikan gerakan atau pilih Ulangi sebelum berpindah tampilan.')
if(a==='3d'||a==='2d'){if(use3d===(a==='3d'))return;dispose();use3d=a==='3d';return render()}
if(a==='reset'&&saveState&&(n||started||stage?.busy||mode===3)&&!confirm('Mulai ulang latihan ini dari awal?'))return
if(a==='reset'||a==='back')dispose()
if(stage?.busy)return
if(a==='back')return back?back():exitTo?exitTo():go(2)
if(a==='reset')return reset()
if(a==='finish')return warn(mode?'Lengkapi tujuh lintasan hingga Marwa.':'Tawaf harus tujuh putaran penuh. Saat ini baru '+n+'.')
if(a==='marwa')return warn('Sa’i dimulai dari Shafa, bukan Marwa.')
if(a==='before')return warn('Selesaikan tawaf yang sah sebelum sa’i.')
if(a==='shafa')started=true
if(a==='lap'&&n<7){
 if(use3d)return stage?.play(0,()=>{n++;render()})
 n++
}
if(a==='date'){if(day===i)return;day=i;if(!back)s.lastDay=i;return reset(true)}
if(a==='post'||a==='pre')after=a==='post'
if(a==='throw'){if(day!==10&&!after)return warn('Tunggu sampai matahari melewati titik tertinggi (zawal). Muslim 1299b.');if(i!==Math.floor(n/7))return warn('Urutan wajib adalah Sughra, Wustha, lalu Kubra.');let add=()=>{n++;prayer=day!==10&&n%7===0&&n<21;render()}
 if(use3d)return stage?.play(i,add)
 return add()}
if(a==='pray')prayer=false
if(a==='up'||a==='down'){let j=i+(a==='up'?-1:1);[arr[i],arr[j]]=[arr[j],arr[i]];answer=null}
if(a==='check')answer=arr.filter((x,i)=>x===order[i]).length
if(a==='ans'&&answer===null){answer=i;if(i===qs[n][1])score++}
if(a==='next'){answer=null;n++}
render()
}}
