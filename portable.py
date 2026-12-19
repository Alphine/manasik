from pathlib import Path
from base64 import b64encode
import json,re
d=Path(__file__).parent/'dist'
def url(t,f):return 'data:'+t+';base64,'+b64encode((d/f).read_bytes()).decode()
def module(f):return (d/f).read_text(encoding='utf-8')
js=module('app.js').replace("await fetch('data.json').then(r=>r.json())",module('data.json')).replace('src="icon.svg"','src="'+url('image/svg+xml','icon.svg')+'"')
js=js.split("if('serviceWorker'in navigator)")[0].replace("offline=false","offline=true")
js=js.replace('Siap offline · beta 0.9','Versi portabel · beta 0.9').replace("Pasang ke layar utama melalui menu peramban.","Versi portabel. Simpan berkas ini untuk digunakan tanpa jaringan.")
src="import * as T from '"+url('text/javascript','three.module.min.js')+"';\n"
for f,exp in [('art','shortcuts,heading,art'),('journey','journey'),('engine','view,build'),('scenes','model'),('visit','createVisit'),('practice','practice'),('track','track,angle0,pass,spawn,tau'),('light','illuminate'),('courts','tours,court'),('perspective','perspective,glide,focusMode'),('osm','districts'),('pilgrimage','itinerary,accessible,valley,geoPoint'),('atlas','atlas'),('landscape','landscape'),('photos','photos'),('mapillary-config','clientToken'),('zoom','photoZoom'),('real','realView,photoProvider,nearbyImages'),('vr','visit360'),('walk','explore')]:
 code=re.sub('^import .*','',module(f+'.js'),flags=re.M).replace('export ','').replace("await import('./visit.js')","{createVisit}")
 src+='const {'+exp+'}=(()=>{'+code+'\nreturn {'+exp+'}})();\n'
src+=re.sub('^import .*','',js,flags=re.M).replace("import('./walk.js')","Promise.resolve({explore})")
for path in d.glob('rv-*.jpg'):
 src=src.replace('"'+path.name+'"','"'+url('image/jpeg',path.name)+'"')
html=module('index.html').replace('<script defer src="mapillary.js"></script>','<script>'+module('mapillary.js').replace('</script','<\\/script')+'</script>')
css='\n'.join(module(n+'.css') for n in ['style','polish','visit','friendly','walk','mapillary','real'])
for name,mime in [('weave.svg','image/svg+xml'),('scenes.webp','image/webp'),('hero.webp','image/webp'),('jakarta.woff2','font/woff2'),('naskh.woff2','font/woff2')]:
 if name.endswith('.webp'):
  key=name.split('.')[0]
  css=css.replace('url('+name+')','var(--'+key+')')
  src="""{const bin=atob('"""+b64encode((d/name).read_bytes()).decode()+"""');const img=new Uint8Array(bin.length);for(let i=0;i<img.length;i++)img[i]=bin.charCodeAt(i);document.documentElement.style.setProperty('--"""+key+"""','url('+URL.createObjectURL(new Blob([img],{type:'image/webp'}))+')')}
"""+src
 else:css=css.replace('url('+name+')','url('+url(mime,name)+')')
html=re.sub('<link [^>]+>','',html).replace('<body>','<style>'+css+'</style><body>')
html=html.replace('<script type=module src="app.js"></script>','<script type=module>'+src.replace('</script','<\\/script')+'</script>')
for name in ['LICENSE-mapillary.txt','LICENSE-photos.txt','LICENSE-jakarta.txt','LICENSE-three.txt','LICENSE-osm.txt','LICENSE-naskh.txt']:
 html+='\n<!-- '+module(name)+' -->'
(d/'Manasik-3D.html').write_text(html,encoding='utf-8',newline='\n')
