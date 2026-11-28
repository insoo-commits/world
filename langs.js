/* SpeakWorld: the languages and the "무엇을 배울까요?" screen (RYU 2026-11-28: intro option B).
   Loaded by index.html before anything else. The first visit shows this screen once; after that the app opens the last
   language at once. The app name (SpeakWorld pill in the header, badge on the intro page) opens it again to switch.
   Each language keeps its own progress (its storage prefix), so switching never mixes them.
   Add a language: one line in LANGS (ready:1 once lang/<code>/ exists), plus sw.js LANGS. More than 8 languages → a search box. */
(function(){
var LANGS = [
  /* code, storage prefix (= lang/<code>/config.js store; the old app's, so moved progress fits), Korean name, tile text, greeting,
     bundles, words, audio MB (shown before saving audio), colour, soft colour, font for the tile/greeting */
  {code:"lo", store:"lao-", ko:"라오스어", tile:"ລາວ", greet:"ສະບາຍດີ", b:"735", w:"4,506", mb:"209", c:"#8A4A16", s:"#F8EEDF", f:"'Lao Local','Noto Sans Lao Looped','Noto Sans Lao'", ready:1},
  {code:"th", store:"tha-", ko:"태국어", tile:"ไทย", greet:"สวัสดี", b:"434", w:"2,302", mb:"225", c:"#8E1F3B", s:"#F6E4E8", f:"'Noto Sans Thai'"},
  {code:"rw", store:"rw-", ko:"르완다어", tile:"Rw", greet:"Muraho", b:"322", w:"1,630", mb:"64", c:"#0E6E9E", s:"#E0EEF5", f:"var(--display,'Space Grotesk')"},
  {code:"sw", store:"sw-", ko:"스와힐리어", tile:"Sw", greet:"Habari", b:"278", w:"1,737", mb:"84", c:"#1A7A45", s:"#E1F1E7", f:"var(--display,'Space Grotesk')"},
  {code:"km", store:"khm-", ko:"크메르어", tile:"ខ្មែរ", greet:"សួស្តី", b:"90", w:"618", mb:"42", c:"#5B3A8C", s:"#ECE5F4", f:"'Noto Sans Khmer'"}
];
var KEY = "speakworld-lang", SEARCH_FROM = 9;
var by = {}; LANGS.forEach(function(l){ by[l.code] = l; });
var get = function(){ try { return localStorage.getItem(KEY); } catch (e) { return null; } };
var put = function(c){ try { localStorage.setItem(KEY, c); } catch (e) {} };
var ready = function(c){ return !!(by[c] && by[c].ready); };
var hashLang = function(){ var m = /^#([a-z]{2,3})\//.exec(location.hash); return m && ready(m[1]) ? m[1] : null; };
/* which language: the address (#th/1-01-01) > the last one used > none yet (show the screen) */
var cur = hashLang() || (ready(get()) ? get() : null);
if (cur) put(cur);

var esc = function(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
var CSS = '#langpick{position:fixed;inset:0;z-index:10000;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#F5F0E8;color:#2A1D12;font-family:"IBM Plex Sans KR",-apple-system,system-ui,sans-serif;--lp-mut:#6E5E4E;--lp-card:#fff;--lp-line:#EADFCF}' +
  '#langpick *{box-sizing:border-box}' +
  '#langpick .lpin{max-width:980px;margin:0 auto;padding:calc(24px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom));min-height:100%;display:flex;flex-direction:column}' +
  '#langpick .lptop{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 4px 0}' +
  '#langpick .lpname{display:flex;align-items:center;gap:10px;font:700 18px/1 "Space Grotesk","IBM Plex Sans KR",sans-serif}#langpick .lpname img{width:32px;height:32px;border-radius:9px}' +
  '#langpick .lpfree{font-size:12px;font-weight:600;color:#2E6B2E;background:#E3F0DC;padding:4px 10px;border-radius:999px}' +
  '#langpick .lpx{border:0;background:none;color:inherit;font:inherit;font-size:15px;padding:8px 10px;margin:-8px -6px -8px 0;cursor:pointer;border-radius:10px}' +
  '#langpick h1{margin:18px 4px 4px;font-size:28px;line-height:1.3;font-weight:700}#langpick .lplead{margin:0 4px;font-size:14px;color:var(--lp-mut)}' +
  '#langpick .lpq{display:block;width:100%;margin:16px 0 0;padding:12px 14px;border-radius:14px;border:2px solid var(--lp-line);background:var(--lp-card);color:inherit;font:inherit;font-size:16px}' +
  '#langpick .lpgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px;margin-top:16px}' +
  '#langpick .lpc{width:100%;min-height:76px;padding:10px 14px 10px 10px;border-radius:18px;display:flex;align-items:center;gap:12px;cursor:pointer;font:inherit;color:inherit;text-align:left;background:var(--lp-card);border:2px solid var(--lp-line)}' +
  '#langpick .lpc.on{border-color:var(--c);box-shadow:0 4px 14px rgba(42,29,18,.12)}#langpick .lpc:disabled{cursor:default;opacity:.55}' +
  '#langpick .lpt{flex:none;width:56px;height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;background:var(--s);color:var(--c)}#langpick .lpc.on .lpt{background:var(--c);color:#fff}' +
  '#langpick .lpm{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}#langpick .lpm b{font-size:16px}#langpick .lpg{font-size:14px;font-weight:500;color:var(--c);margin-left:8px}' +
  '#langpick .lpm small{font-size:12px;color:var(--lp-mut)}' +
  '#langpick .lpd{flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #D9C8B0;color:transparent}#langpick .lpc.on .lpd{background:var(--c);border-color:var(--c);color:#fff}' +
  '#langpick .lpsoon{flex:none;font-size:12px;color:var(--lp-mut);border:1px solid var(--lp-line);border-radius:999px;padding:3px 9px}' +
  '#langpick .lpgo{width:100%;max-width:460px;height:54px;margin:18px auto 0;border:0;border-radius:16px;color:#fff;font:inherit;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}' +
  '#langpick .lpnote{margin:12px auto 0;max-width:460px;font-size:12px;line-height:1.6;color:var(--lp-mut);text-align:center}' +
  '#langpick .lpnone{margin:16px 4px 0;color:var(--lp-mut);font-size:14px}' +
  '@media (prefers-color-scheme:dark){#langpick{background:#17120D;color:#F3E9DB;--lp-mut:#BCAB97;--lp-card:#231B14;--lp-line:#3A2E22}#langpick .lpt{background:#2E241A}#langpick .lpfree{background:#1F3320;color:#A8D69A}}' +
  'html.lpon,html.lpon body{overflow:hidden}html.lpon #boot{display:none!important}';

var box = null, sel = null, from = null, q = "";
function cards(){
  var ql = q.trim().toLowerCase();
  var list = LANGS.filter(function(l){ return !ql || (l.ko + " " + l.tile + " " + l.greet + " " + l.code).toLowerCase().indexOf(ql) >= 0; });
  list.sort(function(a, b){ return (b.ready ? 1 : 0) - (a.ready ? 1 : 0); });   // ready languages first
  if (!list.length) return '<p class="lpnone">찾는 언어가 없어요.</p>';
  return '<div class="lpgrid" role="radiogroup" aria-label="배울 언어">' + list.map(function(l){
    var on = l.code === sel, st = '--c:' + l.c + ';--s:' + l.s;
    return '<button type="button" class="lpc' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-lp="' + l.code + '" style="' + st + '"' + (l.ready ? '' : ' disabled') + '>' +
      '<span class="lpt" style="font-family:' + esc(l.f) + ',sans-serif">' + esc(l.tile) + '</span>' +
      '<span class="lpm"><span><b>' + esc(l.ko) + '</b><span class="lpg" style="font-family:' + esc(l.f) + ',sans-serif">' + esc(l.greet) + '</span></span>' +
      '<small>묶음 ' + l.b + ' · 단어 ' + l.w + ' · 음성 약 ' + l.mb + 'MB</small></span>' +
      (l.ready ? '<span class="lpd" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span>' : '<span class="lpsoon">준비 중</span>') +
      '</button>'; }).join("") + '</div>';
}
function draw(){
  if (!box) return; var l = by[sel], y = box.scrollTop;
  box.innerHTML = '<div class="lpin"><div class="lptop"><span class="lpname"><img src="icon-192.png" alt="">SpeakWorld</span>' +
    (from ? '<button type="button" class="lpx" data-lpx aria-label="닫기">닫기 ✕</button>' : '<span class="lpfree">무료</span>') + '</div>' +
    '<h1>무엇을 배울까요?</h1><p class="lplead">원어민 음성, 한글 독음, 한국어 뜻으로 주제별로 공부해요.</p>' +
    (LANGS.length >= SEARCH_FROM ? '<input class="lpq" type="search" placeholder="언어 찾기 (예: 태국어)" value="' + esc(q) + '" aria-label="언어 찾기">' : '') +
    cards() +
    '<button type="button" class="lpgo" data-lpgo style="background:' + l.c + '">' + esc(l.ko) + (from && sel === from ? ' 계속하기' : '로 시작하기') +
    ' <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
    '<p class="lpnote">다음부터는 ' + esc(l.ko) + '로 바로 열려요. 위쪽 앱 이름 <b>SpeakWorld</b>를 누르면 언제든 다른 언어로 바꿀 수 있어요. 진도는 언어마다 따로 저장돼요.</p></div>';
  box.scrollTop = y;
  var qi = box.querySelector(".lpq"); if (qi && q){ qi.focus(); qi.setSelectionRange(q.length, q.length); }
}
var done = null;
function show(current, onPick){
  if (box) return;
  from = current || null; sel = current || LANGS.filter(function(l){ return l.ready; })[0].code; done = onPick || null; q = "";
  if (!document.getElementById("lpcss")){ var st = document.createElement("style"); st.id = "lpcss"; st.textContent = CSS; document.head.appendChild(st); }
  box = document.createElement("div"); box.id = "langpick"; box.lang = "ko"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "배울 언어 고르기");
  document.body.appendChild(box); document.documentElement.classList.add("lpon"); draw();
  try { if (window.P && P.active) stopPlay(); } catch (e) {}
}
function hide(){ if (box){ box.remove(); box = null; } document.documentElement.classList.remove("lpon"); }
function pick(){
  var c = sel; put(c);
  if (!from){ cur = c; window.SWL.cur = c; }   // first visit: this is now the language
  if (from && c !== from){ location.replace(location.pathname + location.search); return; }   // another language: start again with its pack
  hide(); if (done){ var f = done; done = null; f(c); }
}
document.addEventListener("click", function(e){
  if (!box || !box.contains(e.target)) return;
  var b = e.target.closest("button"); if (!b || b.disabled) return;
  if (b.dataset.lp){ sel = b.dataset.lp; draw(); return; }
  if (b.hasAttribute("data-lpgo")) pick();
  else if (b.hasAttribute("data-lpx")) hide();
}, true);
document.addEventListener("input", function(e){ if (box && e.target.classList && e.target.classList.contains("lpq")){ q = e.target.value; draw(); } });
document.addEventListener("keydown", function(e){ if (!box) return; if (e.key === "Escape" && from) hide(); e.stopImmediatePropagation(); }, true);
/* a link to another language (#th/1-01-01) while this one is open: start again in that language */
addEventListener("hashchange", function(){ var h = hashLang(); if (h && cur && h !== cur){ put(h); location.reload(); } });

window.SWL = {list: LANGS, cur: cur, get: function(c){ return by[c]; }, show: show};
/* the app name in the header and on the intro page opens the screen (window.SW_LANG) */
window.SW_LANG = function(){ show(cur); };
document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest("#langbtn"); if (!b) return; e.preventDefault(); e.stopPropagation(); window.SW_LANG(); }, true);
})();
