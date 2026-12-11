/* SpeakWorld 제안·신청하기 board (v1.4.0, RYU 2026-11-30): a public board over the intro page.
   Anyone writes with a nickname (or 익명) and a password; only the password opens 수정/삭제. Every post is public.
   Posts live in the SpeakWorld Google Sheet, tab "제안" (tools/stats/Code.gs: GET ?board=1, POST {board:{op,…}}).
   RYU answers in the sheet's "운영자 답변" column and hides a post with its "숨김" box. Loaded by intro.js on the first tap. */
(() => {
const URL0 = (window.LANG && LANG.stats) || "";
const CATS = [["lang", "언어 신청"], ["idea", "기능 제안"], ["bug", "오류 신고"], ["etc", "기타"]];
const CN = Object.fromEntries(CATS);
const SK = "speakworld-board", NK = "speakworld-board-nick";
const ERR = {pw: "비밀번호가 맞지 않아요.", lock: "비밀번호를 여러 번 틀렸어요. 15분 뒤에 다시 해 주세요.", wait: "글은 1분에 하나씩 올릴 수 있어요. 잠시 뒤에 다시 눌러 주세요.",
  busy: "지금 글이 많이 올라오고 있어요. 몇 분 뒤에 다시 해 주세요.", spam: "링크는 2개까지만 넣을 수 있어요.", short: "제목과 내용을 2글자 이상 써 주세요.",
  gone: "이미 지워진 글이에요.", bad: "잠시 문제가 생겼어요. 다시 해 주세요.", net: "인터넷 연결을 확인해 주세요."};
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const dev = () => get((typeof LK !== "undefined" ? LK : "") + "sid") || "";
const ver = () => { const m = /v[\d.]+/.exec((document.querySelector(".ver") || {}).textContent || ""); return m ? m[0] : ""; };
function when(t){ if (!t) return ""; const d = new Date(t), now = new Date(), s = (now - d) / 1000;
  if (s < 60) return "방금"; if (s < 3600) return Math.floor(s / 60) + "분 전"; if (s < 86400 && d.getDate() === now.getDate()) return Math.floor(s / 3600) + "시간 전";
  return (d.getFullYear() !== now.getFullYear() ? d.getFullYear() + "년 " : "") + (d.getMonth() + 1) + "월 " + d.getDate() + "일"; }

const CSS = `html.swbon #intro{pointer-events:none}#swboard{position:fixed;inset:0;z-index:1200;background:rgba(5,15,28,.55);display:flex;align-items:center;justify-content:center;
 --bg:#F5F7FA;--card:#fff;--ln:#E1E6EC;--tx:#1B2430;--mm:#6B7684;--ac:#1F5F8F;--acs:#E3EEF7;--ans:#F6EEDC;--ansb:#966511;--in:#fff;--inl:#CDD5DE;
 font-family:"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:var(--tx);-webkit-text-size-adjust:100%}
#swboard.dk{--bg:#111A24;--card:#18232F;--ln:#2A3746;--tx:#E6EBF1;--mm:#9AA7B5;--ac:#78B4E6;--acs:#1C2E3E;--ans:#352A15;--ansb:#E2B25A;--in:#0E161F;--inl:#34445A}
#swboard *{box-sizing:border-box}
#swboard .xbp{position:relative;width:min(640px,100%);height:min(780px,82vh);height:min(780px,82dvh);background:var(--bg);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.35)}
@media (hover:hover) and (pointer:fine){#swboard{zoom:calc(1/1.12)}}@media (hover:hover) and (pointer:fine) and (min-width:900px){#swboard{zoom:calc(1.1/1.3)}}
@media (max-width:699px){#swboard .xbp{width:100%;height:100%;border-radius:0}}
#swboard .xbh{display:flex;align-items:flex-start;gap:8px;background:#1F5F8F;color:#fff;padding:16px 12px 14px 18px;padding-top:calc(16px + env(safe-area-inset-top,0px))}
#swboard.dk .xbh{background:#16324A}
#swboard .xbt{flex:1;min-width:0}#swboard .xbh h2{margin:0;font-size:1.3em;line-height:1.3;color:#fff}#swboard .xbh p{margin:5px 0 0;font-size:.86em;opacity:.85;line-height:1.45}
#swboard .xbi{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;margin:0;min-height:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#swboard .xbi svg{width:20px;height:20px;pointer-events:none}
#swboard .xbh .xbi:first-child{margin-left:-6px}
#swboard .xbs{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 90px;overscroll-behavior:contain}
#swboard .xchips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
#swboard .xchips button{font:inherit;font-size:.88em;padding:7px 13px;border-radius:99px;background:var(--card);border:1px solid var(--ln);color:var(--tx);cursor:pointer}
#swboard .xchips button.on{background:var(--ac);border-color:var(--ac);color:#fff}
#swboard.dk .xchips button.on{color:#0B1520}
#swboard .xbc{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:13px 15px 10px;margin-bottom:10px}
#swboard .xbm{display:flex;align-items:center;gap:8px;font-size:.78em}
#swboard .xtag{font-weight:700;padding:2px 8px;border-radius:6px;background:var(--acs);color:var(--ac)}
#swboard .xt-lang{background:#E4F1E8;color:#3B7650}#swboard .xt-bug{background:#F8E6EB;color:#A23B57}#swboard .xt-etc{background:#EEE8F6;color:#6A4C9C}
#swboard.dk .xt-lang{background:#1C3024;color:#7CC795}#swboard.dk .xt-bug{background:#3A1E27;color:#EE8AA5}#swboard.dk .xt-etc{background:#2A2238;color:#B79CEB}
#swboard .xdone{color:var(--ansb);font-weight:600}
#swboard .xbc h3{margin:8px 0 3px;font-size:1.02em;line-height:1.4;color:var(--tx);word-break:keep-all;overflow-wrap:anywhere}
#swboard .xwho{font-size:.78em;color:var(--mm)}
#swboard .xbc .xbd{margin:8px 0 0;font-size:.93em;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
#swboard .xans{background:var(--ans);border-radius:10px;padding:9px 12px;margin-top:10px;font-size:.88em;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
#swboard .xans b{display:block;color:var(--ansb);font-size:.92em;margin-bottom:2px}
#swboard .xown{display:flex;justify-content:flex-end;align-items:center;gap:2px;margin-top:4px;color:var(--mm);font-size:.8em}
#swboard .xown button{font:inherit;border:0;background:none;color:var(--mm);padding:6px 6px;cursor:pointer}
#swboard .xmsg{text-align:center;color:var(--mm);padding:30px 10px;line-height:1.6;margin:0}#swboard .xmsg.xsm{padding:8px;font-size:.85em}
#swboard .xlnk{font:inherit;border:0;background:none;color:var(--ac);text-decoration:underline;cursor:pointer}
#swboard .xbf{position:absolute;left:0;right:0;bottom:0;padding:12px 14px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,var(--bg) 30%)}
#swboard .xpri{width:100%;height:52px;border:0;border-radius:14px;background:var(--ac);color:#fff;font:700 1.02em inherit;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}
#swboard.dk .xpri{color:#0B1520}
#swboard .xpri svg{width:20px;height:20px}#swboard .xpri:disabled{opacity:.6}
#swboard .xfm label{display:block;font-size:.86em;font-weight:700;margin:14px 2px 7px}#swboard .xfm label:first-child{margin-top:2px}
#swboard .xfm .xchips{margin:0}
#swboard input,#swboard textarea{width:100%;font:inherit;font-size:16px;color:var(--tx);background:var(--in);border:1px solid var(--inl);border-radius:10px;padding:11px 12px;outline:none}
#swboard input:focus,#swboard textarea:focus{border-color:var(--ac);box-shadow:0 0 0 3px var(--acs)}
#swboard textarea{resize:vertical;min-height:130px;line-height:1.55}
#swboard .xrow{display:flex;gap:8px}#swboard .xrow input{flex:1;min-width:0}
#swboard .xhp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}
#swboard .xnote{font-size:.8em;color:var(--mm);line-height:1.55;margin:8px 2px 0}
#swboard .xerr{color:#C0392B;font-size:.86em;margin:8px 2px 0;min-height:1em}#swboard.dk .xerr{color:#F08080}
#swboard .xbq{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px;z-index:3}
#swboard .xbqb{width:min(340px,100%);background:var(--card);border-radius:16px;padding:18px}
#swboard .xbqb h3{margin:0 0 6px;font-size:1.08em;color:var(--tx)}#swboard .xbqb p{margin:0 0 12px;font-size:.86em;color:var(--mm)}#swboard .xbqb .xerr{margin:8px 0 0}
#swboard .xqb{display:flex;gap:8px;margin-top:12px}#swboard .xqb button{flex:1;height:44px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:var(--tx);font:inherit;font-weight:700;cursor:pointer}
#swboard .xqb .xpri{height:44px;border:0}#swboard .xqb .xred{background:#C0392B;border:0;color:#fff}
#swboard .xwait{cursor:progress}#swboard .xwait .xqb button{opacity:.6}
#swboard .xbtoast{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);background:rgba(20,28,38,.92);color:#fff;padding:10px 16px;border-radius:99px;font-size:.9em;white-space:nowrap;z-index:4}
/* v1.13.0 (RYU 2026-11-30 design check #6): on a language's screens the board takes that language's colour (html.lc + --lc, like the
   intro and main page); the world screen keeps navy. Head = pale band + left colour bar (no heavy colour outside the hero). */
html.lc #swboard{--ac:var(--lc);--acs:color-mix(in srgb,var(--lc) 11%,#fff)}
html.lc #swboard.dk{--ac:color-mix(in srgb,var(--lc) 50%,#fff);--acs:color-mix(in srgb,var(--lc) 24%,#18232F)}
#swboard .xbh{background:var(--card);color:var(--tx);box-shadow:inset 5px 0 0 var(--ac),inset 0 -1px 0 var(--ln)}
#swboard.dk .xbh{background:var(--card)}
#swboard .xbh h2{color:var(--tx)}#swboard .xbh p{color:var(--mm);opacity:1}
#swboard .xbi{background:var(--acs);color:var(--ac)}
#swboard.dk .xchips button.on,#swboard.dk .xpri{color:#0E161F}
/* v1.155.3 RYU 2026-12-11 ("이것도 빛처리 필요"): the board gets the body light (world-lit): head = lit card head (no left colour bar),
   post cards + popups lit from above (--lit) with the soft card shade, chosen filter chip and 글쓰기 = chosen colour (--selg) + --litf, white text;
   dark = the body's navy (--D-*) on a language's screens */
html.lc #swboard.dk{--bg:var(--D-bg);--card:var(--D-sheet);--ln:var(--D-line);--acs:var(--D-tint)}
#swboard .xbh{background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.15) 40%,rgba(255,255,255,0) 70%),linear-gradient(180deg,transparent 35%,color-mix(in srgb,var(--ac) 9%,transparent)),var(--card);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 color-mix(in srgb,var(--ac) 16%,transparent)}
#swboard.dk .xbh{background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.03) 40%,rgba(255,255,255,0) 70%),linear-gradient(180deg,transparent 35%,rgba(0,0,0,.18)),var(--card);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.35)}
#swboard .xbc,#swboard .xbqb{box-shadow:var(--lit,inset 0 1px 0 #fff),0 1px 2px rgba(16,24,40,.06),0 10px 22px -12px color-mix(in srgb,var(--ac) 40%,transparent)}
#swboard.dk .xbc,#swboard.dk .xbqb{box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 26px 26px -24px rgba(255,255,255,.07),inset 0 -22px 24px -22px rgba(0,0,0,.35),0 10px 22px -12px rgba(0,0,0,.6)}
#swboard .xchips button.on,#swboard .xpri{background:var(--selg,var(--ac));border-color:transparent;color:#fff;box-shadow:var(--litf,inset 0 1px 0 rgba(255,255,255,.45))}
#swboard.dk .xchips button.on,#swboard.dk .xpri{color:#F2F4F8}
#swboard .xpri{box-shadow:var(--litf,inset 0 1px 0 rgba(255,255,255,.45)),0 8px 20px -10px color-mix(in srgb,var(--ac) 70%,transparent)}
#swboard .xbi{box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}#swboard.dk .xbi{box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
html:has(#intro.w) #swboard{--ac:#1F5F8F;--acs:#E3EEF7;--selg:linear-gradient(180deg,color-mix(in srgb,#1F5F8F 90%,#fff),#1F5F8F 60%)}
html:has(#intro.w) #swboard.dk{--ac:#78B4E6;--acs:#14233A;--bg:#0A111B;--card:#111B28;--ln:#22324A;--selg:linear-gradient(180deg,#3A7FB5,#28608F 60%)}
#swboard .xans{box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}#swboard.dk .xans{box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}`;
{ const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); }

let el = null, posts = null, filt = "all", view = "list", edit = null, busy = false, loadErr = "";
try { posts = JSON.parse(get(SK) || "null"); } catch (e) {}
if (!Array.isArray(posts)) posts = null;

function api(body){
  if (!URL0) return Promise.reject("bad");
  if (navigator.onLine === false) return Promise.reject("net");
  const req = body ? fetch(URL0, {method: "POST", body: JSON.stringify({board: body}), headers: {"Content-Type": "text/plain;charset=utf-8"}})
                   : fetch(URL0 + "?board=1&_=" + Date.now(), {cache: "no-store"});
  return req.then(r => r.json(), () => { throw "net"; }).then(d => { if (!d || !d.ok) throw (d && d.err) || "bad"; return d; }, e => { throw typeof e === "string" ? e : "bad"; });
}
function load(){ loadErr = ""; return api().then(d => { posts = d.posts || []; put(SK, JSON.stringify(posts.slice(0, 100))); }, e => { loadErr = ERR[e] || ERR.bad; }).then(draw); }

/* ---- drawing ---- */
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
function head(t, sub, back){ return `<div class="xbh">${back ? `<button type="button" class="xbi" data-b="back" aria-label="목록으로">${BACK}</button>` : ""}<div class="xbt"><h2>${esc(t)}</h2><p>${esc(sub)}</p></div><button type="button" class="xbi" data-b="close" aria-label="닫기">${X}</button></div>`; }
function card(p){ const lng = window.SWL && SWL.get && p.tl ? (SWL.get(p.tl) || {}).ko : "";
  return `<article class="xbc" data-id="${esc(p.id)}">
   <div class="xbm"><span class="xtag xt-${esc(p.cat)}">${esc(CN[p.cat] || CN.etc)}</span>${p.ans ? '<span class="xdone">답변 완료</span>' : ""}</div>
   <h3>${esc(p.ti)}</h3>
   <div class="xwho">${esc(p.nk || "익명")} · ${esc(when(p.t))}${p.ed ? " · 고침" : ""}${lng ? ` · ${esc(lng)}` : ""}</div>
   <p class="xbd">${esc(p.bd)}</p>
   ${p.ans ? `<div class="xans"><b>운영자 답변</b>${esc(p.ans)}</div>` : ""}
   <div class="xown"><button type="button" data-b="edit">수정</button><span aria-hidden="true">·</span><button type="button" data-b="del">삭제</button></div>
  </article>`; }
function listView(){
  const L = (posts || []).filter(p => filt === "all" || p.cat === filt);
  return head("제안·신청하기", "배우고 싶은 언어, 고쳤으면 하는 점을 남겨 주세요. 쓴 글은 누구나 볼 수 있어요.") +
  `<div class="xbs"><div class="xchips" role="group" aria-label="종류">${[["all", "전체"]].concat(CATS).map(([k, n]) => `<button type="button" data-f="${k}" class="${filt === k ? "on" : ""}" aria-pressed="${filt === k}">${n}</button>`).join("")}</div>
   ${loadErr && !posts ? `<p class="xmsg">${esc(loadErr)} <button type="button" class="xlnk" data-b="reload">다시 불러오기</button></p>` : ""}
   ${posts === null && !loadErr ? '<p class="xmsg">불러오는 중…</p>' : ""}
   ${posts && !L.length ? `<p class="xmsg">${filt === "all" ? "아직 글이 없어요. 첫 글을 남겨 주세요!" : "이 종류의 글은 아직 없어요."}</p>` : ""}
   ${L.map(card).join("")}
   ${loadErr && posts ? `<p class="xmsg xsm">${esc(loadErr)} 저장해 둔 목록을 보여 드려요.</p>` : ""}
  </div><div class="xbf"><button type="button" class="xpri" data-b="write">${PEN} 글쓰기</button></div>`; }
function formView(){ const p = edit || {cat: "lang", ti: "", bd: "", nk: get(NK) || ""};
  return head(edit ? "글 고치기" : "글쓰기", "쓴 글은 누구나 볼 수 있어요. 개인 정보는 쓰지 마세요.", true) +
  `<form class="xbs xfm" autocomplete="off" novalidate>
   <label>종류</label><div class="xchips" role="radiogroup" aria-label="종류">${CATS.map(([k, n]) => `<button type="button" role="radio" data-c="${k}" class="${p.cat === k ? "on" : ""}" aria-checked="${p.cat === k}">${n}</button>`).join("")}</div>
   <label for="bti">제목</label><input id="bti" name="ti" maxlength="60" value="${esc(p.ti)}" placeholder="예: 몽골어도 배우고 싶어요">
   <label for="bbd">내용</label><textarea id="bbd" name="bd" maxlength="1000" rows="6" placeholder="어디에, 언제 가는지 적어 주시면 준비에 도움이 돼요.">${esc(p.bd)}</textarea>
   <label>이름과 비밀번호</label><div class="xrow"><input name="nk" maxlength="16" value="${esc(p.nk)}" placeholder="별명 (비우면 익명)" aria-label="별명"><input name="pw" type="password" maxlength="40" placeholder="${edit ? "비밀번호" : "비밀번호 4자 이상"}" aria-label="비밀번호" autocomplete="new-password"${edit ? ` value="${esc(edit.pw)}"` : ""}></div>
   <input name="hp" class="xhp" tabindex="-1" aria-hidden="true" autocomplete="off">
   <p class="xnote">비밀번호를 아는 사람만 이 글을 고치거나 지울 수 있어요. 비밀번호는 암호로 바꿔 저장돼서 운영자도 볼 수 없어요. 잊으면 찾을 수 없으니 기억해 두세요.</p>
   <p class="xerr" role="alert"></p>
  </form><div class="xbf"><button type="button" class="xpri" data-b="send">${edit ? "고친 글 올리기" : "올리기"}</button></div>`; }
function draw(){ if (!el) return; const y = view === "list" ? (el.querySelector(".xbs") || {}).scrollTop || 0 : 0;
  el.querySelector(".xbp").innerHTML = view === "list" ? listView() : formView();
  if (view === "list"){ const s = el.querySelector(".xbs"); if (s) s.scrollTop = y; } }

/* a small password box over the panel (수정·삭제) */
function askPw(p, del){ return new Promise(res => {
  const d = document.createElement("div"); d.className = "xbq"; d.setAttribute("role", "dialog");
  d.innerHTML = `<div class="xbqb"><h3>${del ? "이 글을 지울까요?" : "글 고치기"}</h3><p>글을 쓸 때 넣은 비밀번호를 넣어 주세요.</p>
   <input type="password" maxlength="40" placeholder="비밀번호" aria-label="비밀번호" autocomplete="current-password"><p class="xerr" role="alert"></p>
   <div class="xqb"><button type="button" data-q="no">취소</button><button type="button" data-q="ok" class="${del ? "xred" : "xpri"}">${del ? "지우기" : "확인"}</button></div></div>`;
  el.appendChild(d); const inp = d.querySelector("input"), er = d.querySelector(".xerr"); setTimeout(() => inp.focus(), 30);
  const done = v => { d.remove(); res(v); };
  const ok = () => { const pw = inp.value; if (pw.length < 4){ er.textContent = ERR.pw; return; } if (busy) return; busy = true; d.classList.add("xwait");
    api({op: del ? "del" : "check", id: p.id, pw}).then(() => { busy = false; done(pw); }, e => { busy = false; d.classList.remove("xwait"); er.textContent = ERR[e] || ERR.bad; if (e === "gone") setTimeout(() => { done(null); load(); }, 900); }); };
  d.addEventListener("click", ev => { const b = ev.target.closest("[data-q]"); if (ev.target === d || (b && b.dataset.q === "no")) done(null); else if (b) ok(); });
  inp.addEventListener("keydown", ev => { if (ev.key === "Enter"){ ev.preventDefault(); ok(); } });
}); }
function toast(t){ if (!el) return; const n = document.createElement("div"); n.className = "xbtoast"; n.textContent = t; el.appendChild(n); setTimeout(() => n.remove(), 2200); }

function send(){ const f = el.querySelector("form"), er = f.querySelector(".xerr"), v = k => (f.elements[k].value || "").trim();
  const cat = (f.querySelector("[data-c].on") || {}).dataset?.c || "etc", ti = v("ti"), bd = v("bd"), nk = v("nk"), pw = f.elements.pw.value;
  if (ti.length < 2 || bd.length < 2){ er.textContent = ERR.short; (ti.length < 2 ? f.elements.ti : f.elements.bd).focus(); return; }
  if (pw.length < 4){ er.textContent = "비밀번호를 4자 이상 넣어 주세요."; f.elements.pw.focus(); return; }
  if (busy) return; busy = true; er.textContent = ""; const btn = el.querySelector('[data-b="send"]'); btn.disabled = true; btn.textContent = "올리는 중…";
  api({op: edit ? "edit" : "add", id: edit && edit.id, cat, ti, bd, nk, pw, hp: v("hp"), dev: dev(), tl: (window.LANG || {}).code || "", v: ver()})
    .then(() => { busy = false; put(NK, nk); const was = !!edit; edit = null; view = "list"; filt = "all"; posts = posts || []; draw(); toast(was ? "글을 고쳤어요" : "글을 올렸어요. 고마워요!"); load(); },
          e => { busy = false; btn.disabled = false; btn.textContent = edit ? "고친 글 올리기" : "올리기"; er.textContent = ERR[e] || ERR.bad; }); }

function onClick(ev){
  const t = ev.target; if (t === el){ close(); return; }
  const f = t.closest("[data-f]"); if (f){ filt = f.dataset.f; draw(); return; }
  const c = t.closest("[data-c]"); if (c){ el.querySelectorAll("[data-c]").forEach(x => { const on = x === c; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); }); return; }
  const b = t.closest("[data-b]"); if (!b || b.disabled) return; const a = b.dataset.b;
  if (a === "close" || a === "back") headAct(a);
  else if (a === "reload"){ posts = null; draw(); load(); }
  else if (a === "write"){ if (!URL0){ toast(ERR.bad); return; } edit = null; view = "form"; draw(); }
  else if (a === "send") send();
  else if (a === "edit" || a === "del"){ const id = b.closest(".xbc").dataset.id, p = (posts || []).find(q => q.id === id); if (!p) return;
    askPw(p, a === "del").then(pw => { if (pw == null) return;
      if (a === "del"){ posts = posts.filter(q => q.id !== id); draw(); toast("글을 지웠어요"); load(); }
      else { edit = Object.assign({}, p, {pw}); view = "form"; draw(); } }); }
}
function onKey(ev){ if (!el) return; if (ev.key === "Escape"){ ev.stopImmediatePropagation(); ev.preventDefault(); const q = el.querySelector(".xbq"); if (q) q.remove(); else if (view === "form"){ view = "list"; edit = null; draw(); } else close(); } }

