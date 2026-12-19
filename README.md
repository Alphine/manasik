# Manasik Interaktif 0.9 · Beta privat

Demo: https://basyid.dev/manasik/ (konfigurasi nginx: `deploy/nginx-manasik.conf`, penyesuaian paket: `deploy/sesuaikan.py`)

## Menempatkan di hosting

Paket Deploy berisi kode aplikasi statis lengkap pada tingkat teratas. Untuk paket Source gunakan hanya isi folder dist sebagai berkas web. Jangan unggah folder server, alat pengujian, dan skrip build ke direktori publik.

1. Buat direktori kosong khusus aplikasi, misalnya public_html/manasik/ di File Manager Hostinger. Untuk subdomain gunakan direktori dokumen subdomain tersebut. Cadangkan instalasi lama sebelum menggantinya.
2. Ekstrak isi Deploy langsung di direktori itu. Pastikan index.html sejajar dengan sw.js, data.json, dan semua aset. Hapus arsip ZIP dari hosting setelah ekstraksi. Gunakan alamat HTTPS yang diakhiri garis miring, misalnya https://domain-anda.id/manasik/.
3. Aktifkan pembatasan akses di hosting bila ingin tetap privat. Salinan ini tidak menyertakan login ChatGPT. Pada server biasa semua berkas web dapat dibaca pengunjung yang memperoleh akses.
4. Tidak memerlukan Node, PHP, MySQL, API key atau CDN untuk pemakaian. Pastikan .js disajikan sebagai JavaScript, .json sebagai application/json, dan .woff2 sebagai font/woff2. Hindari aturan CMS yang mengarahkan semua aset ke halaman HTML. Gunakan validasi ulang HTTP untuk sw.js dan index.html.
5. Cek judul Beta 0.9 di Tentang, tombol Jelajah 3D, pilihan 2D, doa terkait, dan penyimpanan setelah muat ulang. Tunggu indikator Siap offline sebelum menguji tanpa jaringan. Menjalankan index.html melalui file lokal tidak didukung. Buka Manasik-3D.html untuk penggunaan langsung tanpa server. Progres berasal dari penyimpanan per browser dan origin, dapat berbeda pada versi file lokal. Pindah domain tidak memindahkan catatan.

## Pengembangan

- dist/app.js mengatur navigasi, penyimpanan IndexedDB, profil dan kalender. journey.js berisi tahapan. data.json memuat bahan bacaan dan metadata.
- practice.js mengatur latihan, hitungan, dan kuis. visit.js mengendalikan kamera. scenes.js dan engine.js menyusun model Three.js serta penggambaran alternatif saat WebGL tidak tersedia.
- style.css, polish.css, visit.css, friendly.css dan art.js mengatur tampilan. Ikon serta gambar sudah disertakan. Lisensi Three.js, Noto Naskh Arabic, dan Plus Jakarta Sans disertakan bersama berkasnya.
- Untuk uji lokal dari folder Source jalankan python3 -m http.server 8080 --directory dist lalu buka http://localhost:8080/. Gunakan Node 24 untuk node test.mjs dan node verify.mjs.
- Setelah perubahan, naikkan versi cache di dist/sw.js dan perbarui daftar aset. Jalankan python3 portable.py untuk menyusun ulang salinan mandiri dari sumber di dist. Skrip tersebut mengandalkan struktur impor dan tag yang sekarang. Uji kedua versi sebelum mengunggah. Distribusikan kembali isi dist. Untuk rollback gunakan salinan cadangan dengan versi cache baru.
- Modul PHP/MySQL di server hanya eksperimen staging. Tidak terhubung ke aplikasi statis. Baca server/README.md sebelum pengujian terpisah.

## Kesiapan materi

Bahan untuk uji belajar, belum mendapat pengesahan dua peninjau. Periksa materi, hak penggunaan teks dan audio, serta aksesibilitas perangkat nyata sebelum digunakan untuk publik. Rekaman audio belum disediakan. Posisi model, jarak, dan durasi gerak bersifat ilustratif. Tanyakan kasus ibadah khusus kepada pembimbing.

## Jelajah 3D

Pilih Jelajah 3D di beranda. Ketuk peta untuk memilih Mataf, Shafa–Marwa atau Mina. Pilih hari sebelum membuka Mina. Menu ☰ memuat opsi jelajah bebas, senja, tampilan jamaah dan jalur bantu. Progres latihan tersimpan terpisah dari latihan sebelumnya dan mode bebas.

Gerakkan joystick atau tekan WASD atau tombol arah. Seret layar untuk menoleh, tekan V untuk mengubah kamera dan spasi untuk aksi utama. Jalan otomatis berhenti setelah satu putaran atau lintasan. Lontarkan setiap kerikil dengan tombol aksi. Model bersifat ilustratif. Browser tanpa WebGL2 menggunakan perender perangkat lunak dengan resolusi adaptif.

Modul walk.js menangani interaksi, track.js menghitung pergerakan, landscape.js menyusun lingkungan dan perspective.js menggambar tampilan. Jalankan node test.mjs dan node verify.mjs untuk memeriksa aplikasi, kemudian python portable.py untuk membuat ulang berkas tunggal.

## Tur pelataran 0.9

