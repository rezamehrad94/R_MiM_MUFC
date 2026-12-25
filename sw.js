const C='mu-v16',KC='mu-kits',CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
const F=['./','index.html','app.js','style.css','config.js','legends.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png','kits/index.json',CDN];
// the app itself: each file is cached on its own, so one failed download cannot stop the install
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))))});
// kits live in their own cache that is never deleted on an update; kits found in older caches are moved over
self.addEventListener('activate',e=>e.waitUntil((async()=>{const kc=await caches.open(KC);
 for(const k of await caches.keys()){if(k==C||k==KC)continue;const c=await caches.open(k);
  for(const r of await c.keys())if(/\/kits\/.+\.(png|jpe?g|webp)$/i.test(r.url)){const m=await c.match(r);if(m)await kc.put(r,m)}await caches.delete(k)}
 await clients.claim()})()));
const keep=(r,x)=>{if(x.ok||x.type=='opaque'){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x};
// kit images: saved once, then always served from the device (size does not matter); checked again at most once a week
async function kit(r){const c=await caches.open(KC),m=await c.match(r,{ignoreSearch:true});
 if(m){const d=Date.parse(m.headers.get('date')||'');if(d&&Date.now()-d>6048e5)fetch(r.url,{cache:'no-cache'}).then(x=>x.ok&&c.put(r,x)).catch(()=>{});return m}
 const x=await fetch(r);if(x.ok)c.put(r,x.clone());return x}
// everything else: network first, but give up after 4s so a weak connection falls back to the saved copy
const net=r=>Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,4000))]);
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
if(u.origin==location.origin&&/\/kits\/.+\.(png|jpe?g|webp)$/i.test(u.pathname))e.respondWith(kit(r));
else if(u.origin==location.origin&&/\.(png|woff2?)$/.test(u.pathname))e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{const f=fetch(r).then(x=>keep(r,x)).catch(()=>m);return m||f}));
else if(u.origin==location.origin)e.respondWith(net(r).then(x=>keep(r,x)).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
else if(['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(u.host))e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>keep(r,x))))});
