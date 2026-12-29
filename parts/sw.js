// 一度開けば、通信がなくても見られるように端末に保存する
const C='parts-7c8c0d75',F=['./', 'index.html', 'app.js', 'three.js', 'OrbitControls.js', 'parts.json', 'parts.bin', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('parts-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin&&!e.request.url.includes('?r='))e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(h=>h||fetch(e.request)))});
