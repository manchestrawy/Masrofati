const prefix='masrofati:'+self.registration.scope+':',cache=prefix+'3';
const paths=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cache);
 await c.addAll(paths.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cache)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'&&r.url.startsWith(self.registration.scope)){
   e.respondWith((async()=>{
     const c=await caches.open(cache),ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),3500);
     try{
       const response=await fetch(r,{cache:'no-store',signal:ctrl.signal});
       if(response.ok&&response.headers.get('content-type')?.includes('text/html')){await c.put(paths[0],response.clone());return response}
       return (await c.match(paths[0]))||response;
     }catch(err){return (await c.match(paths[0]))||Response.error()}finally{clearTimeout(timer)}
   })());
 }else if(paths.includes(r.url)){e.respondWith(caches.open(cache).then(c=>c.match(r.url)).then(v=>v||fetch(r)))}
});
