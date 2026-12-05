/* Translation server for the 번역 page (core xlate v1.0, RYU 2026-12-05): Cloudflare Pages Function at /api/tr of SpeakWorld.
   RYU's cards could not be registered on Google Cloud or Azure, so the main engine is a free Google Apps Script web app
   (tools/translate/Code.gs, LanguageApp.translate = Google Translate, about 5,000 calls a day). Its address: Cloudflare variable GAS_URL,
   or the GAS constant below. If it fails or is not set: Google Cloud (GOOGLE_KEY) > Microsoft (AZ_KEY + AZ_REGION) > Cloudflare Workers AI (binding AI).
   POST {text, from, to, back} -> {t, back, via}; 503 {err:"nokey"} when nothing is set. PhasaKAO / JeyCampus call it from their own sites (CORS below). */
const GAS = "https://script.google.com/macros/s/AKfycbz4N0lcbqN0qloLnHzNsejA48IO987xFx6tHA-MpaZO7AEPo6YCDAVoi7S3-8SC08InCg/exec";   /* Apps Script web app URL (https://script.google.com/macros/s/…/exec); GAS_URL in Cloudflare wins */
const MAX = 300;
const CODE = {mn: "mn-Cyrl", zh: "zh-Hans"};   /* app language code -> Microsoft code where they differ */
const OK = /^https:\/\/([a-z0-9-]+\.)*(speakworld|kor-app|kor-app-en|phasakao|jeycampus)[a-z0-9-]*\.pages\.dev$|^https:\/\/insoo-commits\.github\.io$|^http:\/\/localhost(:\d+)?$/;
function cors(req){ const o = req.headers.get("Origin") || ""; return OK.test(o) ? {"Access-Control-Allow-Origin": o, "Vary": "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type"} : {}; }
function out(req, obj, status){ return new Response(JSON.stringify(obj), {status: status || 200, headers: Object.assign({"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"}, cors(req))}); }
/* Apps Script: one call gives the translation and the back translation (GET, follows Google's redirect) */
async function gas(url, text, from, to, back){
  const u = url + (url.includes("?") ? "&" : "?") + new URLSearchParams({text, from, to, back: back ? "1" : ""});
  const r = await fetch(u, {redirect: "follow"});
  if (!r.ok) throw new Error("gas " + r.status);
  const j = await r.json(); if (!j.t) throw new Error("gas " + (j.err || "empty"));
  return {t: j.t, back: j.back || ""};
}
async function one(env, text, from, to){
  if (env.GOOGLE_KEY){
    const r = await fetch("https://translation.googleapis.com/language/translate/v2?key=" + encodeURIComponent(env.GOOGLE_KEY), {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({q: text, source: from, target: to, format: "text"})});
    if (!r.ok) throw new Error("google " + r.status);
    const j = await r.json(); return ((((j.data || {}).translations || [])[0]) || {}).translatedText || "";
  }
  if (env.AZ_KEY){
    const u = "https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&from=" + encodeURIComponent(CODE[from] || from) + "&to=" + encodeURIComponent(CODE[to] || to);
    const r = await fetch(u, {method: "POST", headers: {"Ocp-Apim-Subscription-Key": env.AZ_KEY, "Ocp-Apim-Subscription-Region": env.AZ_REGION || "koreacentral", "Content-Type": "application/json"}, body: JSON.stringify([{Text: text}])});
    if (!r.ok) throw new Error("azure " + r.status);
    const j = await r.json(); return (((j[0] || {}).translations || [])[0] || {}).text || "";
  }
  const r = await env.AI.run("@cf/meta/m2m100-1.2b", {text, source_lang: from, target_lang: to});   /* free 10,000 neurons a day; weaker */
  return (r && r.translated_text) || "";
}
export async function onRequestOptions({request}){ return new Response(null, {status: 204, headers: cors(request)}); }
export async function onRequestPost({request, env}){
  const url = env.GAS_URL || GAS, other = env.GOOGLE_KEY || env.AZ_KEY || env.AI;
  if (!url && !other) return out(request, {err: "nokey"}, 503);
  let b; try{ b = await request.json(); }catch(e){ return out(request, {err: "bad"}, 400); }
  const text = String(b.text || "").trim().slice(0, MAX), from = String(b.from || ""), to = String(b.to || "");
  if (!text || !/^[a-z]{2,3}$/.test(from) || !/^[a-z]{2,3}$/.test(to) || from === to) return out(request, {err: "bad"}, 400);
  if (url){ try{ return out(request, Object.assign(await gas(url, text, from, to, b.back), {via: "gas"})); }catch(e){ if (!other) return out(request, {err: "fail"}, 502); } }
  try{
    const t = await one(env, text, from, to);
    const back = b.back && t ? await one(env, t, to, from) : "";
    return out(request, {t, back, via: env.GOOGLE_KEY ? "google" : env.AZ_KEY ? "azure" : "ai"});
  }catch(e){ return out(request, {err: "fail"}, 502); }
}
