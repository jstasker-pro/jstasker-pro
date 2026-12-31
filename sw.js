/* Service worker: Firebase files cache-first (fast start); our files network-first with a 2.5s limit, then the saved copy. Offline: saved copy or a friendly page. */
const C='jsp-shell-v1';
const OFFLINE='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>JS TASKER PRO</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#eef2f7;color:#0f172a;font-family:system-ui,sans-serif;text-align:center}@media(prefers-color-scheme:dark){body{background:#0b1220;color:#e8eefc}}.i{width:92px;height:92px;border-radius:28px;background:rgba(100,116,139,.15);display:grid;place-items:center;margin:0 auto 12px;color:#64748b}h2{margin:0 0 6px}p{margin:0 0 16px;color:#64748b}button{border:0;border-radius:14px;padding:13px 26px;font-weight:700;font-size:15px;background:linear-gradient(90deg,#00c98d,#00b4e6);color:#04231a}</style></head><body><div><div class="i"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8.8a15 15 0 0 1 4-2.6M22 8.8a15 15 0 0 0-11-3.7M5 12.9a10 10 0 0 1 3.6-2.2M19 12.9a10 10 0 0 0-4.4-2.6M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/></svg></div><h2>No internet connection</h2><p>Check your Wi-Fi or mobile data, then try again.</p><button onclick="location.reload()">Try again</button></div><script>addEventListener("online",()=>location.reload())</script></body></html>';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 const fb=/^https:\/\/www\.gstatic\.com\/firebasejs\//.test(r.url);
 const ok=u.origin===location.origin||fb;
 if(!ok||/\.apk$/.test(u.pathname))return;
 const put=res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res};
 if(fb){/* versioned Firebase files never change: cache first = fast start */
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(put)).catch(()=>new Response('',{status:503})));return}
 /* our own files: network first, but if the network is slow (2.5s) use the saved copy now and refresh it in the background */
 e.respondWith((async()=>{
  const net=fetch(r).then(put);
  try{
   const res=await Promise.race([net,new Promise(ok=>setTimeout(()=>ok(null),2500))]);
   if(res)return res;
   const m=await caches.match(r,{ignoreSearch:true});
   return m||await net;
  }catch(err){
   const m=await caches.match(r,{ignoreSearch:true});if(m)return m;
   if(r.mode==='navigate'){const i=await caches.match('index.html',{ignoreSearch:true})||await caches.match('./',{ignoreSearch:true});if(i)return i;return new Response(OFFLINE,{headers:{'Content-Type':'text/html;charset=utf-8'}})}
   return new Response('',{status:503})}
 })());
});
