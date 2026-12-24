const C='mu-v15',CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
const F=['./','index.html','app.js','style.css','config.js','legends.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png','kits/index.json',CDN];
// each file is cached on its own, so one failed download can no longer stop the whole install
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{await Promise.all(F.map(u=>c.add(u).catch(()=>{})));try{const j=await(await fetch('kits/index.json')).json();await Promise.all(j.packs.flatMap(p=>['home','away','third','gk'].map(f=>c.add(`kits/${p.id}/${f}.png`).catch(()=>{}))))}catch{}}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const keep=(r,x)=>{if(x.ok||x.type=='opaque'){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x};
// images and fonts: saved copy shows instantly and is refreshed in the background
// everything else: network first, but give up after 4s so a weak connection falls back to the saved copy
const net=r=>Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,4000))]);
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
if(u.origin==location.origin&&/\.(png|woff2?)$/.test(u.pathname))e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{const f=fetch(r).then(x=>keep(r,x)).catch(()=>m);return m||f}));
else if(u.origin==location.origin)e.respondWith(net(r).then(x=>keep(r,x)).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
else if(['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(u.host))e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>keep(r,x))))});
