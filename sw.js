/* multi-language base app (from PhasaLAO v4.52). Language packs: lang/<code>/ (config.js, data.js, lang.js, audio/) */
const SHELL="speakworld-shell-v0.11.3",AUD="lao-audio-v2";/* AUD: PhasaLAO-era audio cache name, only deleted here */
const LANGS=["lo","th","rw","sw","km","bn","vi","ne","id","mn"];/* language codes; saved clips of each language: IndexedDB "audio-<code>" */
const JS="speakworld-js",STC="speakworld-static";/* STC: pictures, fonts, CSS, kept across versions (refreshed in the background) *//* versioned scripts (app.js?v=…, lang/<code>/data.js?v=…) live here, kept across versions, only the newest of each file kept */
/* RYU 2026-11-29: a language's audio/index.js is kept when that language is first used, not all of them at install (1 MB at the first start) */
const FILES=(["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-32.png","icon-512.png","header.svg","header-day.svg","img/ele/main.webp","img/ele/happy.webp","img/ele/think.webp","img/ele/try.webp","intro.js","intro.css","img/qr.svg","langs.js","img/world/wide.jpg","img/world/phone.jpg"]);
/* Audio clips live in IndexedDB ("audio-<code>" per language, store "c", key = clip name, value = ArrayBuffer).
   They used to live in CacheStorage, but with 16k entries iPhone needs 10-15 s just to open CacheStorage,
   which blocked offline launches. CacheStorage now only holds the ~10 app files. */
const _db={};const ADB=c=>_db[c]||(_db[c]=new Promise((res,rej)=>{const r=indexedDB.open("audio-"+c,1);r.onupgradeneeded=()=>r.result.createObjectStore("c");r.onsuccess=()=>res(r.result);r.onerror=()=>{delete _db[c];rej(r.error)}}));
const aget=(c,k)=>ADB(c).then(db=>new Promise(res=>{const q=db.transaction("c").objectStore("c").get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})).catch(()=>null);
const aput=(c,k,v)=>ADB(c).then(db=>new Promise(res=>{const tx=db.transaction("c","readwrite");tx.objectStore("c").put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)})).catch(()=>false);
const mp3=b=>new Response(b,{headers:{"Content-Type":"audio/mpeg","Content-Length":String(b.byteLength)}});

self.addEventListener("install",e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.all(
  FILES.map(f=>fetch(new Request(f,{cache:"reload"})).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{}))
  .concat(LANGS.flatMap(c=>["_gap150","_gap450","_gap900"].map(k=>fetch("lang/"+c+"/audio/"+k+".mp3",{cache:"reload"}).then(r=>r.ok?r.arrayBuffer().then(b=>aput(c,k,b)):0).catch(()=>{}))))
)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith("speakworld-shell-")&&k!==SHELL)||(k.startsWith("lao-audio-")&&k!==AUD)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.pathname.includes("/audio/p/"))return;/* v3.44 bundle packs (Cloudflare copy): the app keeps them in IndexedDB itself */
  const am=/\/lang\/([a-z]+)\/audio\/[^/]+\.mp3$/.exec(u.pathname);
  if(am){const c=am[1],v=u.searchParams.get("v"),k=u.pathname.split("/").pop().slice(0,-4)+(v?"@"+v:"");
    e.respondWith(aget(c,k).then(b=>{if(b)return mp3(b);
      return fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(cl.arrayBuffer().then(b=>aput(c,k,b)).catch(()=>{}))}return r})
        // offline and not in IndexedDB yet: last try the old audio cache (only until the page has moved it over)
        .catch(()=>caches.has(AUD).then(h=>h?caches.open(AUD).then(c=>c.match("audio/"+k+".mp3")):null).then(m=>m||Response.error()))}));return}
  if(u.origin!==location.origin)return;
  // app.js?v=…, lang/<code>/*.js?v=…: the version in the URL never changes content, so cache first; downloaded once per version
  if(u.pathname.endsWith(".js")&&u.searchParams.has("v")){
    e.respondWith(caches.open(JS).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(c.put(e.request,cl).then(()=>c.keys()).then(ks=>Promise.all(ks.filter(q=>q.url!==e.request.url&&new URL(q.url).pathname===u.pathname).map(q=>c.delete(q)))))}return r})
      .catch(()=>c.match(e.request,{ignoreSearch:true}).then(m=>m||Response.error())))));return}
  // RYU 2026-11-29 (faster start): pictures, fonts and versioned CSS: the saved copy at once, refreshed quietly for next time
  if(e.request.mode!=="navigate"&&(/\.(woff2?|ttf|webp|jpe?g|png|svg|ico)$/.test(u.pathname)||(u.pathname.endsWith(".css")&&u.searchParams.has("v")))){
    const fresh=fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(caches.open(STC).then(c=>c.put(e.request,cl)))}return r});
    e.respondWith(caches.match(e.request).then(m=>{if(m){e.waitUntil(fresh.catch(()=>{}));return m}return fresh.catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||Response.error()))}));return}
  // other app files: network first (so updates show right away), but after 5 s on a slow network (v4.32 RYU: = PhasaKAO) use the saved copy
  const key=e.request.mode==="navigate"?"index.html":e.request;
  const cached=()=>caches.open(SHELL).then(c=>c.match(key,{ignoreSearch:true}).then(m=>m||(e.request.mode==="navigate"?c.match("index.html"):null)));
  const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(caches.open(SHELL).then(c=>c.put(key,cl)))}return r});
  e.respondWith(new Promise(res=>{let done=false;const go=r=>{if(!done&&r){done=true;res(r)}};
    const t=setTimeout(()=>cached().then(go),5000);
    net.then(r=>{clearTimeout(t);go(r)}).catch(()=>{clearTimeout(t);cached().then(m=>{go(m||Response.error())})})}))});
