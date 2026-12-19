export function journey({type,gender,early,nafar}){
const t=type==='Tamattu’',w=gender==='Wanita',i=type==='Ifrad',sai=t||!early
const cut=w?'Potong sedikit ujung rambut, jangan menggundul kepala.':'Cukur atau pendekkan rambut secara merata.'
const tawaf=(name,h='Rukun')=>[name,h,'Mulai sejajar Hajar Aswad. Kelilingi Ka’bah tujuh kali berlawanan arah jarum jam dengan Ka’bah di kiri. Tetap di luar Hijr Isma’il. '+(w?'Tunda tawaf saat haid atau nifas. Konsultasikan jadwal dengan pembimbing.':''),'Memotong jalur melalui Hijr atau berdesakan untuk menyentuh batu.',7,0,'Al-Bukhari 1613, Muslim 1218']
const walk=['Sa’i '+(t?'umrah':'haji'),'Rukun','Setelah tawaf, tempuh tujuh lintasan dari Shafa hingga berakhir di Marwa. '+(w?'Berjalan biasa, termasuk di zona hijau. Setelah tawaf yang sah, sa’i dapat dilakukan saat haid.':'Berlari kecil di antara dua penanda hijau bila memungkinkan.'),'Menghitung perjalanan pulang pergi sebagai satu lintasan.',11,1]
const days=[
['Sebelum 8 Dzulhijjah',t?'Persiapan & Umrah':'Kedatangan di Makkah','bag','Miqat dan Makkah',[
['Persiapan ihram','Sunnah','Mandi sebelum berniat masuk ibadah. '+(w?'Kenakan busana yang menutup aurat, tanpa cadar dan sarung tangan.':'Kenakan dua helai kain ihram. Wewangian boleh dipakai di badan sebelum ihram.'),'Menganggap pakaian saja sudah memulai ihram.',4,null,'Al-Bukhari 1542, 1838 dan Muslim 1177'],
['Niat di miqat','Rukun','Niatkan '+(t?'umrah':i?'haji saja':'umrah dan haji sekaligus')+' di miqat, batas memulai ihram. Niat masuk ibadah adalah rukun. Memulainya dari miqat adalah wajib. Lanjutkan dengan talbiyah, seruan memenuhi panggilan Allah.','Melewati miqat tanpa ihram ketika sudah berniat menunaikan manasik.',2],
['Masuk Masjidil Haram','Sunnah','Baca doa masuk masjid. Ikuti jalur masuk sesuai arahan petugas.','Mengkhususkan lafal tertentu saat pertama melihat Ka’bah tanpa dasar.',6,null,'Muslim 713'],
tawaf(t?'Tawaf umrah':'Tawaf qudum',t?'Rukun':'Sunnah'),
['Salat dua rakaat','Sunnah','Setelah tawaf, salat dua rakaat di belakang Maqam Ibrahim bila memungkinkan. Minum air zamzam.','Menghalangi orang yang sedang tawaf.',10],
...(t||early?[walk]:[]),...(t?[['Tahallul umrah','Wajib',cut+' Dengan ini rangkaian umrah selesai dan larangan ihram berakhir.','Memotong rambut sebelum selesai sa’i.']]:[])]],
['8 Dzulhijjah','Tarwiyah di Mina','tent','Makkah → Mina',[
...(t?[['Ihram haji','Rukun','Sekitar waktu duha, niatkan haji dari tempat tinggal di Makkah. Mulai kembali talbiyah.','Mengira ihram umrah mencakup haji tamattu’.',1]]:[]),
['Bermalam di Mina','Sunnah',(t?'Berangkat ke Mina. ':'Tetap dalam ihram sejak miqat dan menuju Mina. ')+'Salat Zuhur hingga Subuh pada waktunya. Salat empat rakaat diringkas menjadi dua tanpa digabung.','Menyamakan malam ini dengan kewajiban bermalam pada hari Tasyriq.',1]]],
['9 Dzulhijjah','Wukuf di Arafah','mount','Arafah',[
['Wukuf','Rukun','Berangkat setelah matahari terbit. Gabungkan Zuhur dan Asar pada waktu Zuhur dan ringkas masing-masing menjadi dua rakaat. Berdiam di dalam batas Arafah, berdoa menghadap kiblat.','Berada di luar batas Arafah atau menganggap harus mendaki bukit.',14],
['Menunggu matahari terbenam','Wajib','Bila wukuf sejak siang, tetap di Arafah hingga matahari terbenam. Setelah itu bergerak ke Muzdalifah bersama rombongan.','Meninggalkan Arafah lebih awal tanpa berkonsultasi.',14]]],
['Malam 10 Dzulhijjah','Mabit di Muzdalifah','moon','Muzdalifah',[
['Bermalam di Muzdalifah','Wajib','Gabungkan Magrib dan Isya dengan Isya dua rakaat. Bermalam di Muzdalifah. Untuk kondisi lemah, tanyakan keringanan berangkat setelah tengah malam kepada pembimbing.','Langsung menuju Mina tanpa memperhatikan ketentuan bermalam.'],
['Dzikir setelah Subuh','Sunnah','Selepas salat Subuh, berdoa menghadap kiblat sampai langit terang. Bergerak ke Mina sebelum matahari terbit.','Menganggap kerikil hanya boleh diambil di Muzdalifah.',15]]],
['10 Dzulhijjah','Hari Nahr','sun','Mina dan Makkah',[
['Lontar Aqabah','Wajib','Lontar tujuh kerikil satu per satu ke tempat lontaran Aqabah. Hentikan talbiyah saat mulai melontar. Bertakbir setiap lemparan.','Melempar semua kerikil sekaligus.',16,2],
...(!i?[['Hadyu','Wajib','Atur penyembelihan hewan melalui penyelenggara. Bila tidak mendapatkannya, bahas ketentuan puasa tiga hari pada masa haji dan tujuh hari setelah kembali dengan pembimbing.','Menyamakan hadyu dengan denda pelanggaran.',18,null,'QS Al-Baqarah 196']]:[]),
['Cukur atau potong rambut','Wajib',cut+' Tanyakan batas tahallul awal dan akhir kepada pembimbing.','Menganggap semua larangan otomatis berakhir setelah cukur saja.',null,3],
tawaf('Tawaf ifadhah'),...(sai?[['Sa’i haji',...walk.slice(1)]]:[])]],
...[11,12,...(nafar?[13]:[])].map(n=>[n+' Dzulhijjah','Tasyriq di Mina','tent','Mina',[
['Mabit di Mina','Wajib','Bermalam di Mina pada malam '+n+' Dzulhijjah. Ikuti jadwal rombongan.','Meninggalkan tempat bermalam tanpa memahami ketentuan uzur.',19,null,'QS Al-Baqarah 203, Al-Bukhari 1745'],
['Lontar tiga jumrah','Wajib','Sesudah zawal (matahari melewati titik tertinggi), lontar Sughra, Wustha, lalu Kubra. Masing-masing tujuh kerikil. Berdoa setelah dua jumrah pertama. '+(n===12&&!nafar?'Nafar awal berarti keluar dari Mina sebelum Magrib hari ini.':n===13?'Selesai melontar, tinggalkan Mina (nafar tsani).':''),'Mendahulukan Kubra atau melontar sebelum waktunya. Khilaf pada hari ke-13 dibahas bersama pembimbing.',17,2,'Muslim 1299b, Al-Bukhari 1751–1752']]]),
['Sebelum pulang','Tawaf wada’','cube','Makkah',[[...tawaf('Tawaf perpisahan','Wajib').slice(0,2),'Lakukan tawaf tujuh putaran sebagai ibadah penutup sebelum meninggalkan Makkah. '+(w?'Wanita haid dan nifas mendapat pengecualian untuk wada’.':''),'Menyamakan pengecualian wada’ dengan tawaf ifadhah. Ada khilaf tentang penggabungan keduanya.',7,0,'Al-Bukhari 1755, Muslim 1328']]]]
return days.map(([date,title,icon,place,steps])=>({date,title,icon,place,steps:steps.map(([name,law,how,err,d,sim,ref='Muslim 1218'],j)=>({name,law,how,err,d,sim,ref,key:date+' '+name,icon:sim===0?'cube':sim===1?'route':sim===2?'target':j===0?'shirt':j===1?'pin':'book'}))}))
}
