const V='ost-flashcards-v2';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install', e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || u.origin!==self.location.origin) return;
  // images: cache-first (immutable)
  if(u.pathname.includes('/img/')){
    e.respondWith(caches.open(V).then(async c=>{ const hit=await c.match(e.request); if(hit) return hit; const res=await fetch(e.request); c.put(e.request,res.clone()); return res; }).catch(()=>fetch(e.request)));
    return;
  }
  // everything else (index.html, manifest, icons): network-first so updates show immediately, fallback to cache when offline
  e.respondWith(
    fetch(e.request).then(res=>{ const cl=res.clone(); caches.open(V).then(c=>c.put(e.request,cl)); return res; })
      .catch(()=> caches.match(e.request).then(r=> r || caches.match('./index.html')))
  );
});
