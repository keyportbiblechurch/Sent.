const CORE='eote-core-v46',MEDIA='eote-media-v1';
const FILES=['./','index.html','data.json','verses.json','base.json','photos.json','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','favicon.svg','favicon-32.png','eras.json','thumb.png','shapes.json','dict.json',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CORE&&k!==MEDIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(c,max){const ks=await c.keys();for(let i=0;i<ks.length-max;i++)await c.delete(ks[i])}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{caches.open(CORE).then(c=>c.put('index.html',res.clone()));return res}).catch(()=>caches.match('index.html')));return}
 const media=/wikimedia\.org|arcgisonline\.com|opentopomap\.org/.test(u.host);
 const store=media?MEDIA:CORE;
 e.respondWith(caches.match(r).then(hit=>{
  const net=()=>fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(store).then(c=>c.put(r,cp).then(()=>media&&trim(c,900)))}return res});
  if(hit){if(!media&&u.origin===location.origin)net().catch(()=>{});return hit}
  return net();
 }));
});
