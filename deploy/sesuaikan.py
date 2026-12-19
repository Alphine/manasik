"""Penyesuaian untuk basyid.dev, dijalankan setiap kali paket Source baru disalin ke repo ini. Aman diulang.
   python deploy/sesuaikan.py <nomor-cache>   lalu: python portable.py, node test.mjs, node verify.mjs
Gagal dengan pesan bila pola di paket baru berubah, supaya tidak ada yang terlewat diam-diam."""
import re,sys
from pathlib import Path
r=Path(__file__).resolve().parent.parent; d=r/'dist'
def ubah(p,f):
    s=p.read_bytes().decode('utf-8'); n=f(s)
    if n!=s: p.write_bytes(n.encode('utf-8')); print('diubah',p.relative_to(r))
def ganti(a,b):
    def f(s):
        if b in s: return s
        assert s.count(a)==1,'pola tidak ditemukan: '+a
        return s.replace(a,b)
    return f
# 1. Gambar besar memakai WebP (hero.webp dan scenes.webp disimpan di repo ini)
for n in ('hero','scenes'):
    assert (d/(n+'.webp')).exists()
    if (d/(n+'.png')).exists():
        (d/(n+'.png')).unlink(); print('dihapus',n+'.png  (bila gambarnya berubah, buat ulang WebP kualitas 85)')
for p in [*d.glob('*.css'),d/'index.html',d/'app.js',d/'sw.js',r/'verify.mjs',r/'test.mjs']:
    ubah(p,lambda s:re.sub(r'\b(hero|scenes)\.png',r'\1.webp',s))
# 2. Service worker: berkas segar dari server saat versi baru dipasang, nomor cache naik
ubah(d/'sw.js',ganti('c.addAll(files)',"c.addAll(files.map(f=>new Request(f,{cache:'reload'})))"))
ubah(d/'sw.js',lambda s:re.sub(r'manasik-beta-\d+','manasik-beta-'+str(int(sys.argv[1])),s))
# 3. MapillaryJS: filter kosong tanpa new Function, supaya CSP tidak perlu 'unsafe-eval'
ubah(d/'mapillary.js',ganti('createFilter(e){return new Function(','createFilter(e){if(this._compile(e)==="true")return()=>!0;return new Function('))
# 4. portable.py: UTF-8 di Windows dan gambar WebP
ubah(r/'portable.py',lambda s:s.replace('read_text()',"read_text(encoding='utf-8')").replace('write_text(html)',"write_text(html,encoding='utf-8',newline='\\n')").replace('image/png','image/webp').replace('.png','.webp'))
# 5. Tautan demo di README
ubah(r/'README.md',lambda s:s if 'basyid.dev/manasik' in s else re.sub(r'^(# .*\n)',r'\1\nDemo: https://basyid.dev/manasik/ (konfigurasi nginx: `deploy/nginx-manasik.conf`, penyesuaian paket: `deploy/sesuaikan.py`)\n',s.replace('\r\n','\n'),count=1))