Beranda dan Latihan 3D menyediakan kartu Masjidil Haram, Masjid Nabawi dan Masjid Al-Aqsa. Gunakan Info untuk memilih salah satu dari empat titik pandang per masjid. Tombol Kembali membuka titik sebelumnya. Ketuk peta untuk berpindah antara tur bebas dan latihan. Tur tidak menambah hitungan ibadah. Saat masuk kembali, tur membuka titik pandang terakhir. Semua lokasi berupa model eksterior ilustratif tanpa skala survei.

courts.js memuat geometri dan informasi titik pandang. light.js mengatur material dan pantulan WebGL2. perspective.js menyediakan jalur CPU dengan bayangan statis dan resolusi lebih rendah saat bergerak. V-Ray tidak dibutuhkan. Uji di perangkat sasaran dengan WebGL2 aktif dan nonaktif sebelum peluncuran publik.

Referensi arsitektur

- [Masjidil Haram](https://saudipedia.com/en/grand-mosque)
- [Masjid Nabawi](https://saudipedia.com/en/the-prophet%22s-mosque)
- [Kompleks Al-Aqsa](https://visitpalestine.ps/destinations/jerusalem-2/jerusalem-religious-and-historical-sites/noble-sanctuary/)

## Kunjungan virtual 360° tanpa headset

Di Beranda atau Latihan 3D tekan Kunjungan virtual. Tur dibuka di Masjidil Haram. Ketuk nama lokasi di kiri atas untuk berpindah ke salah satu dari sembilan lokasi. Info menampilkan pilihan titik pandang. Seret untuk menoleh, gunakan joystick atau WASD untuk berjalan, panah untuk melihat dan roda mouse untuk zoom. Putar 360° melakukan satu putaran otomatis.

Sensor gerak bersifat opsional dan memerlukan browser serta izin yang mendukung. Gunakan HTTPS untuk sensor dan WebXR. Jika tidak ada sensor, lanjutkan dengan seret layar. Dalam menu ☰ pilih Headset VR hanya bila menggunakan perangkat WebXR dengan WebGL2. Tombol pilih pada pengontrol memindahkan titik dalam lokasi yang sama. Ganti lokasi melalui layar biasa setelah mengakhiri sesi VR.

Peta kawasan memuat jalan dan bangunan dari osm.js. Lihat LICENSE-osm.txt untuk lisensi ODbL, sumber dan format basis data. Peta menunjukkan objek atau area acuan dan tidak membaca GPS. Ketinggian sebagian bangunan diperkirakan. Pemandangan pejalan kaki adalah model artistik dengan jarak disederhanakan, terpisah dari peta geografis. Bukan foto lapangan atau panduan navigasi. Miqat yang dicontohkan hanya Dzul Hulaifah. Tur Nabawi dan Al-Aqsa terpisah dari urutan haji.

## Real View 0.9

Di beranda pilih Real View, lalu pilih lokasi dan foto. Tombol Jelajah simulasi 360° membuka tur Three.js di kawasan tersebut. Di dalam tur, menu ☰ menyediakan tombol Real View. Peta OpenStreetMap menampilkan objek acuan. Posisi kamera foto koleksi tidak diukur.

MapillaryJS 4.1.2 dari paket npm mapillary-js dimuat secara lokal. Provider foto lokal di real.js menyediakan 13 foto Wikimedia Commons untuk sembilan kawasan tanpa akun atau token. Foto bersifat dokumenter dan dapat berasal dari tahun yang berbeda. Lihat dist/LICENSE-photos.txt dan dist/LICENSE-mapillary.txt. Foto koleksi tidak mencakup panorama bola penuh. Masukkan foto equirectangular 2:1 milik sendiri di panel Mapillary online & foto sendiri. File diproses di perangkat. Mode putar panorama memerlukan WebGL.

### Pencarian foto platform Mapillary

1. Daftarkan aplikasi di [portal pengembang Mapillary](https://www.mapillary.com/dashboard/developers) dan ambil client access token.
2. Uji melalui kolom token di Real View. Pilih titik lalu tekan Cari di Mapillary. Nilai input berada di memori tab sampai dihapus atau halaman dimuat ulang. Jangan gunakan client secret atau token pengguna.
3. Untuk mengaktifkan akses bersama, isi clientToken di dist/mapillary-config.js dengan token klien publik. Isi berkas ini terlihat oleh pengunjung. Perbarui versi cache di dist/sw.js untuk pembaruan deployment lama dan jalankan python portable.py jika berkas portabel perlu ikut diperbarui.
4. Pencarian memeriksa hingga 100 hasil di sekitar titik, menyaring hingga 250 m dan menampilkan hingga 15 pilihan dengan prioritas panorama. Periksa kecocokan foto secara manual. Foto jaringan tidak disertakan dalam ZIP. Tanpa token atau koneksi, koleksi bawaan, tur simulasi, dan peta lokal tetap tersedia.

Uji lokal dengan node test.mjs dan node verify.mjs. Periksa pula navigasi langsung, lisensi sumber dan cakupan panorama setelah memasukkan token aktif.

## Tur 0.9

Tombol Fokus menyembunyikan panel di Jelajah 3D dan Kunjungan Virtual. Tekan Kontrol untuk mengembalikannya. Kamera meredam perubahan sudut dan zoom kecuali bila preferensi kurangi gerakan aktif saat tur dibuka. Jalur CPU menyesuaikan resolusi menurut waktu gambar dan merender ulang saat diam. Ornamen bersifat ilustratif. Tombol unduh HTML di Tentang telah dihapus. Cache aplikasi dan ekspor data profil tetap tersedia.