function open(dark){
  if (el) return;
  el = document.createElement("div"); el.id = "swboard"; el.className = dark ? "dk" : ""; el.lang = "ko";
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "제안·신청하기");
  el.innerHTML = '<div class="xbp"></div>';
  el.addEventListener("click", onClick); TOUCH.forEach(([n, f, o]) => window.addEventListener(n, f, o));
  document.body.appendChild(el); document.documentElement.classList.add("swbon"); window.addEventListener("keydown", onKey, true);
  view = "list"; edit = null; draw(); load();
}
function headAct(a){ if (a === "close") close(); else if (a === "back"){ view = "list"; edit = null; draw(); } }
/* RYU 2026-11-30 "폰·패드에서 X가 안 먹힘": on touch screens the X (and ←) also answer the finger itself. The lift-off point is checked
   against the button's box (8px slack), so it works even when the browser sends the tap somewhere else; the click that would follow is cancelled. */
let tx = 0, ty = 0, tmv = true;
function onTS(ev){ const t = ev.touches[0]; tmv = ev.touches.length !== 1; if (t){ tx = t.clientX; ty = t.clientY; } }
function onTM(ev){ const t = ev.touches[0]; if (t && (Math.abs(t.clientX - tx) > 10 || Math.abs(t.clientY - ty) > 10)) tmv = true; }
function onTE(ev){ if (tmv || !el || el.querySelector(".xbq")) return; const t = ev.changedTouches[0]; if (!t) return;
  for (const b of el.querySelectorAll(".xbh [data-b]")){ const r = b.getBoundingClientRect();
    if (r.width && t.clientX >= r.left - 8 && t.clientX <= r.right + 8 && t.clientY >= r.top - 8 && t.clientY <= r.bottom + 8){ if (ev.cancelable) ev.preventDefault(); tmv = true; headAct(b.dataset.b); return; } } }
