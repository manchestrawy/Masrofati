const prefix='masrofati:'+self.registration.scope+':',cache=prefix+'2'
const paths=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(paths)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cache)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
const r=e.request,url=r.mode==='navigate'?paths[0]:r.url
if(r.method==='GET'&&paths.includes(url))e.respondWith(caches.open(cache).then(c=>c.match(url)).then(v=>v||fetch(r)))
})
