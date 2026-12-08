const CACHE='meutreino-v6';
const FILES=['./','index.html','style.css','app.js','anim.js','evo.js','data.js','gym.js','theme.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('meutreino-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// Com internet busca a versão nova; sem internet usa a cópia guardada
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{
  if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)))}
  return r.ok?r:caches.match(e.request,{ignoreSearch:true}).then(c=>c||r);
 }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
