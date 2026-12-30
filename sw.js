// Keeps this app's own files on the device, so it opens without waiting for the network. Newer copies are fetched behind it for next time.
const APP='my-feed',CACHE=APP+'-2',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','public-sans.woff2','public-sans-ext.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith(APP+'-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
 const u=new URL(e.request.url),root=new URL('./',location);if(e.request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const key=e.request.mode==='navigate'?root.href:u.origin+u.pathname;
 const fresh=caches.open(CACHE).then(c=>fetch(key,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(key,r.clone());return r}));
 e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(r=>r||fresh));e.waitUntil(fresh.catch(()=>{}));
});
