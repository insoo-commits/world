/* AI 질문 server for "AI에게 묻기" (v1.181.0, RYU 2026-12-15 chose A + C): Cloudflare Pages Function at /api/ask of SpeakWorld.
   Uses the Workers AI binding "AI" that the 번역 page already has (free 10,000 neurons a day for the whole account, about 200 questions;
   resets 09:00 KST). Google Gemma 3 12B: best Korean of the cheap models. Same question + language + word = answer from Cloudflare's cache (7 days).
   POST {q, lang, name, ctx:{w, rd, m}} -> {a, via}; 429 {err:"full"} when today's free amount is used up; 503 {err:"nokey"} without the binding. */
const MODEL = "@cf/google/gemma-3-12b-it";   /* Gemma has no system role: the rules go at the top of the user message */
const MAX = 300;
const OK = /^https:\/\/([a-z0-9-]+\.)*(speakworld|kor-app|kor-app-en|phasakao|jeycampus)[a-z0-9-]*\.pages\.dev$|^https:\/\/insoo-commits\.github\.io$|^http:\/\/localhost(:\d+)?$/;
function cors(req){ const o = req.headers.get("Origin") || ""; return OK.test(o) ? {"Access-Control-Allow-Origin": o, "Vary": "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type"} : {}; }
function out(req, obj, status){ return new Response(JSON.stringify(obj), {status: status || 200, headers: Object.assign({"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"}, cors(req))}); }
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
function prompt(name, ctx){
  return [
    "너는 SpeakWorld 앱의 도우미 '말랑이'야. 한국 사람이 해외 봉사와 여행에서 바로 쓰려고 " + name + "를 배우고 있어.",
    "규칙:",
    "- 한국어로, 친절하고 짧게 답해. 문단 2개, 모두 합쳐 5문장 이내.",
    "- " + name + " 표현을 알려 줄 때는 한 줄에 하나씩, 맨 앞에 '» '를 쓰고 이 모양으로 써: » " + name + " 문장 | 한국어 뜻",
    "- 그런 표현 줄은 3개까지. " + name + " 글자 그대로 쓰고, 한글 발음은 쓰지 마 (앱이 붙여).",
    "- 본문에서 " + name + " 낱말을 말할 때는 **낱말** 처럼 굵게 써.",
    "- 제목, 표, 목록 기호(-, *, 1.)는 쓰지 마.",
    "- 잘 모르면 모른다고 말하고, 병원·법·안전에 관한 일은 현지 분께 꼭 확인하라고 덧붙여.",
    "- 언어 공부, 현지 생활, 문화, 여행과 상관없는 부탁은 정중히 거절해."
  ].join("\n") + (ctx && ctx.w ? "\n지금 학습자가 보고 있는 단어: " + ctx.w + (ctx.rd ? " (" + ctx.rd + ")" : "") + (ctx.m ? " = " + ctx.m : "") : "");
}
export async function onRequestOptions({request}){ return new Response(null, {status: 204, headers: cors(request)}); }
export async function onRequestPost({request, env, waitUntil}){
  const o = request.headers.get("Origin");
  if (o && !OK.test(o) && o !== new URL(request.url).origin) return out(request, {err: "origin"}, 403);
  if (!env.AI) return out(request, {err: "nokey"}, 503);
  let b; try{ b = await request.json(); }catch(e){ return out(request, {err: "bad"}, 400); }
  const q = clean(b.q, MAX), lang = String(b.lang || ""), name = clean(b.name, 20) || lang;
  const c = b.ctx || {}, ctx = {w: clean(c.w, 60), rd: clean(c.rd, 60), m: clean(c.m, 80)};
  if (!q || !/^[a-z]{2,3}$/.test(lang)) return out(request, {err: "bad"}, 400);
  const cache = caches.default, key = new Request("https://ask.cache/" + lang + "/" + encodeURIComponent(ctx.w + "|" + q));
  const hit = await cache.match(key); if (hit){ const j = await hit.json(); return out(request, {a: j.a, via: "cache"}); }
  try{
    const r = await env.AI.run(MODEL, {messages: [{role: "user", content: prompt(name, ctx) + "\n\n질문: " + q}], max_tokens: 520, temperature: 0.4});
    const a = String((r && (r.response || r.result && r.result.response)) || "").trim();
    if (!a) return out(request, {err: "fail"}, 502);
    waitUntil(cache.put(key, new Response(JSON.stringify({a}), {headers: {"Content-Type": "application/json", "Cache-Control": "public, max-age=604800"}})));
    return out(request, {a, via: "ai"});
  }catch(e){
    const m = String(e && e.message || e);
    if (/4006|daily free|neurons|allocation|quota|429/i.test(m)) return out(request, {err: "full"}, 429);
    return out(request, {err: "fail"}, 502);
  }
}
