const prefix="manasik-"+encodeURIComponent(self.registration.scope)+"-";const v=prefix+'manasik-beta-13',files=['./','index.html','icon.svg','style.css','app.js','practice.js','journey.js','hero.webp','scenes.webp','art.js','naskh.woff2','jakarta.woff2','friendly.css','three.module.min.js','engine.js','scenes.js','visit.js','visit.css','weave.svg','polish.css','manifest.webmanifest','data.json']
self.oninstall=e=>e.waitUntil(caches.open(v).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))))
self.onactivate=e=>e.waitUntil((async()=>{for(let key of await caches.keys())if(key.startsWith(prefix)&&key!==v)await caches.delete(key);await clients.claim()})())
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(v).then(async c=>(await c.match(e.request))||fetch(e.request)))}
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
