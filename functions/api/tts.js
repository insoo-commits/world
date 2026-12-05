/* Voice for the 번역 page's 듣기 (core xlate v1.1, RYU 2026-12-05 "듣기 버튼은 작동 안된다": phones/PCs often have no voice for
   Swahili, Khmer… so speechSynthesis stayed silent). GET /api/tts?l=sw&t=Naomba%20maji -> audio/mpeg from Google Translate's speech,
   cached at Cloudflare for 30 days. A language Google cannot speak answers 404 and the page falls back to the device voice. */
const OK = /^https:\/\/([a-z0-9-]+\.)*(speakworld|kor-app|kor-app-en|phasakao|jeycampus)[a-z0-9-]*\.pages\.dev$|^https:\/\/insoo-commits\.github\.io$|^http:\/\/localhost(:\d+)?$/;
export async function onRequestGet({request, waitUntil}){
  const u = new URL(request.url), l = u.searchParams.get("l") || "", t = (u.searchParams.get("t") || "").trim().slice(0, 200);
  const o = request.headers.get("Origin") || "", h = OK.test(o) ? {"Access-Control-Allow-Origin": o, "Vary": "Origin"} : {};
  if (!t || !/^[a-z]{2,3}(-[A-Z]{2})?$/.test(l)) return new Response("bad", {status: 400, headers: h});
  const cache = caches.default, key = new Request("https://tts.cache/" + l + "/" + encodeURIComponent(t));
  let r = await cache.match(key);
  if (!r){
    const g = await fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + encodeURIComponent(l) + "&q=" + encodeURIComponent(t),
      {headers: {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36", "Referer": "https://translate.google.com/"}});
    const ct = g.headers.get("Content-Type") || "";
    if (!g.ok || !/audio/.test(ct)) return new Response("no voice", {status: 404, headers: h});
    r = new Response(await g.arrayBuffer(), {headers: {"Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=2592000"}});
    waitUntil(cache.put(key, r.clone()));
  }
  const out = new Response(r.body, r); for (const k in h) out.headers.set(k, h[k]); return out;
}