/* v1.26.2 (RYU 2026-12-01, JeyCampus "PC에서 X를 눌러도 안 닫힘, 패드는 됨"): the same check for the mouse. The page is zoomed on PC
   (html 1.12/1.3, the board zoomed back), and a browser can then send the click to the intro under the board instead of to the X.
   Every mouse click while the board is open is checked here first, by its point (as given, and with the zooms taken out): on the X or ←
   it acts; outside the board's panel it closes; a click that landed outside the board but inside the panel is dropped. */
function zf(n){ const z = parseFloat(getComputedStyle(n).zoom); return z > 0 ? z : 1; }
function inBox(r, x, y, s){ return r.width && x >= r.left - s && x <= r.right + s && y >= r.top - s && y <= r.bottom + s; }
function onMC(ev){ if (!el || ev.button) return; const zh = zf(document.documentElement), pts = [[ev.clientX, ev.clientY]];
  [zh, zh * zf(el)].forEach(z => { if (Math.abs(z - 1) > .01) pts.push([ev.clientX / z, ev.clientY / z]); });
  const stop = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  if (!el.querySelector(".xbq")) for (const b of el.querySelectorAll(".xbh [data-b]")){ const r = b.getBoundingClientRect();
    if (pts.some(([x, y]) => inBox(r, x, y, 4))){ stop(); headAct(b.dataset.b); return; } }
  if (el.contains(ev.target)) return;   // a normal click inside the board: its own handler does the rest
  stop(); const p = el.querySelector(".xbp"); if (p && !el.querySelector(".xbq") && !pts.some(([x, y]) => inBox(p.getBoundingClientRect(), x, y, 0))) close(); }
const TOUCH = [["touchstart", onTS, {passive: true, capture: true}], ["touchmove", onTM, {passive: true, capture: true}], ["touchend", onTE, {passive: false, capture: true}], ["click", onMC, {capture: true}]];
function close(){ if (!el) return; el.remove(); el = null; document.documentElement.classList.remove("swbon"); window.removeEventListener("keydown", onKey, true); TOUCH.forEach(([n, f, o]) => window.removeEventListener(n, f, o)); }
window.SW_BOARD = {open, close, isOpen: () => !!el};
})();
