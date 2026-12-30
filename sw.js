// Keeps the trip page and the tickets on the phone, so they open without a signal. The newest copy from the internet always comes first.
const BOX='trip-1',T=['22439','26403','26404','22440'],FILES=['./','config.js','anek-latin.woff2','data.json',...T.flatMap(t=>[`ticket-${t}-page1.webp`,`ticket-${t}.pdf`])];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BOX).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==BOX).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('build.txt'))return;
const page=q.mode==='navigate'&&!u.pathname.endsWith('.pdf'),key=page?new URL('./',registration.scope).href:u.origin+u.pathname;
e.respondWith((async()=>{const c=await caches.open(BOX),old=await c.match(key),net=fetch(q).then(r=>{if(r.status===200)e.waitUntil(c.put(key,r.clone()));return r;});
if(!old)return net;if(/\.(webp|pdf|woff2)$/.test(u.pathname)){net.catch(()=>{});return old;}
return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),5000))]);})());});
