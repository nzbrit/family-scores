// Fresh copy when online, saved copy when offline or the connection is slow.
const CACHE='family-scores-v3';
const FILES=['./','index.html','darts.html','five-crowns.html','cards.html','help.html','css/style.css','js/home.js','js/help.js','media/help-poster.jpg','js/picker.js','js/darts.js','js/five-crowns.js','js/five-crowns-rules.js','js/cards.js','js/cards-rules.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('family-scores-')&&k!=CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!='GET'||e.request.url.endsWith('.mp4'))return;// video is streamed, never stored
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const own=new URL(e.request.url).origin==location.origin;
  const net=fetch(e.request,own?{cache:'no-cache'}:{}).then(r=>{if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r});
  net.catch(()=>{});
  const hit=await c.match(e.request,{ignoreSearch:e.request.mode=='navigate'});
  if(!hit)return net;
  return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),2500))]);
 })());
});
