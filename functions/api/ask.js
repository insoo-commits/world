/* AI 질문 server for "AI에게 묻기" (v1.181.0, RYU 2026-12-15 chose A + C): Cloudflare Pages Function at /api/ask of SpeakWorld.
   Uses the Workers AI binding "AI" that the 번역 page already has (free 10,000 neurons a day for the whole account, about 200 questions;
   resets 09:00 KST). Google Gemma 3 12B: best Korean of the cheap models. Same question + language + word = answer from Cloudflare's cache (7 days).
   POST {q, lang, name, ctx:{w, rd, m}} -> {a, via}; 429 {err:"full"} when today's free amount is used up; 503 {err:"nokey"} without the binding. */
/* v1.181.1: models tried in order (RYU 2026-12-15: v1.181.0 answered "답을 받지 못했어요" on the live site); the first is the best Korean.
   Gemma has no system role: the rules go at the top of the user message. GET /api/ask?ping=1 shows what the server can use. */
/* v1.181.5 (RYU's ping 2026-12-15): this account may not use Gemma 3 (5018), Llama 3.1 8B fp8 is retired (5028); Llama 3.3 70B works but costs
   about 120 neurons a question (~80 a day free). Cheaper candidates are tried in ?ping=1 so the best one can go first later. */
/* v1.181.6 (RYU's ping 2026-12-15 10:55 KST, "라오스어 고맙습니다"): only Mistral Small 3.1 wrote Lao script right (ຂອບໃຈ); Llama 4 Scout and
   Llama 3.3 70B mixed in Russian/Japanese letters. Mistral ≈ 45 neurons a question → about 200 a day free. The Llamas stay only as fallbacks. */
const MODELS = ["@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];
const TRY = MODELS;
const text = r => { if (!r) return ""; if (typeof r === "string") return r; const x = r.response != null ? r.response : r.result && r.result.response != null ? r.result.response : r.choices && r.choices[0] ? (r.choices[0].message || {}).content || r.choices[0].text : "";
  return typeof x === "string" ? x : x ? JSON.stringify(x) : ""; };
const FULL = /4006|daily free|neurons|allocation|quota|exceeded|429/i;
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
/* v1.182.0 (RYU 2026-12-15 "이기능을 그대로 Jey에 이식"): JeyCampus asks here too (app:"jey"): learners of KOREAN, answer in their own language
   (ui = en, zh, vi, my, uz, bn, ne, mn, hi, lo; uiname = that language's English name), Korean lines "» 한국어 | romanization | meaning". */
function promptJey(L, ctx){
  return [
    "You are 'Jey', the helper in the JeyCampus app. International students at Jeonju University in Korea use it to learn Korean for classes, part-time jobs and daily life in Korea.",
    "Rules:",
    "- Answer in " + L + " (the learner's language), kindly and briefly: at most 2 short paragraphs, 5 sentences in all.",
    "- When you teach Korean expressions, put each on its own line starting with '» ', in this shape: » Korean sentence | romanization as it really sounds | meaning in " + L,
    "- At most 3 such lines. In the text itself, write Korean in Hangul only.",
    "- In the text, write Korean words in bold, like **감사합니다**.",
    "- No headings, tables or list marks (-, *, 1.).",
    "- If you are not sure, say so. For hospital, visa, law or safety, tell them to check with the university's international office or a Korean they trust.",
    "- Politely decline requests that have nothing to do with learning Korean or studying and living in Korea."
  ].join("\n") + (ctx && ctx.w ? "\nThe Korean word the learner is looking at now: " + ctx.w + (ctx.rd ? " (" + ctx.rd + ")" : "") + (ctx.m ? " = " + ctx.m : "") : "");
}
/* GET /api/ask?ping=1 → {ai, models: {name: "ok" | error}} — a quick check RYU can open in a browser */
export async function onRequestGet({request, env}){
  if (!new URL(request.url).searchParams.get("ping")) return out(request, {err: "bad"}, 400);
  const res = {ai: !!env.AI, models: {}};
  const Q = "라오스어로 '고맙습니다'는 어떻게 말해요? 한국어로 한 문장으로 답해.";
  if (env.AI) await Promise.all(TRY.map(async m => { const t0 = Date.now(), k = m.split("/").pop();
    try{ const r = await env.AI.run(m, {messages: [{role: "user", content: Q}], max_tokens: 120}); res.models[k] = (Date.now() - t0) + "ms " + (text(r).replace(/\s+/g, " ").slice(0, 90) || "empty " + JSON.stringify(r).slice(0, 60)); }
    catch(e){ res.models[k] = "error: " + String(e && e.message || e).slice(0, 110); } }));
  return out(request, res);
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
  const jey = b.app === "jey", ui = /^[a-z]{2,3}$/.test(String(b.ui || "")) ? String(b.ui) : "en", L = clean(b.uiname, 30) || "English";
  const P = jey ? promptJey(L, ctx) + "\n\nQuestion: " + q : prompt(name, ctx) + "\n\n질문: " + q;
  const cache = caches.default, key = new Request("https://ask.cache/v2/" + (jey ? "jey-" + ui : lang) + "/" + encodeURIComponent(ctx.w + "|" + q));
  const hit = await cache.match(key); if (hit){ const j = await hit.json(); return out(request, {a: j.a, via: "cache"}); }
  const why = [];
  for (const m of MODELS){
    try{
      const r = await env.AI.run(m, {messages: [{role: "user", content: P}], max_tokens: 520, temperature: 0.4});
      const a = text(r).trim();
      if (!a){ why.push(m.split("/").pop() + ": empty " + JSON.stringify(r).slice(0, 80)); continue; }
      waitUntil(cache.put(key, new Response(JSON.stringify({a}), {headers: {"Content-Type": "application/json", "Cache-Control": "public, max-age=604800"}})));
      return out(request, {a, via: m.split("/").pop()});
    }catch(e){
      const msg = String(e && e.message || e);
      if (FULL.test(msg)) return out(request, {err: "full", why: msg.slice(0, 160)}, 429);
      why.push(m.split("/").pop() + ": " + msg.slice(0, 120));
    }
  }
  return out(request, {err: "fail", why: why.join(" / ")}, 502);
}
