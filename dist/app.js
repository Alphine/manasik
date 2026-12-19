import {realView} from './real.js'
import {photos} from './photos.js'
import {visit360} from './vr.js'
import {shortcuts,heading,art} from './art.js'
import {journey} from './journey.js'
import {practice} from './practice.js'
const $=q=>document.querySelector(q),main=$('main'),dlg=$('dialog'),data=await fetch('data.json').then(r=>r.json())
let db,s={type:'Tamattu’',gender:'Laki-laki',size:100,notes:{},done:{},marks:{},checks:{}}
try{db=await new Promise((ok,no)=>{let r=indexedDB.open('manasik',1);r.onupgradeneeded=()=>r.result.createObjectStore('settings');r.onerror=no;r.onsuccess=()=>ok(r.result)});Object.assign(s,await new Promise(ok=>{let r=db.transaction('settings').objectStore('settings').get('me');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok()}))}catch{}
function save(){if(db){db.transaction('settings','readwrite').objectStore('settings').put(s,'me').onerror=()=>msg('Gagal menyimpan data.')}else msg('Penyimpanan lokal tidak tersedia.')}
const paths={home:'M3 10l9-7 9 7v10H15v-7H9v7H3Z',route:'M5 8a3 3 0 1 1 .1 0H17a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6H16M22 20a3 3 0 1 1-6 0 3 3 0 1 1 6 0',book:'M12 6Q8 2 2 5V20Q8 17 12 21Q16 17 22 20V5Q16 2 12 6V21',play:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4Z',bag:'M4 7h16q2 0 2 2v10H2V9q0-2 2-2M8 7V4h8v3M7 7v12M17 7v12',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0M15 15l6 6',settings:'M3 6h8m4 0h6M3 17h3m4 0h11M15 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',arrow:'M4 12h16m-6-6 6 6-6 6',next:'M9 6l6 6-6 6',tent:'M2 20L14 3M22 20L10 3M2 20H22M8 20l4-7 4 7',mount:'M1 20L10 4l10 16ZM6 11l4 2 3-3M15 13l3-5 5 12H19',moon:'M20 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13Z',sun:'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',cube:'M2 6l10-4 10 4v13l-10 4-10-4ZM2 6l10 4 10-4M12 10v13M2 10l10 4 10-4',shirt:'M8 3Q12 10 16 3l7 4-3 6-3-1v9H7v-9l-3 1-3-6Z',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',ok:'M4 12l5 5L20 6',target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',star:'M5 3H19V22L12 17 5 22Z'}
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>',tile=k=>'<span class="tile">'+ic(k)+'</span>',b=(a,t,c='',label='')=>'<button data-a="'+a+'" class="'+c+'" '+(label?'aria-label="'+label+'"':'')+'>'+t+'</button>',esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),list=(a,f)=>a.map(f).join(''),details=(a,v)=>'<details><summary>'+a+'</summary>'+v+'</details>',tabs=['Beranda','Doa','Latihan 3D','Persiapan','Tentang'],icons=['home','book','play','bag','info']
let day=0,tab=0,days,all,active,tm,offline=false
function msg(x){let a=$('aside');(dlg.open?dlg:document.body).append(a);a.textContent=x;clearTimeout(tm);tm=setTimeout(()=>a.textContent='',3500)}
function modal(t,v){document.body.append($('aside'));dlg.innerHTML='<div class="row between"><h2>'+t+'</h2>'+b('close','✕','plain','Tutup')+'</div><div class="stack">'+v+'</div>';dlg.setAttribute('aria-label',t);dlg.showModal();dlg.scrollTop=0}
function setup(){days=journey(s);all=days.flatMap((d,i)=>d.steps.map((x,j)=>({...x,i,j})));active=all.find(x=>!s.done[x.key]);day=active?.i??0}
function go(n){dlg.close();tab=n;draw();scrollTo(0,0)}
const disclaimer='Alat bantu belajar versi beta. Tanyakan kasus khusus kepada pembimbing dan ikuti arahan petugas haji.',offlineText=()=>offline?'Siap offline · beta 0.9':'Cache offline belum dikonfirmasi'
function draw(){practice.dispose()
document.body.className=(s.dark?'dark ':'')+(s.size>125?'large':'');document.documentElement.style.fontSize=s.size+'%'
$('header').innerHTML='<div><div class="brand"><img src="icon.svg" alt="">Manasik Interaktif</div><nav>'+list(tabs,(x,i)=>b('tab:'+i,ic(icons[i])+x,tab===i?'on':''))+'</nav><div class="tools">'+b('search',ic('search'),'','Cari')+b('profile',ic('settings'),'','Pengaturan')+'</div></div>'
main.innerHTML=(tab===0?home():tab===1?prayers():tab===2?b('walk',ic('play')+'Jelajah 3D · Berjalan sendiri','walkentry')+mosques()+practice.menu():tab===3?prep():about())+'<footer class="mut">'+disclaimer+' Progres dan catatan disimpan di perangkat ini. <span id="offline">'+offlineText()+'</span></footer>'
$('nav .on')?.setAttribute('aria-current','page')
if(tab===0){$('.rail .on').setAttribute('aria-current','step');$('.prev').disabled=day===0;$('.nextDay').disabled=day===days.length-1;$('#jump').onchange=e=>choose(+e.target.value)}
if(tab===1){$('#location').onchange=e=>{group=+e.target.value;filter()};filter()}
}
function choose(i){
 day=i;draw()
 const panel=innerWidth<=760?$('.chooseDay'):$('.stage')
 if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start'})
}
function mosques(){
 const art=['<path fill="#1d2932" d="M22 67V31L50 22 78 31V67L50 77Z"/><path fill="#384046" d="M50 22 78 31V67L50 77Z"/><path fill="none" stroke="#f2bf6c" stroke-width="4" d="M22 39 50 30 78 39"/><path fill="#d7a451" d="M55 47 65 50V67L55 71Z"/>','<path fill="#158465" d="M18 61Q13 40 42 24Q71 40 66 61Z"/><path fill="#fff3d3" d="M14 60H70V75H14ZM72 75V29L77 14 82 29V75"/><path stroke="#c18842" stroke-width="3" d="M42 17V26M68 37H86M68 46H86M18 63H66"/>','<path fill="#f1b342" d="M23 51Q20 30 50 20Q80 30 77 51Z"/><path fill="#175575" d="M13 52 29 47H71L87 52V73L71 78H29L13 73Z"/><path stroke="#7ac9ca" stroke-width="12" stroke-dasharray="4 4" d="M19 63H83"/><path stroke="#f1b342" stroke-width="2" d="M50 12V23M14 53H86"/>']
 return b('vr','<span class="orb360">360°</span><span><strong>Kunjungan virtual</strong><small>9 lokasi · Tanpa headset · Peta OpenStreetMap</small></span><span class="vplay">▶</span>','vrentry')+b('real','<img alt="" src="'+photos[1][0].file+'"><span><strong>Real View</strong><small>Foto asli · 9 lokasi · MapillaryJS</small></span><b>→</b>','realentry')+'<div class="row section between"><h2>Jelajah masjid</h2><small>Tur 3D · Pelataran</small></div><div class="mosques">'+['Masjidil Haram','Masjid Nabawi','Masjid Al-Aqsa'].map((name,k)=>b('walk:'+(k+3),'<svg aria-hidden="true" viewBox="0 0 100 90"><circle cx="50" cy="43" r="37" fill="#fff5" />'+art[k]+'</svg><span><small>'+['Makkah','Madinah','Al-Quds'][k]+'</small>'+name+'</span><i>→</i>','mosque')).join('')+'</div>'
}
function home(){
let d=days[day],count=all.filter(x=>s.done[x.key]).length
return '<section class="hero"><div class="kicker"><span>✧</span> Panduan manasik</div><h1>Haji '+s.type+'</h1><p>'+(count&&active?'Lanjutkan dari '+active.name+' · '+days[active.i].date:'Berjalan di sekitar Ka’bah, susuri lintasan sa’i, dan berlatih melontar jumrah.')+'</p><div class="row wrap">'+b('walk',ic('play')+'Jelajah 3D','primary walkstart')+b('start',(count?active?'Lanjut belajar':'Tinjau kembali':'Mulai belajar')+ic('arrow'),'ghost')+'</div>'+b('profile',ic('settings')+'Atur profil · '+s.gender,'configure')+'</section>'+mosques()+'<div class="row between section wrap"><h2>Latihan per tahap</h2>'+b('tab:2','Latihan & kuis '+ic('arrow'),'plain more')+'</div>'+shortcuts(b,ic,list)+'<div class="row between section"><h2>Peta perjalanan</h2><div class="meter"><small class="row between">Progres belajar <b>'+count+' / '+all.length+' langkah</b></small><progress aria-label="Progres belajar" value="'+count+'" max="'+all.length+'"></progress></div></div><div class="chooseDay">'+b('day:'+Math.max(0,day-1),'‹','prev','Tahap sebelumnya')+'<select id="jump" aria-label="Pilih tahap">'+list(days,(d,i)=>'<option value="'+i+'" '+(i===day?'selected':'')+'>'+(i+1)+' · '+d.date+'</option>')+'</select>'+b('day:'+Math.min(days.length-1,day+1),'›','nextDay','Tahap berikutnya')+'</div><div class="layout"><section class="rail box">'+list(days,(x,i)=>b('day:'+i,tile(x.steps.every(y=>s.done[y.key])?'ok':x.icon)+'<span><small>'+x.date+'</small>'+x.title+'</span><span class="end">'+ic('next')+'</span>',i===day?'on':''))+'</section><section class="box stage"><div class="row between wrap"><h3>'+d.title+'</h3><span class="tag">'+d.steps.filter(x=>s.done[x.key]).length+' / '+d.steps.length+' selesai</span></div><p class="mut">'+d.date+'　·　'+d.place+'</p>'+(day===4?'<p class="notice">Ini urutan yang dianjurkan. '+b('sim:3','Coba urutan lain')+'</p>':'')+list(d.steps,(x,j)=>b('step:'+day+':'+j,tile(s.done[x.key]?'ok':x.icon)+'<span>'+x.name+(s.done[x.key]?'<small>Sudah dipelajari</small>':'')+'</span><span class="tag end '+x.law+'">'+x.law+'</span>'+ic('next'),'step'))+'</section></div>'
}
function step(i,j){
day=i;let d=days[i],x=d.steps[j],key=x.key
let at=all.findIndex(y=>y.key===key),next=all[at+1],prev=all[at-1]
const jump=(item,label)=>item?b('step:'+item.i+':'+item.j,label,'plain'):'<span></span>'
modal(x.name,'<div class="sequence">'+jump(prev,'‹ Sebelumnya')+'<small>'+(at+1)+' / '+all.length+'</small>'+jump(next,'Berikutnya ›')+'</div>'+art(x.sim??(i===0?0:3))+'<div><span class="tag '+x.law+'">'+x.law+'</span>　'+d.date+' · '+d.place+'</div><div>'+x.how+'</div><div class="notice"><b>Hindari</b><br>'+x.err+'</div><small>Rujukan draf · '+x.ref+'</small>'+(x.d?details('Doa dan dzikir',list(x.sim===0?(i===days.length-1?[7,8,9,10,20]:[7,8,9,10]):x.sim===1?[11,12,13]:x.d===2?[2,1,3]:x.d===4?[4,5]:x.d===17?[16,17]:x.d===7?[7,8,9,10,20]:[x.d],n=>ref(n-1))):'')+(x.sim!=null?b('sim:'+x.sim+':'+i+':'+j,ic('play')+'Buka simulasi 3D','try3d'):'')+details(s.notes[key]?'Lihat catatan pribadi':'Tambah catatan pribadi','<label>Disimpan otomatis di perangkat<textarea id="note" rows="2" placeholder="Tulis di sini…">'+esc(s.notes[key])+'</textarea></label>')+'<div class="row wrap learnfoot">'+b('mark:'+i+':'+j,ic('star')+(s.marks[key]?'Hapus penanda':'Tandai'))+b('done:'+i+':'+j,s.done[key]?'Batalkan tanda selesai':(next?'Selesai & lanjut':'Selesai belajar')+ic('ok'),'primary')+'</div>')
$('#note').oninput=e=>{s.notes[key]=e.target.value;save()}
}
function profile(){
let sel=(k,a)=>'<select id="'+k+'">'+list(a,x=>'<option '+(x==s[k]?'selected':'')+'>'+x+'</option>')+'</select>',check=(k,t)=>'<label class="row"><input id="'+k+'" type=checkbox '+(s[k]?'checked':'')+'>'+t+'</label>'
modal('Profil belajar','<label>Jenis haji'+sel('type',['Tamattu’','Ifrad','Qiran'])+'</label><small>Tamattu’ memisahkan umrah dan haji dengan tahallul. Ifrad untuk haji saja. Qiran menyatukan umrah dan haji dalam satu ihram.</small><label>Jamaah'+sel('gender',['Laki-laki','Wanita'])+'</label><label>Ukuran huruf (%)'+sel('size',[100,125,150,175,200])+'</label>'+check('dark','Mode gelap')+check('nafar','Nafar tsani · tinggal sampai 13 Dzulhijjah')+'<div id="opt">'+check('early','Sa’i langsung setelah tawaf qudum')+'</div>'+b('apply','Simpan profil','primary')+details('Data perangkat',b('export','Ekspor catatan JSON')+b('erase','Hapus data belajar')))
$('#type').onchange=()=>$('#opt').hidden=$('#type').value==='Tamattu’';$('#type').onchange()
}
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u064b-\u065f\u0670ـ’'\u0300-\u036f]/g,'').replace(/ى/g,'ي')
const names={bukhari:'Al-Bukhari',muslim:'Muslim',ibnmajah:'Ibnu Majah',tirmidhi:'At-Tirmidzi',abudawud:'Abu Dawud'}
function sourceLink(code){
 let [book,no]=code.split(':'),q=!names[book]
 return '<a target="_blank" rel="noopener noreferrer" href="'+(q?'https://quran.com/'+book+'/'+no:'https://sunnah.com/'+code)+'">'+(q?'QS '+code:names[book]+' '+no)+' ↗</a>'
}
const grade=['Sahih','Contoh niat · dalil sahih untuk qiran','Sahih','Al-Qur’an dan hadits sahih','Riwayat perpisahan · cek penilaian','Muslim sahih · Abu Dawud perlu ditinjau','Sahih','Al-Qur’an · riwayat hasan menurut draf','Doa bebas','Al-Qur’an dan hadits sahih','Al-Qur’an dan hadits sahih','Sahih','Doa bebas','Dzikir umum sahih · pengkhususan diperselisihkan','Dzikir umum','Sahih','Doa bebas','Dasar penyembelihan sahih','Dzikir umum','Sahih']
function ref(i){
 let d=data.readings[i]
 return details(data.doa[i][0]+' · '+d.title,'<div class="reading"><small>Draf belajar · '+grade[i]+'</small><p>'+d.context+'</p>'+list(d.verses,([ar,latin,tr,h])=>'<article>'+(h?'<strong>'+h+'</strong>':'')+'<p class="arabic" lang="ar" dir="rtl">'+ar+'</p><p class="roman">'+latin+'</p><p>'+tr+'</p></article>')+'<div class="refs">'+list(d.sources,sourceLink)+'</div>'+b('favorite:'+i,ic('star')+(s.marks['D'+i]?'Hapus dari simpanan':'Simpan bacaan'))+'</div>')
}
let onlySaved=false,group=0
const groups=['Semua tempat','Perjalanan','Ihram','Masjid & tawaf','Sa’i','Arafah & Muzdalifah','Mina'],byGroup=[2,2,2,1,1,3,3,3,3,3,4,4,4,5,5,6,6,6,6,1]
function prayers(){return '<div class="stack">'+heading(1,'Doa & dzikir','20 panduan dari keberangkatan hingga pulang.')+'<div class="notice">Draf belajar untuk ditinjau bersama pembimbing. Teks, transliterasi, dan arti belum disetujui dua peninjau. Panduan doa bebas tidak menetapkan bacaan tertentu.</div><div class="filters"><input type=search id="query" placeholder="Cari dalam Arab, latin, arti, atau rujukan…" aria-label="Cari doa"><select id="location" aria-label="Kelompok doa">'+list(groups,(t,i)=>'<option value="'+i+'" '+(i===group?'selected':'')+'>'+t+'</option>')+'</select></div><div class="row wrap">'+b('saved','Semua bacaan',onlySaved?'':'on')+b('saved:1',ic('star')+'Tersimpan',onlySaved?'on':'')+'</div><div id="results" class="stack"></div>'+details('Tidak dimuat',list(data.exclude,([id,t,r,z])=>'<p><b>'+t+'</b><br>'+r+'<small>'+z+' · SDD §7.3</small></p>'))+'</div>'}
const match=(i,q)=>norm(data.doa[i].join(' ')+data.keywords[i]+JSON.stringify(data.readings[i])).includes(q)
function filter(){let q=norm($('#query').value);$('#results').innerHTML=list(data.doa,(_,i)=>(!group||byGroup[i]===group)&&match(i,q)&&(!onlySaved||s.marks['D'+i])?ref(i):'')||(onlySaved?'Belum ada bacaan tersimpan yang sesuai.':'Tidak ditemukan.')}
function search(){modal('Cari & penanda','<input id="find" type="search" placeholder="Cari langkah, catatan, doa…" aria-label="Cari"><div id="found" class="stack"></div>');$('#find').oninput=()=>{let q=norm($('#find').value);$('#found').innerHTML=list(all,x=>(q?norm([x.name,x.key,x.how,s.notes[x.key]].join(' ')).includes(q):s.marks[x.key]||s.notes[x.key])?b('step:'+x.i+':'+x.j,esc(x.key)):'')+(list(data.doa,(_,i)=>(q?match(i,q):s.marks['D'+i])?ref(i):''))|| (q?'Tidak ditemukan.':'Belum ada penanda atau catatan.')};$('#find').oninput();$('#find').focus()}
function prep(){return '<div class="stack">'+heading(3,'Persiapan','Tandai setiap keperluan yang sudah siap.')+'<div class="box stack checks"><div class="row between wrap"><h3>Daftar periksa</h3><span id="ready" class="tag">'+Object.values(s.checks).filter(Boolean).length+' / 7 siap</span></div>'+list(['Paspor dan dokumen perjalanan','Kartu identitas dan kontak rombongan','Pemeriksaan kesehatan','Obat pribadi sesuai arahan tenaga kesehatan','Pakaian ihram dan sandal','Latihan berjalan kaki','Pelajari larangan ihram'],(t,i)=>'<label class="row"><input type="checkbox" data-check="'+i+'" '+(s.checks[i]?'checked':'')+'>'+t+'</label>')+'</div><h3>Larangan ihram</h3>'+list(data.rules,([a,g,r,z])=>g==='Semua'||g===s.gender?details(a,z+'<small>'+g+' · '+r+'</small>'):'')+details('Fidyah dan dam','Fidyah adza untuk kasus tertentu mencakup pilihan puasa tiga hari, memberi makan enam orang miskin atau menyembelih seekor kambing (QS Al-Baqarah 196). Dam adalah sembelihan yang dapat diwajibkan dalam kondisi tertentu. Tanyakan kasus Anda kepada pembimbing.')+details('Pengingat kalender','<label>Pilih kegiatan<select id="event">'+list(days,d=>'<option>'+d.title+' · '+d.date+'</option>')+'</select></label><label>Tanggal Masehi sesuai jadwal rombongan<input id="date" type="date"></label><p>Pengingat sehari penuh ini bukan alarm yang andal.</p>'+b('ics','Unduh kalender (.ics)'))+'</div>'}
function about(){return '<div class="stack">'+heading(0,'Tentang konten','Sumber, kebijakan, dan status peninjauan.')+'<div class="box"><h3>Manasik Interaktif · Beta 0.9</h3><p>SDD 1.2 · 19 Desember 2026 · Abu Kayyisah Basyid</p><p>'+disclaimer+'</p><p>Profil rujukan salaf. Belum diverifikasi. Peninjau hadits dan pembimbing manasik belum ditetapkan. Bacaan bersumber dari draf SDD dan rujukan pada setiap kartu. Latin dan arti merupakan alat bantu. Model 3D menyederhanakan tempat, jarak, dan durasi. Gunakan petunjuk resmi di lokasi.</p><p>Pasang ke layar utama melalui menu peramban. Data belajar bersifat lokal dan dapat hilang bila data situs dibersihkan.</p>'+b('profile','Pengaturan & ekspor')+'</div>'+details('Rukun, wajib dan sunnah','Rukun harus terpenuhi untuk keabsahan haji. Meninggalkan wajib dapat berakibat dam. Meninggalkan sunnah tidak mewajibkan dam. Ada perbedaan pendapat, termasuk tentang hukum mencukur rambut dan jenis haji yang lebih utama.')+details('Daftar rujukan',list(data.refs,([t,u])=>'<p><a target="_blank" rel="noopener noreferrer" href="'+u+'">'+t+'</a></p>'))+details('Siapkan laporan koreksi','<textarea id="report" maxlength="1000" placeholder="Sebutkan langkah dan sumber koreksi tanpa data pribadi."></textarea><p>Unduh untuk disampaikan kepada pembimbing. Belum terhubung ke server.</p>'+b('report','Unduh laporan'))+'</div>'}
function download(n,t,m='application/json'){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:m}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
document.oninput=e=>{if(e.target.id==='query')filter();if(e.target.dataset.check!=null){s.checks[e.target.dataset.check]=e.target.checked;$('#ready').textContent=Object.values(s.checks).filter(Boolean).length+' / 7 siap';save()}}
document.onclick=e=>{
let el=e.target.closest('[data-a]');if(!el)return
let [a,u,v,w]=el.dataset.a.split(':'),i=+u,j=+v,x=days[i]?.steps[j]
if(a==='saved'){onlySaved=!!i;let prev=$('#query').value;draw();$('#query').value=prev;filter()}
if(a==='favorite'){let key='D'+i;s.marks[key]=!s.marks[key];el.innerHTML=ic('star')+(s.marks[key]?'Hapus dari simpanan':'Simpan bacaan');save();if(onlySaved&&tab===1&&!dlg.open)filter()}
if(a==='duas'){practice.pause();modal('Doa dalam latihan',list(u.split(','),k=>ref(Number(k)-1)));dlg.querySelector('details').open=true}
if(a==='tab')go(i)
if(a==='profile'){practice.pause();profile()}
if(a==='close')dlg.close()
if(a==='apply'){for(let k of ['type','gender','size','dark','nafar','early']){let f=$('#'+k);s[k]=f.type==='checkbox'?f.checked:f.value}save();setup();go(tab)}
if(a==='day')choose(i)
if(a==='start'){let y=active||all[0];step(y.i,y.j)}
if(a==='step')step(i,j)
if(a==='mark'){s.marks[x.key]=!s.marks[x.key];save();step(i,j)}
if(a==='done'){
 const next=all[all.findIndex(y=>y.key===x.key)+1]
 s.done[x.key]=!s.done[x.key];save();setup()
 if(next&&s.done[x.key]&&active){day=next.i;draw();step(next.i,next.j)}
 else{dlg.close();draw();msg(active?'Progres diperbarui':'Semua langkah sudah dipelajari.')}
}
if(a==='search'){practice.pause();search()}
if(a==='export')download('catatan.json',JSON.stringify(s,null,2))
if(a==='report'&&$('#report').value.trim())download('koreksi.json',JSON.stringify({contentId:'umum',packVersion:'0.9',message:$('#report').value}))
if(a==='erase'&&confirm('Hapus progres, catatan dan penanda?')){s.notes={};s.training={};delete s.lastDay;s.marks={};s.checks={};s.done={};save();setup();go(0)}
if(a==='ics'){let dt=$('#date').value.replaceAll('-','');if(!dt)return msg('Pilih tanggal dahulu.');download('manasik.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Manasik//ID','BEGIN:VEVENT','UID:'+Date.now()+'@manasik','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+dt,'SUMMARY:'+$('#event').value,'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar')}
if(a==='vr'||a==='real'){
 const y=scrollY,close=()=>{scrollTo(0,y);el.focus({preventScroll:true})}
 const simulate=(initial=1,point=0)=>visit360({s,save,modal,close,initial,point,real})
 const real=(initial=1,point=0)=>realView({initial,point,close,simulate})
 try{if(a==='real')real();else simulate()}
 catch(err){console.error(err);msg('Tampilan tidak dapat dimuat. Coba muat ulang aplikasi.')}
}
if(a==='walk'){
 const scrollPos=scrollY
 el.disabled=true
 import('./walk.js').then(({explore})=>{explore({initial:i||0,s,save,modal,ref,close:()=>{el.disabled=false;scrollTo(0,scrollPos);el.focus({preventScroll:true})}})}).catch(err=>{el.disabled=false;console.error(err);msg('Jelajah tidak dapat dimuat. Coba simulasi per langkah.')})
}
if(a==='sim'){const origin=tab,sy=scrollY;dlg.close();tab=2;draw();scrollTo(0,0);practice.run(i,s,main,days[j??day]?.date||days[day].date,w===undefined?null:()=>{go(0);step(j,+w)},w===undefined?'':days[j].steps[+w].name,()=>{go(origin);scrollTo(0,sy)})}
if(a==='p')practice.click(u,v)
}
setup();practice.init({b,tile,list,ic,go,save});draw()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(r=>{
 const offer=()=>{if(!navigator.serviceWorker.controller||!r.waiting||$('#updateApp'))return
 const banner=document.createElement('div');banner.id='updateApp';banner.innerHTML='<span>Versi baru tersedia. Progres tersimpan.</span><button>Perbarui sekarang</button>';document.body.append(banner)
 banner.querySelector('button').onclick=()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});r.waiting?.postMessage('activate')}
 }
 offer();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')offer()})});return navigator.serviceWorker.ready}).then(async r=>{if(await caches.match('./hero.webp')){offline=true;if($('#offline'))$('#offline').textContent=offlineText()}}).catch(()=>{})
