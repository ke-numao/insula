// 一度開けばオフラインでも遊べるように、ゲーム本体と書体を端末に保存する
const C='insula-gc3f487ba80',F=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('insula-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const put=(q,r)=>{if(r.ok||r.type==='opaque'){const d=r.clone();caches.open(C).then(c=>c.put(q,d))}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.pathname.startsWith(new URL('parts/',self.registration.scope).pathname))return;
 if(q.mode==='navigate')return e.respondWith(fetch(q).then(r=>put('./',r)).catch(()=>caches.match('./')));
 if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>put(q,r))))});
