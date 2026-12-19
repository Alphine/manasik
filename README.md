# Manasik Interaktif 0.6 · Beta privat

Demo: https://basyid.dev/manasik/ (konfigurasi nginx: `deploy/nginx-manasik.conf`)

## Menempatkan di hosting

Paket Deploy berisi kode aplikasi statis lengkap pada tingkat teratas. Untuk paket Source gunakan hanya isi folder dist sebagai berkas web. Jangan unggah folder server, alat pengujian, dan skrip build ke direktori publik.

1. Buat direktori kosong khusus aplikasi, misalnya public_html/manasik/ di File Manager Hostinger. Untuk subdomain gunakan direktori dokumen subdomain tersebut. Cadangkan instalasi lama sebelum menggantinya.
2. Ekstrak isi Deploy langsung di direktori itu. Pastikan index.html sejajar dengan sw.js, data.json, dan semua aset. Hapus arsip ZIP dari hosting setelah ekstraksi. Gunakan alamat HTTPS yang diakhiri garis miring, misalnya https://domain-anda.id/manasik/.
3. Aktifkan pembatasan akses di hosting bila ingin tetap privat. Salinan ini tidak menyertakan login ChatGPT. Pada server biasa semua berkas web dapat dibaca pengunjung yang memperoleh akses.
4. Tidak memerlukan Node, PHP, MySQL, API key atau CDN untuk pemakaian. Pastikan .js disajikan sebagai JavaScript, .json sebagai application/json, dan .woff2 sebagai font/woff2. Hindari aturan CMS yang mengarahkan semua aset ke halaman HTML. Gunakan validasi ulang HTTP untuk sw.js dan index.html.
5. Cek judul Beta 0.6 di Tentang, tombol Jelajah 3D, pilihan 2D, doa terkait, dan penyimpanan setelah muat ulang. Tunggu indikator Siap offline sebelum menguji tanpa jaringan. Menjalankan index.html melalui file lokal tidak didukung. Buka Manasik-3D.html untuk penggunaan langsung tanpa server. Progres berasal dari penyimpanan per browser dan origin, dapat berbeda pada versi file lokal. Pindah domain tidak memindahkan catatan.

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

## Tur pelataran 0.6

Beranda dan Latihan 3D menyediakan kartu Masjidil Haram, Masjid Nabawi dan Masjid Al-Aqsa. Gunakan Info untuk memilih salah satu dari empat titik pandang per masjid. Tombol Kembali membuka titik sebelumnya. Ketuk peta untuk berpindah antara tur bebas dan latihan. Tur tidak menambah hitungan ibadah. Saat masuk kembali, tur membuka titik pandang terakhir. Semua lokasi berupa model eksterior ilustratif tanpa skala survei.

courts.js memuat geometri dan informasi titik pandang. light.js mengatur material dan pantulan WebGL2. perspective.js menyediakan jalur CPU dengan bayangan statis dan resolusi lebih rendah saat bergerak. V-Ray tidak dibutuhkan. Uji di perangkat sasaran dengan WebGL2 aktif dan nonaktif sebelum peluncuran publik.

Referensi arsitektur

- [Masjidil Haram](https://saudipedia.com/en/grand-mosque)
- [Masjid Nabawi](https://saudipedia.com/en/the-prophet%22s-mosque)
- [Kompleks Al-Aqsa](https://visitpalestine.ps/destinations/jerusalem-2/jerusalem-religious-and-historical-sites/noble-sanctuary/)
