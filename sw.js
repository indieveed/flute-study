
const prefix = 'flute-study-' + self.registration.scope + '-';
const cacheName = prefix + 'c39623e3c521';
const files = ["index.html","style.css","app.js","assets/bravura-LICENSE.txt","assets/bravura.woff2","assets/cello-drone.flac","assets/cello-recording.txt","assets/concert-flute.glb","assets/flute-notes.mp3","assets/flute-recording.txt","assets/sans-LICENSE.txt","assets/sans.woff2","assets/serif-LICENSE.txt","assets/serif.woff2","assets/three-LICENSE.txt"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const name of await caches.keys()) if (name.startsWith(prefix) && name!==cacheName) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  const scope=new URL(self.registration.scope);
  if (url.origin!==scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path=url.pathname.slice(scope.pathname.length) || 'index.html';
  if (!files.includes(path)) return;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(new URL(path,scope))).then(hit=>hit || fetch(event.request)));
});
