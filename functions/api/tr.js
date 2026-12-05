/* Translation server for the 번역 page (core xlate v1.0, RYU 2026-12-05): Cloudflare Pages Function at /api/tr of SpeakWorld.
   Microsoft Translator (Azure, Free F0 = 2 million characters a month; past that F0 just refuses, it never bills).
   Order: Google (secret GOOGLE_KEY) > Microsoft (AZ_KEY + AZ_REGION) > Cloudflare Workers AI.
   Without a Microsoft key it uses Cloudflare Workers AI (m2m100) when the Pages project has a Workers AI binding named AI.
   The key is in Cloudflare Pages > speakworld > Settings > Variables and Secrets: AZ_KEY (secret), AZ_REGION (koreacentral).
   POST {text, from, to, back} -> {t, back}; 503 {err:"nokey"} while the key is not set. PhasaKAO / JeyCampus call it from their own sites (CORS below). */
const MAX = 300;
const CODE = {mn: "mn-Cyrl", zh: "zh-Hans"};   /* app language code -> Microsoft code where they differ */
const OK = /^https:\/\/([a-z0-9-]+\.)*(speakworld|kor-app|kor-app-en|phasakao|jeycampus)[a-z0-9-]*\.pages\.dev$|^http:\/\/localhost(:\d+)?$/;
function cors(req){ const o = req.headers.get("Origin") || ""; return OK.test(o) ? {"Access-Control-Allow-Origin": o, "Vary": "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type"} : {}; }
function out(req, obj, status){ return new Response(JSON.stringify(obj), {status: status || 200, headers: Object.assign({"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"}, cors(req))}); }
async function tr(env, text, from, to){
  if (env.GOOGLE_KEY){   /* Google Cloud Translation v2 (500,000 characters a month free), first when its key is set (RYU 2026-12-05) */
    const r = await fetch("https://translation.googleapis.com/language/translate/v2?key=" + encodeURIComponent(env.GOOGLE_KEY), {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({q: text, source: from, target: to, format: "text"})});
    if (!r.ok) throw new Error("google " + r.status);
    const j = await r.json(); return ((((j.data || {}).translations || [])[0]) || {}).translatedText || "";
  }
  if (!env.AZ_KEY){   /* no Microsoft key yet: Cloudflare Workers AI (binding "AI", free 10,000 neurons a day, no card; weaker than Microsoft) */
    const r = await env.AI.run("@cf/meta/m2m100-1.2b", {text, source_lang: from, target_lang: to});
    return (r && r.translated_text) || "";
  }
  const u = "https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&from=" + encodeURIComponent(CODE[from] || from) + "&to=" + encodeURIComponent(CODE[to] || to);
  const r = await fetch(u, {method: "POST", headers: {"Ocp-Apim-Subscription-Key": env.AZ_KEY, "Ocp-Apim-Subscription-Region": env.AZ_REGION || "koreacentral", "Content-Type": "application/json"}, body: JSON.stringify([{Text: text}])});
  if (!r.ok) throw new Error("azure " + r.status);
  const j = await r.json(); return (((j[0] || {}).translations || [])[0] || {}).text || "";
}
export async function onRequestOptions({request}){ return new Response(null, {status: 204, headers: cors(request)}); }
export async function onRequestPost({request, env}){
  if (!env.GOOGLE_KEY && !env.AZ_KEY && !env.AI) return out(request, {err: "nokey"}, 503);
  let b; try{ b = await request.json(); }catch(e){ return out(request, {err: "bad"}, 400); }
  const text = String(b.text || "").trim().slice(0, MAX), from = String(b.from || ""), to = String(b.to || "");
  if (!text || !/^[a-z]{2,3}$/.test(from) || !/^[a-z]{2,3}$/.test(to) || from === to) return out(request, {err: "bad"}, 400);
  try{
    const t = await tr(env, text, from, to);
    const back = b.back && t ? await tr(env, t, to, from) : "";
    return out(request, {t, back});
  }catch(e){ return out(request, {err: "fail"}, 502); }
}
