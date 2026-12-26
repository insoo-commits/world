/* Shared app code (all languages). The language pack is loaded before this file: lang/<code>/config.js (window.LANG),
   lang/<code>/audio/index.js, lang/<code>/data.js, lang/<code>/lang.js. LK = that language's storage prefix (lao- for Lao). */
const LANG=window.LANG,LK=LANG.store,FLC=LANG.chars,ADBN="audio-"+LANG.code;
/* letters of the script that cannot start a word (nostart), marks that cannot follow a word end (marks), vowels written before the consonant (lead): config.js */
const RXNS=new RegExp("^["+LANG.nostart+"]"),RXMK=new RegExp("["+LANG.marks+"]"),RXLD=new RegExp("["+LANG.lead+"]");
/* the help tab's bundle numbers start with its own number (Lao 10-, Thai 9-) */
const HP=(()=>{try{const ph=DATA.P.find(p=>p.id==="PH");return ph.subs[0].b[0].split("-")[0]}catch(e){return "10"}})();
/* core BEGIN: written by kor-app tools/core-copy.js from tools/core/app-config.js + tools/core/*.js; do not edit between BEGIN and END */
/* app-config (SpeakWorld; per-language values from lang/<code>/config.js): the values that differ between apps. The shared parts in tools/core/ read only this.
   They come from kor-app (PhasaKAO): run  node tools/core-copy.js ../lao-app  there; it also puts them into app.js. */
window.APPCFG = {
  app: LANG.app,
  store: LANG.store,                /* this app's storage prefix (lao-snap …); core parts that save new things use it */
  menu: { stop: true },         /* core menu: arrow taps stay on the arrows (this app scrolls to the pressed chip itself, v14.22) */
  prefs: { theme: "화면", themes: ["자동", "☀ 밝게", "☾ 어둡게"], fz: "글자 크기", stop: true },   /* core prefs: labels of the theme / text size buttons */
  ptr: { bg: "rgba(40,44,52,.88)", go: "rgba(26,115,232,.95)" },   /* core ptr: pull-to-refresh button colour, and once far enough */
  stick: { title: function(){ var o = document.querySelector("#bsel option:checked"); return o ? (o.dataset.ko || o.textContent || "").trim() : ""; },
           watch: ["band"], strip: ["data-part"], stop: true },   /* core stick: lesson line from the lesson select; the band refreshes it */
  vol: { sub: "작게 · 크게" }   /* core vol: small Korean label under the volume slider's title */
};
/* core menu v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   Helpers for the sideways menu rows #groups, #subs and the sticky bar's #stickG, on a computer with a mouse only
   (hotel English app v1.55-v1.57, RYU 2026-11-24):
   - glide: a soft pill with a line under it slides along #groups / #stickG after the mouse;
   - arrows: a row that does not fit gets a round arrow button at the end that has more (wrapped in div.hs), and the
     mouse wheel moves the row sideways too.
   The look is each app's own CSS (.glide, .hs, .hsb). Per-app values from window.APPCFG.menu (app-config.js):
     follow  true = when the pressed menu button changes, the row scrolls just enough to show it
     stop    true = a tap on an arrow does not reach the page's other click handlers */
(function(){
  if (window.__menu) return; window.__menu = 1;
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var C = (window.APPCFG && window.APPCFG.menu) || {}, $ = function(id){ return document.getElementById(id); };
  var mk = function(tag, cls){ var e = document.createElement(tag); e.className = cls; return e; };
  ["groups", "stickG"].forEach(function(id){ var nav = $(id); if (!nav) return;
    var gl = function(){ var e = nav.querySelector(".glide"); if (!e){ e = mk("span", "glide"); e.setAttribute("aria-hidden", "true"); nav.appendChild(e); } return e; };
    var at = function(e, t){ e.style.left = t.offsetLeft + "px"; e.style.width = t.offsetWidth + "px"; e.style.top = t.offsetTop + "px"; e.style.height = t.offsetHeight + "px"; };
    nav.addEventListener("mouseover", function(ev){ var t = ev.target.closest(".group"); if (!t || !nav.contains(t)) return; var e = gl();
      if (e.style.opacity !== "1"){ e.style.transition = "none"; at(e, t); e.offsetWidth; e.style.transition = ""; }
      at(e, t); e.style.opacity = "1"; });
    nav.addEventListener("mouseleave", function(){ var e = nav.querySelector(".glide"); if (e) e.style.opacity = "0"; });
  });
  var chev = function(d){ var b = mk("button", "hsb " + (d < 0 ? "l" : "r")); b.type = "button"; b.setAttribute("aria-label", d < 0 ? "왼쪽 메뉴 보기" : "오른쪽 메뉴 보기"); b.hidden = true;
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7") + '"/></svg>'; return b; };
  ["groups", "subs", "stickG"].forEach(function(id){ var nav = $(id); if (!nav) return;
    var w = mk("div", "hs"); nav.parentNode.insertBefore(w, nav); w.appendChild(nav);
    var l = chev(-1), r = chev(1); w.append(l, r);
    var upd = function(){ var m = nav.scrollWidth - nav.clientWidth, x = nav.scrollLeft; l.hidden = !(m > 2 && x > 2); r.hidden = !(m > 2 && x < m - 2); w.classList.toggle("ml", !l.hidden); w.classList.toggle("mr", !r.hidden); };
    var mv = function(d){ nav.scrollBy({left: d * Math.max(120, nav.clientWidth * .6), behavior: "smooth"}); };
    l.addEventListener("click", function(e){ if (C.stop) e.stopPropagation(); mv(-1); }); r.addEventListener("click", function(e){ if (C.stop) e.stopPropagation(); mv(1); });
    nav.addEventListener("scroll", upd, {passive: true});
    nav.addEventListener("wheel", function(e){ if (nav.scrollWidth - nav.clientWidth < 3 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; e.preventDefault(); nav.scrollLeft += e.deltaY; }, {passive: false});
    addEventListener("resize", upd);
    var show = !C.follow ? upd : function(){ var t = nav.querySelector('[aria-pressed="true"],[aria-selected="true"]');
      if (t && typeof selX === "function"){ var x = selX(nav, t, 48); if (x !== null) nav.scrollLeft = x; } upd(); };
    new MutationObserver(function(){ requestAnimationFrame(show); }).observe(nav, {childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-selected"]});
    if (C.follow) requestAnimationFrame(show);
    if ("ResizeObserver" in window) new ResizeObserver(upd).observe(nav);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(upd);
    upd();
  });
})();
/* core mine v1.1 (from kor-app; copy, do not edit here). Shared by PhasaKAO, JeyCampus and PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js.
   The sums behind the 내 학습 card under the search box (KoJey v1.4, RYU 2026-11-25): the day string, days with study,
   days in a row, how many lessons were opened, today's counts and the next new lesson. Only the sums live here;
   the card itself (words, layout) and where the records are saved stay in each app, because the saved formats differ:
     PhasaKAO / JeyCampus: S.seen {code: first day}, S.days [day…], S.td {d, l: lessons opened today, q: quizzes}
     PhasaLAO: lao-seen, lao-days, lao-td {d, s: {lesson: 1}, q}
   The storage keys and formats must not change: learners' progress is in them. */
(function(){
  if (window.MINE) return;
  /* local date as "2026-11-28" */
  var day = function(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  /* the list of days with study, with day t added once at the end (newest 400 kept); returns the same array when t was already last */
  function addDay(days, t){ days = days || []; if (days[days.length - 1] !== t){ days.push(t); days = days.slice(-400); } return days; }
  /* days in a row up to today, or up to yesterday when today has no study yet */
  function streak(days){
    var set = new Set(days || []), d = new Date(), n = 0;
    if (!set.has(day(d))) d.setDate(d.getDate() - 1);
    while (set.has(day(d))){ n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  /* today's counts: td when it is from today (t, default now), else make(t) */
  function fresh(td, make, t){ t = t || day(new Date()); return td && td.d === t ? td : make(t); }
  /* L = the lessons that count (no reading pages), seen(x) = opened before; pct with one decimal, bar = the bar's width in % */
  function prog(L, seen){ var n = L.filter(seen).length, pct = L.length ? Math.round(1000 * n / L.length) / 10 : 0;
    return {n: n, all: L.length, pct: pct, bar: Math.max(pct, n ? 1.5 : 0)}; }
  /* the next lesson not yet opened after position at (wrapping round); if all are opened, simply the next one */
  function next(L, at, seen){ return L.slice(at + 1).concat(L.slice(0, at + 1)).find(function(x){ return !seen(x); }) || L[(at + 1) % L.length]; }
  /* a quiz was finished: every finished quiz counts on today's record, the 오답·별표 review too (JeyCampus way, RYU 2026-11-28, v1.1);
     make(t) = the app's empty record for day t. Returns today's record. */
  function quiz(td, make){ td = fresh(td, make); td.q = (td.q || 0) + 1; return td; }
  window.MINE = {day: day, addDay: addDay, streak: streak, fresh: fresh, prog: prog, next: next, quiz: quiz};
})();
/* core prefs v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   Screen theme (auto / light / dark) and text size (A− A A+ A++), kept on this device (KoJey v1.4, RYU).
   "auto" follows the phone's setting: no data-theme on <html>. Text size = the CSS variable --fz on <html>.
   The row of buttons goes in #prefs: two groups .pseg > .pbtns > button.pb(.on); the look is each app's own CSS.
   The app keeps its own saved values and calls once:
     PREFS.init({get: () => ({theme, fz}), set: (key, value) => save it, box: () => the #prefs element or null, after: () => re-fit text})
   then PREFS.apply() whenever the values changed elsewhere (the intro page). Labels from window.APPCFG.prefs (app-config.js):
     theme  the theme group's label     themes  [auto, light, dark] button texts     fz  the size group's label
     stop   true = a tap on these buttons does not reach the page's other click handlers */
(function(){
  if (window.PREFS) return;
  var C = (window.APPCFG && window.APPCFG.prefs) || {}, O = {};
  var SIZES = [[0.9, "A−"], [1, "A"], [1.15, "A+"], [1.3, "A++"]];
  var esc = function(s){ return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var seg = function(k, lab, opts, cur){
    return '<div class="pseg" role="group" aria-label="' + esc(lab) + '" title="' + esc(lab) + '"><div class="pbtns">' + opts.map(function(o){
      var on = String(cur) === String(o[0]);
      return '<button type="button" class="pb' + (on ? " on" : "") + '" data-pref="' + k + '" data-v="' + o[0] + '" aria-pressed="' + on + '">' + esc(o[1]) + "</button>"; }).join("") + "</div></div>"; };
  function apply(){
    if (!O.get) return;
    var p = O.get() || {}, th = p.theme || "auto", fz = p.fz || 1, r = document.documentElement;
    if (th === "light" || th === "dark") r.setAttribute("data-theme", th); else r.removeAttribute("data-theme");
    r.style.setProperty("--fz", String(fz));
    /* v1.174.2 (RYU 2026-12-14 "설정창 글자는 바뀌는데 본문은 안 바뀜", iPad Safari): Safari did not re-apply #view/#band{zoom:var(--fz)} when --fz changed, so the zoom is also set on them directly */
    ["view", "band"].forEach(function(id){ var e = document.getElementById(id); if (e) e.style.zoom = String(fz); });
    /* v1.52.0 RYU 2026-12-04: bigger text = a little less line spacing (data-fz 2 = A+, 3 = A++), so more lines fit on a screen */
    r.setAttribute("data-fz", fz > 1.2 ? "3" : fz > 1.05 ? "2" : "1");
    var box = O.box && O.box(); if (!box) return;
    var t = C.themes || ["Auto", "☀ Light", "☾ Dark"];
    box.innerHTML = seg("theme", C.theme || "Theme", [["auto", t[0]], ["light", t[1]], ["dark", t[2]]], th) + seg("fz", C.fz || "Text size", SIZES, fz);
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("#prefs [data-pref]"); if (!b || !O.set) return;
    if (C.stop) e.stopPropagation();
    var k = b.getAttribute("data-pref"), v = b.getAttribute("data-v");
    O.set(k, k === "fz" ? +v : v); apply(); if (O.after) try { O.after(); } catch (_) {}
  }, true);
  window.PREFS = {init: function(o){ O = o || {}; apply(); }, apply: apply};
})();
/* core ptr v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   Pull to refresh (RYU 2026-11-27): on phones and tablets, pull down from the very top of the page and let go to reload
   (also in the installed home-screen app). The service worker is asked for an update first (at most 1.5 s).
   Per-app values from window.APPCFG.ptr (app-config.js): bg = the round button's colour, go = its colour once pulled far enough. */
(function(){
  if(window.__ptr)return;window.__ptr=1;
  var C=(window.APPCFG&&window.APPCFG.ptr)||{};
  if(!("ontouchstart" in window)&&!(navigator.maxTouchPoints>0))return;
  var TH=70,MAX=110,de=document.documentElement;
  var css=document.createElement("style");
  css.textContent="html,body{overscroll-behavior-y:contain}"+
   "#ptr{position:fixed;left:50%;top:0;z-index:2147483000;width:40px;height:40px;margin-left:-20px;border-radius:50%;"+
   "background:"+C.bg+";color:#fff;display:flex;align-items:center;justify-content:center;"+
   "box-shadow:0 2px 10px rgba(0,0,0,.25);transform:translateY(-52px);opacity:0;pointer-events:none}"+
   "#ptr svg{width:22px;height:22px;transition:transform .15s}#ptr.go{background:"+C.go+"}"+
   "#ptr.spin svg{animation:ptrs .8s linear infinite}@keyframes ptrs{to{transform:rotate(360deg)}}";
  (document.head||de).appendChild(css);
  var el=null;
  function mk(){if(el)return el;el=document.createElement("div");el.id="ptr";el.setAttribute("aria-hidden","true");
   el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
   document.body.appendChild(el);return el}
  function top0(){return (window.scrollY||de.scrollTop||0)<=0}
  function blocked(t){
    if(!t||!t.closest)return false;
    if(t.closest("input,select,textarea,[contenteditable=''],[contenteditable=true],#player,.player,[role=slider]"))return true;
    for(var n=t;n&&n!==document.body&&n!==de;n=n.parentElement){
      if(n.scrollTop>0){var oy=getComputedStyle(n).overflowY;if(oy==="auto"||oy==="scroll")return true}
    }
    return false}
  var sx=0,sy=0,on=false,pull=false,d=0,busy=false;
  function show(){var e=mk(),y=Math.min(d,MAX);e.style.transition="none";e.style.opacity=Math.min(1,y/40);
    e.style.transform="translateY("+(y-46)+"px)";e.querySelector("svg").style.transform="rotate("+(y/TH*270)+"deg)";
    e.classList.toggle("go",y>=TH)}
  function hide(){if(!el)return;el.style.transition="transform .2s,opacity .2s";el.style.transform="translateY(-52px)";el.style.opacity="0";el.classList.remove("go")}
  function refresh(){busy=true;var e=mk();e.classList.add("spin");e.style.transition="transform .2s";e.style.transform="translateY("+(TH-46)+"px)";
    var go=function(){location.reload()};
    try{var sw=navigator.serviceWorker;if(sw&&sw.getRegistration){
      Promise.race([sw.getRegistration().then(function(r){return r&&r.update()}),new Promise(function(r){setTimeout(r,1500)})]).then(go,go);return}}catch(_){}
    setTimeout(go,150)}
  document.addEventListener("touchstart",function(e){on=pull=false;d=0;
    if(busy||e.touches.length!==1||!top0()||blocked(e.target))return;
    try{var s=getSelection();if(s&&String(s).length)return}catch(_){}
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;on=true},{passive:true});
  document.addEventListener("touchmove",function(e){if(!on)return;
    if(e.touches.length!==1){on=false;if(pull){pull=false;hide()}return}
    var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    if(!pull){if(dy<=0||!top0()){on=false;return}
      if(dy<12)return;
      if(Math.abs(dx)>dy*0.7){on=false;return}
      pull=true;sy=e.touches[0].clientY}
    dy=e.touches[0].clientY-sy;
    if(dy<=0){d=0;show();return}
    if(e.cancelable)e.preventDefault();
    d=dy*0.5;show()},{passive:false});
  function end(){if(!on)return;on=false;if(!pull)return;pull=false;if(d>=TH)refresh();else hide();d=0}
  document.addEventListener("touchend",end,{passive:true});
  document.addEventListener("touchcancel",function(){on=false;if(pull){pull=false;hide()}d=0},{passive:true});
})();
/* core stick v1.1 (from kor-app; copy, do not edit here). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   The menu bar that stays at the top while reading down (design A, RYU 2026-11-24; first in the hotel English app v1.51).
   Needs in the page: #stick (hidden) > … #stickG (empty nav), #stickT, #stickQ, and the page menu .menubox > #groups, .search, #q.
   It takes over exactly when the page menu row reaches the bar's menu row, in both directions (JeyCampus v1.31.23, RYU),
   checked on scroll once per frame. A tap on the bar's menu presses the same button in the page menu.
   The look (position, size, colour, no blur on iPad) is each app's own CSS, because the apps zoom the page differently.
   Per-app values from window.APPCFG.stick (app-config.js):
     title()  text for the bar's lesson line (#stickT)       watch  ids of more elements whose change refreshes the bar
     strip    attributes removed from the copied buttons      stop   true = taps on the bar do not reach the page's click handlers */
(function(){
  if (window.__stick) return; window.__stick = 1;
  var C = (window.APPCFG && window.APPCFG.stick) || {}, $ = function(id){ return document.getElementById(id); };
  var st = $("stick"), mb = document.querySelector(".menubox"), sg = $("stickG"), g = $("groups");
  if (!st || !mb || !sg || !g) return;
  var sync = function(){
    sg.innerHTML = g.innerHTML;
    sg.querySelectorAll(".glide").forEach(function(x){ x.remove(); });
    (C.strip || []).forEach(function(a){ sg.querySelectorAll("[" + a + "]").forEach(function(b){ b.removeAttribute(a); }); });
    var t = $("stickT"); if (t && C.title) t.textContent = C.title();
    var on = sg.querySelector('[aria-pressed="true"]'); if (on && !st.hidden) on.scrollIntoView({block: "nearest", inline: "center"});
  };
  var T = 8, raf = 0;
  var check = function(){ raf = 0; var show = (window.scrollY || 0) > 0 && g.getBoundingClientRect().top <= T + 0.5;   /* SpeakWorld v0.6.5: at the very top the bar never shows (it measured 0 while the page was still hidden or empty) */ if (show === !st.hidden) return; st.hidden = !show;
    if (show){ sync(); var r = st.querySelector(".groups"); if (r){ var t = r.getBoundingClientRect().top; if (t > 0 && t < 80) T = t; } } };
  addEventListener("scroll", function(){ if (!raf) raf = requestAnimationFrame(check); }, {passive: true});
  addEventListener("resize", function(){ st.hidden = true; T = 8; check(); });
  check();
  var re = function(){ if (!st.hidden) sync(); };
  new MutationObserver(re).observe(g, {childList: true, subtree: true, attributes: true});
  (C.watch || []).forEach(function(id){ var e = $(id); if (e) new MutationObserver(re).observe(e, {childList: true, subtree: true, characterData: true}); });
  sg.addEventListener("click", function(e){ var t = e.target.closest(".group"); if (!t) return; if (C.stop) e.stopPropagation();
    var i = [].indexOf.call(sg.querySelectorAll(".group"), t), o = g.querySelectorAll(".group")[i]; if (o) o.click();
    /* v1.1 (RYU 2026-12-01): the search box now sits INSIDE the hero (overflow hidden); scrollIntoView also scrolled the hero itself,
       so the title went out of sight and the mascot rose behind the search box. Scroll only the window. */
    var sr = document.querySelector(".search"); if (sr) window.scrollTo(0, Math.max(0, sr.getBoundingClientRect().top + (window.scrollY || 0))); });
  /* v1.1: guard: the hero never keeps an inner scroll (a focus or find-in-page could scroll it too) */
  var hd = document.querySelector(".search"); hd = hd && hd.closest("header");
  if (hd) hd.addEventListener("scroll", function(){ if (hd.scrollTop || hd.scrollLeft){ hd.scrollTop = 0; hd.scrollLeft = 0; } }, {passive: true});
  var q = $("stickQ"); if (q) q.addEventListener("click", function(e){ if (C.stop) e.stopPropagation(); window.scrollTo(0, 0); $("q").focus(); });
})();
/* core vol v1.3 (from kor-app; copy, do not edit here). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   Per-app values come from window.APPCFG (src/app-config.js, loaded first): APPCFG.vol.sub = the small second label.
   No app names, labels, keys or colours are written here (the slider colour is the app's own CSS). */
/* app volume (2026-11-27, RYU): one level for every sound the app makes, saved per app.
   iPhone/iPad ignore audio.volume, so there the <audio> elements are routed through a Web Audio GainNode
   (only once the level is set below 100%, so normal playback stays untouched). Elsewhere audio.volume is used.
   Spoken TTS fallback gets utterance.volume. API: window.AVOL.get() 0..1, AVOL.set(v), AVOL.pct(), AVOL.row(label) = slider HTML;
   any <input data-vol> is wired here. Saved under "vol:<first path part>" (unchanged since 2026-11-27, so saved levels stay). */
(function(){
  if (window.AVOL) return;
  var CFG = (window.APPCFG && window.APPCFG.vol) || {};
  var KEY = "vol:" + (location.pathname.split("/")[1] || "app"), V = 1;
  try { var s = localStorage.getItem(KEY); if (s !== null && !isNaN(+s)) V = Math.max(0, Math.min(1, +s)); } catch (e) {}
  var FIXED = false;                       /* true where element volume is read-only (iOS) */
  try { var t = document.createElement("audio"); t.volume = 0.5; FIXED = Math.abs(t.volume - 0.5) > 0.01; } catch (e) {}
  /* v2 (RYU: no change on phones): newer iPhones read back the value they ignore, so detect iPhone/iPad by name too */
  try { var ua = navigator.userAgent || ""; if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) FIXED = true; } catch (e) {}
  var ctx = null, gain = null, routed = [], seen = [];
  /* SpeakWorld v1.11.3 (RYU 2026-11-30: intro sound plays, lesson/word/quiz silent on iPhone): Web Audio follows the ring/silent
     switch on iPhone, so routed clips (volume below 100%) went silent while the switch was on. "playback" = sound like a music app. */
  /* v1.4 RYU 2026-12-09 (iPad, voice commands on: no reaction while a sentence played at full volume; after some repeats the volume halved and only
     then it heard): "playback" set here on each play/tap took the mic away from the recogniser until iOS switched back. While the app's voice
     commands are on (window.VC_REC) the session is "play-and-record" from the start (sound a little quieter on iPhone/iPad, but steady). */
  function stype(){ return window.VC_REC ? "play-and-record" : "playback"; }
  function session(){ try { var t = stype(); if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) {} }
  session();
  function ensureCtx(){
    if (ctx) return ctx;
    try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); gain = ctx.createGain(); gain.gain.value = V; gain.connect(ctx.destination);
      /* v1.2: the iPhone mic, a call or Siri stops Web Audio ("interrupted"); start it again as soon as that ends */
      ctx.onstatechange = function(){ if (!ctx) return; if (ctx.state === "interrupted") hurt = true; if (ctx.state !== "running" && !document.hidden) setTimeout(wake, 300); }; } catch (e) { ctx = null; }
    return ctx;
  }
  function wake(){ session(); try { if (ctx && ctx.state !== "running") ctx.resume(); } catch (e) {} }
  /* SpeakWorld v1.2.9 (RYU 2026-11-30): clips must be 24 kHz. A routed 16 kHz clip goes silent on iPhone/iPad at speed 1.3x and up (24 kHz plays). */
  function route(el){
    if (!FIXED || routed.indexOf(el) >= 0 || V >= 0.999) return;
    if (!ensureCtx()) return;
    try { var src = ctx.createMediaElementSource(el); src.connect(gain); routed.push(el); } catch (e) {}
    wake();
  }
  function apply(el){
    if (!(el instanceof HTMLAudioElement)) return;
    if (seen.indexOf(el) < 0) seen.push(el);
    if (FIXED) route(el); else { try { el.volume = V; } catch (e) {} }
  }
  var play0 = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(){ try { apply(this); if (routed.indexOf(this) >= 0) wake(); } catch (e) {} return play0.apply(this, arguments); };
  try {
    var ss = window.speechSynthesis, speak0 = ss && ss.speak;
    if (speak0) ss.speak = function(u){ try { if (u && !u._av){ u._av = 1; u.volume = (u.volume == null ? 1 : u.volume) * V; } } catch (e) {} return speak0.apply(ss, arguments); };
  } catch (e) {}
  ["touchend", "click", "keydown"].forEach(function(n){ document.addEventListener(n, wake, true); });
  /* v1.2 (RYU 2026-12-04, iPhone: after using the mic elsewhere and coming back, the app played on without sound): the mic leaves
     the phone in record mode, so on coming back the session is set again (auto, then playback) before waking the sound */
  var away = false;
  /* v1.3 (RYU 2026-12-05, iPhone: a phone call came in while a lesson played; after the call no sound at all until the app was
     closed and opened again): a call (or another app, Siri, the mic) can leave the app's audio element and Web Audio dead for good,
     and they stay dead however often play is pressed. So after any such break (the app was hidden, Web Audio or the audio session
     said "interrupted", or the player found its sound stopped) the next play that the learner starts with a tap gets a new audio
     element (app side, AVOL.fresh()) and a new Web Audio context here. Only on a tap, in sight, because iPhone lets a new element
     sound only then; playing on in the background keeps the old one. */
  var hurt = false;
  try { var as0 = navigator.audioSession; if (as0 && as0.addEventListener) as0.addEventListener("statechange", function(){ if (as0.state === "interrupted") hurt = true; }); } catch (e) {}
  function renew(){
    if (ctx){ try { ctx.onstatechange = null; ctx.close(); } catch (e) {} }
    ctx = null; gain = null; routed = []; seen = [];
  }
  document.addEventListener("visibilitychange", function(){ if (document.hidden){ away = true; hurt = true; return; }
    if (away){ away = false; try { var as = navigator.audioSession; if (as){ as.type = "auto"; as.type = stype(); } } catch (e) {} } wake(); });
  window.AVOL = {
    get: function(){ return V; },
    /* v1.2: ok() = false while the routed sound (level below 100%) is stopped by the system; wake() tries to start it again */
    ok: function(){ return !ctx || !routed.length || ctx.state === "running"; },
    wake: function(){ wake(); },
    /* v1.3: hurt() = the player saw its sound stop; fresh() = true when the app should drop its old audio element now (a break
       happened and this is a tap in sight); Web Audio is made again with the next routed play */
    hurt: function(){ hurt = true; },
    fresh: function(){
      if (!hurt || document.hidden) return false;
      try { var ua = navigator.userActivation; if (ua && !ua.isActive) return false; } catch (e) {}
      hurt = false; renew(); session(); return true;
    },
    pct: function(){ return Math.round(V * 100); },
    set: function(v){
      V = Math.max(0, Math.min(1, +v || 0));
      try { localStorage.setItem(KEY, String(V)); } catch (e) {}
      if (FIXED && V < 0.999) ensureCtx();   /* made during the slider touch, so iOS lets it run */
      if (gain) try { gain.gain.value = V; } catch (e) {}
      wake();
      seen.forEach(apply);
    },
    /* the slider row (intro settings card): label in the learner's language + CFG.sub under it */
    row: function(label){
      var p = Math.round(V * 100), l = esc(label);
      return '<div class="rate vol"><div class="lab">' + l + '<small>' + esc(CFG.sub || "") + '</small></div><div class="rtrack"><input type="range" min="0" max="100" step="5" value="' + p + '" data-vol aria-label="' + l + '"><div class="ticks" aria-hidden="true">' + [0, 50, 100].map(function(v){ return '<span style="left:' + v + '%">' + v + '</span>'; }).join("") + '</div></div><output>' + p + '%</output></div>';
    }
  };
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  document.addEventListener("input", function(ev){
    var t = ev.target; if (!t || !t.matches || !t.matches("[data-vol]")) return;
    var v = +t.value; window.AVOL.set(v / 100);
    var o = t.closest(".rate") && t.closest(".rate").querySelector("output"); if (o) o.textContent = v + "%";
  });
})();
/* core END */

/* v1.24.0 RYU 2026-12-01: a note word that is only part of a longer word in this sentence (the card's word sits inside it) shows that whole word's meaning: ວັນສຸກ 금요일 on the ວັນ card shows ສຸກ "금요일(ວັນສຸກ)", not "익다" */
const NCMP=new Map();/* the word's own meaning stays when the Korean line already says it (ຫາດ 해변 in 해변에 가요) */const nfits=(g,ko)=>{if(ko==null)return true;const m=String(g).replace(/\([^)]*\)/g," ").match(/[\uAC00-\uD7A3]+/g);if(!m)return true;return m.some(x=>{let y=x.replace(/(하다|되다|이다|스럽다|롭다|다|요)$/,"")||x;return ko.includes(y.slice(0,2))})};
const nmeanS=(t,lo,ko)=>{if(NDICT[t]===undefined&&NSELF.has(t))return NSELF.get(t)[1];const g=nmean(t,lo,ko),c=NCMP.get(lo+"\u0001"+t);return c&&!nfits(g,ko)&&nfits(NDICT[c],ko)?NDICT[c]+"("+c+")":g};
const NMAX=(()=>{let m=0;for(const k in NDICT)if(k.length>m)m=k.length;for(const k of NSTOP)if(k.length>m)m=k.length;return m})();
/* v1.40.0 RYU: every example gets at least one note. When no other word of the sentence is known, note all its known words
   (the headword too); else explain the pieces of the headword itself (rất vui được gặp → vui, gặp; แล้วพบกันใหม่ → พบ, ใหม่), else the headword as a whole. */
function noteFill(lo,w){const hw=(w||"").replace(/[…?!.,¿¡]/g," ").replace(/\s+/g," ").trim();if(!hw)return [];const key=t=>NDICT[t]!==undefined?t:NDICT[t.toLowerCase()]!==undefined?t.toLowerCase():null;const out=[];
  if(hw.includes(" ")||!/[\u0E00-\u0EFF\u1780-\u17FF]/.test(hw)){for(const p of hw.split(" ")){const k=key(p);if(k&&k.length>=2&&!out.includes(k))out.push(k)}}
  else{const n=hw.length;for(let i=0;i<n;){let hit=null;for(let L=Math.min(n-i,NMAX||12);L>=2;L--){const t=hw.slice(i,i+L);if(t!==hw&&NDICT[t]!==undefined&&!NSTOP.has(t)){hit=t;break}}if(hit){if(!out.includes(hit))out.push(hit);i+=hit.length}else i++}}
  /* v1.232.0 RYU 2026-12-22: pattern lessons. When none of the headword's words is in THIS sentence (They are at school. → We are at the hotel.), explain the sentence's own words; the headword's words come back only if nothing else is found. Only for headwords of several words */
  let hwOnly=null;if(out.length&&hw.includes(" ")){const sl=String(lo||"").toLowerCase();/* the first 3 letters are enough: words change their endings */if(!out.some(k=>sl.includes(k.toLowerCase().slice(0,3)))){hwOnly=out.slice();out.length=0}}
  if(!out.length&&!hwOnly){const k=key(hw);if(k)out.push(k)}
  /* letter lessons (ກ → ໄກ່) and phrase headwords: the sentence itself, else its own words */
  if(!out.length){const s=String(lo||"").replace(/[…?!.,¿¡。:;"“”'‘’()|।]/g," ").replace(/\s+/g," ").trim();const k=s&&key(s);if(k)out.push(k);else for(const p of s.split(" ")){const q=key(p);if(q&&q.length>=2&&!out.includes(q))out.push(q)}}
  /* words the dictionary does not have, kept for this only (lang.js NEXTRA {word:[meaning, reading]}): pattern lessons such as আমি বাংলা শিখি। */
  if(!out.length&&typeof NEXTRA==="object"){const s=" "+String(lo||"").replace(/[…?!.,¿¡:;"“”()|।]/g," ").replace(/\s+/g," ").trim()+" ",sl=s.toLowerCase(),hits=[];for(const k in NEXTRA){const i=sl.indexOf(" "+k.toLowerCase()+" ");if(i>=0)hits.push([i,k])}
    hits.sort((x,y)=>x[0]-y[0]);for(const [i,k] of hits){if(out.length>=3)break;const t=s.slice(i+1,i+1+k.length);if(out.includes(t))continue;NSELF.set(t,[NEXTRA[k][1]||"",NEXTRA[k][0]]);out.push(t)}}
  if(!out.length&&hwOnly)out.push(...hwOnly);
  /* last: the headword itself with its own reading and meaning (letter lessons: ກ → ໄກ່ shows ກ) */
  if(!out.length){if(!HWM){HWM=new Map();for(const id in B)for(const x of B[id].w)if(!HWM.has(x[0]))HWM.set(x[0],[x[2],x[3]])}const m=HWM.get(w)||HWM.get(hw);if(m&&m[1]){const t=(w||"").trim();NSELF.set(t,m);out.push(t)}}
  return out.slice(0,4)}
let HWM=null;const NSELF=new Map(),nrd=t=>NRD[t]||(NDICT[t]===undefined&&NSELF.has(t)?NSELF.get(t)[0]:"");
function notesOf(lo,w){let o=notesOf0(lo,w);if(o.length||!w)return o;const nz=t=>String(t).toLowerCase().replace(/[…?!.,¿¡।\s]/g,"");o=notesOf0(lo,"").filter(t=>nz(t)!==nz(w));return o.length?o:noteFill(lo,w)}
function notesOf0(lo,w){const hw=(w||"").replace(/…/g,"").trim();const seen=new Set(),out=[];/* a language in Latin letters brings its own word finder (lang.js LWORDS, Rwandan) */if(typeof LWORDS==="function")LWORDS(lo,w,seen,out);else{let hp=-1;if(hw){for(let j=lo.indexOf(hw);j>=0;j=lo.indexOf(hw,j+1))if(!hlBad(lo,j,hw)){hp=j;break}if(hp<0)hp=lo.indexOf(hw)}const ov=(a,z)=>hp<0||(a<hp+hw.length&&z>hp);
  /* split each Lao run into known words: fewest uncovered letters first, then fewest pieces, then evenest pieces (ປີນີ້ = ປີ+ນີ້, not ປີນ+ີ້) */
  const isW=t=>NDICT[t]!==undefined||NSTOP.has(t);const cs=x=>{if(!x)return true;for(let k=x.length;k>=1;k--)if(isW(x.slice(0,k))&&cs(x.slice(k)))return true;return false};const bad=RXNS;
  const RX=new RegExp("["+FLC+"]+","g"),CMP=[];let RM;while((RM=RX.exec(lo))){const run=RM[0],ro=RM.index;const n=run.length,dp=[[0,0,-1,0,0]];let SB=null;try{if(typeof TN!=="undefined"&&LANG.noteSeg!==false){SB=new Set([0,n]);for(const y of TN.seg(run)){SB.add(y.i);SB.add(y.i+y.n)}}}catch(_){SB=null}
    /* v1.184.0 RYU: TN.seg gives a final ງ/ກ to the next syllable before ວ (ເບິ່/ງວັດ, ເພ/ງວັນ); a known word may still end there */const sbOk=p=>SB.has(p)||(SB.has(p-1)&&/[ກງ]/.test(run[p-1])&&run[p]==="ວ");
    for(let e=1;e<=n;e++){let best=[dp[e-1][0]+1,dp[e-1][1]+1,e-1,0,dp[e-1][4]+1];
      for(let b=Math.max(0,e-NMAX);b<e-1;b++){const t=run.slice(b,e);if(!isW(t)||(SB&&!(sbOk(b)&&sbOk(e))&&!(t.length>=6&&NDICT[t]!==undefined))||(hw&&t.length>hw.length&&t.includes(hw)&&ov(ro+b,ro+e)&&/* v2.58: only when the rest splits into known words (ຫາດຊາຍ on ຊາຍ → ຫາດ), else keep the compound whole (ນາມສະກຸນ on ນາມ, no ສະ) */t.split(hw).every(cs)&&(/* v1.24.0 RYU: remember the whole word, so the rest is explained by it (ວັນສຸກ 금요일, not ສຸກ 익다) */NDICT[t]!==undefined&&!bad.test(t)&&!(e<n&&bad.test(run[e])&&!/[\u0E46\u0EC6]/.test(run[e]))&&!(b>0&&RXLD.test(run[b-1]))&&CMP.push([ro+b,ro+e,t]),true))||bad.test(t)||(e<n&&bad.test(run[e])&&!/[\u0E46\u0EC6]/.test(run[e]))/* v1.24.0: a word may stand before the repeat mark ๆ/ໆ (บ่อยๆ = บ่อย, not บ่อ 우물) */||(b>0&&RXLD.test(run[b-1])))continue;const c=[dp[b][0],dp[b][1]+1,b,1,dp[b][4]+(e-b)*(e-b)];if(c[0]<best[0]||(c[0]===best[0]&&(c[1]<best[1]||(c[1]===best[1]&&c[4]<best[4]))))best=c}
      dp[e]=best}
    const toks=[];for(let e=n;e>0;e=dp[e][2])if(dp[e][3])toks.unshift([run.slice(dp[e][2],e),ro+dp[e][2]]);
    for(const [t,tp] of toks)if(NDICT[t]!==undefined&&t.length>=2&&!seen.has(t)&&!(hw&&(hw.includes(t)||(t.includes(hw)&&ov(tp,tp+t.length))))){seen.add(t);out.push(t);let c=null;for(const [s0,e0,k] of CMP)if(s0<=tp&&e0>=tp+t.length&&(!c||k.length>c.length))c=k;if(c)NCMP.set(lo+"\u0001"+t,c)}}}
  /* a word that always gets a note, even on its own card (config noteAlways: Lao ທຸ່ມ night hours) */{const na=LANG.noteAlways;if(na&&lo.includes(na)&&!out.includes(na)){out.unshift(na)}}
  /* RYU v12.77: note every known word (easy ones too), in sentence order; if it would pass ~2 lines, drop the most common words first */
  const wd=t=>t.length*0.62+[...((NRD[t]?" "+NRD[t]:"")+"("+NDICT[t]+")")].reduce((a,c)=>a+(/[\uAC00-\uD7A3]/.test(c)?1:0.55),0)+1.6;
  const cap=(typeof isBig==="function"&&isBig())?140:60;let tot=out.reduce((a,t)=>a+wd(t),0);
  if(tot>cap){const drop=out.filter(t=>t!==LANG.noteAlways).sort((a,b)=>{const f=t=>NSTOP.has(t)?999:(NFREQ[t]||0);return f(b)-f(a)||a.length-b.length});const gone=new Set();for(const t of drop){if(tot<=cap||out.length-gone.size<=3)break;gone.add(t);tot-=wd(t)}return out.filter(t=>!gone.has(t))}return out}

;
const B=DATA.B, PARTS=DATA.P;
/* v1.207.0 RYU 2026-12-17: 포스터는 "이 앱은" 맨 위에서 빠져 도움말 앱 소개 04 "안내 포스터" 쪽으로 따로 (인쇄·나눠 주기용이라 찾기 쉽게, "도움말 04번"으로 알려 줄 수 있게). Added before SUBS so saved/hash bundles keep working */
{const ph=PARTS.find(p=>p.id==="PH"),s0=ph&&ph.subs[0],id=HP+"-01-04";if(LANG.poster&&s0&&!B[id]){
 B[id]={t:"안내 포스터",h:"",i:"",w:[],tp:[],nx:[],pr:[],dl:[],sm:null,qz:[],info:`<h2>안내 포스터</h2><div class="sub2">인쇄하거나 나눠 주는 한 장 안내</div><p>이 앱을 처음 쓰는 사람에게 보여 주거나 붙여 두는 A4 한 장이에요. 앱 주소와 QR, 설치하는 법, 공부하는 법이 한 장에 다 들어 있어요.</p><figure class="poster"><img src="${LANG.poster}" alt="사용 안내 포스터" loading="lazy" width="1200" height="1697"><figcaption>사용 안내 포스터 · 길게 누르거나 오른쪽 클릭으로 저장할 수 있어요</figcaption></figure><h3>이렇게 써요</h3><ul><li><b>내려받기</b>: <a href="${LANG.poster}" download="SpeakWorld-poster.webp">포스터 그림 내려받기</a>. 폰에서는 그림을 길게 눌러 저장해도 돼요.</li><li><b>인쇄</b>: A4 세로 한 장에 맞게 만들었어요. 교회·학교·모임 게시판에 붙여 두면 QR로 바로 열 수 있어요.</li><li><b>나눠 주기</b>: 카카오톡이나 문자로 그림을 보내거나, "도움말 04번 안내 포스터"라고 알려 주세요.</li></ul>`};
 s0.b.push(id);if(typeof BLAB!=="undefined")BLAB[id]=["안내 포스터",""]}}
/* v1.218.0 RYU 2026-12-19 ("도움말과 포스터 수정"): 도움말 앱 사용법 끝에 새 쪽 — 학습안내와 오늘 할 일, 종합정리 (종합정리가 있는 언어만), 녹음하고 비교하기, AI에게 묻기, 기기 연결.
   One text for all packs (LANG.name fills the language), added before SUBS like the poster page so saved/hash bundles keep working. Screens = HELPSHOTS (tools/help_shots.js v6). */
{const ph=PARTS.find(p=>p.id==="PH"),s1=ph&&ph.subs[1],N=LANG.name,k=x=>`<kbd class="kc">${x}</kbd>`;if(s1&&!s1._v218){s1._v218=1;
 const add=(t,info)=>{let i=s1.b.length+1,id;while(B[id=HP+"-02-"+String(i).padStart(2,"0")])i++;B[id]={t,h:"",i:"",w:[],tp:[],nx:[],pr:[],dl:[],sm:null,qz:[],info};s1.b.push(id);if(typeof BLAB!=="undefined")BLAB[id]=[t,""]};
 add("학습안내와 오늘 할 일",`<h2>학습안내와 오늘 할 일</h2><div class="sub2">나에게 맞는 공부 길</div><p>메뉴의 <b>학습안내</b>에서 몇 가지만 고르면, 앱에 있는 묶음으로 <b>나만의 공부 길</b>을 만들어 줘요. 무엇부터 공부할지 모를 때 여기서 시작하세요.</p><table class="facts">`+
  `<tr><th>고르기</th><td>문장 속 빈칸을 눌러 골라요: <b>어떤 일로</b>(여행 · 단기 봉사 · 장기 파견·체류 · 수업·가르치기 · 그냥 배워 볼래요), <b>지금 실력</b>, <b>출발까지</b>, <b>하루 공부 시간</b>(10분~90분 이상), <b>좋아하는 공부 방법</b>.</td></tr>`+
  `<tr><th>공부 길</th><td>고른 대로 단계별 묶음 목록이 나와요. 단계 제목을 누르면 펼쳐지고, 한 번에 한 단계만 열려요. 소분류를 다 배운 뒤에는 그 소분류의 종합정리가 붙어요.</td></tr>`+
  `<tr><th>오늘 할 일</th><td>하루 시간에 맞춰 다음에 할 묶음이 맨 위에 나와요. 하나를 ✓ 하면 다음 묶음이 올라오고, 오늘 한 것은 <b>✓ 오늘 한 것</b> 줄에 접혀요.</td></tr>`+
  `<tr><th>✓ 표시</th><td>1분 넘게 공부한 묶음에는 옅은 ✓(공부함)가 저절로 붙어요. 직접 누르면 진한 ✓, 한 번 더 누르면 지워져요.</td></tr>`+
  `<tr><th>NEXT</th><td>공부 길 안의 묶음을 보고 있으면 NEXT가 <b>내 길 n/N</b>으로 길의 다음 묶음을 알려 줘요.</td></tr>`+
  `<tr><th>추천 설정</th><td>공부 방법에 맞는 반복·배속을 알려 줘요. <b>직접 설정하기 →</b>를 누르면 ⚙ 학습 설정이 열려요.</td></tr>`+
  `<tr><th>고르지 않으면</th><td>아직 아무것도 고르지 않았으면 지금까지 공부한 묶음과 최근 공부 시간을 보고 알맞은 길을 골라 둬요. 직접 고르면 그것이 먼저예요.</td></tr></table>`+
  `<p>기기 연결을 해 두면 고른 것과 ✓ 표시도 다른 기기와 같이 맞춰져요.</p>`);
 if(typeof RVW!=="undefined")add("종합정리",`<h2>종합정리</h2><div class="sub2">소분류를 마치며 낱말 한눈에 보기</div><p>낱말이 있는 소분류마다 맨 끝에 <b>종합정리</b>(99번) 묶음이 있어요. 그 소분류의 낱말을 배운 순서대로 모으고, 관련 낱말은 바로 뒤에 놓았어요.</p><table class="facts">`+
  `<tr><th>하 · 중 · 상 · 전체</th><td>묶음 제목 아래 단추로 쉬운 낱말·중간·어려운 낱말만 골라 볼 수 있어요.</td></tr>`+
  `<tr><th>★</th><td>모르던 걸 <b>알게 된 낱말</b>에 표시해요(PC·패드는 ${k("V")} 키). 단어카드의 별표와 같은 표시예요. <b>아는 낱말 숨기기</b>를 켜면 ★ 낱말이 빠져요.</td></tr>`+
  `<tr><th>관련 낱말</th><td>낱말 아래 종이띠에 반대말(↔), 비슷한 말(≈), 헷갈리는 말(≠) 같은 관련 낱말이 있어요.</td></tr>`+
  `<tr><th>핵심 문장</th><td>낱말마다 짧은 문장 하나와 그 문장 속 낱말 풀이가 있어요. 누르면 들려줘요.</td></tr>`+
  `<tr><th>설명 숨기기</th><td><b>설명 숨기기 / 보이기</b>로 종이띠 두 개를 한꺼번에 감추고 낱말과 문장만 볼 수 있어요.</td></tr>`+
  `<tr><th>듣기</th><td><b>▶ 묶음</b>은 핵심 문장을 ${N} → 한국어 뜻 → ${N} 차례로, <b>▶▶ 연속</b>은 다음 종합정리로 이어서 들려줘요. PC·패드는 ${k("[")} ${k("]")} 키로 이전·다음 종합정리로 가요.</td></tr></table>`+
  `<p>종합정리도 1분 넘게 보면 공부한 묶음으로 쳐요.</p>`);
 add("녹음하고 비교하기",`<h2>녹음하고 비교하기</h2><div class="sub2">원음과 내 목소리 견주기</div><p>문장연습의 예문·대화 문장마다 🔊 아래에 <b>🎙</b> 단추가 있어요. 원음을 듣고 따라 말한 뒤 내 소리와 견줘 보세요.</p><table class="facts">`+
  `<tr><th>🎙 녹음</th><td>🎙를 누르고 문장을 말한 다음, 다 말하면 🎙를 한 번 더 눌러요. 조금 지나면 저절로 끝나요. 처음 한 번은 마이크를 허용해 달라고 물어요.</td></tr>`+
  `<tr><th>비교 상자</th><td>원음과 내 목소리의 소리 모양이 나란히 나와요. <b>원음 듣기 · 내 목소리 듣기 · 번갈아 듣기 · 다시 녹음</b>, 닫을 때는 <b>✕</b>.</td></tr>`+
  `<tr><th>점수</th><td>속도·리듬·억양·쉼을 대략 견줘서 <b>약 n점</b>과 한마디 도움말을 보여 줘요. 같은 문장을 다시 하면 지난번 점수와 비교해 줘요. 기계가 어림한 점수라 참고만 하세요.</td></tr>`+
  `<tr><th>내 녹음은</th><td>이 기기에만 잠깐 있고 서버로 보내지 않아요. 다른 묶음으로 가면 지워져요.</td></tr></table>`);
 add("AI에게 묻기",`<h2>AI에게 묻기</h2><div class="sub2">궁금한 말을 AI에게 물어보기</div><p>앱에 없는 표현이나 쓰임이 궁금하면 AI에게 한국어로 물어보세요. 인터넷이 연결되어 있어야 해요.</p><table class="facts">`+
  `<tr><th>어디서</th><td>아래 단추 줄 <b>🔍</b> → 찾기 · 번역 화면의 세 번째 카드 <b>AI에게 묻기</b>. 문장연습에서는 단어 옆 <b>AI에게 묻기</b> 단추를 누르면 그 단어를 넣은 채로 열려요.</td></tr>`+
  `<tr><th>답</th><td>한국어로 답하고, ${N} 문장에는 한글 독음과 🔊가 붙어요. 앱에 같은 문장이 있으면 그 묶음으로 가는 길도 알려 줘요.</td></tr>`+
  `<tr><th>하루 20번</th><td>무료로 쓰는 AI라 기기마다 하루 20번까지 물을 수 있어요.</td></tr>`+
  `<tr><th>다른 AI로 더 묻기</th><td>Google AI 모드 · ChatGPT · Copilot을 새 창으로 열어 같은 질문을 이어서 할 수 있어요.</td></tr></table>`+
  `<p>AI의 답은 틀릴 수 있어요. 중요한 말은 현지 분께 한 번 더 확인하세요.</p>`);
 add("기기 연결",`<h2>기기 연결</h2><div class="sub2">PC·패드·폰 기록을 하나로</div><p>회원가입 없이 <b>기록 코드</b> 하나로 여러 기기의 공부 기록을 합쳐요. 이름이나 이메일은 쓰지 않아요.</p><table class="facts">`+
  `<tr><th>여는 곳</th><td>아래 단추 줄 <b>⚙</b> → 학습 설정의 <b>기기 연결</b>. 이 기기의 기록 코드(예: 사과-고래-482)와 QR이 나와요.</td></tr>`+
  `<tr><th>연결하기</th><td>다른 기기의 카메라로 QR을 찍거나, 그 기기의 기기 연결 칸에 기록 코드를 넣어요.</td></tr>`+
  `<tr><th>함께 맞춰지는 것</th><td>공부한 묶음과 날, ★ 별표, 공부 시간(두 기기에서 같은 시간은 한 번만), 반복·배속·한국어 음성, 학습안내 선택과 ✓. 다른 기기에서 보던 묶음이 있으면 열 때 그 묶음으로 데려가요.</td></tr>`+
  `<tr><th>기기마다 따로</th><td>화면 밝기, 글자 크기, 음량.</td></tr>`+
  `<tr><th>iPhone · iPad</th><td>홈 화면에 설치한 앱과 Safari는 기록이 따로 있어요. 설치한 앱을 열고 기기 연결 칸에 코드를 넣어 주세요.</td></tr>`+
  `<tr><th>빼기 · 끊기</th><td>목록에서 필요 없는 기기를 <b>빼기</b>(두 번 누름), 이 기기는 <b>이 기기 연결 끊기</b>.</td></tr></table>`)}}
const SUBS={};PARTS.forEach(p=>p.subs.forEach((s,i)=>{s.part=p.id;s.code=(p.id==="PH"?HP:PARTS.indexOf(p)+1)/* 도움말 sub codes follow its bundle numbers (Swahili: 10- with 9 tabs) */+"-"+String(i+1).padStart(2,"0");SUBS[s.id]=s}));
/* v1.98.0 RYU 2026-12-06: 묶음 번호 표시 = 소분류 안의 자리 (기초회화 재배치 뒤에도 01, 02…; 큰 화면은 소분류 번호-자리). 묶음 id는 그대로라 기록·링크·통계 유지 */
/* v1.152.0 (RYU 2026-12-11): 종합정리 = a review bundle at the end of a 소분류 (lang.js RVW). It is an "info" bundle for the rest of the app (no words, no audio, skipped by lists that skip info pages); render() draws it with renderReview(). */
if(typeof RVW!=="undefined")for(const sid of (RVW["*"]?Object.keys(SUBS):Object.keys(RVW))){const s=SUBS[sid];if(!s||!s.b.length||!s.b.some(x=>B[x]&&!B[x].info&&B[x].w.length>=1))continue;const id=s.code+"-R";if(B[id])continue;B[id]={t:s.name+" 종합정리",h:RVW[sid]||RVW["*"],i:"",w:[],tp:[],pr:[],dl:[],qz:[],info:" ",rv:sid};s.b.push(id);if(typeof BLAB!=="undefined")BLAB[id]=[B[id].t,B[id].h]}
/* v1.178.0 (RYU 2026-12-15, 개선 제안 6): packs where 짝말비교·비슷한말·단어가족 are thin (≤36 bundles together: vi id ne bn mn es el en km) show them as ONE tab "단어 넓히기" (id P4).
   Bundle ids, progress and links stay; each sub keeps its first tab in s.op (notes ↔/≈ rules). Sub/lesson display codes follow the new tab order. Made after 종합정리 ids (s.code+"-R") so those keep their ids. */
{const W=["P4","P3","P2"].map(id=>PARTS.find(p=>p.id===id)).filter(Boolean),n=W.reduce((a,p)=>a+p.subs.reduce((m,x)=>m+x.b.filter(id=>B[id]&&!B[id].rv).length,0),0);
 if(W.length===3&&n<=36){const m=W[0];m.ko="단어 넓히기";m.desc="짝말·비슷한말·단어가족: 반대말과 짝, 헷갈리는 말, 같은 뿌리로 넓혀 가기";
  m.subs=W.flatMap(p=>p.subs.map(x=>{x.op=x.op||x.part;x.part=m.id;return x}));W.slice(1).forEach(p=>PARTS.splice(PARTS.indexOf(p),1));
  PARTS.forEach((p,k)=>{if(p.id!=="PH")p.subs.forEach((x,i)=>{x.code=(k+1)+"-"+String(i+1).padStart(2,"0")})});window.SW_WMERGE=1}}
/* v1.212.0 (RYU 2026-12-18, = Jey v1.183.3 "학습안내에도 일련번호" → chose 뒤 메뉴 번호를 밀기): a tab's number = its place in the menu row, shown tiny on the tab (.gno).
   학습안내 sits before 나라 정보 (P8; else before 도움말) and takes that number, so the tabs from there on are +1 (도움말 too, it no longer follows its bundle ids).
   Only display codes change: bundle ids, 종합정리 ids (made above from the old codes), progress and links stay. */
const GDNO=(()=>{let k=PARTS.findIndex(p=>p.id==="P8");if(k<0)k=PARTS.findIndex(p=>p.id==="PH");return k<0?PARTS.length+1:k+1})();
const partNo=p=>{const k=PARTS.indexOf(p)+1;return k>=GDNO?k+1:k};
PARTS.forEach(p=>p.subs.forEach((x,i)=>{x.code=partNo(p)+"-"+String(i+1).padStart(2,"0")}));
function bNo(id,big){if(B[id]&&B[id].rv){const r=SUBS[B[id].rv];return big?r.code+"-99":"99"}/* RYU 2026-12-11: 종합정리 = last bundle, number 99 in every group */const s=Object.values(SUBS).find(x=>x.b.includes(id));if(!s)return big?String(id):String(id).split("-").pop();const n=String(s.b.indexOf(id)+1).padStart(2,"0");return big?s.code+"-"+n:n}
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const MIG=typeof LMIGRATE==="function"?LMIGRATE(store):null;/* language pack: old renumbering moves (lang/lo/lang.js) */let known=MIG?MIG.known:store.get(LK+"known",{});const saved=MIG?MIG.saved:store.get(LK+"sel",{});
let S={part:saved.part||"P5",sub:saved.sub||"P5-K",mode:saved.mode||"dlg",bun:saved.bun||{},lastSub:saved.lastSub||{},flipped:{},quiz:null,qkind:"auto",reveal:{},q:""};
if(!SUBS[S.sub]){S.sub="P5-K";S.part="P5"}
/* v1.98.0 RYU 2026-12-06: 기초회화 재배치로 다른 소분류에 간 묶음은 마지막 자리도 따라감 (보던 묶음이 옮겨졌으면 새 소분류에서 열림) */
{for(const k of Object.keys(S.bun)){const v=S.bun[k];if(SUBS[k]&&SUBS[k].b.includes(v))continue;const t=Object.values(SUBS).find(x=>x.b.includes(v));if(!t)continue;if(k===S.sub){S.sub=t.id;S.part=t.part;S.bun[t.id]=v}else if(!(S.bun[t.id]&&t.b.includes(S.bun[t.id])))S.bun[t.id]=v}if(SUBS[S.sub]&&SUBS[S.sub].part!==S.part)S.part=SUBS[S.sub].part}
/* v4.48 RYU: every bundle has its own address (#2-01-01, like PhasaKAO/JeyCampus): a link opens that bundle, back/forward step through the bundles opened */
const hashBun=()=>{let h="";try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}h=h.replace(/^[a-z]{2,3}\//,"");/* SpeakWorld: #<lang>/<bundle> (bundle numbers repeat between languages) */const s=h&&Object.values(SUBS).find(x=>x.b.includes(h));return s?[h,s]:null};
function hashSel(){const r=hashBun();if(!r)return false;S.part=r[1].part;S.sub=r[1].id;S.bun[r[1].id]=r[0];return true}
hashSel();

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const kk=(bid,lo)=>bid+"::"+lo;
/* v3.02 RYU: 학습 기록 = 묶음 완료(lao-done), 틀린 단어(lao-wrong), 별표 단어(lao-star) */let DONE=store.get(LK+"done",{}),WRONG=store.get(LK+"wrong",{}),STAR=store.get(LK+"star",{});
/* v1.152.0 RYU 2026-12-11: ★ = 아는 낱말 (종합정리, 단어카드, 복습퀴즈 the same) → the review list = wrong words that are not ★ */const revKeys=()=>Object.keys(WRONG).filter(k=>!STAR[k]).filter(k=>{const i=k.indexOf("::");const b=B[k.slice(0,i)];return b&&b.w.some(w=>w[0]===k.slice(i+2))});
const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const subWords=s=>s.b.flatMap(bid=>B[bid].w.map(w=>({bid,w})));
const curBun=()=>{const s=SUBS[S.sub],b=S.bun[S.sub];return s.b.includes(b)?b:s.b[0]};
const scopeB=()=>{const b=curBun();return b==="all"?SUBS[S.sub].b:[b]};
const hlSyl=(e,i,w)=>{try{if(typeof TN==="undefined")return true;const m=new RegExp("["+FLC+"]+","g");let r;while((r=m.exec(e))){if(i>=r.index&&i<r.index+r[0].length){const bs=new Set([0]);for(const y of TN.seg(r[0])){bs.add(y.i);bs.add(y.i+y.n)}return bs.has(i-r.index)&&bs.has(i-r.index+w.length)}}}catch(_){}return true};
const hlBad=(e,i,w)=>{const nx=e[i+w.length]||"",pv=e[i-1]||"";if(!hlSyl(e,i,w))return true;if(RXMK.test(nx)||RXLD.test(pv))return true;for(let L=w.length+1;L<=Math.min(NMAX,e.length-i);L++){const k=e.slice(i,i+L);if(NDICT[k]!==undefined&&!RXMK.test(e[i+L]||"")&&e.indexOf(w,i+1)>=0)return true}/* v2.62: inside a longer word starting earlier (ຫານ in ອາຫານ) */if(e.indexOf(w)!==i||e.indexOf(w,i+1)>=0)for(let b=Math.max(0,i-NMAX+1);b<i;b++){if(RXMK.test(e[b])||RXLD.test(e[b-1]||""))continue;for(let k=i+w.length;k<=Math.min(e.length,b+NMAX);k++){const t=e.slice(b,k);if(NDICT[t]!==undefined&&t.length>w.length&&hlSyl(e,b,t)&&!RXMK.test(e[k]||""))return true}}return false};
/* v2.28 RYU: underline the headword where it stands as a word (ລາວລາອອກ → 2nd ລາ), not inside a longer word */
const hl=(text,w)=>{if(typeof LHL==="function")return LHL(text,w);/* lang.js: whole-word highlight for Latin letters (Rwandan) */const e=esc(text);if(!w)return e;const ew=esc(w);let i=e.indexOf(ew);for(let j=i;j>=0;j=e.indexOf(ew,j+1)){if(!hlBad(e,j,ew)){i=j;break}}return i<0?e:e.slice(0,i)+"<mark>"+esc(w)+"</mark>"+e.slice(i+esc(w).length)};
// mark Lao text that contains Korean (tips): wrap Lao runs
/* v1.38.1 RYU 2026-12-03 (option 1): word head note without a pill; word parts "X(뜻) + Y(뜻)" = bold word + grey meaning */
/* v1.42.0 RYU 2026-12-03 ("형태소 분리가 가능한 것들은 | 표시 다음에 형태소(뜻) + ..."): hand-checked parts per word live in
   lang.js COMP {word:"A(뜻)+B(뜻)"}, shown after the line, ຍົກເລີກ → ຍົກ(들다) + ເລີກ(그만두다). Words whose hint already has parts keep them. */
const compParts=lo=>{const c=typeof COMP==="object"&&COMP?COMP[lo]:"";return c?String(c).split("+").map(x=>x.trim()).join(" + "):""};
const hintPlus=(h,lo)=>{if(/ \+ /.test(h||""))return h;const c=compParts(lo);if(!c)return h;const pw=c.split(" + ").map(x=>x.replace(/\(.*$/,"").trim());h=String(h||"").split(" · ").filter(p=>{const m=p.match(/^\s*(.+?)\s*=\s*/);return !(m&&pw.includes(m[1]))}).join(" · ");/* "lạnh = 차갑다" is said again by the parts */return h?h+" · "+c:c};
const hintParts=h=>String(h).split(" · ").map(p=>/^[↔≈≠] [^ (]+\(.+\)$/.test(p)?(m=>`<span class="hp hr"><i data-k="${m[1]==="↔"?"o":m[1]==="≈"?"s":"c"}">${m[1]}</i><b class="lo">${laoWrap(m[2])}</b> ${esc(m[3])}</span>`)(p.match(/^([↔≈≠]) ([^ (]+)\((.+)\)$/)):/ \+ /.test(p)&&/\(/.test(p)?p.split(" + ").map(x=>{const m=x.match(/^\s*(.+?)\s*\(([^)]*)\)\s*$/);return m?`<span class="hp"><b class="lo">${laoWrap(m[1])}</b> ${esc(m[2])}</span>`:laoWrap(x)}).join('<span class="pl">+</span>'):hintHtml(p)).map((x,i,A)=>i&&/^원래 /.test(String(h).split(" · ")[i])?"<br>"+x:i?'<span class="hd">·</span>'+x:x).join("");
const hintRef=(h,lo,ko,ws)=>{/* v1.111.0 RYU: word-card head gets ↔/≈/≠ like the example notes (HREF, then NREF); not when the pair is another card here or already in the hint */if(/[↔≈≠]/.test(h||""))return h;const R=typeof HREF==="object"&&HREF?(HREF[lo+"|"+ko]||HREF[lo]):null;const r=R&&(!R[3]||R[3].test(ko))?R:(typeof NREF==="object"&&typeof nref==="function"?nref(lo,ko):null);if(!r||String(h||"").includes(r[1])||(ws||[]).includes(r[1])||r[1]===lo)return h;const x=r[0]+" "+r[1]+"("+r[2]+")";return h?h+" · "+x:x};
const hintHtml=h=>laoWrap(h).replace(/ · (원래 )/g,'<br>$1');/* v13.12 RYU: 원래 on own line */
const FLW=new RegExp("(["+FLC+"]["+FLC+"\\s◌"+(LANG.runx||"")+"]*)","g");/* foreign-language runs (class lo = the language being learned) */
const laoWrap=t=>LANG.wrap===false?esc(t):esc(t).replace(FLW,'<span class="lo">$1</span>');/* config wrap:false = the language uses Latin letters, nothing to mark (Rwandan) */
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';const RPT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
const spkBtn=(lo,rd,label)=>`<button class="speak" data-say="${esc(lo)}" data-rd="${esc(rd||"")}" aria-label="${esc(label||"발음 듣기")}">${SPK}</button>`;

/* ---------- TTS ---------- */
const AUD=window.AUDIO_INDEX||null;const hasSS="speechSynthesis" in window;const hasTTS=hasSS||!!AUD;
function akey(t){t=rep(String(t)).replace(/\s+/g," ").trim();let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(36)}
/* v1.76.0 (RYU 2026-12-05, iPhone: a call came in while a lesson played; afterwards no sound until the app was opened again): after such a
   break the old audio element can stay dead for good, so the next sound started by a tap gets a new one (core vol v1.3 AVOL.fresh()) */
let AEL=null;const ABLOB={};function aud(){if(AEL&&window.AVOL&&AVOL.fresh&&AVOL.fresh()){const o=AEL;AEL=null;try{o.onended=o.onerror=null;o.pause();o.removeAttribute("src");o.load()}catch(e){}try{if(hasSS)speechSynthesis.cancel()}catch(e){}}if(!AEL){AEL=new Audio();AEL.preload="auto";AEL.setAttribute("playsinline","")}return AEL}
function unlockAud(){if(!AUD)return;const a=aud();if(a._u)return;a._u=1;try{a.src="data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAABwAAA2AAVVVVVVVVVVVVVVVVVVVxcXFxcXFxcXFxcXFxcY6Ojo6Ojo6Ojo6Ojo6Oqqqqqqqqqqqqqqqqqqqqx8fHx8fHx8fHx8fHx8fj4+Pj4+Pj4+Pj4+Pj4///////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQEIAAAAAAAAANgmVBi7QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";const p=a.play();if(p&&p.catch)p.catch(()=>{a._u=0})}catch(e){a._u=0}}
let REP=store.get(LK+"rep",2);/* v2.76 RYU: K = Korean voice on/off */let SAYKO=store.get(LK+"sayko",true)!==false; /* v2.16 RYU: first launch = 2회 *//* v1.3.0 RYU: 0 = ∞ */if(![0,1,2,3,4,5].includes(REP))REP=1;
/* v1.3.0 RYU (2026-11-30): one sentence / card tapped = repeat the chosen count, then stop (∞ = until tapped again); 묶음·연속·예문·대화 재생 with ∞ = 5 times each, then the next one */
const repN=single=>REP||(single?Infinity:5);
let RATE=store.get(LK+"rate",1);if(!(RATE>=0.7&&RATE<=2))RATE=1;RATE=Math.round(RATE*10)/10;
const P={queue:[],i:0,round:1,token:0,active:false};
let VLO=null,VKO=null;
function loadVoices(){try{const vs=speechSynthesis.getVoices();VLO=vs.find(v=>new RegExp("^"+LANG.seg+"([-_]|$)","i").test(v.lang))||null;VKO=vs.find(v=>/^ko([-_]|$)/i.test(v.lang))||null}catch(e){}
  const n=$("#voiceNote");if(!n)return;
  if(AUD){n.innerHTML=`현재 음성: <b>${LANG.name} 녹음 (mp3)</b> · 오프라인에서도 재생돼요.`;return}
  if(!hasTTS){n.innerHTML="이 브라우저는 음성 읽기를 지원하지 않아 🔊 버튼이 동작하지 않습니다.";return}
  n.innerHTML=VLO?`현재 음성: <b>${LANG.name} (${esc(VLO.name)})</b>`:`현재 음성: <b>한국어 독음 읽기</b> · 이 기기에 ${LANG.name} 음성이 없어요.`}
let SEG=null;try{SEG=new Intl.Segmenter(LANG.seg,{granularity:"word"})}catch(e){}
function utterOf(it){const u=new SpeechSynthesisUtterance();
  if(it.ko){u.text=koSay(it.text);u.lang="ko-KR";if(VKO)u.voice=VKO;u.rate=RATE}
  else if(VLO||!it.rd){u.text=rep(it.text);u.lang=LANG.tts;if(VLO)u.voice=VLO;u.rate=RATE}
  else{u.text=String(it.rd).replace(/ʸ/g,"이").replace(/ᵑ/g,"응").replace(/ᵚ/g,"");u.lang="ko-KR";if(VKO)u.voice=VKO;u.rate=RATE}return u}
function mark(id){let rp=0;/* v1.229.0: the recorder box closes when another line plays */if(id){P.last=id;P.lastB=curBun();const ne=document.getElementById(id);rp=!!(ne&&window.SW_REC&&SW_REC.passed(ne))}document.querySelectorAll(".playing").forEach(e=>e.classList.remove("playing"));document.querySelectorAll(".kara").forEach(e=>{const h=id&&document.getElementById(id);if(!h||!h.contains(e))karaOff(e)});if(id){const el=document.getElementById(id);if(el){{const rr=el.closest(".rvw .rr.shut");if(rr){rr.classList.remove("shut");rr.classList.add("open");if(RVF.all)RVOPEN.delete(rr.dataset.rvw);else RVOPEN.add(rr.dataset.rvw)}}/* v1.176.1: a folded 종합정리 row opens when its sentence plays, so the page can follow it */el.classList.add("playing");const cz=P.ctr;P.ctr=0;/* v1.44.0 RYU 2026-12-03: a playing sentence goes to the fixed start height (placeEl) */if((cz&&el.classList.contains("line"))||P.follow||(PT0&&HAND<PT0&&!el.classList.contains("card")))placeEl(el);if(rp)ctrSoon(el)}}}
/* v1.3.6 RYU: in 문장연습 a tapped sentence, or one reached with ← →, is placed by placeEl (v1.224.0: its top edge at a fixed height) */
/* the player bar may appear a moment after the tap, so check once more */function ctrSoon(el){const t=PT0=Date.now();requestAnimationFrame(()=>centerEl(el));/* v1.227.0 RYU 2026-12-22 (iPhone: 예문 2 played half-way down the screen): a smooth scroll can get lost (screen off, a touch at the same moment), so look again a few times; stop as soon as the reader moves the page by hand */[400,1000,1800].forEach(ms=>setTimeout(()=>{if(PT0===t&&HAND<t&&(ms===400||el.classList.contains("playing")))centerEl(el)},ms))}
/* HAND = last time the reader moved the page by hand, PT0 = last time a playing block was placed. While one line repeats, each new round puts it back at its height unless the page was moved by hand since. */
let HAND=0,PT0=0;["touchmove","wheel"].forEach(n=>addEventListener(n,()=>{HAND=Date.now()},{passive:true,capture:true}));
/* ▶ again after a pause, and coming back to the app (scrolling does not run while the screen is off): the playing block goes to its height */
function placeNow(){const el=P.active&&!P.paused&&document.querySelector("#view .playing");if(el)ctrSoon(el)}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(placeNow,300)});
/* v1.224.0 RYU 2026-12-22 (replaces the v1.44.0 "about 1/3" rule, which used the block's middle, so the start moved with the block's height):
   the TOP EDGE of the playing block always sits at the same height, startY(): 15% from the top on phone and upright pad, 18% on PC and sideways pad,
   and never closer than 28px to the pinned menu bar (measured once even while the bar is still hidden, so the first line lands at the same place too).
   Word cards (단어카드): when the whole word list fits on one screen it is only kept fully in view, never moved for each word;
   a longer list moves only when the playing / tapped word is (partly) off screen (v1.45.1). */
let STH=0;function centerEl(el){placeEl(el)}
function stickH(){const st=document.getElementById("stick");if(!st)return 0;const h=st.hidden;if(h&&STH)return STH;if(h)st.hidden=false;const b=Math.max(0,st.getBoundingClientRect().bottom);if(h)st.hidden=true;if(b)STH=b;return STH}
function startY(){const vh=document.documentElement.clientHeight||innerHeight;return Math.round(Math.max(vh*(innerWidth>vh?.18:.15),stickH()+28))}
function placeEl(el){if(!el||!el.isConnected)return;const pl=document.getElementById("player"),ph=pl&&!pl.hidden?pl.getBoundingClientRect().height+16:0,H=innerHeight-ph;
  /* 종합정리: the tinted block is the whole row */el=el.closest(".rvw .rr")||el;const go=dd=>{if(Math.abs(dd)>2)window.scrollBy({top:dd,behavior:"smooth"})},r=el.getBoundingClientRect();
  const wl=el.classList.contains("card")&&el.closest(".cards");if(wl){const w=wl.getBoundingClientRect(),t0=stickH();if(w.height<=H-t0-16){let dd=0;if(w.top<t0+8)dd=w.top-t0-8;else if(w.bottom>H-8)dd=w.bottom-H+8;go(dd);return}if(r.top>=t0+4&&r.bottom<=H-4)return}
  go(r.top-startY())}
function showPlayer(){const el=$("#player");if(!P.active){el.hidden=true;document.body.classList.remove("has-player");return}
  el.hidden=false;document.body.classList.add("has-player");{const b=document.getElementById("ppause");if(b)pbtn(b,P.hold!=null?"▶ 계속":P.paused?"▶ 재개":"❙❙ 일시정지")}
  const cur=P.queue[Math.min(P.i,P.queue.length-1)]||{gi:0};const g0=P.queue[cur.gs]||cur,txt=esc(g0.text||"");
  /* RYU v12.58: like kor-app: icon · count · current sentence */
  $("#pt").innerHTML=P.loading?"⏳ 소리 준비 중…":`<span class="pic">${SPK}</span>`+(()=>{try{const c=curBun();if(!(c&&B[c]))return "";/* v2.51b RYU: [5-02-15/23] big screens, [15/23] phone */const sb=Object.values(SUBS).find(x=>x.b.includes(c)),n=sb?sb.b.length:0,big=(typeof isBig==="function")&&isBig();return `[${bNo(c,big)}${n?"/"+n:""}] `}catch(e){return ""}})()+(P.single||P.hold!=null?((P.hold!=null?(P.holdInf?Infinity:repN(true)):P.eff)===Infinity?`∞ · ${P.k+1} · `:`↻${P.k+1} · `):cur.rv?`복습 ${cur.ri+1}/${cur.rn} · ↻${(P.rk||0)+1} · `:`${cur.gi+1}/${P.ng} · ↻${P.k+1} · `)+`<span class="lo">${txt}</span>`}
function ttsWarn(){const n=$("#voiceNote");if(n)n.textContent="소리가 나지 않으면: 아이패드·아이폰의 무음 모드를 끄고 볼륨을 올린 뒤 🔊 버튼을 다시 눌러 주세요."}
/* v2.33 RYU: only the 반복 button that is playing right now is shown inverted */
function btnKey(b){const d=b.dataset;if(d.playbundle)return "pb"+(d.chain?"c":"");if(d.sayall){const h=b.closest(".entry");return "sa"+(h&&h.querySelector(".entry-head")?h.querySelector(".entry-head").id:"")}if(d.playsec)return "ps"+((b.closest(".pairs,.dlg")||{}).className||"");return ""}
function syncBtn(){const on=P.active&&P._bk;document.querySelectorAll(".speak.all").forEach(b=>b.classList.toggle("act",!!on&&btnKey(b)===P._bk))}
setInterval(syncBtn,300);
function nextRow(id){if(!id)return "";const L=PARTS.flatMap(p=>p.subs.flatMap(x=>x.b)),k=L.indexOf(id);if(k<0)return "";const big=(typeof isBig==="function")&&isBig();const lab=(x,r)=>{const NL=BLAB[x]||[B[x].t,""],c=`<span class="nbc">${bNo(x,big)}</span>`;const t=`<span class="nbt">${esc(NL[0])}</span>`;return r?`${t}${c}`:`${c}${t}`};const pv=L[(k-1+L.length)%L.length],nx=L[(k+1)%L.length];return `<div class="nextrow"><button class="nextbun prevbun" data-next="${pv}" aria-label="이전 묶음 ${esc(B[pv].t)}"><span class="nba" aria-hidden="true">←</span><span class="nbn">${lab(pv)}</span></button><button class="nextbun" data-next="${nx}" aria-label="다음 묶음 ${esc(B[nx].t)}"><span class="nba" aria-hidden="true">→</span><span class="nbn">${lab(nx,1)}</span></button></div>`}
function stopPlay(){P.rel=0;P.token++;P.active=false;clearTimeout(LT);P.loading=false;P.paused=false;P.hold=null;try{holdMark(null)}catch(e){}if(P.cardKey){const k=P.cardKey;P.cardKey=null;P.lastGi=null;if(S.flipped[k]){delete S.flipped[k];try{render()}catch(e){}}}P._resume=null;try{navigator.mediaSession.playbackState="none"}catch(e){}try{if(AEL)AEL.pause()}catch(e){}try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel()}catch(e){}mark(null);showPlayer()}
function bundleItems(id){if(B[id]&&B[id].rv)return [...document.querySelectorAll(".rvw .rvs")].map(sayItem).filter(Boolean);const sec=document.getElementById("bd-"+id),items=[];if(!sec){/* 단어카드: word cards of this bundle */return [...document.querySelectorAll(".cards .card")].filter(c=>c.id.startsWith("cd-"+id+"-")).map(c=>{const b=c.querySelector(".card-foot [data-say]");return b&&{text:b.dataset.say,rd:b.dataset.rd,id:c.id}}).filter(Boolean)}
  sec.querySelectorAll(".entry-head,.line").forEach(el=>{if(el.classList.contains("entry-head")){const b=el.querySelector("[data-sayall]");items.push({text:b.dataset.say,rd:b.dataset.rd,id:el.id,head:1})}else items.push(sayItem(el))});
  return items.filter(Boolean)}
/* 전체 반복: after the last line of a bundle, move to the next bundle of the same 소분류 (after the last, back to the first) and keep going */
function chainNext(){const sb=SUBS[S.sub];if(!sb)return stopPlay();let L=PARTS.flatMap(p=>p.subs.flatMap(x=>x.b)).filter(x=>!B[x].info);const cur=S.bun[S.sub]||sb.b[0];
  /* v1.199.0 (RYU 2026-12-17 "종합정리에도 연속, 다음 종합정리로"): from a 종합정리, 연속 goes on to the next 종합정리 (same level choice, every row open) */if(B[cur]&&B[cur].rv){L=PARTS.flatMap(p=>p.subs.flatMap(x=>x.b)).filter(x=>B[x]&&B[x].rv);RVF.all=1;RVOPEN.clear()}const nx=L[(L.indexOf(cur)+1)%L.length];
  const ns=Object.values(SUBS).find(x=>x.b.includes(nx));S.part=ns.part;S.sub=ns.id;S.lastSub[ns.part]=ns.id;S.bun[ns.id]=nx;S.mode=S.mode==="cards"?"cards":"dlg";S.quiz=null;S.q="";$("#q").value="";save();render();window.scrollTo({top:0});const items=bundleItems(nx);if(!items.length)return stopPlay();play(items,true,2,true)}
/* v1.226.0 (RYU 2026-12-22 "묶음의 처음으로 가는 게 아니라 지금 그 위치의 블록부터"): where ▶ 묶음 / ▶▶ 연속 start = the index in items of
   1) the block playing or paused now, while it is on screen, 2) the block played last, while it still sits where it was played (or fits in view: word cards, page end),
   3) the first block that starts on screen, else the one cut at the top, 4) between blocks: the next one on screen, else the last one above; the page top = the first block.
   Only the first round starts there; later rounds take the whole bundle. */
function hereIdx(items){const st=document.getElementById("stick"),T=st&&!st.hidden?Math.max(0,st.getBoundingClientRect().bottom):0,H=innerHeight;
  const rs=items.map(it=>{let el=it.id&&document.getElementById(it.id);if(el&&!el.offsetParent)el=el.closest(".rvw .rr");return el&&el.offsetParent?el.getBoundingClientRect():null}),at=f=>rs.findIndex(r=>r&&f(r)),of=id=>id?items.findIndex(it=>it.id===id):-1,seen=r=>r&&r.bottom>T+24&&r.top<H-60;
  let j=-1;if(P.active){const c=P.queue[Math.min(P.i,P.queue.length-1)];j=of(c&&c.id);if(j>=0&&seen(rs[j]))return j}
  else if(P.lastB===curBun()){j=of(P.last);const r=rs[j],D=document.documentElement;if(j>=0&&seen(r)&&(S.mode==="cards"||(r.top>=T-8&&r.top<=startY()+H*.1)||scrollY+H>=D.scrollHeight-4))return j}
  j=at(r=>r.top>=T-8&&r.top<H*.75);if(j<0)j=at(r=>r.bottom>T+24&&r.top<H*.75);if(j<0)j=at(r=>r.top>=T&&r.top<H-60);
  if(j<0)rs.forEach((r,i)=>{if(r&&r.bottom<=T+24)j=i});return Math.max(0,j)}
function play(items,follow,each,chain,from){if(!hasTTS||!items.length)return;let busy=false;try{busy=hasSS&&(speechSynthesis.speaking||speechSynthesis.pending)}catch(e){}
  const single=items.length===1&&!items[0].pair,eff=repN(single);
  /* RYU v12.55: Lao → Korean once, then Lao only for the remaining repeats (words and sentences) */
  const groups=items.map(it=>{/* v2.56 RYU: 짝 문장 비교 = Lao only, left right left right … REP times per pair */if(it&&it.pair)return it.pair.map(x=>({...x}));const ko=it&&!it.ko&&koOf(it.id);if(!ko)return [{...it}];/* v1.51.0 RYU: always Lao, Korean, Lao; the last Lao (tail) is skipped while the count is 1, so a mid-play count change works */return [{...it},{text:ko,ko:1,id:it.id},{...it,tail:1}]});
  const q=[];groups.forEach((g,gi)=>{const gs=q.length,kg=g.length>1&&g[1].ko;g.forEach(x=>{x.rs=kg&&g.length===3?gs+2:gs;x.kg=kg;x.gi=gi;x.gs=gs;x.ge=gs+g.length-1;q.push(x)})});
  /* v2.78 RYU: the Lao-only review pass after 단어카드 묶음 재생 (v2.1) is removed; K turns Korean off instead */
  stopPlay();unlockAud();P.each=each||1;P.single=single;/* v1.180.0: one tapped line (Lao-Ko-Lao pair items are not "single" but still one line) */P.one=items.length===1;P.eff=eff;P.ng=groups.length;P.k=0;P.follow=!!follow;P.chain=!!chain&&!single;P.queue=q;P.i=from?Math.max(0,q.findIndex(x=>x.gi===from)):0;P.rk=0;P.round=1;P.active=true;const tok=P.token;if(from){const f=P.queue[P.i],el=f.id&&document.getElementById(f.id);if(el)ctrSoon(el)}
  if(busy){showPlayer();setTimeout(()=>nextPlay(tok),300)}else nextPlay(tok)}
/* background playback: keep one audio element busy (silent gap clips instead of timers) + lock-screen controls */
function setPaused(v){if(!P.active)return;P.paused=!!v;if(!v)setTimeout(placeNow,60);
  /* v1.76.0: ▶ 재개 after a call: a new audio element, so start the current line again on it */
  if(!v&&AUD&&AEL){const o=AEL;if(aud()!==o){P._resume=null;const tok=++P.token;unlockAud();nextPlay(tok);try{navigator.mediaSession.playbackState="playing"}catch(e){}const b=document.getElementById("ppause");if(b)pbtn(b,"❙❙ 일시정지");return}}
  if(!v&&P._resume){const r=P._resume;P._resume=null;r()}else try{if(v)aud().pause();else{const pr=aud().play();if(pr&&pr.catch)pr.catch(()=>{})}}catch(e){}
  try{if(hasSS){if(v)speechSynthesis.pause();else speechSynthesis.resume()}}catch(e){}
  try{navigator.mediaSession.playbackState=v?"paused":"playing"}catch(e){}
  const b=document.getElementById("ppause");if(b)pbtn(b,v?"▶ 재개":"❙❙ 일시정지")}
/* v1.51.1 (RYU 2026-12-04, iPhone: the mic was used while a sentence played; back in the app the player still said playing, but no sound):
   the system stopped our sound and nothing told the player. Every second while playing: the clip stopped half-way (not ended) or the
   volume route (core vol) stopped → wake it and play on; if that does not start it within about 2 s, show ▶ 재개 so one tap starts it again. */
{let bad=0;setInterval(()=>{if(!P.active||P.paused||P.loading||document.hidden||!AEL||!AUD){bad=0;return}
  const it=P.queue[P.i],a=AEL,stuck=a.paused&&!a.ended&&!!a.src&&!!it&&!it.noAud&&!!keyOf(it),ok=!window.AVOL||!AVOL.ok||AVOL.ok();
  if(!stuck&&ok){bad=0;return}
  if(++bad===2){try{if(window.AVOL&&AVOL.hurt)AVOL.hurt();if(window.AVOL&&AVOL.wake)AVOL.wake()}catch(e){}if(stuck)try{const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
  else if(bad>=4){bad=0;setPaused(true)}},1000)}
/* v4.52 (RYU 2026-11-28): player button = mark + word; phones show only the mark (same bar as PhasaKAO / JeyCampus) */
function pbtn(b,s){const i=s.indexOf(" ");b.innerHTML='<span class="pm">'+s.slice(0,i)+'</span><span class="bt">'+s.slice(i)+'</span>';b.setAttribute("aria-label",s.slice(i+1))}
/* audio comes as blobs (fast start on iPhone, avoids slow service-worker range requests); next clips are fetched ahead */
const BLOBP={};
/* replaced clips get a version in AUDIO_INDEX (value >1): new URL + new IndexedDB key, so saved old copies are not reused */
function aurl(k){const v=AUD&&AUD[k];return LANG.audio+k+".mp3"+(v>1?"?v="+v:"")}
function keyOf(it){if(!AUD||it.noAud)return null;let k=akey(it.text);if(it.ko)k="k_"+k;else if((typeof FVS==="undefined"||!FVS.has(it.text))&&(it.m||(typeof MVS!=="undefined"&&MVS.has(it.text)))&&AUD["m_"+k])k="m_"+k;return AUD[k]?k:null}
/* v3.44 (2026-11-25, Cloudflare copy phasalao.pages.dev, was studylao): the clips of one bundle come joined in one file audio/p/<bundle>.bin
   (tools/cf-build.js makes them; there are no single mp3s on Cloudflare). Opening a bundle loads its pack and then the next bundle's;
   every clip of the pack is then ready in memory as before (ABLOB). Packs are kept in IndexedDB (LK+"audio" / "c", key "p:"+bundle,
   {h: hash, b: bytes}) for next time and offline. Without window.AUDIO_PACKS (GitHub Pages) APK is null and single mp3s are used as before. */
const APK=(()=>{const PK=window.AUDIO_PACKS;if(!AUD||!PK||!PK.length||!window.fetch)return null;
  const home={},by={};PK.forEach((p,i)=>{by[p[0]]=i;if(p[2])for(const k of p[2].split(" "))home[k]=i});
  let _db;const db=()=>_db||(_db=new Promise((res,rej)=>{const r=indexedDB.open(ADBN,1);r.onupgradeneeded=()=>r.result.createObjectStore("c");r.onsuccess=()=>res(r.result);r.onerror=()=>{_db=null;rej(r.error)}}));
  const get=k=>db().then(d=>new Promise(res=>{const q=d.transaction("c").objectStore("c").get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})).catch(()=>null);
  const put=(k,v)=>db().then(d=>new Promise(res=>{const tx=d.transaction("c","readwrite");tx.objectStore("c").put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)})).catch(()=>false);
  const ORD=[],LIMIT=5000,PEND={};/* at most ~5000 clips (about 40 MB) as blob URLs; the oldest 500 are let go, never the one playing */
  function remember(k,bytes){if(ABLOB[k])return;ABLOB[k]=URL.createObjectURL(new Blob([bytes],{type:"audio/mpeg"}));ORD.push(k);
    if(ORD.length>LIMIT){const cur=AEL&&AEL.src;for(let n=0;n<500&&ORD.length;n++){const x=ORD.shift();if(ABLOB[x]===cur){ORD.push(x);continue}URL.revokeObjectURL(ABLOB[x]);delete ABLOB[x];delete BLOBP[x]}}}
  function unpack(buf){const n=new DataView(buf).getUint32(0,true),tb=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),at=4+n;for(const [k,o,l] of tb)remember(k,new Uint8Array(buf,at+o,l))}
  const net=i=>fetch(LANG.audio+"p/"+PK[i][0]+".bin?h="+PK[i][1]).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()});
  function load(i){if(i==null||!PK[i])return Promise.resolve(false);if(PEND[i])return PEND[i];const [code,h]=PK[i];
    return PEND[i]=get("p:"+code).then(s=>s&&s.h===h?s.b:net(i).then(b=>{put("p:"+code,{h,b});return b})).then(b=>{unpack(b);return true}).catch(()=>{delete PEND[i];return false})}
  const sig=PK.length+":"+PK.reduce((s,p)=>(s*31+parseInt(p[1],16))%2147483647,7);
  return {has:k=>k in home,load:k=>load(home[k]),
    /* a bundle is shown: get its clips ready, then the next bundle's (연속 재생 goes there next) */
    /* v1.28.0 (RYU 2026-12-02, = JeyCampus v1.56.0): the next bundle's pack waits while the intro is open (less to download on a first visit) */
    warm(code){if(!(code in by))return;load(by[code]).then(()=>{const L=PARTS.flatMap(p=>p.subs.flatMap(x=>x.b)),nx=L[(L.indexOf(code)+1)%L.length];
      const W=()=>{if(document.getElementById("intro")){setTimeout(W,1500);return}if(nx in by)load(by[nx])};W()})},
    sig:()=>sig,count:()=>PK.length,
    /* 음성 내려받기: keep every pack in IndexedDB; tick(done,total); returns how many failed */
    async saveAll(tick){let i=0,done=0,bad=0;const N=PK.length;
      await Promise.all([0,1,2,3].map(async()=>{while(i<N){const j=i++,[code,h]=PK[j];try{const s=await get("p:"+code);if(!(s&&s.h===h)){const b=await net(j);if(!(await put("p:"+code,{h,b})))bad++}}catch(e){bad++}tick(++done,N)}}));return bad}}})();
function blobUrl(k){if(ABLOB[k])return Promise.resolve(ABLOB[k]);if(BLOBP[k])return BLOBP[k];
  const one=()=>fetch(aurl(k)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>ABLOB[k]=URL.createObjectURL(b));
  return BLOBP[k]=(APK&&APK.has(k)?APK.load(k).then(()=>ABLOB[k]||one()):one()).catch(e=>{delete BLOBP[k];throw e})}
let LT=null;function loadStart(){clearTimeout(LT);LT=setTimeout(()=>{P.loading=true;showPlayer()},350)}
function loadDone(){clearTimeout(LT);if(P.loading){P.loading=false;showPlayer()}}
setTimeout(()=>{if(AUD){blobUrl("_gap75").catch(()=>{});blobUrl("_gap225").catch(()=>{});blobUrl("_gap450").catch(()=>{})}},1500);
/* v2.76 RYU: the same sentence again = short pause only; v1.3.0 RYU: every pause halved (was 150 / 450 / 900) */
function gapMs(it){const q=P.queue;if(P.i>=q.length||(q[P.i].rv&&q[P.i].rv0===P.i))return 450;let j=P.i;if(!SAYKO)while(j<q.length&&q[j].ko)j++;const n=q[j];return n&&!it.ko&&!n.ko&&n.text===it.text?75:225}
/* v1.99.1 (RYU 2026-12-07: a sentence tapped or reached with ← → during play sometimes played once and stopped): a pause clip whose play()
   was still starting is cancelled by the new line (AbortError, after the new line has set its own handlers); its fallback then cleared
   a.onended of the NEW line, so that line never went on. The fallback now does nothing once the playback it belongs to is gone. */
function gapThen(tok,ms){const a=aud();let fired=false;const fb=()=>{if(fired||tok!==P.token)return;fired=true;a.onended=a.onerror=null;setTimeout(()=>nextPlay(tok),ms)};
  if(tok!==P.token)return;a.onended=()=>{if(fired||tok!==P.token)return;fired=true;a.onended=a.onerror=null;nextPlay(tok)};a.onerror=fb;
  try{a.src=ABLOB["_gap"+ms]||(LANG.audio+"_gap"+ms+".mp3");a.playbackRate=1;a.defaultPlaybackRate=1;const pr=a.play();if(pr&&pr.catch)pr.catch(fb)}catch(e){fb()}}
function msMeta(it){if(!("mediaSession" in navigator))return;try{
  navigator.mediaSession.metadata=new MediaMetadata({title:it.ko?koSay(it.text):rep(it.text),artist:"SpeakWorld",artwork:[{src:"icon-512.png",sizes:"512x512",type:"image/png"}]});
  if(!msMeta._h){msMeta._h=1;const ms=navigator.mediaSession;
    ms.setActionHandler("pause",()=>setPaused(true));
    ms.setActionHandler("play",()=>setPaused(false));
    try{ms.setActionHandler("stop",()=>stopPlay())}catch(e){}
    /* v1.117.0 RYU 2026-12-09 (C안): earphone / lock-screen / media-key ⏭ ⏮ = the next / previous SENTENCE, exactly like ← → (was: the next clip, so the Korean meaning counted as a step) */
    const arw=k=>{if(!P.active)return;document.dispatchEvent(new KeyboardEvent("keydown",{key:k,bubbles:true,cancelable:true}))};
    try{ms.setActionHandler("nexttrack",()=>arw("ArrowRight"))}catch(e){}
    try{ms.setActionHandler("previoustrack",()=>arw("ArrowLeft"))}catch(e){}}
  navigator.mediaSession.playbackState="playing"}catch(e){}}
/* single item: REP times (∞ = until tapped again). list: each item REP times, then next; after the last, start over */
/* tap one line while a list is playing: loop that line; the bottom "▶ 재생" button moves on to the next one */
/* word cards while playing (RYU v2.5): the meaning side shows only while the Korean meaning is spoken; every Lao play shows the word side */
function cardSync(it){const prev=P.cardKey;let key=null,flip=false;
  if(it&&it.id&&String(it.id).startsWith("cd-")){const el=document.getElementById(it.id);const f=el&&el.querySelector("[data-flip]");key=f?f.dataset.flip:null;
    if(key){P.lastGi=it.gi;P.lastRound=P.round;flip=!!it.ko}}
  let ch=false;
  if(prev&&prev!==key&&S.flipped[prev]){delete S.flipped[prev];ch=true}
  if(key&&!!S.flipped[key]!==flip){if(flip)S.flipped[key]=true;else delete S.flipped[key];ch=true}
  P.cardKey=key;if(ch){const y=scrollY;render();if(scrollY!==y)scrollTo(0,y);if(P.hold!=null)holdMark(P.hold);else if(P.single&&P.active)holdMark(P.i)}}
function holdMark(idx){document.querySelectorAll(".speak.hold").forEach(b=>b.classList.remove("hold"));try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}catch(e){}
  const it=idx!=null&&P.queue[idx];const el=it&&document.getElementById(it.id);const b=el&&(el.querySelector(".card-foot [data-say]")||el.querySelector("[data-say]"));if(b)b.classList.add("hold")}
/* v1.112.0 RYU 2026-12-08: tapping a headword = like a sentence: the chosen count then stop (∞ = until tapped again); during 묶음/연속 it repeats there and the list goes on. The right 단어 반복 button still repeats the whole word block */
function tapHead(eh,ab){const id=eh.id;if(P.active&&P.single){const q0=P.queue[0];if(q0&&q0.head&&q0.id===id){stopPlay();return}}if(P.active&&!P.single){const idx=P.queue.findIndex(x=>x.id===id&&!x.ko);if(idx>=0){if(P.hold===idx){/* v1.112.0 RYU 2026-12-08: tapping the held line again lets 묶음/연속 go on from the next line */releaseHold();return}holdAt(idx);ctrSoon(eh);return}}play([{text:ab.dataset.say,rd:ab.dataset.rd,id,head:1}],true);ctrSoon(eh)}
function holdAt(idx){const tok=++P.token;try{aud().pause()}catch(e){}try{if(hasSS)speechSynthesis.cancel()}catch(e){}
  P.paused=false;P._resume=null;P.hold=idx;P.holdInf=false;P.i=idx;P.k=0;holdMark(idx);nextPlay(tok)}
function releaseHold(){const it=P.queue[P.hold];const tok=++P.token;try{aud().pause()}catch(e){}try{if(hasSS)speechSynthesis.cancel()}catch(e){}
  P.hold=null;holdMark(null);P.paused=false;P._resume=null;P.k=0;P.i=it?it.ge+1:P.i+1;nextPlay(tok)}
function advQ(){if(P.hold!=null){P.k++;/* v1.3.0 RYU: a tapped line repeats the chosen count, then the list goes on from the next one (Enter = no end) */if(!P.holdInf&&P.k>=repN(true)){const h=P.queue[P.hold];P.hold=null;holdMark(null);P.k=0;P.i=h?h.ge+1:P.i+1;return}P.i=P.hold;return}const it=P.queue[P.i];if(!it){P.i++;return}/* v2.73 Enter released the loop: go on to the next item */if(P.rel){P.rel=0;P.k=0;P.i=it.ge+1;return}if(P.i<it.ge){const nx=P.queue[P.i+1];if(nx&&nx.tail&&P.eff<2){P.k=0;P.i=it.ge+1;return}P.i++;return}
  if(it.rv){P.k=0;if(it.rvl&&(P.rk||0)<P.eff-1){P.rk=(P.rk||0)+1;P.i=it.rv0}else{if(it.rvl)P.rk=0;P.i++}return}
  if(P.k<(it.kg?P.eff-2:P.eff-1)){P.k++;P.i=it.rs;return}P.k=0;P.i=it.ge+1}
/* v1.94.0 (RYU 2026-12-06): while a sentence or word plays, a soft highlighter glow follows the part being read in the original text
   (centre strong, sides fading, so a small timing error still looks right). The clips have no word timings, so the place is estimated:
   the clip is decoded once (Web Audio) to find where the voice is; the time spent voicing (pauses skipped) is spread over the letters
   (graphemes; spaces and punctuation count little). Colour only: CSS background on the text box (--kx/--ky/--ka), the letters never move. */
const KENV={};let KCTX=null,KGEN=0;const KSEG=(()=>{try{return new Intl.Segmenter(undefined,{granularity:"grapheme"})}catch(e){return null}})();
function kenv(k,src){if(KENV[k])return KENV[k];
  KENV[k]=fetch(src).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>{if(!KCTX){const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;KCTX=new C(1,1,24000)}const pr=KCTX.decodeAudioData(b,ok,no);if(pr&&pr.then)pr.then(ok,no)})).then(ab=>{
    const d=ab.getChannelData(0),sr=ab.sampleRate,fl=Math.round(sr*.01),n=Math.floor(d.length/fl),e=new Float32Array(n);let mx=0;
    for(let i=0;i<n;i++){let s2=0;for(let j=i*fl,J=j+fl;j<J;j++)s2+=d[j]*d[j];e[i]=Math.sqrt(s2/fl);if(e[i]>mx)mx=e[i]}
    const th=mx*.1,v=new Uint8Array(n);for(let i=0;i<n;i++)v[i]=e[i]>th?1:0;
    /* gaps shorter than 90 ms inside speech (stops, short breaths) count as voice */
    for(let i=0;i<n;){if(v[i]){i++;continue}let j=i;while(j<n&&!v[j])j++;if(i>0&&j<n&&j-i<9)for(let q=i;q<j;q++)v[q]=1;i=j}
    const cum=new Float32Array(n+1);for(let i=0;i<n;i++)cum[i+1]=cum[i]+v[i];return {cum,tot:cum[n]||1,n}}).catch(()=>null);
  return KENV[k]}
function karaEl(id){const h=id&&document.getElementById(id);if(!h)return null;if(h.classList.contains("entry-head"))return h.querySelector(":scope>.w");if(h.classList.contains("card"))return h.querySelector(".face .big");return h.querySelector(".t1")}
/* v1.96.0 (RYU 2026-12-06): the glow moves word by word — it sits on the middle of the word being read and slides to the next word in
   about 0.15 s (ease), instead of creeping letter by letter. Words = spaces; Lao/Thai/Khmer (no spaces) use the 단어 띄우기 word list
   (window.WSG from lang/<code>/ws.js, loaded for the glow even when 단어 띄우기 is off). Punctuation joins the word before it. */
function karaMap(t){const wg=window.WSG&&WSG.ready();if(t._km&&t._kmt===t.textContent&&t._kmw===wg)return t._km;const g=[];let tot=0,off=0;const nodes=[];const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement&&x.parentElement.closest(".tm")?2:1});
  for(let nd;(nd=w.nextNode());)nodes.push(nd);const full=nodes.map(n=>n.nodeValue).join("");const gaps=new Set(wg?WSG.gaps(full):[]);
  const W=[];let cur=null;
  for(const nd of nodes){const s=nd.nodeValue;const parts=KSEG?[...KSEG.segment(s)].map(x=>[x.index,x.segment]):[...s].map((c,i)=>[i,c]);
    for(const [i,c] of parts){const sp=/^\s+$/.test(c),pu=/^[\p{P}\p{S}]+$/u.test(c),wt=sp?.35:pu?.15:1,q={nd,i,l:c.length,a:tot,b:tot+wt};g.push(q);
      if(sp)cur=null;else{if(!cur||(gaps.has(off+i)&&!pu)){cur={s:q,e:q,a:q.a,b:q.b};W.push(cur)}else{cur.e=q;cur.b=q.b}}
      tot+=wt}off+=s.length}
  /* the spaces after a word count as its time, so the glow stays on it until the next word starts */
  for(let k=0;k<W.length;k++)W[k].b2=k+1<W.length?W[k+1].a:tot;
  t._km={g,W,tot:tot||1};t._kmt=t.textContent;t._kmw=wg;return t._km}
function karaOff(t){if(!t)return;t.classList.remove("kara");t.style.removeProperty("--kx");t.style.removeProperty("--ky");t.style.removeProperty("--ka");t.style.removeProperty("--kw")}
function kara(it,a,k,src,tok){const gen=++KGEN;/* v1.94.1 RYU: the glow of the line before must not stay */document.querySelectorAll(".kara").forEach(karaOff);if(window.WSG)WSG.need();let env=null,x=null,y=null,kw=0,mv=null,al=0,last=null;kenv(k,src).then(r=>{env=r});
  const rng=document.createRange();
  const step=()=>{if(gen!==KGEN){if(last&&last!==karaEl(P.queue[P.i]&&P.queue[P.i].id))karaOff(last);return}const t=karaEl(it.id);if(last&&last!==t)karaOff(last);last=t;
    if(tok!==P.token||P.queue[P.i]!==it||(a.ended&&!a.loop)){karaOff(t);return}
    if(t&&a.duration){const ct=a.currentTime;let p;
      if(env){const f=Math.min(env.n,Math.max(0,Math.floor(ct*100)));p=env.cum[f]/env.tot}else p=Math.min(1,Math.max(0,(ct-.22)/Math.max(.3,a.duration-.95)));
      const live=p>0&&p<1&&!a.paused;al+=((live?1:0)-al)*.18;
      const m=karaMap(t),pos=p*m.tot,wd=m.W.find(q=>q.b2>pos)||m.W[m.W.length-1];
      if(wd){try{rng.setStart(wd.s.nd,wd.s.i);rng.setEnd(wd.e.nd,wd.e.i+wd.e.l);const rs=rng.getClientRects(),r=rs[0]||rng.getBoundingClientRect(),tr=t.getBoundingClientRect(),sc=t.offsetWidth&&tr.width?t.offsetWidth/tr.width:1;
        let L=r.left,R=r.right;for(const q of rs)if(Math.abs(q.top-r.top)<2){L=Math.min(L,q.left);R=Math.max(R,q.right)}
        const tx=((L+R)/2-tr.left)*sc,ty=(r.top+r.height/2-tr.top)*sc,tw=(R-L)*sc,now=performance.now();
        if(x===null){x=tx;y=ty;kw=tw;mv=null}else if(!mv||mv.w!==wd){mv={w:wd,t0:now,x0:x,y0:y,w0:kw}}
        if(mv){const u=Math.min(1,(now-mv.t0)/150),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;x=mv.x0+(tx-mv.x0)*e;y=mv.y0+(ty-mv.y0)*e;kw=mv.w0+(tw-mv.w0)*e}
        t.classList.add("kara");t.style.setProperty("--kx",x.toFixed(1)+"px");t.style.setProperty("--ky",y.toFixed(1)+"px");t.style.setProperty("--kw",(kw/2).toFixed(1)+"px");t.style.setProperty("--ka",al.toFixed(3))}catch(e){}}}
    requestAnimationFrame(step)};
  requestAnimationFrame(step)}
function nextPlay(tok){
  if(tok!==P.token)return;if(P.paused){P._resume=()=>nextPlay(tok);return}
  if(P.i>=P.queue.length){if(P.chain){chainNext();return}if(P.single){stopPlay();return}P.round++;P.i=0}
  const it=P.queue[P.i];if(it.ko&&!SAYKO){advQ();nextPlay(tok);return}cardSync(it);mark(it.id);showPlayer();
  if(AUD&&!it.noAud){const k=keyOf(it);if(k){const a=aud();let done=false;
    const fin=()=>{if(done||tok!==P.token)return;done=true;a.onended=a.onerror=null;const ms=(a.duration||0)*1000/(RATE||1);advQ();const g=gapMs(it),q=P.queue,nx=q[P.i<q.length?P.i:0],x=!it.ko&&nx&&nx.text===it.text&&window.SW_XGAP?SW_XGAP(ms):0;if(x)setTimeout(()=>gapThen(tok,g),x);else gapThen(tok,g)};
    a.onended=fin;a.onerror=()=>{if(done||tok!==P.token)return;done=true;it.noAud=1;if(!ABLOB[k]){SNDBAD.add(it);sndNote()}nextPlay(tok)};
    const go=src=>{if(tok!==P.token)return;loadDone();try{a.src=src;a.playbackRate=RATE;a.defaultPlaybackRate=RATE;if(!it.ko)kara(it,a,k,src,tok);const pr=a.play();if(pr&&pr.catch)pr.catch(e=>{if(tok!==P.token)return;if(e&&e.name==="NotAllowedError"){stopPlay();ttsWarn();return}a.onerror()})}catch(e){a.onerror()}};
    msMeta(it);if(ABLOB[k])go(ABLOB[k]);else{loadStart();blobUrl(k).then(go,()=>go(aurl(k)))}
    for(let j=1;j<=3;j++){const nx=P.queue[P.i+j];const nk=nx&&keyOf(nx);if(nk)blobUrl(nk).catch(()=>{})}
    return}}
  if(!hasSS){P.i++;setTimeout(()=>nextPlay(tok),50);return}
  try{const u=utterOf(it);
    let done=false;const t0=Date.now();const fin=()=>{clearInterval(wd);if(done||tok!==P.token)return;done=true;advQ();setTimeout(()=>nextPlay(tok),gapMs(it))};
    u.onstart=()=>{P.err=0};
    u.onend=fin;u.onerror=ev=>{const er=ev&&ev.error;if(er==="interrupted"||er==="canceled"){fin();return}
      if(tok!==P.token)return;P.err=(P.err||0)+1;if(er==="not-allowed"||P.err>=3){stopPlay();ttsWarn();return}fin()};
    const wd=setInterval(()=>{if(tok!==P.token){clearInterval(wd);return}let busy=true;try{busy=speechSynthesis.speaking||speechSynthesis.pending}catch(e){}
      const lim=(4000+u.text.length*220)/RATE;if((!busy&&Date.now()-t0>1200)||Date.now()-t0>lim)fin()},400);
    try{speechSynthesis.resume()}catch(e){}speechSynthesis.speak(u)}catch(e){stopPlay()}
}
if(hasSS){try{speechSynthesis.getVoices();speechSynthesis.addEventListener("voiceschanged",loadVoices)}catch(e){}}
loadVoices();
function setSayKo(v){SAYKO=!!v;store.set(LK+"sayko",SAYKO);const c=document.getElementById("koChk");if(c)c.checked=SAYKO}
{const c=document.getElementById("koChk");if(c){c.checked=SAYKO;c.addEventListener("change",()=>{setSayKo(c.checked);try{c.blur()}catch(e){}})}}
$("#repSel").addEventListener("change",e=>{REP=+e.target.value;store.set(LK+"rep",REP);/* v1.51.0 RYU: a new count works at once while playing, like the speed (the line now playing follows it too) */if(P.active)P.eff=repN(P.single);showPlayer()});
$("#rateSel").addEventListener("change",e=>{RATE=+e.target.value;store.set(LK+"rate",RATE);try{if(AEL){AEL.playbackRate=RATE}}catch(x){}});
const koSay=t=>String(t).replace(/[\u2460-\u2473]/g,"").replace(/\s*\([^)]*\)/g,"").replace(/[;·]/g,",").replace(/\s+/g," ").trim()||String(t);
/* v1.201.0 RYU: 종합정리 key sentences (.rvs) give their Korean (.sk) so 묶음/연속 play Lao, Korean (when 한국어 on), Lao */
const koOf=id=>{const m=/^(?:cd|eh)-(.+)-(\d+)$/.exec(id||"");const w=m&&B[m[1]]&&B[m[1]].w[+m[2]];if(w)return w[3];const el=id&&document.getElementById(id),k=el&&(el.querySelector(".ko")||(el.classList.contains("rvs")&&el.querySelector(".sk")));return k?k.textContent:""};
const isM=id=>{id=id||"";{/* v1.237.0 인사말 원고: one voice for the whole speech (b.sp f/m) */const q=/^(?:dl|sv)-(\d-\d\d-\d\d)-\d+$/.exec(id);if(q&&B[q[1]]&&B[q[1]].sp)return B[q[1]].sp==="m"}{const n=/^dl-(\d-\d\d-\d\d)-\d+$/.exec(id);if(n&&B[n[1]]&&B[n[1]].nar)return false;/* v2.93 RYU: 듣기연습 voices by speaker: 1st named speaker female, 2nd male, narration female */if(n&&B[n[1]]&&B[n[1]].lis){const b=B[n[1]],d=b.dl[+id.split("-").pop()],o=[...new Set(b.dl.map(x=>x[0]).filter(Boolean))];return !!(d&&d[0]&&o.indexOf(d[0])%2===1)}}if(/^ln-.*-1$/.test(id))return true;const m=/^dl-.*-(\d+)$/.exec(id);return !!(m&&m[1]%2)};
const sayItem=el=>{const b=el.querySelector("[data-say]");return b?{text:b.dataset.say,rd:b.dataset.rd,id:el.id,m:isM(el.id)}:null};

function save(){S.lastSub[S.part]=S.sub;store.set(LK+"sel",{part:S.part,sub:S.sub,mode:S.mode,bun:S.bun,lastSub:S.lastSub})}

/* v1.177.0 (RYU 2026-12-15, 개선 제안 2): country pages with emergency numbers, visas or health advice get one line saying when it was checked and where to check again before leaving (rules change). */
const INFO_CHECKED="2026년 12월";const infoChk=(id,h)=>{const s=Object.values(SUBS).find(x=>x.b.includes(id));return s&&s.part==="P8"&&/긴급\s*(전화|번호)|응급\s*(전화|번호)|급할 때 번호|구급차?\s*\d|경찰\s*\d|비자\s*없이|비자.{0,6}면제|비자가\s*필요|전자\s*비자|도착\s*비자|관광\s*비자|예방접종/.test((h||"").replace(/<[^>]+>/g," "))?`<p class="chk">긴급 전화·비자·건강 정보는 ${INFO_CHECKED}에 확인했어요. 비자와 입국 규정은 자주 바뀌니 떠나기 전에 외교부 <a href="https://www.0404.go.kr" target="_blank" rel="noopener">해외안전여행</a>에서 다시 확인하세요. 현지에서 한국어 도움: 영사콜센터 +82-2-3210-0404 (24시간)</p>`:""};
/* ---------- render ---------- */
function renderTop(){
  const all=Object.values(B).filter(b=>!b.info),nw=all.reduce((n,b)=>n+b.w.length,0),kn=Object.keys(known).length;
  const bs=b=>b.w.reduce((m,w)=>m+w[4].length,0)+b.pr.length*2+b.dl.length+(b.sv||[]).length+(b.sm&&b.sm[0]?1:0);const ns=all.reduce((n,b)=>n+bs(b),0);
  $("#stats").innerHTML=`<span><b>${Object.values(B).filter(b=>!b.info||b.rv).length/* v1.205.2 (RYU 2026-12-17 "전체 묶음수 … 모두 넣어줘"): 종합정리 counted, same total as stats and language list */}</b>묶음</span><span><b>${nw.toLocaleString()}</b>단어</span><span><b>${ns.toLocaleString()}</b>문장</span>`;
  $("#groups").innerHTML=PARTS.map(p=>/* v1.206.0 (RYU 2026-12-17 "?는 도움말로 다시"): 도움말 is a named tab again (v1.178.0 had made it a small "?") */`<button class="group" data-g="${p.id}" data-part="${p.id}" aria-pressed="${p.id===S.part}"><i></i>${/* v1.212.0 RYU 2026-12-18 (Jey v1.183.3 B안): the tab's number = first part of its bundle numbers (1-03-99 → 1), tiny at the top left */p.subs[0]&&p.subs[0].code?`<span class="gno" aria-hidden="true">${esc(String(p.subs[0].code).split("-")[0])}</span>`:""}${esc(p.ko)}${p.id==="PH"?"":` <small>${p.subs.reduce((n,s)=>n+s.b.length,0)}</small>`}</button>`).join("");
  const p=PARTS.find(p=>p.id===S.part);
  $("#subs").innerHTML=p.subs.map(s=>`<button class="sub" role="tab" data-sub="${s.id}" aria-selected="${s.id===S.sub}"><span class="code">${esc(s.code.split("-")[1])}</span><span class="name">${esc(s.name)}</span></button>`).join("");
  {const cs=SUBS[S.sub]||p.subs[0],nsb=cs.b.reduce((m,id)=>m+bs(B[id]),0);const nwd=cs.b.reduce((m,id)=>m+B[id].w.length,0);/* v1.8.0 RYU: title + count chips */$("#sinfo").innerHTML=`<span class="si-t">${esc(cs.name)}</span><span class="si-c"><b>${cs.b.length}</b>묶음</span>`+(B[cs.b[0]].info?"":`<span class="si-c"><b>${nwd.toLocaleString()}</b>단어</span><span class="si-c"><b>${nsb.toLocaleString()}</b>문장</span>`)}
  $("#app").dataset.g=S.part;
}
/* RYU v12.56: bundle list shows "Korean name (Lao)" with no number */
function renderBand(){
  const s=SUBS[S.sub],p=PARTS.find(p=>p.id===s.part),nw=subWords(s).length;
  /* RYU v12.60: band = bundle picker + intro + 구별 포인트 (like KOR Lang) */
  const b=curBun(),bb=B[b];
  /* v3.34 RYU: 소분류 그림 왼쪽, 설명 오른쪽 */const _txt=`${bb&&bb.i?`<p class="bintro">${laoWrap(bb.i)}</p>`:""}${bb&&bb.tp.length?`<div class="box">${bb.tp.map(t=>/^•\s*/.test(t)?`<p class="bl">${laoWrap(t.replace(/^•\s*/,""))}</p>`:`<p>${laoWrap(t)}</p>`).join("")}</div>`:""}`,_pic=SUBPIC[s.id];$("#band").innerHTML=`<div class="brow"><select id="bsel" class="bsel bigsel" aria-label="묶음 고르기"></select></div>${_pic&&_txt?`<div class="bandrow"><div class="bandpic" aria-hidden="true">${_pic}</div><div class="bandtxt">${_txt}</div></div>`:_txt}${bb&&bb.yt?`<p class="ytrow"><a class="ytbtn" href="${bb.yt}" target="_blank" rel="noopener">▶ YouTube에서 노래 찾아 듣기</a></p>`:""}`;
  /* v1.37.3 (RYU): phone keeps the 한국어 음성 checkbox left of the play buttons, as JeyCampus; keep it out of #bact while it is redrawn */const KOK=document.querySelector("#controls label.kok:not(.wsp)"),WSL=document.getElementById("wsLbl");if(KOK)document.getElementById("kbinfo").append(KOK);/* v1.95.0: 단어 띄우기 sits just left of it */if(WSL&&KOK)KOK.before(WSL);
  $("#bact").innerHTML=S.mode==="quiz"||!bb?"":`<button class="speak all" data-playbundle="${b}" data-chain="1" aria-label="이 묶음부터 다음 묶음으로 이어서 반복">${RPT}<span>연속 재생</span><kbd class="kc">C</kbd></button><button class="speak all" data-playbundle="${b}">${RPT}<span>묶음 재생</span><kbd class="kc">G</kbd></button>`;/* v1.13.0 (RYU): keep the playing look through a redraw (card flip etc.) instead of waiting for the 300ms syncBtn tick */try{syncBtn()}catch(_){}
  if(KOK&&matchMedia("(max-width:600px)").matches&&document.querySelector("#bact .speak.all")){const BA=document.getElementById("bact");BA.prepend(KOK);/* v1.95.0 RYU: phone row = [띄우기][KOR], the two play buttons on the next row (반복·배속 only in the bottom bar) */if(WSL&&!WSL.hidden){KOK.before(WSL);KOK.after(Object.assign(document.createElement("i"),{className:"wbrk"}))}}
  $("#bsel").innerHTML=s.b.map(id=>{const L=BLAB[id]||[B[id].t,""];return `<option value="${id}" data-ko="${esc(L[0])}" data-lo="${esc(L[1])}" data-no="${bNo(id,false)}"${id===b?" selected":""}>${id===b?"["+bNo(id,document.documentElement.classList.contains("tab")||matchMedia("(hover:hover) and (pointer:fine)").matches)+"] ":""}${esc(L[0])}${L[1]?" ("+esc(L[1])+")":""}</option>`}).join("");
  document.querySelectorAll("[data-mode]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.mode===S.mode));
  $("#repSel").value=String(REP);$("#rateSel").value=String(RATE);
}
const bhead=(id,withIntro)=>{const b=B[id];return `<div class="bhead"><span class="bt">${esc(b.t)}</span><span class="bw lo">${esc(b.h)}</span></div>${withIntro?`<p class="bintro">${laoWrap(b.i)}</p>`:""}`};
/* RYU v12.77: ※ notes stay within 2 lines: drop the most common words first */
try{document.fonts.ready.then(()=>{if(S.mode==="dlg")fitNotes()})}catch(e){}
/* v1.6.0: card chips = 2 chip rows on narrow screens; on wide screens (notes beside the sentence) no taller than the sentence block + 1 chip row */
/* v1.224.0 RYU 2026-12-22 ("폰에서 설명을 자르지 말고 다 보여줘"): phones show every word note in full, nothing is dropped (the 2-line cut in app.css is off there too) */
const PHNOTES="(max-width:600px),(max-height:500px) and (pointer:coarse)";
function fitNotes(){if(!document.documentElement.classList.contains("tab")&&matchMedia(PHNOTES).matches)return;document.querySelectorAll(".line .nt").forEach(e=>{const ch=e.classList.contains("chips"),c0=ch&&e.querySelector(".ni"),rh=c0?c0.offsetHeight+5:0,side=ch&&getComputedStyle(e).gridColumnStart==="3",lm=side&&e.parentNode.querySelector(".lm");
  /* v1.38.0: notes sit in a padded box (PC box = card, which is 16px taller than .lm) */const lim=ch?(side?Math.max((lm?lm.offsetHeight:0)+16+rh,rh*2):rh*2+20)+2:(parseFloat(getComputedStyle(e).lineHeight)||18)*2.4;let g=0;while(e.offsetHeight>lim&&g++<20){const ni=[...e.querySelectorAll(".ni")];if(ni.length<2)break;ni.sort((a,b)=>(+b.dataset.f)-(+a.dataset.f)||a.textContent.length-b.textContent.length);ni[0].remove()}})}
/* RYU v12.73: card words same size + same height; shrink only very long ones to fit one line (min 17px, then wrap) */
function toneHtml(lo){if(typeof TN==="undefined")return esc(lo);/* no tone table (Rwandan) */const ys=TN.seg(lo);if(!ys.length)return esc(lo);let h='',p=0;
  for(const y of ys){if(y.i>p)h+=esc(lo.slice(p,y.i));const s=lo.slice(y.i,y.i+y.n),tn=TN.tone(y);h+=`<span class="sy" data-tn="${tn}" data-ci="${y.ci}" data-cl="${y.ini.length}">${esc(s)}</span>`;p=y.i+y.n}
  return h+esc(lo.slice(p))}
/* v1.52.1 RYU 2026-12-04: the 단어 반복 button's top = the top of the word's letters (combining vowels and tone marks left out).
   Baseline from a 0-size probe, letter height from canvas measureText; zoom (A+/A++, PC .8) handled by rect/offset ratios. Called from placeTones. */
/* v1.52.2 RYU 2026-12-04: phone/iPad (<900px) word notes under a sentence: the note text after the square bullet starts at the same left edge as the sentence text above */
function alignNotes(){const ph=innerWidth<900,x0=el=>{const pb=document.createElement("span");pb.style.cssText="display:inline-block;width:0;height:0";el.insertBefore(pb,el.firstChild);const x=pb.getBoundingClientRect().left;pb.remove();return x};
  document.querySelectorAll("#view .line.cl>.nt.chips").forEach(nt=>{nt.style.removeProperty("padding-left");if(!ph)return;const l=nt.parentNode,t=l.querySelector(".lm>.t1"),n=nt.querySelector(".ni .lo");if(!t||!n||!nt.offsetWidth)return;
    const r=nt.getBoundingClientRect().width/nt.offsetWidth,d=(x0(t)-x0(n))/r;if(Math.abs(d)<.5)return;const pl=parseFloat(getComputedStyle(nt).paddingLeft)||0;nt.style.setProperty("padding-left",Math.max(0,pl+d).toFixed(1)+"px","important")})}
try{document.fonts.addEventListener("loadingdone",()=>{if(document.querySelector("#view .entry"))try{alignRep()}catch(_){}})}catch(_){}/* v1.176.2: late Lao/Pretendard fonts move the first line */
function alignRep(){document.querySelectorAll("#view .entry>.entry-head").forEach(eh=>{const w=eh.querySelector(".w"),b=eh.querySelector(".speak.all");if(!w||!b)return;
  b.style.removeProperty("margin-top");b.style.removeProperty("align-self");if(innerWidth<600)return;/* v1.52.2: phones use the 3-line tab, centred (index.html) */const t=(w.textContent||"").replace(/\p{M}/gu,"").trim();if(!t||!w.offsetWidth||!b.offsetWidth)return;
  /* a long word that would run under the button (narrow phone, A++): keep the old centred place */{const pe=document.createElement("span");pe.style.cssText="display:inline-block;width:0;height:0";w.appendChild(pe);const xe=pe.getBoundingClientRect().left;pe.remove();if(xe>b.getBoundingClientRect().left-8){b.style.setProperty("align-self","center","important");return}}
  const cs=getComputedStyle(w),cx=alignRep.c||(alignRep.c=document.createElement("canvas").getContext("2d"));cx.font=cs.fontStyle+" "+cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;
  const asc=cx.measureText(t).actualBoundingBoxAscent,pb=document.createElement("span");pb.style.cssText="display:inline-block;width:0;height:0;vertical-align:baseline";w.insertBefore(pb,w.firstChild);/* first line's baseline when the word wraps */
  const py=pb.getBoundingClientRect().top;pb.remove();const wr=w.getBoundingClientRect(),br=b.getBoundingClientRect(),rw=wr.width/w.offsetWidth,rb=br.width/b.offsetWidth;
  const d=(py-asc*rw-br.top)/rb;if(d>0)b.style.setProperty("margin-top",Math.round(d)+"px","important")});/* v1.176.2 RYU 2026-12-14: pad — example speaker centred on the sentence's first line */
  if(document.documentElement.classList.contains("tab"))document.querySelectorAll("#view .entry .line.cl>.speak").forEach(b=>{b.style.removeProperty("margin-top");const t=b.parentNode.querySelector(".lm>.t1");if(!t||!b.offsetWidth)return;const pr=document.createElement("span");pr.style.cssText="display:inline-block;width:0;height:1em;vertical-align:middle";t.insertBefore(pr,t.firstChild);const q=pr.getBoundingClientRect();pr.remove();const br=b.getBoundingClientRect(),rb=br.width/b.offsetWidth,d=(q.top+q.height/2-(br.top+br.height/2))/rb;if(d>1)b.style.setProperty("margin-top",Math.round(parseFloat(getComputedStyle(b).marginTop)+d)+"px","important")})}
function placeTones(root){(root||document).querySelectorAll(".cards .face .big,.entry-head .w.tn").forEach(big=>{big.querySelectorAll(".tm").forEach(e=>e.remove());
  /* v1.84.3 (RYU 2026-12-05 "이 높이를 고려해야 함", ເຈົ້າ): on word heads the marks sit just above the real ink of the word (canvas glyph metrics), so stacked vowels + tone marks never touch them;
     the room above is sized once for the tallest stack of the script (ເຈົ້າ, ปั้น …), so every head has the same height. Vietnamese keeps its own mark offsets. */
  const ink=big.matches(".entry-head .w.tn")&&!document.documentElement.classList.contains("L-vi");big.classList.toggle("ink",ink);let cx=null,fs=0,fa=0,gap=0,mh=0;
  if(ink){const cs=getComputedStyle(big);fs=parseFloat(cs.fontSize)||32;cx=(placeTones.cv||(placeTones.cv=document.createElement("canvas"))).getContext("2d");cx.font=cs.fontStyle+" "+cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;
    const ref=cx.measureText("ເຈົ້າ ປັ້ນ ຫຼື້ ກີ້ ปั้น ฟื้น ญี่ ซื้อ");fa=ref.fontBoundingBoxAscent||fs*.9;gap=fs*.07;mh=fs*.54*12/18;
    big.style.setProperty("padding-top","0px","important");const s0=big.querySelector(".sy");let off=0;if(s0&&s0.firstChild){const r0=document.createRange();r0.selectNodeContents(s0);off=(r0.getBoundingClientRect().top-big.getBoundingClientRect().top)*(big.offsetWidth/(big.getBoundingClientRect().width||1))}
    /* v1.84.4: off = where the glyph box starts inside the word box (negative with the tight line height) */big.style.setProperty("padding-top",Math.max(0,Math.ceil((ref.actualBoundingBoxAscent||fa)-fa+gap+mh+2-off))+"px","important")}else big.style.removeProperty("padding-top");
  const br=big.getBoundingClientRect(),zk=br.width?big.offsetWidth/br.width:1;
  big.querySelectorAll(".sy").forEach(sy=>{const tn=sy.firstChild;if(!tn)return;const ci=+sy.dataset.ci,cl=+sy.dataset.cl,r=document.createRange();r.setStart(tn,ci);r.setEnd(tn,ci+cl);const rc=r.getBoundingClientRect();
    const m=document.createElement("span");m.className="tm";m.dataset.tn=sy.dataset.tn;m.innerHTML=`<svg viewBox="0 0 18 12" aria-hidden="true"><path class="st" d="M16 1V11"/><path d="${TN.MK[sy.dataset.tn]}"/></svg>`;m.style.left=(rc.left-br.left+rc.width/2)*zk+"px";
    let top=(rc.top-br.top)*zk;m.dataset.ln=top;if(ink){const mt=cx.measureText(sy.textContent);top+=fa-(mt.actualBoundingBoxAscent||fa)-gap}m.style.top=top+"px";big.appendChild(m)});
  if(ink){/* one level row: over the tallest syllable of the word */const ms=[...big.querySelectorAll(".tm")],L={};ms.forEach(m=>{const k=Math.round(+m.dataset.ln/fs);m.dataset.lk=k;L[k]=Math.min(L[k]??1e9,parseFloat(m.style.top))});ms.forEach(m=>{m.style.top=L[m.dataset.lk]+"px"})/* each wrapped line keeps its own row */}});try{alignRep();alignNotes()}catch(e){}}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(typeof S!=="undefined"){if(S.mode==="cards")fitBig();else placeTones()}});
const TONE_IDS={has:()=>typeof TN!=="undefined"}; /* RYU 2026-11-17: tone marks on every bundle (languages with a tone table TN in lang.js) */
const toneLegend=()=>`<div class="tleg" aria-label="성조 표시 안내">${TLEG.map(([k,t])=>`<span data-tn="${k}"><svg viewBox="0 0 18 12" aria-hidden="true"><path class="st" d="M16 1V11"/><path d="${TN.MK[k]}"/></svg>${t}</span>`).join("")}</div>`;
function fitBig(){const fit=(e,m)=>{e.style.fontSize="";e.style.whiteSpace="nowrap";let f=parseFloat(getComputedStyle(e).fontSize),f0=f;m=f*m;while(e.scrollWidth>e.clientWidth+1&&f>m){f-=1;e.style.fontSize=f+"px"}return f/f0};
/* v1.13.0 (RYU design check #11): a headword that would shrink a lot or wrap beside ☆/speaker goes on its own line under them at full card width,
   and then every card of that set does the same, so the words of a row stay on one line height */
document.querySelectorAll(".cards").forEach(g=>{const bs=[...g.querySelectorAll(".face .big")];bs.forEach(e=>e.classList.remove("bfull"));const need=bs.some(e=>fit(e,0.8)<0.82||e.scrollWidth>e.clientWidth+1);bs.forEach(e=>{if(need)e.classList.add("bfull");fit(e,0.6);if(e.scrollWidth>e.clientWidth+1)e.style.whiteSpace="normal"})});placeTones();/* v1.148.2 RYU: every word band the same height, whatever the word size (shrunk words get extra room above) */const al=[...document.querySelectorAll(".cards .face .big")];al.forEach(e=>e.style.removeProperty("padding-top"));const hs=al.map(e=>e.offsetHeight),H=Math.max(0,...hs);al.forEach((e,i)=>{if(hs[i]<H)e.style.setProperty("padding-top",(parseFloat(getComputedStyle(e).paddingTop)+H-hs[i])+"px","important")});}
addEventListener("resize",()=>{clearTimeout(fitBig.t);fitBig.t=setTimeout(()=>{if(S.mode==="cards")fitBig();else placeTones()},150)});
/* v1.10.0 RYU 2026-11-30: word-card front = meaning (bold) + note (small) + word parts as chips at the bottom.
   hint "약을 먹다 · ກິນ(먹다) + ຢາ(약) · 위치 질문": 1st part = meaning, a part with " + " = chips (lo(ko) → lo + ko), others = note */
function cardHint(h){const ps=String(h||"").split(" · ").filter(Boolean);if(!ps.length)return "";const m=ps.shift(),ch=[],nt=[];
  ps.forEach(p=>{if(/ \+ /.test(p))p.split(" + ").forEach(t=>{const x=/^(.+?)\(([^()]*)\)$/.exec(t.trim());ch.push(x?`<span class="hc"><span class="lo">${esc(x[1])}</span><span>${esc(x[2])}</span></span>`:`<span class="hc"><span class="lo">${esc(t.trim())}</span></span>`)});else nt.push(p)});
  return `<span class="hint hm">${hintHtml(m)}</span>${nt.length?`<span class="hn2">${hintHtml(nt.join(" · "))}</span>`:""}${ch.length?`<span class="hcs">${ch.join("")}</span>`:""}`}
/* v1.176.8 RYU 2026-12-14: Lao f (ຟ ຝ) readings get a small superscript f in word readings (headword, card, 종합정리, word notes) — ພ ຜ (p) stay plain. Lao syllable-initial ພຜຟຝ are matched in order with Hangul syllables starting with ㅍ; when the counts differ nothing is marked. Sentences are left plain. */
/* ᵑ ʸ ᵚ (라오 ງ ຍ ເ◌ີ 표시) 는 글꼴에서 너무 작게 나와 span.gm 으로 조금 키움 */
const gmk=h=>String(h).replace(/[ᵑʸ]/g,"<span class=\"gm\">$&</span>").replace(/ᵚ/g,"<span class=\"gm gw\">ᵚ</span>");
const fmk=(lo,rd)=>gmk(fmk0(lo,rd));
const fmk0=(lo,rd)=>{const e=esc(rd);if(LANG.code!=="lo"||!lo||!rd||!/[ຟຝ]/.test(lo))return e;const isP=c=>{const k=c.charCodeAt(0)-0xAC00;return k>=0&&k<11172&&Math.floor(k/588)===17};const H=[...String(rd)].filter(isP).length;const lp=String(lo).match(/[ພຜຟຝ]/g)||[];if(/^[ຟຝ]$/.test(String(lo).trim())){return [...String(rd)].map(c=>(isP(c)?'<sup class="fm" title="f 소리: 윗니를 아랫입술에 대고 내는 소리">f</sup>':"")+esc(c)).join("")}if(lp.length!==H)return e;let i=0;return [...String(rd)].map(c=>{if(!isP(c))return esc(c);const m=/[ຟຝ]/.test(lp[i++]);return (m?'<sup class="fm" title="f 소리: 윗니를 아랫입술에 대고 내는 소리">f</sup>':"")+esc(c)}).join("")};
function renderCards(){
  const ids=scopeB(),ws=ids.flatMap(id=>B[id].w.map(w=>[id,w])),n=ws.filter(([id,w])=>known[kk(id,w[0])]).length,pct=ws.length?Math.round(n/ws.length*100):0;
  /* RYU v12.68: cards only (no 단어 반복 button, no bundle title/word list, no 외웠어요) */
  return `${ids.some(id=>TONE_IDS.has(id))?toneLegend():""}${ids.map(id=>`${ids.length>1?bhead(id,false):""}<div class="cardsw"><div class="cards">${B[id].w.map((w,wi)=>{const [lo,hint,rd,ko,ex]=w,key=kk(id,lo),f=S.flipped[key],k=known[key];
    return `<div class="card${f?" flipped":""}${k?" known":""}" id="cd-${id}-${wi}">
      <button class="face" data-flip="${esc(key)}" aria-label="${esc(lo)} 카드 뒤집기"><span class="fr"${f?' aria-hidden="true"':""}><span class="big${TONE_IDS.has(id)?" tn":""}">${TONE_IDS.has(id)?toneHtml(lo):esc(lo)}</span>${LANG.frontRd?`<span class="rd frd">${esc(rd)}</span>`:""}${cardHint(hint)}</span><span class="bk"${f?"":' aria-hidden="true"'}><span class="rd">${fmk(lo,rd)}</span><span class="ko">${esc(ko)}</span>${ex[0]?`<span class="ex"><span class="lo">${hl(ex[0][0],lo)}</span><br>${esc(ex[0][2])}</span>`:""}</span></button>
      <div class="card-foot">${spkBtn(lo,rd,lo+" 발음 듣기")}<button class="star${STAR[key]?" on":""}" data-star="${esc(key)}" aria-pressed="${!!STAR[key]}" aria-label="알게 된 낱말 (★)">${STAR[key]?"★":"☆"}</button></div>${(!LANG.swatchB||LANG.swatchB.includes(id))&&SWATCH[lo]?`<span class="swatch" style="background:${SWATCH[lo]}" aria-hidden="true"></span>`:""}</div>`}).join("")}</div></div>`).join("")}`;
}
/* v1.6.0 RYU 2026-11-30: word-study card lines (card=1): speaker first, sentence block .lm, word notes as chips (.nt.chips) */
/* v1.6.1 RYU 2026-11-30: topic chip drops the parts the meaning already says (기온, 온도 | 기온 · 온도 → no chip; 햇볕 | 햇볕 · 해 → 해) */
const hNorm=x=>String(x||"").replace(/[\s·,;/()~.…!?]+/g,""),hintLeft=(h,m)=>{const n=hNorm(m);return String(h||"").split(" · ").filter(p=>{const a=hNorm(p);return a&&!n.includes(a)}).join(" · ")};
const noteF=t=>t===LANG.noteAlways?-1:NSTOP.has(t)?999:(NFREQ[t]||0);
/* v1.100.0 (RYU 2026-12-07): optional ※ 참고 after the meaning (lang.js NREF) — small grey "(↔ ຖືກ 특 싸다)"; a chip with one is kept longest by fitNotes */
const nref=(t,g)=>{if(typeof NREF==="undefined")return null;const r=NREF[t+"|"+g]||NREF[t];return r&&(!r[3]||r[3].test(g))?r:null};
let NXSEEN=new Set();const nrefHTML=(t,g,lo)=>{const r=nref(t,g);if(!r||(lo&&lo.includes(r[1]))||NXSEEN.has(t+r[1]))return "";NXSEEN.add(t+r[1]);/* pair already in this sentence, or shown once on this screen → no 참고 */const rd=nrd(r[1])||r[4]||"";return `<span class="nx"><i data-k="${r[0]==="↔"?"o":r[0]==="≈"?"s":"c"}">${r[0]}</i><span class="lo">${esc(r[1])}</span>${rd?" "+esc(rd):""} ${esc(r[2])}</span>`};
/* v1.179.0 (RYU 2026-12-15): a compound note word shows its parts in brackets after the meaning, ສູດຄູນ 구구단 (ສູດ 공식 + ຄູນ 곱하다). Parts come from lang.js COMP (hand-checked); not when the chip already shows a bigger compound's meaning. */
const noteComp=(t,g)=>{if(typeof COMP!=="object"||!COMP||!COMP[t]||/\([^()]*[\u0E80-\u0EFF][^()]*\)$/.test(g||""))return "";const ps=String(COMP[t]).split("+").map(x=>x.trim().match(/^(.+?)\((.*)\)$/));if(ps.some(m=>!m))return "";return `<span class="ncp"><i>(</i>${ps.map(m=>`<span class="cp"><b class="lo">${esc(m[1])}</b> ${esc(m[2])}</span>`).join('<i class="pl">+</i>')}<i>)</i></span>`};
/* v1.237.0 (RYU 2026-12-25): 인사말 원고. b.sp = "f"/"m" (voice), b.dl = the speech line by line [,,,,slot] (slot = the words the learner swaps for their own), b.sv = 바꿔 말하기 [label, text, reading, Korean, slot] */
const slotHl=(t,m)=>{const i=t.indexOf(m);return i<0?esc(t):esc(t.slice(0,i))+"<mark>"+esc(m)+"</mark>"+esc(t.slice(i+m.length))};
const hideBtns=()=>`<span class="lhide">${[["lo",LANG.short||LANG.name],["rd","독음"],["ko","뜻"]].map(([k,n])=>`<button class="ghost${S.lh&&S.lh[k]?" on":""}" data-lh="${k}" aria-pressed="${!!(S.lh&&S.lh[k])}">${n} 가리기</button>`).join("")}</span>`;
const hideCls=()=>["lo","rd","ko"].map(k=>S.lh&&S.lh[k]?" h-"+k:"").join("");
function speechHTML(id,b){return `<div class="dlg sp${hideCls()}"><div class="sechd"><span class="sec">${secT("원고")}</span>${hideBtns()}<button class="speak all" data-playsec="1" aria-label="원고 전체 듣기">${RPT}<span>원고 반복</span></button></div>${b.dl.map((d,i)=>lineHTML("n",null,d[1],d[2],d[3],`dl-${id}-${i}`,undefined,1,d[4])).join("")}</div>${(b.sv||[]).length?`<div class="dlg sp"><div class="sechd"><span class="sec">${secT("바꿔 말하기")}</span><button class="speak all" data-playsec="1" aria-label="바꿔 말하기 전체 듣기">${RPT}<span>예문 반복</span></button></div>${b.sv.map((v,i)=>lineHTML("n",v[0],v[1],v[2],v[3],`sv-${id}-${i}`,undefined,1,v[4])).join("")}</div>`:""}`}
const lineHTML=(cls,role,lo,rd,ko,id,w,card,mk)=>{const ns=String(id).startsWith("pr-")?[]:notesOf(lo,w);if(card)return `<div class="line ${cls} cl${role===null?" nr":""}${ns.length?" hn":""}" id="${id}">${spkBtn(lo,rd,"문장 듣기")}<div class="lm">${role!==null?`<span class="role">${esc(role)}</span>`:""}<span class="t1 lo">${mk?slotHl(lo,mk):hl(lo,w)}</span><span class="t2"><span class="rz">${gmk(esc(rd))}</span></span><span class="ko">${esc(ko)}</span></div>${ns.length?`<span class="nt chips">${(nx=>ns.map(t=>{const g=nmeanS(t,lo,ko),x=nx?"":nrefHTML(t,g,lo);if(x)nx=1;return `<span class="ni${x?" hx":""}" data-f="${x?Math.min(noteF(t),-.5):noteF(t)}"><span class="lo">${esc(t)}</span>${nrd(t)?`<b>${fmk(t,nrd(t))}</b>`:""}<span class="nm">${esc(g)}</span>${noteComp(t,g)}${x}</span>`}).join(""))(0)}</span>`:""}</div>`;return `<div class="line ${cls}" id="${id}">${role!==null?`<span class="role">${esc(role)}</span>`:""}<span class="t1 lo">${hl(lo,w)}</span>${spkBtn(lo,rd,"문장 듣기")}<span class="t2"><span class="rz">${gmk(esc(rd))}</span></span><span class="ko">${esc(ko)}</span>${ns.length?`<span class="nt">※ ${ns.map(t=>`<span class="ni" data-f="${t===LANG.noteAlways?-1:NSTOP.has(t)?999:(NFREQ[t]||0)}"><span class="lo">${esc(t)}</span>${nrd(t)?" "+esc(nrd(t)):""}(${esc(nmeanS(t,lo,ko))})${nrefHTML(t,nmeanS(t,lo,ko),lo)}</span>`).join(" ")}</span>`:""}</div>`};
/* v1.151.0 RYU 2026-12-11: lower section titles = card head with the title in the learned language + Korean */
const SECK=["짝 문장 비교", "짧은 대화", "듣기 본문", "한 문장에 모아 읽기", "확인 문제", "내용 확인 문제", "관련 묶음","원고","바꿔 말하기"],SECT={lo:["ປຽບທຽບປະໂຫຍກຄູ່", "ບົດສົນທະນາສັ້ນໆ", "ບົດຟັງ", "ອ່ານລວມເປັນປະໂຫຍກດຽວ", "ຄຳຖາມທົບທວນ", "ຄຳຖາມກວດເນື້ອໃນ", "ບົດຮຽນທີ່ກ່ຽວຂ້ອງ", "ຄຳກ່າວ", "ປ່ຽນຄຳເວົ້າ"],th:["เปรียบเทียบประโยคคู่", "บทสนทนาสั้นๆ", "บทฟัง", "อ่านรวมเป็นประโยคเดียว", "คำถามทบทวน", "คำถามตรวจความเข้าใจ", "บทเรียนที่เกี่ยวข้อง", "คำกล่าว", "เปลี่ยนคำพูด"],km:["ប្រៀបធៀបប្រយោគជាគូ", "សន្ទនាខ្លី", "អត្ថបទស្ដាប់", "អានរួមជាប្រយោគតែមួយ", "សំណួររំលឹក", "សំណួរពិនិត្យខ្លឹមសារ", "មេរៀនពាក់ព័ន្ធ", "សុន្ទរកថា", "ប្ដូរពាក្យ"],en:["Sentence pairs", "Short dialogue", "Listening text", "All in one sentence", "Review questions", "Comprehension questions", "Related lessons", "Speech", "Say it your way"],es:["Comparar frases", "Diálogo corto", "Texto para escuchar", "Todo en una frase", "Preguntas de repaso", "Preguntas de comprensión", "Lecciones relacionadas", "Discurso", "Cambia y di"],sw:["Linganisha sentensi", "Mazungumzo mafupi", "Kifungu cha kusikiliza", "Soma kama sentensi moja", "Maswali ya marudio", "Maswali ya ufahamu", "Masomo yanayohusiana", "Hotuba", "Badilisha useme"],rw:["Gereranya interuro", "Ikiganiro gito", "Umwandiko wo kumva", "Soma nk’interuro imwe", "Ibibazo byo gusubiramo", "Ibibazo byo gusobanukirwa", "Amasomo afitanye isano", "Ijambo", "Hindura uvuge"],id:["Bandingkan kalimat", "Percakapan singkat", "Teks simakan", "Baca dalam satu kalimat", "Pertanyaan ulasan", "Pertanyaan pemahaman", "Pelajaran terkait", "Teks sambutan", "Ganti dan ucapkan"],vi:["So sánh câu", "Hội thoại ngắn", "Bài nghe", "Đọc gộp thành một câu", "Câu hỏi ôn tập", "Câu hỏi hiểu bài", "Bài học liên quan", "Bài phát biểu", "Thay từ và nói"],bn:["বাক্য তুলনা", "ছোট কথোপকথন", "শোনার পাঠ", "এক বাক্যে পড়ুন", "পুনরালোচনা প্রশ্ন", "বোঝার প্রশ্ন", "সম্পর্কিত পাঠ", "বক্তব্য", "বদলে বলুন"],ne:["वाक्य तुलना", "छोटो संवाद", "सुन्ने पाठ", "एउटै वाक्यमा पढ्नुहोस्", "दोहोर्याउने प्रश्न", "बुझाइ प्रश्न", "सम्बन्धित पाठ", "मन्तव्य", "फेरेर भन्नुहोस्"],mn:["Өгүүлбэр харьцуулах", "Богино яриа", "Сонсох эх", "Нэг өгүүлбэр болгон унших", "Давтах асуулт", "Ойлголтын асуулт", "Холбоотой хичээл", "Үг", "Сольж хэлэх"],el:["Σύγκριση προτάσεων", "Σύντομος διάλογος", "Κείμενο ακρόασης", "Όλα σε μία πρόταση", "Ερωτήσεις επανάληψης", "Ερωτήσεις κατανόησης", "Σχετικά μαθήματα", "Ομιλία", "Άλλαξε και πες"],zh:["句子对比", "简短对话", "听力课文", "合成一句话", "复习问题", "理解问题", "相关课程", "讲稿", "换词说"],ja:["ペアの文の比較", "短い会話", "聞き取り", "一文にまとめて読む", "確認問題", "内容の確認", "関連するレッスン", "スピーチ", "言いかえ"]};
function secT(k){const t=(SECT[LANG.code]||[])[SECK.indexOf(k)];return t?`<span class="sct"><span class="mgl" lang="${LANG.code}">${t}</span><span class="mgk">${k}</span><span class="mgw" aria-hidden="true">${t}</span></span>`:k}
/* RYU v12.76: 관련 묶음 for every bundle = bundles sharing rare words (headwords and example sentences), plus the old hand-made links first */
const isBig=()=>document.documentElement.classList.contains("tab")||matchMedia("(hover:hover) and (pointer:fine)").matches;
let RT=null,RH=null;const DF={},RC={};
function relText(){if(RT)return;RT={};RH={};for(const k in B){const b=B[k];RH[k]=new Set(b.w.map(w=>w[0]));RT[k]=JSON.stringify([b.w.map(w=>[w[0],w[4]]),b.pr,b.dl,b.sm&&b.sm[0]])}}
function dfOf(w){if(DF[w]==null){let n=0;for(const k in RT)if(RT[k].includes(w))n++;DF[w]=n}return DF[w]}
function relOf(id){if(RC[id])return RC[id];relText();const N=Object.keys(B).length,A=RH[id],TA=RT[id],sc={};
  const idf=w=>{const d=dfOf(w);return w.length<2||d>40?0:Math.log(N/d)};
  A.forEach(w=>{const f=idf(w);if(!f)return;for(const k in RT){if(k===id||!RT[k].includes(w))continue;sc[k]=(sc[k]||0)+f*(RH[k].has(w)?2:1)}});
  for(const k in RH){if(k===id)continue;RH[k].forEach(w=>{if(A.has(w)||!TA.includes(w))return;const f=idf(w);if(f)sc[k]=(sc[k]||0)+f*0.7})}
  const man=[...new Set(((B[id].nx||[]).join(" ").match(/\d-\d{2}-\d{2}/g)||[]).filter(x=>B[x]&&x!==id))];
  const auto=Object.keys(sc).filter(k=>sc[k]>=3&&!man.includes(k)).sort((a,b)=>sc[b]-sc[a]);
  return RC[id]=[...man,...auto].slice(0,5)}
function renderBundle(id){
  const b=B[id],cur=id===curBun();let h=`<section class="bundle${b.lis?" lis":""}" id="bd-${id}">${cur?"":bhead(id,true)}`;
  if(b.tp.length&&!cur)h+=`<div class="box"><h4>구별 포인트</h4>${b.tp.map(t=>`<p>${laoWrap(t)}</p>`).join("")}</div>`;
  if(!cur)h+=`<div class="row" style="justify-content:flex-end;gap:8px"><button class="speak all" data-playbundle="${id}" data-chain="1" aria-label="이 묶음부터 다음 묶음으로 이어서 반복">${RPT}<span>연속 재생</span></button><button class="speak all" data-playbundle="${id}">${RPT}<span>묶음 재생</span></button></div>`;
  if(b.sp)h+=speechHTML(id,b);
  /* v2.90 RYU: 듣기연습 문장연습 = text only (key words live in 단어카드 cards) */
  if(!b.lis)b.w.forEach((w,wi)=>{const [lo,hint,rd,ko,ex]=w;
    h+=`<article class="entry"><div class="entry-head" id="eh-${id}-${wi}" data-w="${esc(lo)}"><span class="w tn">${toneHtml(lo)}</span><span class="ehs"><span class="r">${fmk(lo,rd)}</span><span class="m">${esc(ko)}</span>${(hx=>hx?`<span class="hint">${hintParts(hx)}</span>`:"")(hintRef(hintPlus(hintLeft(hint,ko),lo),lo,ko,b.w.map(x=>x[0])))}</span><button class="speak all" data-sayall="1" data-say="${esc(lo)}" data-rd="${esc(rd)}" aria-label="${esc(lo)} 예문 전체 듣기">${RPT}<span>단어 반복</span></button></div>
    ${ex.map((e,ei)=>lineHTML(["g","s","r"][ei]||"n",ei===2?"실생활":`예문 ${ei+1}`,e[0],e[1],e[2],`ln-${id}-${wi}-${ei}`,lo,1)).join("")}</article>`});
  if(b.pr.length)h+=`<div class="pairs"><div class="sechd"><span class="sec">${secT("짝 문장 비교")}</span><button class="speak all" data-playsec="1" aria-label="전체 예문 듣기">${RPT}<span>예문 반복</span></button></div>${b.pr.map((p,pi)=>`<div class="pair">${lineHTML("n",null,p[0][0],p[0][1],p[0][2],`pr-${id}-${pi}-a`,undefined,1)}<span class="vs">↔</span>${lineHTML("n",null,p[1][0],p[1][1],p[1][2],`pr-${id}-${pi}-b`,undefined,1)}</div>`).join("")}</div>`;
  if(b.dl.length&&!b.sp){const r0=b.dl[0][0];h+=`<div class="dlg${b.lis?hideCls():""}"><div class="sechd"><span class="sec">${secT(b.lis?"듣기 본문":"짧은 대화")}</span>${b.lis?hideBtns():""}<button class="speak all" data-playsec="1" aria-label="대화 전체 듣기">${RPT}<span>${b.lis?"본문 반복":"대화 반복"}</span></button></div>${b.dl.map((d,di)=>lineHTML(b.nar||(b.lis&&!d[0])?"n":d[0]===(b.lis?(b.dl.find(x=>x[0])||[])[0]:r0)?"g":"s",b.nar||!d[0]?null:d[0],d[1],d[2],d[3],`dl-${id}-${di}`,undefined,1)).join("")}</div>`}
  if(b.sm&&b.sm[0])h+=`<div class="dlg smb"><span class="sec">${secT("한 문장에 모아 읽기")}</span>${lineHTML("n",null,b.sm[0],b.sm[1],b.sm[2],`sm-${id}`,undefined,1)}</div>`;
  /* v1.2.0 RYU: 확인 문제 (book questions) at the bottom of 문장연습, answers hidden until tapped */
  /* v1.2.5 RYU 2026-11-30 (확인 문제 통일, same as JeyCampus·PhasaKAO): one card row per question, number dot, 정답 보기 always at the right end, answer in green beside it */
  if((b.qz||[]).length)h+=`<div class="qzb"><div class="qhd">${secT(b.lis?"내용 확인 문제":"확인 문제")}</div>${b.qz.map((q,qi)=>qaRow(id+"-"+qi,q,qi)).join("")}</div>`;
  {const rl=relOf(id);if(rl.length){const big=isBig();h+=`<div class="box rel"><h4>${secT("관련 묶음")}</h4><ul>${rl.map(x=>{const L=BLAB[x]||[B[x].t,""];return `<li><button class="rjump" data-goto="${x}"><span class="rn">${esc(bNo(x,true))}</span> ${esc(L[0])}${L[1]?` <span class="lo rlo">(${esc(L[1])})</span>`:""}</button></li>`}).join("")}</ul></div>`}}
  /* v2.38 RYU: next-bundle button at the bottom (like the Korean app) */
  h+=nextRow(id);
  return h+`</section>`;
}
function renderDlg(){
  const ids=scopeB();
  return `<div class="dlg-list">${ids.map(renderBundle).join("")}</div>`;
}
function blankOf(sent,w){const i=sent.indexOf(w);if(i<0)return null;return `<span class="lo">${esc(sent.slice(0,i))}</span><span class="blank">?</span><span class="lo">${esc(sent.slice(i+w.length))}</span>`}
function makeQuiz(rev){
  const s=SUBS[S.sub];let ids=scopeB(),pool=ids.flatMap(id=>B[id].w),all=subWords(s).map(x=>x.w);const own=new Map();ids.forEach(id=>B[id].w.forEach(w=>own.set(w,id)));
  if(rev){pool=[];const subsU=new Set();for(const k of revKeys()){const i=k.indexOf("::"),bid=k.slice(0,i),w=B[bid].w.find(w=>w[0]===k.slice(i+2));pool.push(w);own.set(w,bid);subsU.add(Object.values(SUBS).find(x=>x.b.includes(bid)))}all=[...subsU].flatMap(x=>subWords(x).map(y=>y.w));if(all.length<4)all=all.concat(subWords(s).map(x=>x.w))}
  if(all.length<4)return {qs:[],i:0,score:0,picked:null};
  const others=(w,f)=>shuffle(uniq(shuffle(all).filter(o=>o[0]!==w[0]&&f(o)!==f(w)).map(f))).slice(0,3);
  const pick=shuffle(pool).slice(0,Math.min(10,pool.length));
  const qs=pick.map((w,i)=>{const t=i%4,ko=w=>w[3],lo=w=>w[0];
    if(t===1)return {type:LANG.name+" 고르기",lo:true,html:`<span class="word">${esc(w[3])}</span><span class="sub-ko">에 알맞은 ${LANG.name}는?</span>`,say:w[0],rd:w[2],answer:w[0],opts:shuffle([w[0],...others(w,lo)])};
    if(t===2&&hasTTS)return {type:"듣고 고르기",lo:true,listen:true,html:`<button class="primary" data-say="${esc(w[0])}" data-rd="${esc(w[2])}">🔊 소리 듣기</button><span class="sub-ko">들은 단어를 고르세요.</span>`,say:w[0],rd:w[2],answer:w[0],opts:shuffle([w[0],...others(w,lo)])};
    if(t===3){const e=w[4][Math.floor(Math.random()*w[4].length)],b=blankOf(e[0],w[0]);
      if(b)return {type:"빈칸 채우기",lo:true,html:`${b}<span class="sub-ko">${esc(e[2])}</span>`,say:e[0],rd:e[1],answer:w[0],opts:shuffle([w[0],...others(w,lo)])}}
    return {type:"뜻 고르기",lo:false,html:`<span class="word lo">${esc(w[0])}</span><span class="sub-ko">${esc(w[2])}</span>`,say:w[0],rd:w[2],answer:w[3],opts:shuffle([w[3],...others(w,ko)])};
  });
  qs.forEach((q,i)=>{if(q)q.key=kk(own.get(pick[i]),pick[i][0])});
  return {qs:qs.filter(Boolean),i:0,score:0,picked:null,rev:!!rev};
}
function renderAutoQuiz(){
  if(S.qkind==="rev"&&!revKeys().length)return `<p class="empty">아직 복습할 단어가 없어요. 4지선다 퀴즈에서 틀린 단어가 여기에 모여요. ★(알게 된 낱말)를 한 단어는 빠져요.</p>`;
  const Q=S.quiz&&!!S.quiz.rev===(S.qkind==="rev")?S.quiz:(S.quiz=makeQuiz(S.qkind==="rev"));
  if(!Q.qs.length)return `<p class="empty">문제를 만들 단어가 부족해요.</p>`;
  if(Q.i>=Q.qs.length){const r=Q.score/Q.qs.length;
    return `<div class="result"><span class="q-type">RESULT</span><span class="score">${Q.score} / ${Q.qs.length}</span><p style="margin:0">${r===1?"완벽해요! 다음 묶음으로 넘어가 보세요.":r>=.6?"잘했어요. 틀린 단어는 문장 연습으로 복습해 보세요.":"단어 카드와 문장 연습을 먼저 복습해 보세요."}</p><button class="primary" id="retry">새 문제 풀기</button></div>`}
  const q=Q.qs[Q.i],done=Q.picked!==null,ok=done&&q.opts[Q.picked]===q.answer;
  /* v1.3.3 RYU (as JeyCampus): the word first, then "뜻 고르기 · 1 / 4" under it, then the speaker in the middle (뜻 고르기: from the start; others: after the answer, so it does not give the answer away) */
  return `<div class="quiz"><p class="q-text">${q.html}</p>
   <div class="q-top q-under"><span>${q.type} · ${Q.i+1} / ${Q.qs.length} · 맞힌 개수 ${Q.score}</span></div>
   ${q.type==="뜻 고르기"||done?`<div class="row q-spk">${spkBtn(q.say,q.rd,"듣기")}</div>`:""}
   <div class="opts">${q.opts.map((o,j)=>{let c="";if(done){if(o===q.answer)c=" right";else if(j===Q.picked)c=" wrong"}return `<button class="opt${q.lo?" lo":""}${c}" data-opt="${j}" ${done?"disabled":""}>${esc(o)}</button>`}).join("")}</div>
   ${done&&ok&&Q.rev&&q.key?`<div class="rvkeep"><span class="rvok">정답이에요!</span><div class="rvseg" role="group" aria-label="복습 목록"><button type="button" data-rvrm="1" class="${Q.rm?"on":""}" aria-pressed="${!!Q.rm}">★ 알게 됐어요</button><button type="button" data-rvrm="0" class="${Q.rm?"":"on"}" aria-pressed="${!Q.rm}">목록에 남기기</button></div></div>`:""}
   <p class="feedback ${done?(ok?"ok":"no"):""}${done&&ok&&Q.rev&&q.key?" rvhide":""}">${done?(ok?"정답이에요!":`정답은 '${esc(q.answer)}'입니다.`):""}${done&&q.listen?` <span class="sub-ko">(독음: ${esc(q.rd)})</span>`:""}</p>
   ${done?`<div class="row"><button class="primary" id="next">${Q.i+1<Q.qs.length?"다음 문제":"결과 보기"}</button></div>`:""}</div>`;
}
/* v1.2.5: one 확인 문제 row; quoted words (‘ ’ " " or ' ') show bold in the app colour with ‘ ’ marks; the stored text is not changed */
function qfmt(t){let o="",i=0;String(t).replace(/(^|[\s(])(?:‘([^’]+)’|“([^”]+)”|"([^"]+)"|'([^']+)')(?=[가-힣\s?.,)]|$)/g,(m,p,a,b,c,d,off)=>{o+=laoWrap(t.slice(i,off)+p)+"‘<b class=\"qk\">"+laoWrap(a||b||c||d)+"</b>’";i=off+m.length;return m});return o+laoWrap(t.slice(i))}
function qaRow(k,q,qi){const r=S.reveal[k];return `<div class="qa"><div class="qq"><span class="qn">${qi+1}</span><span class="qt">${qfmt(q[0])}</span></div><div class="qr">${r?`<span class="ans">${laoWrap(q[1])}</span>`:""}<button class="ghost" data-reveal="${k}" aria-expanded="${!!r}">${r?"정답 가리기":"정답 보기"}</button></div></div>`}
/* v3.01 RYU: 듣기연습 받아쓰기 = listen to a sentence, then tap its words in order */
const isLis=()=>scopeB().every(id=>B[id]&&B[id].lis);
function dictWords(lo){const t=lo.replace(/["“”]/g,"");let ws=[];if(SEG)for(const g of SEG.segment(t)){if(g.isWordLike)ws.push(g.segment);else if(/[.,?!]/.test(g.segment)&&ws.length)ws[ws.length-1]+=g.segment.trim()}else ws=t.split(/\s+/);ws=ws.filter(Boolean);
  while(ws.length>8){let k=0,m=1e9;for(let i=0;i<ws.length-1;i++){const l=ws[i].length+ws[i+1].length;if(l<m){m=l;k=i}}ws.splice(k,2,ws[k]+ws[k+1])}return ws}
function newDict(){const L=scopeB().flatMap(id=>B[id].dl.map((d,i)=>[id,i])).filter(([id,i])=>dictWords(B[id].dl[i][1]).length>1);S.dict={L,i:0,score:0};dictSetup()}
function dictSetup(){const D=S.dict,c=D.L[D.i];if(!c)return;const d=B[c[0]].dl[c[1]],ws=dictWords(d[1]);let o;do{o=shuffle(ws.map((w,j)=>j))}while(ws.length>1&&o.every((v,j)=>v===j));Object.assign(D,{ws,o,pick:[],done:false,ok:false})}
function renderDict(){if(!S.dict||S.dict.key!==curBun()){newDict();S.dict.key=curBun()}const D=S.dict;
  if(!D.L.length)return `<p class="empty">받아쓰기할 문장이 없어요.</p>`;
  if(D.i>=D.L.length)return `<div class="result"><span class="q-type">RESULT</span><span class="score">${D.score} / ${D.L.length}</span><p style="margin:0">${D.score===D.L.length?"완벽해요!":"틀린 문장은 문장연습에서 다시 들어 보세요."}</p><button class="primary" id="dreset">처음부터 다시</button></div>`;
  const c=D.L[D.i],d=B[c[0]].dl[c[1]];
  return `<div class="quiz dict"><div class="q-top"><span class="q-type">받아쓰기</span><span>${D.i+1} / ${D.L.length} · 맞힌 개수 ${D.score}</span></div>
   <p class="q-text">${spkBtn(d[1],d[2],"문장 듣기").replace('class="speak"','class="speak big"')}<span class="sub-ko">소리를 듣고 낱말을 순서대로 누르세요.</span></p>
   <div class="dans lo">${D.pick.map(j=>`<button class="dw lo" data-dback="${j}" ${D.done?"disabled":""}>${esc(D.ws[j])}</button>`).join("")||'<span class="dhint">여기에 문장이 만들어져요</span>'}</div>
   ${D.done?"":`<div class="dpool">${D.o.map(j=>D.pick.includes(j)?`<span class="dw gone lo">${esc(D.ws[j])}</span>`:`<button class="dw lo" data-dw="${j}" ${D.done?"disabled":""}>${esc(D.ws[j])}</button>`).join("")}</div>`}
   ${D.done?`<p class="feedback ${D.ok?"ok":"no"}">${D.ok?"정답이에요!":"아쉬워요. 정답은 아래 문장이에요."}</p><p class="dsol"><span class="lo">${esc(d[1])}</span><br><span class="t2">${gmk(esc(d[2]))}</span> · ${esc(d[3])}</p><div class="row"><button class="primary" id="dnext">${D.i+1<D.L.length?"다음 문장":"결과 보기"}</button></div>`:`<div class="row"><button class="ghost" id="dclear">다시 놓기</button><button class="primary" id="dcheck" ${D.pick.length===D.ws.length?"":"disabled"}>확인</button></div>`}</div>`}
/* v1.2.0 RYU 2026-11-29: the quiz tab is one quiz (no 복습·오답 노트; 확인 문제 moved under 문장연습); 듣기연습 also has 받아쓰기 */
function renderQuiz(){
  if(S.qkind!=="auto"&&!(S.qkind==="dict"&&isLis()))S.qkind="auto";
  return `${isLis()?`<div class="row"><div class="seg" role="group" aria-label="퀴즈 종류"><button data-qkind="auto" aria-pressed="${S.qkind==="auto"}">4지선다 퀴즈</button><button data-qkind="dict" aria-pressed="${S.qkind==="dict"}">받아쓰기</button></div></div>`:""}
  ${S.qkind==="dict"?renderDict():renderAutoQuiz()}`;
}
/* v1.0.10 RYU: search ignores capitals (Halo, Сайн at the start of a sentence); languages in Latin letters (config wrap:false) also ignore accent marks (xin chao finds xin chào) */
const fold=s=>{s=String(s||"").toLowerCase();return LANG.wrap===false?s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").normalize("NFC").replace(/\u0111/g,"d"):s};/* NFC again: Korean syllables stay whole */
function renderSearch(){
  const q=fold(S.q.trim());const hits=[];
  for(const [id,b] of Object.entries(B))for(const w of b.w)if(fold(w[0]).includes(q)||w[2].replace(/\s/g,"").includes(q.replace(/\s/g,""))||w[3].includes(q))hits.push([id,w]);
  /* v2.98 RYU: 예문도 찾기 */const sh=[],sk=new Set(),qn=q.replace(/\s/g,"");if(q.length>=2||new RegExp("["+FLC+"]").test(q)){const ad=(id,lo,rd,ko)=>{if(sh.length>=100||sk.has(lo))return;if(fold(lo).includes(q)||(rd||"").replace(/\s/g,"").includes(qn)||(ko||"").includes(q)){sk.add(lo);sh.push([id,lo,rd,ko])}};for(const [id,b] of Object.entries(B)){if(b.info)continue;for(const w of b.w)for(const e of w[4]||[])ad(id,e[0],e[1],e[2]);for(const d of b.dl||[])ad(id,d[1],d[2],d[3])}}
  const subOf=id=>Object.values(SUBS).find(s=>s.b.includes(id));
  /* v1.155.0 RYU 2026-12-11 (chose B + 기타): results = one lit card per 묶음 (head: number pill + bundle title + 단어·문장 count + 이 묶음으로 ›);
     묶음 with only 1–2 hits go together in one 기타 card whose rows carry their own number pill + title (A style). Grey SEARCH band → one summary line. */
  document.documentElement.classList.add("sron");$("#band").innerHTML="";
  $("#controls").hidden=true;$("#app").dataset.g=S.part;
  if(!hits.length&&!sh.length){$("#view").innerHTML=`<p class="empty">찾는 단어나 문장이 없어요. 한국어 뜻이나 독음으로도 검색해 보세요.</p>`;return}
  const by=new Map(),put=(id,k,x)=>{if(!by.has(id))by.set(id,{id,w:[],s:[]});by.get(id)[k].push(x)};
  hits.slice(0,100).forEach(([id,w])=>put(id,"w",{t:w[0],rd:w[2],ko:w[3]}));sh.forEach(([id,lo,rd,ko])=>{if(subOf(id))put(id,"s",{t:lo,rd:rd||"",ko:ko||""})});
  const gs=[...by.values()],big=gs.filter(g=>g.w.length+g.s.length>2).sort((x,y)=>(y.w.length+y.s.length)-(x.w.length+x.s.length)),etc=gs.filter(g=>g.w.length+g.s.length<=2);
  const ttl=id=>(BLAB[id]||[])[0]||(B[id]&&B[id].t)||"",ll=`lang="${LANG.code}"`;
  /* v1.191.1 RYU 2026-12-16: show the number the bundle has now (bNo, after the v1.98.0 regroup), not its fixed id — 날씨 is 1-09-01, not 1-11-01 */const pill=id=>`<span class="srp"><span class="srn">${esc(bNo(id,true))}</span><span class="srt">${esc(ttl(id))}</span></span>`;
  const row=(id,x,sent,p)=>`<button type="button" class="srr${sent?" sent":""}" data-g="${subOf(id).part}" data-goto="${id}"><span class="srw"><span class="l" ${ll}>${esc(x.t)}</span><span class="sm"><span class="rd">${gmk(esc(x.rd))}</span>${x.ko?` · <span class="ko">${esc(x.ko)}</span>`:""}</span></span>${p?pill(id):""}</button>`;
  const SM=5;
  let h=`<p class="srsum"><b>“${esc(S.q.trim())}”</b> 찾은 결과 · 단어 ${hits.length}개 · 문장 ${sh.length>=100?"100개 이상":sh.length+"개"}<span> · 누르면 그 묶음으로 가요</span></p>`;
  for(const g of big){const sb=subOf(g.id),t=ttl(g.id);
    h+=`<div class="sxc srcard srg"><button type="button" class="sxh srgh" data-g="${sb.part}" data-goto="${g.id}">${pill(g.id)}${t&&t!==sb.name?`<span class="srsub">${esc(sb.name)}</span>`:""}<span class="srcnt">단어 ${g.w.length} · 문장 ${g.s.length}</span><span class="srgo">이 묶음으로 ›</span></button><div class="srl">${g.w.map(x=>row(g.id,x)).join("")}${g.s.slice(0,SM).map(x=>row(g.id,x,1)).join("")}${g.s.length>SM?`<button type="button" class="srmore" data-g="${sb.part}" data-goto="${g.id}">문장 ${g.s.length-SM}개 더 · 이 묶음에서 보기 ›</button>`:""}</div></div>`}
  if(etc.length){const ET={lo:"ອື່ນໆ",th:"อื่นๆ",km:"ផ្សេងៗ",en:"Others",es:"Otros",sw:"Mengineyo",rw:"Ibindi",id:"Lainnya",vi:"Khác",bn:"অন্যান্য",ne:"अन्य",mn:"Бусад",el:"Άλλα",zh:"其他",ja:"その他"}[LANG.code]||"";
    const rs=etc.sort((x,y)=>bNo(x.id,true).localeCompare(bNo(y.id,true),undefined,{numeric:true})).flatMap(g=>[...g.w.map(x=>row(g.id,x,0,1)),...g.s.map(x=>row(g.id,x,1,1))]);
    h+=`<div class="sxc srcard sretc"><div class="sxh">${ET?`<span class="mgl" ${ll}>${ET}</span>`:""}<span class="mgk">기타</span><span class="srcnt">${etc.length}묶음 · ${rs.length}개</span>${ET?`<span class="mgw" aria-hidden="true">${ET}</span>`:""}</div><div class="srl">${rs.slice(0,10).join("")}${rs.length>10?`<div class="srx" hidden>${rs.slice(10).join("")}</div><button type="button" class="srmore srall">${rs.length-10}개 더 보기 ▾</button>`:""}</div></div>`}
  $("#view").innerHTML=`<section class="srw0">${h}</section>`;
}
/* v1.152.0 (RYU 2026-12-11) 종합정리: every word of the 소분류 once, split 하/중/상 (thirds of a score: 50% how rarely the word appears in the pack's example sentences,
   30% its length in syllables (독음), 20% how late its bundle comes). Table: 번호 · 낱말(독음) · 뜻 · 관련 낱말 (lang.js RVREL, meaning only) · 핵심 문장 (shortest example with the word, meaning only, 🔊) · ★ 별표 (단어카드와 같은 기록). RYU: 별표 하나만, ★ = 아는 낱말, 스위치 = 아는 낱말 숨기기.
   Level pill + 아는 낱말 숨기기 sit in the controls row (where 문장·단어·퀴즈 are); phone rows fold to one line and open on tap. */
let RVST=store.get(LK+"rv",{lv:"하",hide:0}),RVK=store.get(LK+"rvk",{}),RVS=null;const RVC={},RVOPEN=new Set(),/* v1.176.0 (RYU 2026-12-14 "종합정리를 접어놓지 말고 다 펴놓고, 전체 펴기/접기 단추"): rows start open; RVALL = 모두 펴기/접기, RVOPEN = rows tapped the other way */RVF={all:1,tape:1},RVLV={"하":"쉬움","중":"보통","상":"어려움"};
/* v1.153.0 RYU 2026-12-11 "모든 소분류에 종합정리": related words made from the pack itself when RVREL (hand-made) has none —
   1) NREF/HREF ↔ ≈ ≠ for that sense, 2) 짝 문장 pairs (pr) of the same group: 반대말 groups ↔, 발음구별 ≠, other P3/P4 ≈, 3) same-bundle words in 발음구별 (≠) / 비슷한말 (≈),
   4) compounds: a pack word that starts/ends with this word and whose rest is pack words, or the words this one is built from (+). At most 3. */
let RVV=null,RVSUMF=null;/* v1.202.1: rvs ids = place in the whole word list (not in the shown list), so hiding / level never re-points a playing id */const rvK=x=>String(x||"").split(/[;,]/)[0].trim(),rvSy=x=>String(x||"").replace(/[^가-힣]/g,""),
  RVSTOP=new Set("다하기는을를이가의에요서고한적게지된되들것수어아해했"),rvCh=m=>new Set([...rvSy(String(m).replace(/\([^)]*\)/g,""))].filter(c=>!RVSTOP.has(c))),
  /* the sense of part p that shares a Hangul letter with the compound's meaning (null = no link → not shown) */
  rvLink=(cm,pm)=>{const C=rvCh(cm);for(const sn of String(pm||"").split(/[;,]/)){const t=sn.trim();if(t&&[...rvCh(t)].some(c=>C.has(c)))return t}return null};
function rvAuto(lo,w,s){if(!RVV){RVV=new Map();for(const id in B){const bb=B[id];if(bb.info||bb.rv)continue;for(const x of bb.w)if(x[0]&&!RVV.has(x[0]))RVV.set(x[0],[x[2]||"",rvK(x[3]),String(x[3]||"")])}}
  const o=[],add=(k,l,m)=>{if(o.length<3&&l&&l!==lo&&!o.some(e=>e[1]===l))o.push([k,l,m])};
  const tabs=[typeof HREF!=="undefined"?HREF:null,typeof NREF!=="undefined"?NREF:null];for(const T of tabs){if(!T)continue;const r=T[lo+"|"+w[3]]||T[lo];if(r&&(!r[3]||r[3].test(w[3])))add(r[0],r[1],r[2])}
  const pt=s.op||s.part,sym=pt==="P1"?"≠":/반대말/.test(s.name)?"↔":(pt==="P3"||pt==="P4")?"≈":null;
  if(sym){const bl=s.b.filter(x=>!B[x].info&&!B[x].rv);for(const id of bl)for(const pr of B[id].pr||[]){const i=pr.findIndex(e=>e&&e[0]===lo);if(i>=0)pr.forEach((e,j)=>{if(j!==i&&e)add(sym,e[0],rvK(e[2]))})}
    if(pt==="P1"||pt==="P3")for(const id of bl)if(B[id].w.some(x=>x[0]===lo))B[id].w.forEach(x=>{if(x[0]&&!x[0].includes(lo)&&!lo.includes(x[0]))add(sym,x[0],rvK(x[3]))})}
  /* compound = this word at the start or end, and the rest is one or two pack words (stops ຕາ→ຕາຍ, ຂາ→ຂາຍ) */
  const kw=x=>RVV.has(x)&&x.length>1,rest=x=>!!x&&(kw(x)||[...Array(x.length).keys()].slice(2).some(i=>kw(x.slice(0,i))&&kw(x.slice(i)))),
    holds=(c,p)=>c!==p&&((c.startsWith(p)&&rest(c.slice(p.length)))||(c.endsWith(p)&&rest(c.slice(0,c.length-p.length))));
  if(lo.length>1){const ws=[...RVV.keys()];
    /* meanings must share a Hangul letter (stops 아잔 선생님 → 쨘 접시); a part shows the sense that links */ws.filter(c=>holds(c,lo)&&rvLink(RVV.get(c)[2],w[3])).sort((a,c)=>a.length-c.length).slice(0,2).forEach(c=>add("+",c,RVV.get(c)[1]));
    ws.filter(c=>c.length>1&&holds(lo,c)).map(c=>[c,rvLink(w[3],RVV.get(c)[2])]).filter(x=>x[1]).sort((a,c)=>c[0].length-a[0].length).slice(0,2).forEach(x=>add("+",x[0],x[1]))}
  return o}
function rvRows(sid){if(RVC[sid])return RVC[sid];const s=SUBS[sid],seen=new Set(),rows=[];
  if(!RVS)RVS=Object.values(B).flatMap(b=>b.info?[]:b.w.flatMap(w=>(w[4]||[]).map(e=>e[0])));
  const bl=s.b.filter(x=>!B[x].info);bl.forEach((bid,bi)=>B[bid].w.forEach(w=>{const lo=w[0];if(!lo)return;if(seen.has(lo)){const o=rows.find(r=>r.lo===lo);if(o&&!o.bids.includes(bid))o.bids.push(bid);return}seen.add(lo);let f=0;for(const t of RVS)if(t.includes(lo))f++;
    const ex=(w[4]||[]).filter(e=>e[0].includes(lo)),k=(ex.length?ex:(w[4]||[])).slice().sort((a,c)=>a[0].length-c[0].length)[0]||["","",""];
    rows.push({lo,bid,bids:[bid],rd:w[2]||"",ko:String(w[3]||"").replace(/;\s*/g,", "),f,syl:(w[2]||"").replace(/[^가-힣]/g,"").length,pos:bi,s:k[0],srd:k[1],sk:k[2],ord:rows.length,rl:(typeof RVREL!=="undefined"&&RVREL[lo])||rvAuto(lo,w,s)})}));
  const pr=(k,inv)=>{const v=rows.map(r=>r[k]).sort((a,c)=>a-c);rows.forEach(r=>{const i=v.indexOf(r[k]),j=v.lastIndexOf(r[k]),p=v.length>1?((i+j)/2)/(v.length-1):0;r[k+"P"]=inv?1-p:p})};
  pr("f",1);pr("syl");pr("pos");rows.forEach(r=>r.sc=.5*r.fP+.3*r.sylP+.2*r.posP);rows.sort((a,c)=>a.sc-c.sc);const N=rows.length;rows.forEach((r,i)=>r.lv=i<N/3?"하":i<2*N/3?"중":"상");
  /* v1.214.0 (RYU 2026-12-18 "단어 순서는 묶음순서로 하되 비교나 관련되는 사항들은 서로 가까이"): words keep the order of the bundles (and of the words inside
     each bundle); a word is followed at once by the later words linked to it (관련 낱말 ↔ ≈ + ≠ either way, one built from the other, same Korean meaning),
     and those by their own links (2 steps), then the list goes on in bundle order. Levels (하·중·상) only filter this one list, so each level and 전체 keep the same order.
     (v1.198.0 had sorted each level by difficulty first.) */
  const at=new Map(rows.map(r=>[r.lo,r])),ln=new Map(rows.map(r=>[r,new Set()])),lk=(x,y)=>{if(x&&y&&x!==y){ln.get(x).add(y);ln.get(y).add(x)}};
  rows.forEach(r=>{for(const e of r.rl||[])lk(r,at.get(e[1]));const m=rvK(r.ko);for(const o of rows){if(o===r)continue;if((r.lo.length>1&&o.lo.length>r.lo.length&&o.lo.includes(r.lo))||(m&&rvK(o.ko)===m))lk(r,o)}});
  /* v1.220.0 (RYU 2026-12-21 "전체 낱말 나열 순위도 해당 낱말 그룹이나 비교되는 낱말끼리 중에서 기본이 되고 쉬운 낱말부터"): each linked cluster keeps its place
     (where its first word comes in bundle order), but inside the cluster the easiest word comes first (lowest difficulty score sc), and a word a compound is built from
     always comes before that compound (ນ້ຳ before ນ້ຳດື່ມ). Also: 관련 낱말 of each row = 형태소 (COMP parts) first, then related words easiest first (rvEase). */
  const out=[],done=new Set();let cl=[];const put=(r,d)=>{if(done.has(r))return;done.add(r);cl.push(r);if(d<2)[...ln.get(r)].filter(o=>!done.has(o)).sort((x,y)=>x.ord-y.ord).forEach(o=>put(o,d+1))};
  /* a word's parts = shorter words of the list inside it that are its 형태소 (COMP), its start, or share a Hangul letter in meaning (ສາມ in ສາມສິບ, ລະດູ in ລະດູຝົນ; not ທີ in ນາທີ) */
  const cps=new Map(rows.map(r=>[r,new Set(rvComp(r.lo).map(x=>x[0]))])),pts=new Map(rows.map(r=>[r,[]])),cmp=new Map(rows.map(r=>[r,[]]));
  rows.forEach(r=>rows.forEach(o=>{if(o!==r&&o.lo.length>1&&r.lo.length>o.lo.length&&r.lo.includes(o.lo)&&(cps.get(r).has(o.lo)||r.lo.startsWith(o.lo)||rvLink(r.ko,o.ko))){pts.get(r).push(o);cmp.get(o).push(r)}}));
  const bySc=(x,y)=>x.sc-y.sc||x.ord-y.ord,em=new Set(),emit=(r,inC)=>{if(em.has(r))return;em.add(r);pts.get(r).slice().sort(bySc).forEach(o=>emit(o,inC));out.push(r);cmp.get(r).filter(o=>inC.has(o)).sort(bySc).forEach(o=>emit(o,inC))};
  rows.slice().sort((x,y)=>x.ord-y.ord).forEach(r=>{if(done.has(r))return;cl=[];put(r,0);const inC=new Set(cl);cl.slice().sort(bySc).forEach(o=>emit(o,inC))});
  out.forEach(r=>{r.grp=ln.get(r).size>0;r.cp=rvComp(r.lo);if(r.rl&&r.rl.length){const ps=new Set(r.cp.map(x=>x[0]));r.rl=r.rl.filter(e=>!ps.has(e[1])).map((e,i)=>[e,rvEase(e[1]),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0])}});return RVC[sid]=out}
/* 형태소 parts from COMP ("A(뜻)+B(뜻)") → [[A,뜻],[B,뜻]]; [] when the word has none */
function rvComp(lo){if(typeof COMP!=="object"||!COMP||!COMP[lo])return [];const ps=String(COMP[lo]).split("+").map(x=>x.trim().match(/^(.+?)\((.*)\)$/));return ps.some(m=>!m)?[]:ps.map(m=>[m[1],m[2]])}
/* how basic/easy a related word is: how many example sentences of the pack hold it, short words a little ahead (higher = easier) */
const RVFQ=new Map();function rvEase(l){if(!l)return 0;if(RVFQ.has(l))return RVFQ.get(l);let f=0;for(const t of RVS||[])if(t.includes(l))f++;const v=Math.log(1+f)-.15*l.length;RVFQ.set(l,v);return v}
/* v1.215.0 (RYU 2026-12-18 "핵심 문장에 대한 설명들을 종이 테이프 하나 더"): the key sentence's word notes — exactly the ※ notes the same sentence shows in its lesson
   (notesOf + nmeanS with the sentence's Korean) — in a second paper-tape box under 관련 낱말. Cached on the row. */
function rvNotes(r){if(r.ns)return r.ns;return r.ns=r.s?notesOf(r.s,r.lo).map(t=>[t,nrd(t),nmeanS(t,r.s,r.sk)]):[]}
/* v1.236.0 (RYU 2026-12-24 "종합정리 뒤에 몇 개의 단어 중 몇 개가 별표 처리되었는지 숫자로"): [★ words, all words] of a group's 종합정리 — the same words and ★ rule as its table (rvRows), without building the table */
function rvCount(sid){const m=new Map();for(const b of SUBS[sid].b){if(!B[b]||B[b].info)continue;for(const w of B[b].w)if(w[0])m.set(w[0],m.get(w[0])||!!STAR[kk(b,w[0])])}let k=0;m.forEach(v=>{if(v)k++});return [k,m.size,!k?"r0":k<m.size?"r1":"r2"]/* r2 every word ★ = green, r1 some = orange, r0 none = purple (RYU) */}
function rvOff(){{const o=document.getElementById("rvsum");if(o)o.remove()}const c=document.getElementById("controls");if(!c)return;c.classList.remove("rvon");c.querySelectorAll(".rvseg,.rvctl").forEach(x=>x.remove())}
function renderReview(ib){const sid=ib.rv,rows=rvRows(sid),c=$("#controls"),lv=(RVST.lv in RVLV||RVST.lv==="전체")?RVST.lv:"하",nb=SUBS[sid].b.filter(x=>!B[x].info).length;
  ib.i=`이 분류 ${nb}묶음에서 배운 낱말 ${rows.length}개를 난이도별로 다시 봐요. 공부하다 알게 된 낱말에 ★ 하면 숨기고, 아직 모르는 낱말만 볼 수 있어요.`;const st=r=>r.bids.some(b=>STAR[kk(b,r.lo)]);
  c.hidden=false;renderBand();$("#bact").innerHTML=`<button class="speak all" data-playbundle="${curBun()}" hidden aria-label="화면의 문장 재생">묶음 재생</button><button class="speak all" data-playbundle="${curBun()}" data-chain="1" hidden aria-label="이 종합정리부터 다음 종합정리로 이어서">연속 재생</button>`;/* v1.152.4 RYU: dock ▶묶음 plays the shown sentences (bundleItems rv). v1.199.0 (RYU 2026-12-17): ▶▶연속 too — it goes on to the next 종합정리 (chainNext) */c.classList.add("rvon");{const kb=document.getElementById("kbinfo");if(kb)kb.style.setProperty("display","none","important")}
  const cnt=l=>l==="전체"?rows.length:rows.filter(r=>r.lv===l).length,kn=l=>rows.filter(r=>(l==="전체"||r.lv===l)&&st(r)).length,L4=["하","중","상","전체"];
  const sum=`<div class="rvsum">${L4.map(l=>{const n=cnt(l),k=kn(l);return `<div class="st"><span class="lb">${l}${l==="전체"?"":`<em> · ${RVLV[l]}</em>`}</span><b>${n}<small> 낱말</small></b><span class="kn"><em>아는 낱말 </em>★ ${k}</span><i style="--p:${n?Math.round(k/n*100):0}%"></i></div>`}).join("")}</div>`;
  {const o=document.getElementById("rvsum");if(o)o.remove();c.insertAdjacentHTML("beforebegin",sum.replace('<div class="rvsum">','<div class="rvsum" id="rvsum">'))}
  /* v1.202.1: the ★ counts are refreshed in place when a ★ changes (no table redraw) */RVSUMF=()=>{const o=document.getElementById("rvsum");if(!o)return;o.querySelectorAll(".st").forEach((d,i)=>{const l=L4[i],n=cnt(l),k=kn(l),x=d.querySelector(".kn"),b=d.querySelector("i");if(x)x.innerHTML=`<em>아는 낱말 </em>★ ${k}`;if(b)b.style.setProperty("--p",(n?Math.round(k/n*100):0)+"%")})};
  const sg=c.querySelector(".seg");if(sg)sg.insertAdjacentHTML("afterend",`<div class="seg rvseg" role="group" aria-label="난이도">${L4.map(l=>`<button type="button" data-rvlv="${l}" aria-pressed="${l===lv}"><span class="sl">${l}</span><span class="ll">${l==="전체"?"전체":l+" · "+RVLV[l]}</span></button>`).join("")}</div>`);
  c.insertAdjacentHTML("beforeend",`<button type="button" class="rvctl rvfold" data-rvtape="1">${RVF.tape?"설명 숨기기 ▴":"설명 보이기 ▾"}</button>`/* v1.215.1 (RYU 2026-12-18 "모두 접기 대신 설명 숨기기·보이기, 아래 종이띠만"): hides / shows only the two paper tapes (관련 낱말 + 문장 설명), every device; shown at first */);c.insertAdjacentHTML("beforeend",`<button type="button" class="rvctl" data-rvhide="1" aria-pressed="${!!RVST.hide}"><span class="sw" aria-hidden="true"></span>아는 낱말 숨기기</button>`);
  let list=lv==="전체"?rows:rows.filter(r=>r.lv===lv);if(RVST.hide)list=list.filter(r=>!st(r));
  const SP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"></path><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"></path></svg>';
  const hl=(t,w)=>esc(t).split(esc(w)).join("<mark>"+esc(w)+"</mark>"),ll=`lang="${LANG.code}"`;
  const row=(r,i)=>`<div class="rr${st(r)?" known":""} open" data-rvw="${esc(r.lo)}"><span class="no">${i+1}</span>
<span class="wd"><button type="button" class="w" ${ll} data-say="${esc(r.lo)}" data-rd="${esc(r.rd)}" aria-label="${esc(r.lo)} 듣기">${esc(r.lo)}</button><span class="rd">${fmk(r.lo,r.rd)}</span><span class="mm">${esc(r.ko)}</span></span>
<span class="m">${esc(r.ko)}</span><span class="rl">${r.cp.length?`<span class="ri rcp"><s>=</s>${r.cp.map(x=>`<span class="l" ${ll}>${esc(x[0])}</span><span class="k">${esc(x[1])}</span>`).join('<i class="pl">+</i>')}</span>`:""}${r.rl.map(x=>`<span class="ri"><s${x[0]==="↔"?' class="ar"':""}>${esc(x[0])}</s><span class="l" ${ll}>${esc(x[1])}</span><span class="k">${esc(x[2])}</span></span>`).join("")}</span>
${(ns=>ns.length?`<span class="rl rn" aria-label="문장 속 낱말">${ns.map(x=>`<span class="ri"><s class="nb"></s><span class="l" ${ll}>${esc(x[0])}</span>${x[1]?`<span class="k nr">${fmk(x[0],x[1])}</span>`:""}<span class="k">${esc(x[2])}</span></span>`).join("")}</span>`:"")(rvNotes(r))}
<span class="s rvs" id="rvs-${rows.indexOf(r)}"><button type="button" class="speak rvsp" data-say="${esc(r.s)}" data-rd="${esc(r.srd||"")}" aria-label="문장 듣기">${SP}</button><span class="sx"><span class="sl" ${ll}>${hl(r.s,r.lo)}</span>${r.srd?`<span class="srd">${fmk(r.s,r.srd)/* v1.207.1 RYU 2026-12-17: 종합정리 key-sentence 독음 gets the f mark too */}</span>`:""}<span class="sk">${esc(r.sk)}</span></span></span>
<span class="cv" aria-hidden="true">▾</span><span class="sr">${(on=>`<button type="button" class="star rvstar${on?" on":""}" data-star="${esc(r.bids.map(b=>kk(b,r.lo)).join("\n"))}" aria-pressed="${on}" aria-label="별표">${on?"★":"☆"}</button>`)(st(r))}</span></div>`;
  $("#view").innerHTML=`<section class="rvw${RVF.all?" rvall":""}${RVF.tape?"":" notape"}"><div class="rvhead"><div class="rr rh"><span class="no">번호</span><span>낱말</span><span class="hm">뜻</span><span>관련 낱말</span><span>핵심 문장</span><span class="sr">아는 낱말</span><span class="phh">낱말 · 뜻</span></div></div>
<div class="rvbody">${list.map(row).join("")||`<p class="rvnone">${RVST.hide?"이 난이도의 낱말은 모두 ★ 아는 낱말이에요.":"낱말이 없어요."}</p>`}
<div class="rvleg"><span><s>=</s>형태소(낱말 짜임)</span><span><s>↔</s>반대말</span><span><s>≈</s>비슷한 말</span><span><s>+</s>짝말·함께 쓰는 말</span><span><s>≠</s>헷갈리는 말</span><span><s class="nb"></s>핵심 문장 속 낱말 (본 묶음 설명과 같아요)</span><span>형태소 먼저, 관련 낱말은 쉬운 것부터</span><span>★ = 알게 된 낱말 (단어카드 별표와 같아요)</span></div></div></section>`+nextRow(curBun());
}
function render(){
  document.documentElement.classList.remove("sron");renderTop();if(APK)try{APK.warm(curBun())}catch(e){}showSel($("#groups"),'[aria-pressed="true"]');showSel($("#subs"),'[aria-selected="true"]');
  if(S.q.trim()){rvOff();renderSearch();return}/* v1.154.3 RYU: 종합정리 하·중·상·전체 cards (#rvsum, outside #view) stayed above search results */
  /* v2.63 라오스 탭: info page, no controls */if(typeof LAOINFO!=="undefined"&&!BLAB["9-01-01"])Object.assign(BLAB,LAOINFO.blab);if(typeof HELPINFO!=="undefined"&&!BLAB["10-01-01"])Object.assign(BLAB,HELPINFO.blab);rvOff();{const ib=B[curBun()];if(ib&&ib.rv){renderReview(ib);snapLater();return}if(ib&&ib.info){$("#controls").hidden=true;renderBand();{const ck=infoChk(curBun(),ib.info);/* the page's own "(2026년 11월 기준)" line gives way to the checked line */$("#view").innerHTML=`<article class="info">${ck?ib.info.replace(/<p class="asof">[\s\S]*?<\/p>/g,""):ib.info}${ck}</article>`+nextRow(curBun())}snapLater();return}}
  $("#controls").hidden=false;renderBand();
  /* RYU 2026-11-29: no key line on the quiz tab (its keys are for playback), like JeyCampus */{const kb=document.getElementById("kbinfo");if(kb)kb.style.display=S.mode==="quiz"?"none":""}
  NXSEEN=new Set();$("#view").innerHTML=(S.mode==="cards"?renderCards():S.mode==="dlg"?renderDlg():renderQuiz())+(S.mode!=="dlg"?nextRow(S.bun[S.sub]||(SUBS[S.sub]||{b:[]}).b[0]):"");if(S.mode==="cards")fitBig();else if(S.mode==="dlg"){fitNotes();placeTones()}
  if(P.active&&P.queue[P.i])mark(P.queue[P.i].id);
  snapLater();
}
/* v1.192.0 (code cleanup step 4): blocks further down add work after render(), renderBand() and renderTop() with these. Each call wraps
   the function as it is at that moment, so the added work runs in the order the blocks appear (an earlier render() call runs only what was
   added before it). Two blocks replace render() on purpose instead: 번역 (XO) and 학습안내 (GO) draw their own page; see those blocks.
   render() as it ends up: 학습안내 (GO) → [번역 (XO) or base + 기록/내 학습 + 도움말 꾸미기 + 주소(#id) + 독 이전 버튼] → 찾기 칸 맞춤 → 탭 + 내 학습 */
function afterRender(f){const p=render;render=function(){p();f()}}
afterRender(function(){if(P.lastB&&P.lastB!==curBun())P.last=P.lastB=null});/* v1.226.0: another bundle was opened → no "played last" block */
function afterBand(f){const p=renderBand;renderBand=function(){p();f()}}
function afterTop(f){const p=renderTop;renderTop=function(){p();f()}}
/* RYU 2026-11-30 (language change was slow): at the start the page under the intro is laid out only after the intro shows (index.html mainwait);
   what measures the page (menu row scroll, notes, tone marks, card words, arrows, sticky bar) then runs again (intro.js mainShow) */
window.PL_RELAYOUT=function(){try{showSelN=0;showSel($("#groups"),'[aria-pressed="true"]');showSel($("#subs"),'[aria-selected="true"]');if(S.mode==="cards")fitBig();else if(S.mode==="dlg"){fitNotes();placeTones()}}catch(e){}try{dispatchEvent(new Event("resize"))}catch(e){}};
/* v14.13 launch snapshot: keep the last clean screen so the next launch can show it at once, before the 3 MB of data loads (index.html restores it) */
let snapT=0;function snapSig(){return [S.part,S.sub,S.bun[S.sub]||"",S.mode,innerWidth].join("|")}
function snapLater(){clearTimeout(snapT);snapT=setTimeout(function(){try{
  if(P.active||S.q.trim()||S.mode==="quiz"||Object.keys(S.flipped||{}).length||document.documentElement.classList.contains("pre"))return;
  const a=$("#app"),sc=document.querySelector('script[src^="app.js"]');if(!a||!sc)return;
  a.querySelectorAll("select option").forEach(o=>o.toggleAttribute("selected",o.selected));
  localStorage.setItem(LK+"snap",JSON.stringify({v:sc.getAttribute("src"),sig:snapSig(),g:a.getAttribute("data-g"),c:a.className,x:["lhead","sheet","controls","band","view"].map(i=>{const e=document.getElementById(i);return [i,e.className,e.hidden]}),r:[...document.documentElement.classList].filter(k=>/^(cdd|dkon|wsl|wson|hband|hbw|hasside|tabz)$/.test(k)),rs:["--dkh","--dkp","--sidepw"].map(k=>[k,document.documentElement.style.getPropertyValue(k)]).filter(x=>x[1]),hs:(a.querySelector("header")||{getAttribute(){return ""}}).getAttribute("style")||"",hf:(a.querySelector("header .hflag")||{}).outerHTML||"",mi:document.getElementById("mine")?document.getElementById("mine").innerHTML:null,h:["stats","groups","subs","sinfo","band","controls","view"].map(i=>[i,document.getElementById(i).innerHTML])}))}catch(e){try{localStorage.removeItem(LK+"snap")}catch(e2){}}},500)}
/* v14.22: if the selected 대분류/소분류 chip is cut off or off-screen in its sideways-scrolling row, scroll the row just enough to show it (plus a peek of the neighbour) */
/* v1.135.2 (RYU 2026-12-10 "본문에 들어가면 선택된 주메뉴와 보조메뉴가 보여야 함", "보조메뉴 좌측 스크롤이 필요할 때가 있음"): the chosen tab/chip place is read from
   its on-screen rect (PC/iPad pages use CSS zoom, and offsetLeft counted from another parent), so the chosen chip is no longer left off-screen and the first chip is not cut on the left */
let showSelN=0;const selX=(c,e,pad)=>{const q=c.getBoundingClientRect(),a=e.getBoundingClientRect();if(!q.width||!a.width)return null;const z=q.width/(c.offsetWidth||q.width)||1,l=(a.left-q.left)/z+c.scrollLeft,r=(a.right-q.left)/z+c.scrollLeft,m=c.scrollWidth-c.clientWidth;
 if(e===c.firstElementChild||l-pad<=0)return c.scrollLeft>0?0:null;if(l-pad<c.scrollLeft)return Math.max(0,l-pad);if(r+pad>c.scrollLeft+c.clientWidth)return Math.min(m,r+pad-c.clientWidth);return null};
function showSel(c,sel){const e=c&&c.querySelector(sel);if(!e)return;const x=selX(c,e,48);if(x===null)return;if(showSelN++<2||!c.scrollTo)c.scrollLeft=x;else c.scrollTo({left:x,behavior:"smooth"})}
/* v1.180.0 RYU 2026-12-15 ("재생중에 이전/다음 묶음을 선택하면 같은 재생 조건으로 이전/다음 묶음의 첫 단어/문장이 재생되도록"): ← 이전 / 다음 → 묶음
   buttons, < > keys and the phone swipe keep the way of listening, like the voice commands 건너/돌아: one-line repeat → the new bundle's first
   line alone (반복 count); 묶음 → 묶음 from its first line; 연속 → 연속 from there. Only while sound is actually playing (not paused). */
function playMd(){return P.active&&!P.paused?(P.single||P.one?"one":P.chain?"chain":"bundle"):null}
function keepPlay(md){if(md)setTimeout(()=>{if(!P.active&&window.SW_VC&&SW_VC.first)SW_VC.first(md)},300)}
function goto(id){const s=Object.values(SUBS).find(s=>s.b.includes(id));S.part=s.part;S.sub=s.id;S.bun[s.id]=id;S.mode="dlg";S.q="";$("#q").value="";S.quiz=null;save();render();window.scrollTo({top:0})}

/* v2.71 RYU: keyboard during playback: Space = pause/resume, ←/→ = previous/next item, Esc = stop */
/* v1.202.0 RYU 2026-12-17: V key star target = the playing card / 종합정리 row, else the last one tapped (kept by key, because ★ in 종합정리 redraws the table) */
let STSEL=null;document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest(".cards .card,.rvw .rr:not(.rh)");if(c)STSEL=c.id?"#"+c.id:'.rvw .rr[data-rvw="'+CSS.escape(c.dataset.rvw||"")+'"]'},true);
function starHost(el){return el&&(el.closest(".cards .card")||el.closest(".rvw .rr:not(.rh)"))}
function starBtn(){let h=null;document.querySelectorAll(".playing").forEach(el=>{if(!h)h=starHost(el)});if(!h&&P.active&&P.queue){const it=P.queue[P.i];const el=it&&it.id&&document.getElementById(it.id);h=starHost(el)}if(!h&&STSEL){try{h=document.querySelector(STSEL)}catch(_){}}if(h&&!h.isConnected)h=null;if(h){STSEL=h.id?"#"+h.id:'.rvw .rr[data-rvw="'+CSS.escape(h.dataset.rvw||"")+'"]'}return h&&h.querySelector(".card-foot .star,.rvstar")}
/* the star that changed pops once, so the learner sees which one the key hit (after a 종합정리 redraw: the new button) */
function starFlash(){requestAnimationFrame(()=>{const b=starBtn();if(!b)return;b.classList.remove("vpop");void b.offsetWidth;b.classList.add("vpop");setTimeout(()=>b.classList.remove("vpop"),600)})}
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tn=t&&t.tagName;if(tn==="INPUT"||tn==="TEXTAREA"||tn==="SELECT"||(t&&t.isContentEditable))return;
  /* v2.72 RYU: , = 이전 묶음, . = 다음 묶음 (keeps the mode, works in every tab) */
  /* v1.216.0 (RYU 2026-12-18 "[] 로 하자"): [ ] = previous / next 종합정리, wraps; from any other bundle both go to its own group's 종합정리 first; e.code so it works with the Korean IME on. < > stay bundle steps. */
  if((e.code==="BracketLeft"||e.code==="BracketRight")&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!S.q.trim()){const A=PARTS.flatMap(p=>p.subs.flatMap(x=>x.b)),R=A.filter(x=>B[x]&&B[x].rv),k=A.indexOf(curBun());if(R.length&&k>=0){e.preventDefault();const nx=e.code==="BracketRight";let t=null;if(!B[curBun()].rv){/* RYU 2026-12-18: outside a 종합정리, [ or ] first goes to the 종합정리 of this bundle's own group */const sb=PARTS.flatMap(p=>p.subs).find(x=>x.b.includes(curBun()));t=sb&&sb.b.find(x=>B[x]&&B[x].rv)||null}if(!t)t=nx?R.find(x=>A.indexOf(x)>k):[...R].reverse().find(x=>A.indexOf(x)<k);if(!t)t=nx?R[0]:R[R.length-1];if(P.active)stopPlay();goto(t)}return}
  if((e.key===","||e.key==="."||e.key==="<"||e.key===">")&&!S.q.trim()){const L=PARTS.flatMap(p=>p.subs.flatMap(x=>x.b)),k=L.indexOf(curBun());if(k>=0){e.preventDefault();const pm=playMd();if(P.active)stopPlay();const md=S.mode;goto(L[(k+(e.key==="."||e.key===">"?1:-1)+L.length)%L.length]);if(md!=="dlg"&&!B[curBun()].info){S.mode=md;save();render()}keepPlay(pm)}return}
  /* v2.76 RYU: K (ㅏ) = Korean voice on/off, checkbox #koChk shows it */
  if(e.key==="k"||e.key==="K"||e.key==="ㅏ"){e.preventDefault();setSayKo(!SAYKO);return}
  /* v1.95.4 RYU: B (ㅠ) = 단어 띄우기 on/off (Lao/Thai/Khmer), like K */
  if((e.key==="b"||e.key==="B"||e.key==="ㅠ")&&document.getElementById("wsChk")&&!document.getElementById("wsLbl").hidden){e.preventDefault();document.getElementById("wsChk").click();return}
  /* H (ㅗ) = shortcut list (any key or click closes it); RYU 2026-12-08 v1.108.2: ? sits on the / key → both open 찾기·번역 */
  {const h=document.getElementById("kbhelp");if(h){h.remove();e.preventDefault();return}else if(e.key==="h"||e.key==="H"||e.key==="ㅗ"){e.preventDefault();const d=document.createElement("div");d.id="kbhelp";d.style.cssText="position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35)";d.innerHTML='<div style="background:var(--sheet,#fff);color:var(--ink,#222);border-radius:16px;padding:18px 22px;max-width:92vw;max-height:88vh;overflow:auto;font-size:15px;line-height:1.75;box-shadow:0 10px 40px rgba(0,0,0,.3)"><b style="font-size:17px">키보드 단축키</b><table style="border-collapse:collapse;margin-top:8px">'+[["Space","묶음 재생 시작 · 일시정지 · 재개"],["C","연속 재생"],["G","묶음 재생"],["Esc","정지"],["← →","이전 · 다음 문장"],["< >  (, .)","이전 · 다음 묶음"],["[  ]","이전 · 다음 종합정리"],["1 ~ 5, 0","반복 횟수 (0 = ∞)"],["-  =","배속 느리게 · 빠르게"],["S W Q","문장연습 · 단어카드 · 확인퀴즈"],["K","한국어 음성 켜기 · 끄기"],...(document.getElementById("wsLbl")&&!document.getElementById("wsLbl").hidden?[["B","단어 띄우기 켜기 · 끄기"]]:[]),["V","★ 별표 켜기 · 끄기 (재생 중이거나 고른 낱말·문장)"],["O","나의 학습 설정 (⚙) 열기 · 닫기"],["/  ?","찾기 · 번역"],["H","이 목록 열기 · 닫기"]].map(r=>'<tr><td style="padding:1px 16px 1px 0;white-space:nowrap"><b>'+r[0]+'</b></td><td>'+r[1]+'</td></tr>').join("")+'</table></div>';d.addEventListener("click",()=>d.remove());document.body.appendChild(d);return}}
  /* v1.202.0 RYU 2026-12-17: V (ㅍ) = ★ 별표 on/off for the word or sentence that is playing, or else the one last tapped (단어카드 card, 종합정리 row) */
  if(e.key==="v"||e.key==="V"||e.key==="ㅍ"||e.code==="KeyV"){const b=starBtn();if(b){e.preventDefault();b.click();starFlash()}return}
  /* v1.113.0 RYU 2026-12-08: O (ㅐ) = 나의 학습 설정 sheet (the dock ⚙), on every page and width; O again or Esc closes it (intro.js) */
  if((e.key==="o"||e.key==="O"||e.key==="ㅐ"||e.code==="KeyO")&&window.SW_SETS){e.preventDefault();window.SW_SETS.open();return}
  /* C = 연속 재생, G = 묶음 재생 (again = stop), 1-5 = 횟수, ↑/↓ = 배속 */
  {const k=e.key.toLowerCase(),ctl=document.getElementById("controls");if(ctl&&!ctl.hidden&&!S.q.trim()){
    if(k==="c"||k==="ㅊ"||k==="g"||k==="ㅎ"){const b=document.querySelector(k==="c"||k==="ㅊ"?'#bact [data-playbundle][data-chain]':'#bact [data-playbundle]:not([data-chain])');if(b){e.preventDefault();b.click()}return}
    if(/^[0-5]$/.test(e.key)){const r=document.getElementById("repSel");if(r){e.preventDefault();r.value=e.key;r.dispatchEvent(new Event("change",{bubbles:true}))}return}
    /* v2.74 RYU: speed = - and = (arrows up/down scroll the page again) */if(e.key==="-"||e.key==="_"||e.key==="="||e.key==="+"){const r=document.getElementById("rateSel");if(r){e.preventDefault();const j=Math.max(0,Math.min(r.options.length-1,r.selectedIndex+(e.key==="="||e.key==="+"?1:-1)));if(j!==r.selectedIndex){r.selectedIndex=j;r.dispatchEvent(new Event("change",{bubbles:true}))}}return}
    /* S W Q = 문장연습 단어카드 확인퀴즈 (RYU 2026-11-30 v1.5.2: E → Q in all apps) */{const m={s:"m-dlg","ㄴ":"m-dlg",w:"m-cards","ㅈ":"m-cards",q:"m-quiz","ㅂ":"m-quiz"}[k];if(m){const b=document.getElementById(m);if(b){e.preventDefault();if(P.active)stopPlay();b.click()}return}}
    /* Space while nothing plays = 묶음 재생 */if((e.key===" "||e.code==="Space")&&!P.active&&tn!=="BUTTON"&&tn!=="A"){const b=document.querySelector('#bact [data-playbundle]:not([data-chain])');if(b){e.preventDefault();b.click()}return}}}
  if(!P.active)return;
  if(e.key===" "||e.code==="Space"){e.preventDefault();if(P.hold!=null)releaseHold();else setPaused(!P.paused);showPlayer();return}
  if(e.key==="Escape"){e.preventDefault();stopPlay();return}
  /* v1.3.7 RYU (2026-11-30): Enter (this line without end) removed; the 반복 ∞ setting does it now */
  if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();/* v1.112.0 RYU 2026-12-08: a line tapped during 묶음/연속 (hold): ← → move the hold to the line before / after; 묶음/연속 stays alive */if(P.hold!=null){const q=P.queue,c=q[P.hold]||{},g=c.gi+(e.key==="ArrowRight"?1:-1);let j=q.findIndex(x=>x&&!x.rv&&!x.ko&&x.gi===g);/* v1.208.0 RYU 2026-12-17: → on the last line goes back to the first */if(j<0&&e.key==="ArrowRight")j=q.findIndex(x=>x&&!x.rv&&!x.ko);if(j>=0){holdAt(j);const el=q[j].id&&document.getElementById(q[j].id);if(el)ctrSoon(el)}return}/* v4.22 RYU: while one sentence repeats, ← → go to the sentence before / after and repeat that one */if(P.single){const q0=P.queue&&P.queue[0],cur=q0&&q0.id&&document.getElementById(q0.id);if(!cur)return;/* v1.63.0 RYU 2026-12-04: words (.entry-head) are steps too: word → its example sentences → next word; a word plays alone (not 단어 반복) */const hs=[...document.querySelectorAll(".line[id],.card[id],.entry-head[id],.rvw .rvs[id]")].filter(x=>(x.classList.contains("rvs")?x.closest(".rr").offsetParent:x.offsetParent)!==null&&x.querySelector("[data-say]")),i=hs.indexOf(cur),nx=hs[i+(e.key==="ArrowRight"?1:-1)]||(e.key==="ArrowRight"?hs[0]:null);/* v1.208.0 RYU 2026-12-17: → on the last word / sentence goes back to the first */if(i>=0&&nx){if(nx.classList.contains("entry-head")){const b=nx.querySelector("[data-say]");play([{text:b.dataset.say,rd:b.dataset.rd,id:nx.id,head:1}],true)}else nx.querySelector("[data-say]").click()}return}const tok=P.token;try{aud().pause()}catch(_){}P.k=0;P.rel=0;{const q=P.queue,c=q[Math.min(P.i,q.length-1)]||{},R=e.key==="ArrowRight";let j=-1;if(c.gi!=null&&!c.rv){const g=c.gi+(R?1:-1);j=q.findIndex(x=>x&&!x.rv&&x.gi===g);if(j<0&&R){j=q.findIndex((x,ix)=>ix>P.i&&x&&x.gi!==c.gi);if(j<0)j=q.length}if(j<0&&!R)j=q.findIndex(x=>x&&x.gi===c.gi)}if(j<0)j=R?P.i+1:Math.max(0,P.i-1);P.i=j}if(P.paused)setPaused(false);P.ctr=1;nextPlay(tok)}});
document.addEventListener("click",e=>{
  /* v1.152.0 종합정리: level pill, 아는 낱말 숨기기, ★ (= 단어카드 별표, same STAR key), sentence tap = its 🔊 (repeat count), phone row fold */
  {const sx=e.target.closest(".rvw .rvstar");if(sx){const ks=sx.dataset.star.split("\n"),on=ks.some(k=>STAR[k]);ks.forEach(k=>{if(on)delete STAR[k];else STAR[k]=1});store.set(LK+"star",STAR);
    /* v1.202.1 RYU 2026-12-17: ★ during 묶음/연속 redrew the table → playing background lost, and with 아는 낱말 숨기기 the row vanished and the row ids shifted (playing line ≠ shaded line).
       Now ★ changes the button, the row and the counts in place, never a redraw: RYU "곧바로 사라지지 않도록" → with 숨기기 a ★ row stays (faded) until the next redraw (level, 숨기기 switch, coming back). */
    sx.classList.toggle("on",!on);sx.textContent=on?"☆":"★";sx.setAttribute("aria-pressed",String(!on));{const rr=sx.closest(".rr");if(rr)rr.classList.toggle("known",!on)}
    if(typeof RVSUMF==="function")RVSUMF();return}}
  {const t=e.target.closest("[data-rvlv],[data-rvhide],[data-rvk],[data-rvall],[data-rvtape]");if(t){if(t.dataset.rvtape){RVF.tape=RVF.tape?0:1;const sw=document.querySelector(".rvw");if(sw)sw.classList.toggle("notape",!RVF.tape);t.textContent=RVF.tape?"설명 숨기기 ▴":"설명 보이기 ▾";return}if(t.dataset.rvall){RVF.all=RVF.all?0:1;RVOPEN.clear();render();return}if(P.active)stopPlay();if(t.dataset.rvlv){RVST.lv=t.dataset.rvlv;store.set(LK+"rv",RVST)}else if(t.dataset.rvhide){RVST.hide=RVST.hide?0:1;store.set(LK+"rv",RVST)}else{const w=t.dataset.rvk;if(RVK[w])delete RVK[w];else RVK[w]=1;store.set(LK+"rvk",RVK)}render();return}
   if(!e.target.closest("button,a")){const rs=e.target.closest(".rvw .rvs");if(rs){const b=rs.querySelector("[data-say]");if(b)b.click();return}}}
  {const hx=e.target.closest(".dlg.h-lo .line .t1,.dlg.h-rd .line .t2,.dlg.h-ko .line .ko");if(hx){hx.classList.toggle("show");return}}
  /* v1.104.1 RYU: a 확인 문제 row is one block — a click anywhere on it shows/hides its answer */{const qa=!e.target.closest("button,a")&&e.target.closest(".bundle>.qzb>.qa");if(qa){const b=qa.querySelector("[data-reveal]");if(b){b.click();return}}}
  if(document.documentElement.classList.contains("audwait")&&e.target.closest(".speak,.line,.card .face,[data-playbundle],[data-sayall],[data-playsec]")){e.preventDefault();return}
  if(!e.target.closest("button,input,label,a,select")){const eh=e.target.closest(".entry-head");const ab=eh&&eh.querySelector("[data-sayall]");if(ab){tapHead(eh,ab);return}const ln=e.target.closest(".line");const sb=ln&&ln.querySelector("[data-say]");if(sb){sb.click();return}}
  const t=e.target.closest("button");if(!t)return;
  /* v2.51 RYU: tapping a playing 반복/재생 button again stops it */
  if(t.matches(".speak.all")&&P.active&&P._bk&&btnKey(t)===P._bk){stopPlay();P._bk=null;syncBtn();return}
  if(t.matches(".speak.all"))P._bk=btnKey(t);else if(t.dataset.say!==undefined)P._bk=null;
  {const d=t.dataset;if((d.part||d.sub||d.goto||d.mode)&&P.active)stopPlay()}
  if(t.dataset.sayall){const en=t.closest(".entry");{const hid=en.querySelector(".entry-head").id,q0=P.queue&&P.queue[0];if(P.active&&!P.single&&q0&&q0.head&&q0.id===hid){stopPlay();return}}play([{text:t.dataset.say,rd:t.dataset.rd,id:en.querySelector(".entry-head").id,head:1},...[...en.querySelectorAll(".line")].map(sayItem)],true,2);/* v1.52.1 RYU 2026-12-04: 단어 반복 follows the playing word/sentence too (placeEl), so later examples no longer play off screen */return}
  if(t.dataset.playsec){const sec=t.closest(".pairs,.dlg");if(sec.classList.contains("pairs")){const its=[...sec.querySelectorAll(".pair")].map(pe=>{const pr=[...pe.querySelectorAll(".line")].map(sayItem).filter(Boolean);return pr.length?{pair:pr,id:pr[0].id}:null}).filter(Boolean);play(its,true,1);return}play([...sec.querySelectorAll(".line")].map(sayItem).filter(Boolean),true,1);return}
  if(t.dataset.playbundle){const rb=B[t.dataset.playbundle],its=bundleItems(t.dataset.playbundle),from=hereIdx(its);/* v1.176.1 RYU 2026-12-14: 종합정리 묶음 재생 opens every row first (in place, no re-render) */if(rb&&rb.rv&&(!RVF.all||RVOPEN.size)){RVF.all=1;RVOPEN.clear();const sw=document.querySelector(".rvw");if(sw)sw.classList.add("rvall");document.querySelectorAll(".rvw .rr:not(.rh)").forEach(r=>{r.classList.add("open");r.classList.remove("shut")});const fb=document.querySelector("[data-rvall]");if(fb)fb.textContent="모두 접기 ▴"}play(its,true,2,!!t.dataset.chain,from);return}
  if(t.dataset.say!==undefined){/* v1.201.0 RYU: 종합정리 key sentences (.rvs) act like lesson lines: id kept, held during 묶음/연속, ← → step */const ln=t.closest(".line,.rvs");const sid=ln?ln.id:((t.closest(".card")||{}).id||null);if(P.active&&P.single){const q0=P.queue[0];if(q0&&q0.text===t.dataset.say&&(q0.id||null)===sid){stopPlay();return}}if(P.active&&!P.single){const host=ln||t.closest(".card,.entry-head");const hid=host&&host.id;const idx=hid?P.queue.findIndex(x=>x.id===hid&&!x.ko):-1;if(idx>=0){if(P.hold===idx){/* v1.112.0 RYU 2026-12-08: tapping the held line again lets 묶음/연속 go on from the next line */releaseHold();return}holdAt(idx);if(host)ctrSoon(host);return}}play([{text:t.dataset.say,rd:t.dataset.rd,id:sid,m:isM(ln&&ln.id)}]);if(P.active&&t.classList.contains("speak")){t.classList.add("hold");try{t.blur()}catch(e){}}{/* v1.45.1 RYU: a tapped word card that is cut off comes into view too */const hc=ln||t.closest(".card");if(hc)ctrSoon(hc)}return}
  if(t.id==="pstop"){stopPlay();return}
  if(t.id==="ppause"){if(P.hold!=null)releaseHold();else setPaused(!P.paused);return}
  if(t.dataset.part){const p=PARTS.find(p=>p.id===t.dataset.part);S.part=p.id;{const ls=S.lastSub[p.id];S.sub=(ls&&p.subs.some(x=>x.id===ls))?ls:p.subs[0].id};S.q="";$("#q").value="";S.quiz=null;S.flipped={};save();render();return}
  if(t.dataset.sub){S.sub=t.dataset.sub;S.quiz=null;S.flipped={};save();render();return}
  if(t.dataset.next){const pm=playMd();if(P.active)stopPlay();{/* v2.55 RYU: keep 단어카드/퀴즈 mode */const md=S.mode;goto(t.dataset.next);if(md!=="dlg"){S.mode=md;save();render()}}keepPlay(pm);try{const sh=document.getElementById("sheet");if(sh)sh.scrollIntoView({block:"start"})}catch(_){}return}
  if(t.dataset.goto){goto(t.dataset.goto);return}
  if(t.dataset.mode){S.mode=t.dataset.mode;S.quiz=null;save();render();return}
  if(t.dataset.qkind){S.qkind=t.dataset.qkind;if(P.active)stopPlay();render();return}
  /* v3.01 RYU: 듣기 본문 가리기 */if(t.dataset.lh){S.lh=S.lh||{};S.lh[t.dataset.lh]=!S.lh[t.dataset.lh];render();return}
  /* v3.01 RYU: 받아쓰기 */if(S.dict){const D=S.dict;
    if(t.dataset.dw!==undefined){D.pick.push(+t.dataset.dw);render();return}
    if(t.dataset.dback!==undefined){D.pick=D.pick.filter(j=>j!==+t.dataset.dback);render();return}
    if(t.id==="dclear"){D.pick=[];render();return}
    if(t.id==="dcheck"){D.done=true;D.ok=D.pick.map(j=>D.ws[j]).join("")===D.ws.join("");if(D.ok)D.score++;render();const b=document.querySelector(".dsol");if(b&&!P.active){const sp=document.querySelector(".quiz.dict .speak");if(sp)sp.click()}return}
    if(t.id==="dnext"){if(P.active)stopPlay();D.i++;dictSetup();render();return}
    if(t.id==="dreset"){S.dict=null;render();return}}
  if(t.dataset.reveal){S.reveal[t.dataset.reveal]=!S.reveal[t.dataset.reveal];render();return}
  /* v4.34 RYU: tapping a word card plays it like JeyCampus (Lao → Korean meaning with the card turning → Lao, again until tapped again); during bundle play it repeats that card */if(t.dataset.flip!==undefined&&hasTTS){const sb=t.closest(".card")&&t.closest(".card").querySelector(".card-foot [data-say]");if(sb){sb.click();return}}
  if(t.dataset.flip!==undefined){const k=t.dataset.flip;S.flipped[k]=!S.flipped[k];render();document.querySelector(`[data-flip="${CSS.escape(k)}"]`)?.focus();return}
  if(t.dataset.opt!==undefined&&S.quiz){const Q=S.quiz;if(Q.picked!==null)return;Q.picked=+t.dataset.opt;const q=Q.qs[Q.i];if(q.opts[Q.picked]===q.answer){Q.score++;if(Q.rev&&q.key)Q.rm=true}render();return}
  /* v3.02 RYU: 별표 */  if(t.dataset.star){const k=t.dataset.star;if(STAR[k])delete STAR[k];else STAR[k]=1;store.set(LK+"star",STAR);t.classList.toggle("on",!!STAR[k]);t.textContent=STAR[k]?"★":"☆";t.setAttribute("aria-pressed",!!STAR[k]);return}
  /* v1.1.0 (RYU 2026-11-29, as JeyCampus v1.36): after a right answer in the review the learner chooses to take the word off the list or keep it; preselected = remove a wrong word, keep a ☆ word (as before); applied on Next */
  if(t.dataset.rvrm!==undefined&&S.quiz){S.quiz.rm=t.dataset.rvrm==="1";render();return}
  if(t.id==="next"){/* v2.92 RYU: stop the sound when the question changes */if(P.active)stopPlay();{const Q=S.quiz,q=Q.qs[Q.i];if(Q.rev&&q&&q.key&&Q.picked!==null&&q.opts[Q.picked]===q.answer&&Q.rm){delete WRONG[q.key];STAR[q.key]=1;store.set(LK+"wrong",WRONG);store.set(LK+"star",STAR)}S.quiz.rm=false}S.quiz.i++;S.quiz.picked=null;render();return}
  if(t.id==="retry"){if(P.active)stopPlay();S.quiz=null;render();return}
});
document.addEventListener("change",e=>{
  const c=e.target;
  if(c.id==="bsel"){if(P.active)stopPlay();S.bun[S.sub]=c.value;S.quiz=null;S.flipped={};save();render();return}
});
$("#q").addEventListener("input",e=>{/* v1.193.5 RYU 2026-12-16: a Korean IME commits the last syllable when the mouse goes down elsewhere — same text, so no new drawing under the pointer */if(e.target.value===S.q&&document.documentElement.classList.contains("sron"))return;if(P.active)stopPlay();S.q=e.target.value;render()});
document.documentElement.classList.remove("pre");/* v14.13: shell stays hidden until this first render */
render();
(function(){var b=document.getElementById("boot");if(!b)return;/* RYU 2026-12-01: the language-change wait screen stays until the intro is up (intro.js fades it out) */if(b.classList.contains("sww")){setTimeout(function(){b.remove()},4000);return}b.remove()})();

;
/* v1.28.0 (RYU 2026-12-02, = JeyCampus v1.55.0): one short note at the top of the screen: a new version is ready (tap to reload),
   no internet, or a sound could not be downloaded. window.swNote(kind, text, button, action, ms) is used by langs.js and intro.js too */
const swNote=(()=>{let el=null,tm=0;
  const f=(kind,msg,btn,act,ms)=>{
    if(!el){el=document.createElement("div");el.id="swnote";el.setAttribute("role","status");el.setAttribute("aria-live","polite");el.hidden=true;document.body.appendChild(el)}
    if(f.kind==="update"&&kind!=="update"&&!el.hidden)return;   // the update note stays until it is used or closed
    clearTimeout(tm);f.kind=kind;el.textContent="";
    const t=document.createElement("span");t.className="t";t.textContent=msg;el.appendChild(t);
    if(btn){const b=document.createElement("button");b.type="button";b.className="go";b.textContent=btn;b.onclick=act;el.appendChild(b)}
    const x=document.createElement("button");x.type="button";x.className="x";x.setAttribute("aria-label","닫기");x.textContent="✕";x.onclick=()=>{el.hidden=true};el.appendChild(x);
    el.hidden=false;if(ms)tm=setTimeout(()=>{el.hidden=true},ms)};
  f.hide=kind=>{if(el&&f.kind===kind)el.hidden=true};
  return f})();
window.swNote=swNote;
addEventListener("offline",()=>swNote("off","인터넷이 끊겼어요. 전에 열어 본 묶음과 저장한 음성은 그대로 쓸 수 있어요.",null,null,7000));
addEventListener("online",()=>swNote.hide("off"));
let sndTold=false;const SNDBAD=new Set();
/* "다시 시도" lets the lines that failed try their recording again (they had fallen back to the device voice) */
function sndNote(){if(sndTold)return;sndTold=true;swNote("snd","음성을 받지 못했어요. 인터넷 연결을 확인해 주세요.","다시 시도",()=>{sndTold=false;swNote.hide("snd");SNDBAD.forEach(i=>delete i.noAud);SNDBAD.clear()},8000)}
/* v1.29.1 (RYU 2026-12-02): the "새 버전 · 다시 열기" note is OFF while the app is still being changed every day; set true again when development is done */
const UPDATE_NOTE=false;
if("serviceWorker" in navigator){const SW=navigator.serviceWorker,had=!!SW.controller;let told=false;
  SW.register("sw.js").then(reg=>{
    /* an app kept open on the home screen is not reloaded for days: look for a new version when it comes back to the front (at most every 30 min) */
    let last=Date.now();
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&Date.now()-last>30*60e3){last=Date.now();reg.update().catch(()=>{})}})}).catch(()=>{});
  /* the new sw.js takes over by itself (skipWaiting); on the very first visit there was no old one, so nothing to say */
  SW.addEventListener("controllerchange",()=>{if(!UPDATE_NOTE||!had||told)return;told=true;swNote("update","SpeakWorld 새 버전이 나왔어요.","다시 열기",()=>location.reload())})}
(function(){const n=document.getElementById("voiceNote");if(!n||!window.AUDIO_INDEX)return;
const ks=Object.keys(window.AUDIO_INDEX);const p=document.createElement("p");p.className="dlp";p.innerHTML='<a href="#" class="dla">↓ 음성 mp3 내려받기 (오프라인용)</a><span class="dls"></span>';const a=p.firstChild,b=p.lastChild;n.after(p);
/* clips are kept in IndexedDB (see sw.js) */
let _db;const ADB=()=>_db||(_db=new Promise((res,rej)=>{const r=indexedDB.open(ADBN,1);r.onupgradeneeded=()=>r.result.createObjectStore("c");r.onsuccess=()=>res(r.result);r.onerror=()=>{_db=null;rej(r.error)}}));
const aput=(k,v)=>ADB().then(db=>new Promise(res=>{const tx=db.transaction("c","readwrite");tx.objectStore("c").put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)})).catch(()=>false);
const akeys=()=>ADB().then(db=>new Promise(res=>{const q=db.transaction("c").objectStore("c").getAllKeys();q.onsuccess=()=>res(new Set(q.result));q.onerror=()=>res(new Set())})).catch(()=>new Set());
let busy=false;
/* v3.44: on Cloudflare the button keeps every bundle pack in IndexedDB (about 260 MB) */
if(APK){const mk=()=>{try{const v=localStorage.getItem(LK+"audio-packs");b.textContent=v===APK.sig()?"(완료)":v?"(새 음성 있음, 다시 누르기)":""}catch(e){}};mk();
  a.onclick=async e=>{e.preventDefault();if(busy||!window.indexedDB)return;busy=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    let bad=0;try{bad=await APK.saveAll((d,n)=>{b.textContent=Math.floor(d/n*100)+"% ("+d+" / "+n+")"})}catch(e){bad=1}
    if(bad)b.textContent="("+bad+"개 남음, 다시 누르기)";else{try{localStorage.setItem(LK+"audio-packs",APK.sig())}catch(e){}mk()}busy=false};return}
a.onclick=async e=>{e.preventDefault();if(busy||!window.indexedDB)return;busy=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 const have=await akeys();const ik=k=>{const v=window.AUDIO_INDEX[k];return v>1?k+"@"+v:k};const q=ks.filter(k=>!have.has(ik(k)));let done=ks.length-q.length;const sw=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
 async function w(){while(q.length){const k=q.shift();try{const r=await fetch(aurl(k));if(r.ok){const buf=await r.arrayBuffer();if(!sw)await aput(ik(k),buf)}}catch(e){}done++;if(done%20==0||done==ks.length)b.textContent=done+" / "+ks.length}}
 b.textContent=done+" / "+ks.length;await Promise.all([w(),w(),w(),w(),w(),w()]);
 const h2=await akeys(),left=ks.filter(k=>!h2.has(ik(k))).length;b.textContent=left>0?(ks.length-left)+" / "+ks.length+" ("+left+"개 남음, 다시 누르기)":"(완료)";busy=false;try{localStorage.setItem(LK+"audio-saved3","1")}catch(e){}};
try{if(localStorage.getItem(LK+"audio-saved3"))b.textContent="(완료)"}catch(e){}
})();

;/* custom dropdown list for touch devices: list text = same size as the select, list as wide as needed */
(function(){/* RYU v12.71: also on PC so the bundle list is compact everywhere */
document.documentElement.classList.add("cdd");
var DIH=44,DN=5,PCF=matchMedia("(hover:hover) and (pointer:fine)");
var st=document.createElement("style");st.textContent='html.cdd select.bsel{pointer-events:none}'+
'.ddbg{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.18)}'+
'.ddl{position:fixed;z-index:61;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--sheet,var(--bg));color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:6px 0}'+
'.ddl button{display:flex;gap:.5em;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:.6em 1em;white-space:nowrap;cursor:pointer}'+
'.ddl button.ctr{justify-content:center;text-align:center;align-items:baseline;gap:0}.ddl .dlo{color:var(--muted);font-size:.82em;margin-left:.35em;font-weight:400}.ddl button.ctr[aria-selected=true] .dlo{color:inherit;opacity:.8}'+
/* v2.85 RYU: 횟수·배속 lists tighter */'.ddl button:not(.ctr){padding:.22em 1em;line-height:1.25}'+
'.ddl.dial{padding:0;overflow:hidden;border-radius:18px;perspective:420px}'+
'.dial .dsc{height:100%;overflow-y:scroll;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none;padding:'+(DIH*2)+'px 0;box-sizing:border-box;outline:0;-webkit-mask-image:linear-gradient(transparent,#000 28%,#000 72%,transparent);mask-image:linear-gradient(transparent,#000 28%,#000 72%,transparent)}.dial .dsc::-webkit-scrollbar{display:none}'+
'.dial .dit{height:'+DIH+'px;line-height:'+DIH+'px;text-align:center;scroll-snap-align:center;font-size:21px;font-weight:600;font-variant-numeric:tabular-nums;cursor:pointer;user-select:none;-webkit-user-select:none}'+
'.dial .dit[aria-selected=true]{color:var(--accent)}'+
'.dial .dwin{position:absolute;left:8px;right:8px;top:50%;height:'+DIH+'px;transform:translateY(-50%);border-radius:12px;background:var(--accent-soft,rgba(0,0,0,.06));border:1.5px solid var(--accent);box-sizing:border-box;pointer-events:none}'+
'.ddl button .ck{width:1em;flex:0 0 1em;color:var(--accent)}.ddl button[aria-selected=true]{background:var(--accent-soft,rgba(0,0,0,.06));font-weight:600}.ddl button.ctr{padding:.3em 1em;font-size:.86em;line-height:1.35}';
document.head.appendChild(st);
function close(){document.querySelectorAll(".ddopen").forEach(function(x){x.classList.remove("ddopen")});var a=document.querySelectorAll(".ddbg,.ddl,.ddtab");for(var i=0;i<a.length;i++)a[i].parentNode.removeChild(a[i])}
/* v0.10.2 RYU: 반복·배속 on phone/pad = a dial you roll up and down (PC keeps the list) */
function dial(sel,r0,cs,k){var r={left:r0.left/k,top:r0.top/k,bottom:r0.bottom/k,width:r0.width/k},os=sel.options,n=os.length,ix=Math.max(0,sel.selectedIndex);
  sel.classList.add("ddopen");var bg=document.createElement("div");bg.className="ddbg";bg.onclick=close;
  var l=document.createElement("div");l.className="ddl dial";l.style.fontFamily=cs.fontFamily;
  var lab=sel.getAttribute("aria-label")||"";l.innerHTML='<div class="dwin" aria-hidden="true"></div>';
  var sc=document.createElement("div");sc.className="dsc";sc.setAttribute("role","listbox");sc.setAttribute("aria-label",lab);sc.tabIndex=0;
  var its=[];Array.prototype.forEach.call(os,function(o,i){var b=document.createElement("div");b.className="dit";b.setAttribute("role","option");b.textContent=o.textContent.replace(/^x /,"×");
    b.onclick=function(){if(Math.round(sc.scrollTop/DIH)===i){close();return}sc.scrollTo({top:i*DIH,behavior:"smooth"})};its.push(b);sc.appendChild(b)});
  l.appendChild(sc);document.body.appendChild(bg);document.body.appendChild(l);
  var vw=document.documentElement.clientWidth/k,vh=innerHeight/k,m=8,H=DIH*DN,w=Math.max(r.width,104);
  l.style.width=w+"px";l.style.height=H+"px";l.style.left=Math.min(Math.max(m,r.left+r.width/2-w/2),vw-m-w)+"px";
  var top=Math.min(Math.max(m,(r.top+r.bottom)/2-H/2),vh-m-H);l.style.top=top+"px";
  function paint(){var c=sc.scrollTop/DIH;for(var i=0;i<n;i++){var d=Math.min(2.5,Math.abs(i-c)),b=its[i];b.style.opacity=String(1-d*.32);b.style.transform="scale("+(1-d*.1)+") rotateX("+((i-c)*-18)+"deg)";b.setAttribute("aria-selected",Math.round(c)===i?"true":"false")}}
  var tm=0,last=ix;function settle(){var i=Math.max(0,Math.min(n-1,Math.round(sc.scrollTop/DIH)));if(i===last)return;last=i;
    var cur=(sel.id&&document.getElementById(sel.id))||sel;cur.value=os[i].value;cur.dispatchEvent(new Event("change",{bubbles:true}))}
  sc.addEventListener("scroll",function(){paint();clearTimeout(tm);tm=setTimeout(settle,110)},{passive:true});
  sc.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();e.stopPropagation();var i=Math.round(sc.scrollTop/DIH)+(e.key==="ArrowDown"?1:-1);sc.scrollTo({top:Math.max(0,Math.min(n-1,i))*DIH,behavior:"smooth"})}else if(e.key==="Enter"||e.key==="Escape"){e.preventDefault();e.stopPropagation();close()}});
  sc.scrollTop=ix*DIH;paint();try{sc.focus({preventScroll:true})}catch(e){}
  var t0=top,y0=r0.top;l._follow=function(){if(!l.parentNode)return;var el=(sel.id&&document.getElementById(sel.id))||sel,nr=el.getBoundingClientRect();if(!nr.height||nr.bottom<0||nr.top>innerHeight){close();return}l.style.top=(t0+(nr.top-y0)/k)+"px"}}
function open(sel){close();if(sel.classList.contains("osel")&&!PCF.matches){var q=sel.getBoundingClientRect(),qs=getComputedStyle(sel);dial(sel,q,qs,(sel.offsetWidth&&q.width/sel.offsetWidth)||1);return}var r0=sel.getBoundingClientRect(),cs=getComputedStyle(sel),k=(sel.offsetWidth&&r0.width/sel.offsetWidth)||1,r={left:r0.left/k,top:r0.top/k,bottom:r0.bottom/k,width:r0.width/k};/* PC zoom: rect is in screen px, styles in css px */
  var rb=sel.id==="bsel"&&sel.closest(".brow.bh");
  var bg=document.createElement("div");bg.className="ddbg";bg.onclick=close;
  var l=document.createElement("div");l.className="ddl"+(rb?" ddr":"");l.setAttribute("role","listbox");l.style.fontSize=cs.fontSize;l.style.fontFamily=cs.fontFamily;
  Array.prototype.forEach.call(sel.options,function(o){var b=document.createElement("button");b.type="button";b.setAttribute("role","option");b.setAttribute("aria-selected",o.selected?"true":"false");
    if(o.dataset.ko!==undefined&&rb){/* v1.11.5 RYU: list under 「다른 묶음」 = left-aligned rows, number pill + title + local word */var nm1=/-(\d{2})$/.exec(o.value);b.innerHTML='<span class="dno"></span><span class="dtt"><span class="dko"></span></span>';b.querySelector(".dno").textContent=o.dataset.no||(nm1?nm1[1]:o.value);b.querySelector(".dko").textContent=o.dataset.ko;if(o.dataset.lo){var sm1=document.createElement("small");sm1.className="dlo";sm1.textContent=o.dataset.lo;b.querySelector(".dtt").appendChild(sm1)}}
    else if(o.dataset.ko!==undefined){b.className="ctr";var nm=/^\d-\d{2}-(\d{2})$/.exec(o.value);b.appendChild(document.createTextNode((o.dataset.no?"["+o.dataset.no+"] ":nm?"["+nm[1]+"] ":"")+o.dataset.ko));if(o.dataset.lo){var sm=document.createElement("small");sm.className="dlo";sm.textContent=" ("+o.dataset.lo+")";b.appendChild(sm)}}
    else{b.innerHTML='<span class="ck">'+(o.selected?"✓":"")+'</span>';b.appendChild(document.createTextNode(o.textContent))}
    if(rb&&B[o.value]&&B[o.value].rv){/* v1.236.0: 종합정리 row = ★ known / all words after the title */var rc=rvCount(B[o.value].rv),rn=document.createElement("span");rn.className="drn "+rc[2];rn.textContent="★ "+rc[0]+"/"+rc[1];rn.title="아는 낱말 "+rc[0]+" / 전체 "+rc[1];b.querySelector(".dtt").appendChild(rn)}
    if(rb&&o.dataset.ko!==undefined&&!(B[o.value]&&B[o.value].rv)&&typeof isSeen==="function"&&isSeen(o.value)){/* v1.222.0 (RYU 2026-12-21 "각 묶음을 공부했는지 여부를 표시"): a studied bundle (over 1 minute, 내 진도) gets a green ✓ at the row end, one column */b.classList.add("dsn");var ck1=document.createElement("span");ck1.className="dck";ck1.textContent="✓";b.appendChild(ck1);b.setAttribute("aria-label",o.dataset.ko+(o.dataset.lo?" "+o.dataset.lo:"")+", 공부함")}
    b.onclick=function(){close();var v=o.value;/* v12.93: list may outlive its <select> (re-render during playback) */if(sel.id==="bsel"){var s=Object.values(SUBS).find(function(x){return x.b.indexOf(v)>=0});if(!s)return;if(S.sub===s.id&&S.bun[s.id]===v&&!P.active)return;if(P.active)stopPlay();S.part=s.part;S.sub=s.id;S.bun[s.id]=v;S.quiz=null;S.flipped={};save();render();return}var cur=(sel.id&&document.getElementById(sel.id))||sel;if(cur.value!==v){cur.value=v;cur.dispatchEvent(new Event("change",{bubbles:true}))}};l.appendChild(b)});
  document.body.appendChild(bg);document.body.appendChild(l);
  var vw=document.documentElement.clientWidth/k,vh=innerHeight/k,m=8;
  var big=sel.classList.contains("bigsel");/* v2.44 RYU: the bundle list hangs from its box as one piece (same left/right edges, no gap) */
  /* v1.11.5 RYU: on wider screens the bundle list opens from the 「다른 묶음」 button on the right, as wide as its rows need */
  var pk=rb&&rb.querySelector(".bh-pick"),pr=pk&&pk.getBoundingClientRect();/* v1.53.0 RYU: phones too, and the list hangs right under the button (not under the whole head) */var pb=pk?{top:pr.top/k,bottom:pr.bottom/k}:r;if(pk){l.style.left="0px";l.style.width="max-content"}
  var w=pk?Math.min(vw-2*m,r.width,Math.max(300,Math.min(560,l.scrollWidth+16))):big?r.width:Math.min(vw-2*m,Math.max(r.width,l.scrollWidth+2));l.style.width=w+"px";if(rb)l.classList.add("fit");if(big){l.classList.add("ddj");["--inv","--accent","--ink","--line"].forEach(function(v){var x=cs.getPropertyValue(v);if(x)l.style.setProperty(v,x)})}
  if(l.scrollWidth>w+1){l.querySelectorAll("button").forEach(function(b){b.style.whiteSpace="normal"})}
  var left=pk?Math.max(m,pr.right/k-w):big?r.left:Math.min(Math.max(m,r.left),vw-m-w);l.style.left=left+"px";
  var below=vh-pb.bottom-m,above=pb.top-m,h=l.scrollHeight;
  if(pk){/* v1.84.6 RYU: the list hangs just under the button, the button keeps its own look */l.style.top=(pb.bottom+6)+"px";l.style.maxHeight=Math.max(below-6,160)+"px"}
  else if(big){var bh=Math.max(below-6,160);l.style.top=(r.bottom+6)+"px";l.style.maxHeight=bh+"px"}
  else if(h<=below||below>=above){l.style.top=(r.bottom+4)+"px";l.style.maxHeight=(below-4)+"px"}
  else{var hh=Math.min(h,above-4);l.style.top=(r.top-4-hh)+"px";l.style.maxHeight=hh+"px"}
  /* v1.53.1 RYU: the 묶음 button shows above the dimmed page as an open tab joined to its list (one piece) */
  if(pk){var tb=pk.cloneNode(true),ls=getComputedStyle(l),P=["display","flexDirection","alignItems","justifyContent","gap","paddingTop","paddingRight","paddingBottom","paddingLeft","fontSize","fontWeight","fontFamily","lineHeight","color","textAlign","whiteSpace","width","height","letterSpacing","boxSizing","borderTopLeftRadius","borderTopRightRadius","borderBottomLeftRadius","borderBottomRightRadius","borderTopWidth","borderRightWidth","borderBottomWidth","borderLeftWidth","borderTopStyle","borderRightStyle","borderBottomStyle","borderLeftStyle","borderTopColor","borderRightColor","borderBottomColor","borderLeftColor","backgroundColor","boxShadow"],src=[pk].concat([].slice.call(pk.querySelectorAll("*"))),dst=[tb].concat([].slice.call(tb.querySelectorAll("*")));
    src.forEach(function(e,i){var c=getComputedStyle(e),d=dst[i];if(!d)return;P.forEach(function(q){d.style[q]=c[q]})});
    tb.className="ddtab";tb.setAttribute("aria-hidden","true");tb.style.cssText+=";position:fixed;margin:0;z-index:62;cursor:pointer;left:"+(pr.left/k)+"px;top:"+(pr.top/k)+"px;width:"+(pr.width/k)+"px;height:"+(pr.height/k)+"px";
    tb.onclick=close;document.body.appendChild(tb);l._tab=tb;l._tt=pr.top/k;
  }
  var cur=l.querySelector('[aria-selected=true]');if(cur&&cur.offsetTop>l.clientHeight-40)l.scrollTop=cur.offsetTop-l.clientHeight/2;
  /* v2.43 RYU: the open list moves with its box when the page scrolls (phone) */
  var t0=parseFloat(l.style.top),y0=r0.top;l._follow=function(){if(!l.parentNode)return;var el=(sel.id&&document.getElementById(sel.id))||sel,nr=el.getBoundingClientRect();if(!nr.height||nr.bottom<0||nr.top>innerHeight){close();return}l.style.top=(t0+(nr.top-y0)/k)+"px";if(l._tab)l._tab.style.top=(l._tt+(nr.top-y0)/k)+"px"}}
addEventListener("scroll",function(){var l=document.querySelector(".ddl");if(l&&l._follow)l._follow()},{passive:true,capture:true});
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".ddl,.ddbg,.ddtab,#intro,#swboard,#dock,.tiptog,.pdfb,.pdfm,#swsets,#swinst,#sysh,.vcask,#sqhost,#view .srw0,#view .xl"))return;/* v1.155.2 RYU 2026-12-11: "66개 더 보기" jumped to the current 묶음 — the click point fell inside a hidden 묶음 select, so search/번역 clicks are never select clicks */if(document.documentElement.classList.contains("sron")||document.documentElement.classList.contains("xlon"))return;/* v1.123.4 RYU 2026-12-10 ("한국어 음성 ON이 안 된다"): a tap on the ⚙ sheet over a hidden 묶음 select opened that list instead *//* v1.107.9 RYU: tapping the 묶음 button again closes the list (the button copy on top had been reopening it) *//* v1.107.5: the phone 💡 tips button sits inside the 묶음 head; v1.0.9: a click on the intro page (it covers the app) is not a click on a bundle box hidden underneath */
  var x=e.clientX,y=e.clientY,ss=document.querySelectorAll("select.bsel");
  for(var i=0;i<ss.length;i++){var r=ss[i].getBoundingClientRect();if(r.width&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){e.preventDefault();e.stopPropagation();open(ss[i]);return}}},true);
addEventListener("resize",close);
/* v1.32.0 lesson dock: the 반복·배속 dial opens just above the dock button */window.SW_DIAL=function(sel,a){close();var q=a.getBoundingClientRect(),k=parseFloat(getComputedStyle(document.documentElement).zoom)||1;/* v1.33.0 PC zoom; v1.34.0: the page zoom, since the dock buttons have their own zoom on PC */dial(sel,q,getComputedStyle(sel),k);var l=document.querySelector(".ddl.dial");if(l){l.style.top=Math.max(8,q.top/k-l.offsetHeight-10)+"px";l._follow=null}};
})();

;/* after launch: block play buttons with a "음성 준비 중" spinner until audio is ready (max 10 s) */
(function(){if(!window.AUDIO_INDEX)return;const de=document.documentElement;de.classList.add("audwait");
  const bar=document.createElement("div");bar.id="audwait";bar.innerHTML='<span class="sp"></span>음성 준비 중…';document.body.appendChild(bar);
  const done=()=>{de.classList.remove("audwait");if(bar.parentNode)bar.parentNode.removeChild(bar)};
  const swr=("serviceWorker" in navigator)?Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,4000))]):Promise.resolve();
  const first=()=>{const b=document.querySelector("[data-say]");const k=b&&keyOf({text:b.dataset.say});return Promise.all([blobUrl("_gap150"),blobUrl("_gap450"),blobUrl("_gap900")].concat(k?[blobUrl(k)]:[]))};
  Promise.race([swr.then(first),new Promise(r=>setTimeout(r,10000))]).then(done,done)})();
;
/* v3.26 RYU: swipe decides during touchmove (no waiting for finger lift): 60px, within 1s, sideways 1.5x more than up/down; >40px up/down = scrolling. One swipe = one bundle. Only real side-scrolling areas, menus, player and form fields are left out. */
(function(){let sx=0,sy=0,st=0,ok=false;
 const hscroll=el=>{for(;el&&el!==document.body;el=el.parentElement){if(el.scrollWidth>el.clientWidth+4){const o=getComputedStyle(el).overflowX;if(o==="auto"||o==="scroll")return true}}return false};
 document.addEventListener("touchstart",e=>{ok=false;if(e.touches.length!==1)return;const t=e.touches[0],w=innerWidth;if(t.clientX<20||t.clientX>w-20)return;
  const el=e.target;if(el.closest&&el.closest("input,select,textarea,#player,#dock,.bsel,#groups,#subs,.subs,.tabs"))return;if(hscroll(el))return;sx=t.clientX;sy=t.clientY;st=Date.now();ok=true},{passive:true});
 document.addEventListener("touchmove",e=>{if(!ok)return;const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(Math.abs(dy)>40||Date.now()-st>1000){ok=false;return}
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;ok=false;
  try{const s=getSelection();if(s&&String(s).length)return}catch(_){}
  const b=document.querySelector(dx<0?".nextbun:not(.prevbun)":".nextbun.prevbun");if(!b)return;b.click();/* v3.29 RYU: after a swipe show the page from the very top (title), not the bundle-name bar */try{window.scrollTo({top:0,left:0,behavior:"instant"})}catch(_){window.scrollTo(0,0)}
  const s2=document.getElementById("sheet");if(s2){s2.style.transition="none";s2.style.transform="translateX("+(dx<0?36:-36)+"px)";s2.style.opacity=".4";requestAnimationFrame(()=>requestAnimationFrame(()=>{s2.style.transition="transform .2s ease-out,opacity .2s";s2.style.transform="";s2.style.opacity=""}))}},{passive:true});
 document.addEventListener("touchend",()=>{ok=false},{passive:true})})();

// v3.30 RYU: 아래로 읽을 때 대분류 메뉴를 화면 맨 위에 고정 → 공용 부품 core stick (tools/core/stick.js, 위 core 블록, 2026-11-28)

// v3.31 RYU: PC 메뉴 줄(마우스 따라가는 바탕, 좌우 화살표, 휠) → 공용 부품 core menu (tools/core/menu.js, 위 core 블록, 2026-11-28)

/* ===== v4.0 (RYU 2026-11-26): KoJey · 한국어배우기 v2.74 기능을 가져옴 =====
   내 학습 카드(연속 학습·진도·오늘·다음 새 묶음·복습), 소분류 진도 막대, 퀴즈 결과 화면, 오답 노트, 화면(밝게/어둡게)·글자 크기,
   폰 팁 접기, 제목 누르면 처음으로, 아기 코끼리, 도움말 포스터, 익명 사용 통계·설문(Apps Script 시트). 기록은 이 기기에만 저장. */
const STATS_URL=LANG.stats||"";/* RYU 2026-11-26: 라오어 앱 전용 시트 (tools/stats/Code.gs) */
const APPVER=((document.querySelector(".ver")||{}).textContent||"").split("·")[0].trim();
const dayStr=MINE.day;/* 내 학습 카드 계산은 공용 부품 core mine (2026-11-28) */
let SEEN=store.get(LK+"seen",{}),DAYS=store.get(LK+"days",[]),TD=store.get(LK+"td",null),PREF=store.get(LK+"pref",{});
/* v1.204.0 (RYU 2026-12-17 "종합정리 묶음을 공부하면 공부한 묶음에 안들어가니?"): 종합정리 counts as a bundle (studied + total), other reading pages still do not */const BCOUNT=id=>!!(B[id]&&(!B[id].info||B[id].rv));
const LORDER=()=>PARTS.flatMap(p=>p.subs.flatMap(s=>s.b)).filter(BCOUNT);
const isSeen=id=>!!(SEEN[id]||DONE[id]);
const today=()=>TD=MINE.fresh(TD,t=>({d:t,s:{},q:0}));
const bname=id=>(BLAB[id]||[B[id]?B[id].t:id])[0];
const ele=(n,c)=>`<img class="${c}" src="img/ele/${n}.webp" alt="" loading="lazy">`;

/* ---------- 익명 사용 통계 (KoJey v1.3 / kor-app v2.68 방식) ---------- */
const ST=(()=>{const QK=LK+"stats",IK=LK+"sid",MAX=400;const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  let id=get(IK);if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,"").slice(0,16);put(IK,id)}
  const ua=navigator.userAgent,os=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?"iOS":/Android/.test(ua)?"Android":/Windows/.test(ua)?"Windows":/Mac OS/.test(ua)?"Mac":/CrOS/.test(ua)?"ChromeOS":/Linux/.test(ua)?"Linux":"other";
  const dev=/iPad/.test(ua)||(os==="iOS"&&!/iPhone|iPod/.test(ua))||(os==="Android"&&!/Mobile/.test(ua))?"tablet":/iPhone|iPod|Mobile/.test(ua)?"phone":"computer";
  const pwa=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const load=()=>{try{const q=JSON.parse(get(QK)||"[]");return Array.isArray(q)?q:[]}catch(e){return []}};
  const stamp=()=>{const d=new Date(),z=-d.getTimezoneOffset(),p=n=>String(Math.abs(n)).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+" "+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+(z<0?"-":"+")+p(z/60|0)+":"+p(z%60)};
  let busy=false;
  function log(ev,code,a,b){if(!STATS_URL)return;const q=load();q.push([stamp(),ev,code?LANG.code+":"+code:"",a==null?"":a,b==null?"":b]);put(QK,JSON.stringify(q.slice(-MAX)))}
  function send(beacon){if(!STATS_URL||busy||!navigator.onLine)return;const q=load();if(!q.length)return;
    const n=Math.min(q.length,100),body=JSON.stringify({id,v:APPVER,dev,os,pwa,lang:navigator.language||"",tl:LANG.code,ev:q.slice(0,n)});const done=()=>{const r=load();put(QK,JSON.stringify(r.slice(n)))};
    if(beacon&&navigator.sendBeacon){if(navigator.sendBeacon(STATS_URL,new Blob([body],{type:"text/plain"})))done();return}
    busy=true;fetch(STATS_URL,{method:"POST",mode:"no-cors",body,keepalive:body.length<60000}).then(()=>{done();busy=false;if(load().length)setTimeout(send,2000)},()=>{busy=false})}
  /* v1.88.3 (RYU 2026-12-05: 크메르 학습자 수가 너무 많음): before a language is chosen, the world screen loads the lightest pack (Khmer) behind it, so every first visit was counted as a Khmer learner. Now "open" waits until the learner picks this language (langs.js "swl-picked"); picking another one restarts the app there and counts that one. */
  const op=()=>log("open","",dev,pwa?"installed":"browser");
  if(STATS_URL&&!/^(localhost|127\.)/.test(location.hostname)){if(window.SWL&&window.SWL.picked===false)addEventListener("swl-picked",()=>{op();setTimeout(send,1500)},{once:true});else op();setTimeout(send,4000);setInterval(send,60000);addEventListener("online",()=>send());document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")send(true)})}
  /* v4.51 (RYU 2026-11-28): 묶음은 화면에 10초 넘게 있어야 "lesson"으로 보내고, 그때 done()으로 내 학습 기록(진도·연속·오늘)도 남김. 앱을 켤 때 저절로 보이는 묶음, 지나가기만 한 묶음은 안 셈. 화면이 보이고 인트로(html.introon)가 덮지 않을 때만 초를 셈 (PhasaKAO·JeyCampus core stats v1.1과 같은 규칙) */
  /* v1.203.0 (RYU 2026-12-17 "최소 1분 이상 걸리니까"): 10초 → 1분 */const DWELL=60,root=document.documentElement;let last="",pend="",fn=null,sec=0,tick=0;const shown=()=>document.visibilityState==="visible"&&!root.classList.contains("introon");
  function lesson(c,done){if(!c)return;if(c===pend){if(done)fn=done;return}if(c===last){pend="";fn=null;return}pend=c;fn=done||null;sec=0;
    if(!tick)tick=setInterval(()=>{if(!pend){clearInterval(tick);tick=0;return}if(shown()&&++sec>=DWELL){const f=fn;last=pend;pend="";fn=null;log("lesson",last);if(f)try{f(last)}catch(e){}}},1000)}
  return {log,send,lesson,meta:()=>({id,v:APPVER,dev,os,pwa,lang:navigator.language||"",tl:LANG.code})};
})();

/* ---------- 만족도 설문 v2 (v1.93.0, RYU 2026-12-06): 도움말 > 통계·의견 > 의견 보내기에서만 (공부 중에 뜨던 카드는 없앰)
   9문항: 앱 평가 4 (별점, 도움 1–5, 메뉴, 추천) · 나에 대해 4 (성별, 연령대, 목적, 관심 언어 여럿, 모두 선택) · 바라는 점.
   새 저장 키(survey2)라 예전 설문에 답한 사람도 한 번 더 답할 수 있어요. 시트 열은 tools/stats/Code.gs SV2와 같은 코드. ---------- */
const SV2BG=[["g","성별",[["m","남"],["f","여"],["x","응답 안 함"]]],["a","연령대",[["10","10대"],["20","20대"],["30","30대"],["40","40대"],["50","50대"],["60","60대 이상"]]],
  ["p","배우는 목적",[["vol","봉사·선교"],["trip","여행"],["work","일·출장"],["live","유학·거주"],["int","관심·취미"],["ot","기타"]]]];
const SV=(()=>{const DK=LK+"survey2",PK=LK+"svq";const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const state=()=>{try{return JSON.parse(get(DK)||"{}")}catch(e){return {}}};const ymd=()=>dayStr(new Date());
  function flush(){const p=get(PK);if(!p||!STATS_URL||!navigator.onLine)return;fetch(STATS_URL,{method:"POST",mode:"no-cors",body:p,keepalive:true}).then(()=>put(PK,""),()=>{})}
  function form(box){const st=state();
    if(st.done){box.innerHTML=`<div class="svcard svdone"><p><b>의견 고마워요!</b> 앱을 고치는 데 잘 쓸게요. 모은 결과는 <b>사용 통계</b>에서 볼 수 있어요.</p></div>`;return}
    const a={v:2,stars:0,h:0,menu:"",rec:"",text:"",bg:{l:[]}};let n=0;
    const chips=(k,opts,multi)=>`<div class="svchips" data-k="${k}"${multi?" data-multi":""}>${opts.map(o=>`<button type="button" class="svchip" data-v="${esc(o[0])}">${esc(o[1])}</button>`).join("")}</div>`;
    const q=(t,body,sub)=>`<div class="sv2q"><p class="svq"><span class="sv2n">${++n}</span>${t}${sub?` <span class="svs">${sub}</span>`:""}</p>${body}</div>`;
    const sec=(t,nums,sub)=>`<h4 class="sv2sec"><span class="sv2t">${t}</span>${sub?`<small>${sub}</small>`:""}<em class="sv2cnt">${nums}</em></h4>`,part=(h,b)=>`<section class="sv2box">${h}<div class="sv2body">${b}</div></section>`;
    const langs=((window.SWL&&SWL.list)||[]).filter(l=>l.ready).map(l=>[l.code,l.ko]);
    box.innerHTML=`<div class="sv2"><p class="svq sv2top"><b>1분이면 끝나요</b> <span class="svs">이름·이메일 없이 보내져요</span></p>
      ${part(sec("앱 평가","1–4"),`<div class="sv2grid">
      ${q("이 앱 어때요?",`<div class="svstars" role="radiogroup" aria-label="별점">${[1,2,3,4,5].map(i=>`<button type="button" class="svstar" data-i="${i}" aria-label="별 ${i}개">★</button>`).join("")}</div><p class="sv2warn" hidden>별점을 먼저 골라 주세요.</p>`,"전체 만족도")}
      ${q("현지어 공부에 도움이 됐나요?",`<div class="sv2scale">${[1,2,3,4,5].map(i=>`<button type="button" data-h="${i}">${i}</button>`).join("")}</div><div class="sv2ends"><span>전혀</span><span>매우</span></div>`)}
      ${q("가장 도움이 된 메뉴",chips("menu",PARTS.filter(p=>p.id!=="PH").map(p=>[p.id,p.ko])),esc(LANG.name))}
      ${q("친구에게 추천할래요?",chips("rec",[["yes","네"],["maybe","글쎄요"],["no","아니요"]]))}</div>`)}
      ${part(sec("나에 대해","5–8","고르지 않아도 돼요"),`<div class="sv2grid">
      ${SV2BG.map(b=>q(b[1],chips(b[0],b[2]))).join("")}
      ${langs.length?q("관심 있는 언어",chips("l",langs,1),"여러 개 골라도 돼요"):""}</div>`)}
      ${part(sec("바라는 점","9"),q("바라는 점이나 고칠 점","<textarea class=\"svtext\" maxlength=\"300\" rows=\"3\" placeholder=\"자유롭게 써 주세요\"></textarea>","선택")+`
      <div class="sv2foot"><p class="sv2note">사용 통계에는 합계만 공개하고, 글은 운영자가 고른 것만 이름 없이 보여요.</p><button type="button" class="primary svsend">보내기</button></div>`)}</div>`;
    const c=box.firstChild,warn=c.querySelector(".sv2warn");
    c.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;e.stopPropagation();
      if(t.classList.contains("svstar")){a.stars=+t.dataset.i;warn.hidden=true;c.querySelectorAll(".svstar").forEach((b,k)=>b.classList.toggle("on",k<a.stars));return}
      if(t.dataset.h){a.h=+t.dataset.h;t.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t));return}
      if(t.classList.contains("svchip")){const g=t.parentNode,k=g.dataset.k,v=t.dataset.v;
        if(g.hasAttribute("data-multi")){const i=a.bg.l.indexOf(v);if(i<0)a.bg.l.push(v);else a.bg.l.splice(i,1);t.classList.toggle("on",i<0);return}
        if(k==="menu"||k==="rec")a[k]=v;else a.bg[k]=v;g.querySelectorAll(".svchip").forEach(b=>b.classList.toggle("on",b===t));return}
      if(t.classList.contains("svsend")){if(!a.stars){warn.hidden=false;c.querySelector(".svstars").scrollIntoView({block:"center",behavior:"smooth"});return}
        a.text=c.querySelector(".svtext").value.trim().slice(0,300);put(PK,JSON.stringify(Object.assign(ST.meta(),{survey:a})));put(DK,JSON.stringify({done:ymd()}));flush();form(box);box.scrollIntoView({block:"start",behavior:"smooth"})}})}
  if(STATS_URL){setTimeout(flush,5000);addEventListener("online",flush)}
  return {form};
})();

/* ---------- 공개 사용 통계 쪽 (도움말 > 사용 통계): 시트가 낸 합계만 ---------- */
const STP=(()=>{const CK=LK+"statspage",NS="http://www.w3.org/2000/svg",PAL=["#8A4A16","#C0801F","#0F8A8A","#2E6BC4","#B33A3A","#6B4FA0","#1E7F4F","#D08A2E"];
  const fmt=n=>n==null||n===""?"–":Number(n).toLocaleString("en-US");
  const sv=(t,at,tx)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);if(tx!=null)e.textContent=tx;return e};
  const svg=(w,h,kids)=>{const s=sv("svg",{viewBox:`0 0 ${w} ${h}`,class:"stsvg",role:"img"});kids.flat().forEach(k=>k&&s.appendChild(k));return s.outerHTML};
  /* v1.3.6 RYU 2026-11-30: every card says it is this language's learners only */let CTAG=0;const card=(t,body,wide)=>`<section class="stcard${wide?" wide":""}"><h3>${t}${CTAG?`<small class="sttag" style="margin-left:6px;padding:1px 8px;border-radius:9px;font-size:11.5px;font-weight:600;vertical-align:1px;white-space:nowrap;background:color-mix(in srgb,var(--accent,#2E6BC4) 14%,transparent);color:var(--accent,#2E6BC4)">${esc(LANG.name)}</small>`:""}</h3>${body}</section>`;
  let CW=640;
  const tile=(v,ko,sub)=>`<div class="sttile"><b>${v}</b><span>${ko}</span>${sub?`<small>${sub}</small>`:""}</div>`;
  const grp=(id,ttl,desc,body)=>body?`<section class="stgrp" data-g="${id}"><div class="stgh"><b>${ttl}</b><span>${desc}</span></div><div class="stgb">${body}</div></section>`:"";
  function timeChart(rows){const W=CW,H=Math.round(Math.min(240,Math.max(180,CW*.3))),L=34,Bm=26,T=12,n=rows.length||1,bw=(W-L-8)/n,mA=Math.max(1,...rows.map(r=>r[1])),mB=Math.max(1,...rows.map(r=>r[2])),y=(v,m)=>T+(H-T-Bm)*(1-v/m),k=[];
    for(let g=0;g<=4;g++){const v=Math.round(mA*g/4),yy=y(v,mA);k.push(sv("line",{x1:L,x2:W-4,y1:yy,y2:yy,class:"stgrid"}),sv("text",{x:L-6,y:yy+4,class:"stax","text-anchor":"end"},fmt(v)))}
    const step=Math.ceil(n/Math.max(3,Math.floor(CW/70)));rows.forEach((r,i)=>{const x=L+i*bw;const rw=Math.max(1,Math.min(44,bw*.7));k.push(sv("rect",{x:x+(bw-rw)/2,y:y(r[1],mA),width:rw,height:Math.max(0,H-Bm-y(r[1],mA)),rx:2,style:"fill:"+PAL[0]}));if(i%step===0||i===n-1)k.push(sv("text",{x:x+bw/2,y:H-8,class:"stax","text-anchor":"middle"},r[0].length>7?r[0].slice(5):r[0]))});
    if(rows.length>1)k.push(sv("polyline",{points:rows.map((r,i)=>(L+i*bw+bw/2)+","+y(r[2],mB)).join(" "),class:"stline"}));
    return svg(W,H,k)+`<div class="stleg"><span class="sw" style="background:${PAL[0]}"></span>학습자 <span class="sw ln"></span>열어 본 묶음 (오른쪽 기준, 최대 ${fmt(mB)})</div>`}
  const hbars=rows=>{const m=Math.max(1,...rows.map(r=>r[1]));return `<div class="sthb">${rows.map((r,i)=>`<div class="sthr"><div class="sthl">${esc(r[0])}${r[2]?`<small>${esc(r[2])}</small>`:""}</div><div class="stht"><i style="width:${(100*r[1]/m).toFixed(1)}%;background:${r[3]||PAL[i%PAL.length]}"></i></div><b>${fmt(r[1])}</b></div>`).join("")}</div>`};
  function donut(rows,unit){const tot=rows.reduce((t,r)=>t+r[1],0)||1,Rr=70,C=2*Math.PI*Rr,k=[];let off=0;
    rows.forEach((r,i)=>{const len=C*r[1]/tot;k.push(sv("circle",{cx:100,cy:100,r:Rr,class:"stdn",style:"stroke:"+PAL[i%PAL.length],"stroke-dasharray":len+" "+(C-len),"stroke-dashoffset":-off,transform:"rotate(-90 100 100)"}));off+=len});
    k.push(sv("text",{x:100,y:100,class:"stdc","text-anchor":"middle"},fmt(tot)),sv("text",{x:100,y:122,class:"stax","text-anchor":"middle"},unit||"명"));
    return `<div class="stdnw">${svg(200,200,k)}<ul class="stdl">${rows.map((r,i)=>`<li><span class="sw" style="background:${PAL[i%PAL.length]}"></span>${esc(r[0])} <b>${Math.round(100*r[1]/tot)}%</b> (${fmt(r[1])})</li>`).join("")}</ul></div>`}
  function vbars(rows,color){const W=CW,H=160,Bm=24,T=16,n=rows.length,bw=(W-8)/n,m=Math.max(1,...rows.map(r=>r[1])),k=[];rows.forEach((r,i)=>{const hh=(H-Bm-T)*r[1]/m,x=4+i*bw;k.push(sv("rect",{x:x+bw*.12,y:H-Bm-hh,width:bw*.76,height:hh,rx:3,style:"fill:"+color}));if(r[1]&&n<=12)k.push(sv("text",{x:x+bw/2,y:H-Bm-hh-4,class:"stax","text-anchor":"middle"},fmt(r[1])));if(n<=12||i%3===0)k.push(sv("text",{x:x+bw/2,y:H-7,class:"stax","text-anchor":"middle"},r[0]))});return svg(W,H,k)}
  /* v1.93.0 (RYU 2026-12-06): 설문 v2 결과. Code.gs가 5명 미만인 문항·집단은 빼거나 null로 보내고, 글은 운영자가 "공개"에 체크한 것만 보냄 */
  function sv2(d,tile){const s=d.survey,pct=(n,t)=>t?Math.round(100*n/t):0,lab=(k,c)=>{const b=SV2BG.find(x=>x[0]===k),o=b&&b[2].find(x=>x[0]===c);return o?o[1]:c};
    const grey="color-mix(in srgb,var(--muted) 40%,var(--sheet))";
    let h=card("만족도 설문",`<div class="sttiles">${tile(fmt(s.n),"응답")}${tile(s.avg==null?"–":s.avg+" ★","평균 별점")}${tile(s.helpedPct==null?"–":s.helpedPct+"%","도움 됐다","4–5점")}${tile(s.recPct==null?"–":s.recPct+"%","추천 의향")}</div>`+vbars(["1★","2★","3★","4★","5★"].map((l,i)=>[l,(s.dist||[])[i]||0]),"#C0801F"),1);
    const menus=d.tl===LANG.code?(s.menus||[]).map(r=>[(PARTS.find(p=>p.id===r[0])||{}).ko,r[1]]).filter(r=>r[0]):[];
    if(menus.length){const t=menus.reduce((x,r)=>x+r[1],0);h+=card("가장 도움 된 메뉴",`<div class="sthb">${menus.slice(0,8).map((r,i)=>`<div class="sthr"><div class="sthl">${esc(r[0])}</div><div class="stht"><i style="width:${pct(r[1],menus[0][1])}%;background:${PAL[i%PAL.length]}"></i></div><b>${pct(r[1],t)}%</b></div>`).join("")}</div>`)}
    const mix=s.mix||{},keys=SV2BG.map(b=>b[0]).filter(k=>mix[k]&&mix[k].length);
    if(keys.length)h+=card("응답자 구성",`<div class="stmix">${keys.map(k=>{const rows=mix[k],t=rows.reduce((x,r)=>x+r[1],0),col=(c,i)=>/^(x|ot)$/.test(c)?grey:PAL[i%PAL.length];
      return `<div class="stmq"><div class="stmql">${esc(SV2BG.find(b=>b[0]===k)[1])}</div><div class="stmbar">${rows.map((r,i)=>`<i style="width:${(100*r[1]/t).toFixed(1)}%;background:${col(r[0],i)}" title="${esc(lab(k,r[0]))} ${pct(r[1],t)}%"></i>`).join("")}</div><div class="stleg stmleg">${rows.map((r,i)=>`<span><span class="sw" style="background:${col(r[0],i)}"></span>${esc(lab(k,r[0]))} ${pct(r[1],t)}%</span>`).join("")}</div></div>`}).join("")}</div>`);
    if(s.langs&&s.langs.length&&s.langsN){h+=card("관심 있는 언어",`<div class="sthb">${s.langs.slice(0,13).map(r=>{const l=window.SWL&&SWL.get(r[0]);return `<div class="sthr"><div class="sthl">${esc(l?l.ko:r[0])}</div><div class="stht"><i style="width:${pct(r[1],s.langsN)}%;background:${l&&l.c||PAL[0]}"></i></div><b>${pct(r[1],s.langsN)}%</b></div>`}).join("")}</div><p class="stnote">답한 ${fmt(s.langsN)}명 가운데 고른 비율 (여러 개 고를 수 있어요)</p>`)}
    if(s.by&&s.by.some(r=>r[1]!=null))h+=card("목적별 도움 됐다",`<div class="sthb">${s.by.map(r=>`<div class="sthr"><div class="sthl">${esc(lab("p",r[0]))}</div><div class="stht"><i style="width:${r[1]==null?0:r[1]}%;background:${PAL[0]}"></i></div><b>${r[1]==null?"–":r[1]+"%"}</b></div>`).join("")}</div><p class="stnote">5명 미만인 집단은 –로 숨겨요.</p>`);
    if(s.quotes&&s.quotes.length)h+=card("학습자 한마디",`<div class="stqs">${s.quotes.slice(0,6).map(x=>{const l=window.SWL&&SWL.get(x.l);return `<blockquote class="stq"><p>“${esc(x.t)}”</p>${x.ko&&x.ko!==x.t?`<p class="stqk">${esc(x.ko)}</p>`:""}<small>${[l?l.ko:"",x.p?lab("p",x.p):""].filter(Boolean).map(esc).join(" · ")}</small></blockquote>`}).join("")}</div>`,1);
    return h}
  function draw(box,d){CTAG=d.tl===LANG.code;CW=Math.max(280,Math.min(1000,(box.clientWidth||640)-30));const t=d.totals||{};
    const pname={};PARTS.forEach((p,i)=>{pname[String(i+1)]=p.ko});
    /* v4.5: 시트에 다른 앱(복사해 온 시트) 기록이 섞여 있어도 이 앱 묶음·메뉴만 보여 줌 *//* v4.14: 구글 시트가 "1-01-01" 같은 묶음 번호를 날짜(2001-01-01)로 바꿔 저장해서, 통계가 "Mon Jan 01 2001 ..." 같은 글로 와요. 다시 묶음 번호로 되돌림 */
    const MON={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12},p2=n=>String(n).padStart(2,"0");
    const fixCode=c=>{c=String(c||"");/* SpeakWorld: codes come as lo:1-01-01; only this language counts here */const lp=/^([a-z]{2,3}):(.*)$/.exec(c);if(lp){if(lp[1]!==LANG.code)return "";c=lp[2]}if(B[c])return c;const m=/^[A-Z][a-z]{2} ([A-Z][a-z]{2}) (\d{1,2}) (\d{4})/.exec(c)||/^(\d{4})-(\d{2})-(\d{2})T/.exec(c);if(!m)return c;
      let y,mo,da;if(MON[m[1]]){y=+m[3];mo=MON[m[1]];da=+m[2]}else{y=+m[1];mo=+m[2];da=+m[3]}const yy=y%100;
      for(const k of [yy+"-"+p2(mo)+"-"+p2(da),mo+"-"+p2(da)+"-"+p2(yy),da+"-"+p2(mo)+"-"+p2(yy)])if(B[k])return k;return yy+"-"+p2(mo)+"-"+p2(da)};
    const merge=(rows,f)=>{const o={};(rows||[]).forEach(r=>{const k=f(r[0]);o[k]=(o[k]||0)+r[1]});return Object.keys(o).map(k=>[k,o[k]]).sort((a,b)=>b[1]-a[1])};
    const top=merge(d.top,fixCode).filter(r=>B[r[0]]),areas=merge(d.areas,c=>{const f=fixCode(c);return B[f]||/^\d+-/.test(f)?f.split("-")[0]:f}).filter(r=>pname[r[0]]);
    const subName=id=>{const s=Object.values(SUBS).find(x=>x.b.includes(id));return s?s.name:""};
    /* v1.156.0 RYU 2026-12-11: 통계를 종류별 묶음 카드로 (빛 받은 카드 머리 + 제목 + 한 줄 설명), 맨 위에 학습 시간 순위 1·2·3위와 내 등수 */
    const sub=(h,body,wide)=>`<div class="stsub${wide?" wide":""}">${h?`<h4>${h}</h4>`:""}${body}</div>`;
    const tiles=a=>`<div class="sttiles">${a.join("")}</div>`;
    const rk=rankHTML(d);
    const sv=d.survey&&d.survey.n?(d.survey.v2?sv2(d,tile):card("만족도 설문",`<div class="sttiles">${tile(fmt(d.survey.n),"응답")}${tile(d.survey.avg==null?"–":d.survey.avg+" ★","평균 별점")}${tile(d.survey.recPct==null?"–":d.survey.recPct+"%","추천 의향")}</div>`+vbars(["1★","2★","3★","4★","5★"].map((l,i)=>[l,(d.survey.dist||[])[i]||0]),"#C0801F"))):"";
    box.innerHTML=`<div class="stwrap stg">`+rk+
      grp("who","학습자","몇 명이 얼마나 자주 오는지",tiles([tile(fmt(t.devices),"학습자","기기 수"),tile(fmt(t.returning),"다시 온 학습자","이틀 이상"),tile(t.devices?Math.round(100*t.returning/t.devices)+"%":"–","다시 온 비율")])+
        (!d.tl&&d.langs&&d.langs.length?sub("언어별 학습자",hbars(d.langs.slice().sort((a,b)=>b[1]-a[1]).map(r=>{const l=window.SWL&&SWL.get(r[0]);return [l?l.ko:r[0],r[1],"묶음 열람 "+fmt(r[2]),l&&l.c]})),1):"")+
        (d.daily&&d.daily.length?sub("날마다",timeChart(d.daily),1):"")+(d.monthly&&d.monthly.length>1?sub("달마다",timeChart(d.monthly),1):"")+
        (d.hours&&d.hours.some(Boolean)?sub("공부하는 시간 (한국 시간)",vbars(d.hours.map((v,i)=>[String(i),v]),"#0F8A8A"),1):""))+
      grp("what","무엇을 공부하나","많이 연 묶음과 메뉴",tiles([tile(fmt(t.lessons),"묶음 열람"),tile(t.perLearner==null?"–":t.perLearner,"1인당 묶음"),tile(fmt(t.plays),"음성 재생")])+
        (d.tl&&top.length?sub("많이 본 묶음",hbars(top.slice(0,10).map(r=>[bname(r[0]),r[1],r[0]+" · "+subName(r[0])])),1):"")+
        (d.tl&&areas.length?sub("메뉴별 열람",hbars(areas.map(r=>[pname[r[0]],r[1]])),1):""))+
      grp("quiz","퀴즈","확인퀴즈를 끝낸 횟수와 점수",tiles([tile(fmt(t.quizzes),"퀴즈 완료"),tile(t.quizAvg==null?"–":t.quizAvg+"%","퀴즈 평균")])+
        (d.quizHist&&d.quizHist.some(Boolean)?sub("점수 분포",vbars(["0–19%","20–39%","40–59%","60–79%","80–100%"].map((l,i)=>[l,d.quizHist[i]||0]),"#1E7F4F"),1):""))+
      (t.translations?grp("tr","번역","찾기·번역에서 번역한 문장",tiles([tile(fmt(t.translations),"번역","문장 수")])+(d.daily&&d.daily.some(r=>r[3])?sub("날마다 번역한 문장 (최근 14일)",vbars(d.daily.slice(-14).map(r=>[r[0].slice(5),r[3]||0]),"#2E6BC4"),1):"")):"")+
      grp("dev","기기","어떤 기기로 공부하나",(d.devices&&d.devices.length?sub("기기 종류",donut(d.devices.map(r=>[{phone:"휴대폰",tablet:"태블릿",computer:"컴퓨터"}[r[0]]||r[0],r[1]]))):"")+(d.os&&d.os.length?sub("운영체제",hbars(d.os)):""))+
      (sv?grp("sv","만족도 설문","학습자가 남긴 평가",sv.replace(/<section class="stcard( wide)?"><h3>([^<]*)(?:<small[^>]*>[^<]*<\/small>)?<\/h3>/g,(m,w,h)=>`<div class="stsub${w?" wide":""}"><h4>${h}</h4>`).replace(/<\/section>/g,"</div>")):"")+
      `<p class="stnote">${d.updated?"업데이트 "+esc(d.updated):""}${d.first?" · "+esc(d.first)+"부터":""}. ${d.tl===LANG.code?esc(LANG.name)+" 합계예요":"모든 언어를 합친 합계예요"}. 학습자는 묶음을 1분 넘게 공부한 기기만 세요. 이름 없이 모아요. 순위는 동물 별명으로만 보여 줘요. 묶음 열람은 1분 넘게 본 묶음만 셉니다(2026-11-28부터 10초, 2026-12-17부터 1분).</p></div>`}
  /* v1.156.2 RYU 2026-12-11 ("인원수가 첫화면과 다른데 같은 기준으로"): 전체 = 학습자 수 (첫 화면·학습자 칸과 같은 totals.devices), 오늘·최근 7일 = 그 기간에 공부한 사람 수라고 밝혀 씀.
  /* v1.156.0: 학습 시간 순위 카드. 1·2·3위 + 내 등수(앞뒤 한 명). 오늘·최근 7일·전체는 옆 패널과 같은 선택(LK+"rkm")을 씀 */
  const RKN={d:"오늘",w:"최근 7일",a:"전체"};let RKM="w";try{RKM=JSON.parse(localStorage.getItem(LK+"rkm")||'"w"')}catch(e){}if(!RKN[RKM])RKM="w";
  const hm=s=>{s=Math.max(0,Math.round(s||0));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?(m?`${h}시간 ${m}분`:`${h}시간`):`${Math.max(m,s>0?1:0)}분`};
  function rankData(){if(window.__RANK_DEMO)return window.__RANK_DEMO;let o=null;try{o=JSON.parse(localStorage.getItem(LK+"rank")||"null")}catch(e){}if(!o)return null;const td=window.SIDEP&&SIDEP.day?SIDEP.day():"";if(o.dk!==td){o=Object.assign({},o);delete o.d;delete o.w}return o}
  function rankHTML(d){const R=rankData();
    const seg=`<span class="strkseg" role="group" aria-label="순위 기간">${Object.keys(RKN).map(m=>`<button type="button" data-strk="${m}" class="${m===RKM?"on":""}" aria-pressed="${m===RKM}">${RKN[m]}</button>`).join("")}</span>`;
    const mine=window.__MINE_DEMO||(window.SIDEP&&SIDEP.my?SIDEP.my():null);
    let body;
    if(!d.tl){body=`<p class="stnote">순위는 언어마다 따로 세요. 위에서 ${esc(LANG.name)}를 고르면 보여요.</p>`}
    else if(!R||!R[RKM]){body=`<p class="stnote">${navigator.onLine?"순위를 불러오는 중이에요. 공부 시간이 1분을 넘으면 순위에 들어가요.":"인터넷이 연결되면 순위를 보여 줘요."}</p>`}
    else{const o=R[RKM],near=o.rows||[],top=o.top||near.filter(r=>r[0]<=3),meRow=near.find(r=>r[3]),by=n=>top.find(r=>r[0]===n);
      const nm=r=>r[3]?"나":esc(r[1]),med=n=>`<i class="stmd m${n}">${n}</i>`;
      const gap=(()=>{if(!meRow||o.me<=1)return "";const up=near.find(r=>r[0]===o.me-1);return up?`<span class="stgap">${o.me-1}위까지 <b>${hm(up[2]-meRow[2]+60)}</b></span>`:""})();
      const meLine=meRow?`<div class="strkme"><span class="no"><b>${o.me}</b>위</span><span class="of">${RKM==="a"?"학습자 "+fmt(Math.max(o.n,+(d.totals&&d.totals.devices)||0))+"명 가운데":(RKM==="d"?"오늘":"최근 7일 동안")+" 공부한 "+fmt(o.n)+"명 가운데"}</span><span class="tm">${hm(meRow[2])}</span>${gap}</div>`:`<p class="stnote">묶음 하나를 1분 넘게 공부한 학습자만 순위에 들어가요. 이 기간에 공부한 시간이 1분을 넘으면 내 등수가 나와요.</p>`;
      body=(top.length?`<div class="stpod">${[2,1,3].map(n=>{const r=by(n);return r?`<div class="pd p${n}${r[3]?" me":""}">${med(n)}<span class="nm">${nm(r)}</span><span class="t">${hm(r[2])}</span><span class="st"></span></div>`:`<div class="pd p${n} empty"><span class="st"></span></div>`}).join("")}</div>`:"")+meLine}
    const my=mine&&d.tl?`<div class="sttiles stmy">${tile(mine.t>=36000?Math.floor(mine.t/3600)+"시간":hm(mine.t),"내 공부 시간","전체")}${tile(fmt((window.__MINE_DEMO||{}).days??DAYS.length),"공부한 날")}${tile(fmt(mine.n),"접속 횟수")}</div>`:"";
    return grp("rank","학습 시간 순위",`${d.tl?esc(LANG.name)+" 학습자끼리, ":""}이름 대신 동물 별명`,`<div class="strkhd">${d.tl?seg:""}</div>`+body+my)}
  /* v1.92.0 RYU 2026-12-06 (A안 알약 스위치): 위쪽 단추로 "이 언어만 / 모든 언어" 골라 보기 (Code.gs: &tl= 이 언어, 없으면 모든 언어). 고른 쪽은 기기에 저장 */
  let MODE="one";try{MODE=localStorage.getItem(CK+"-m")==="all"?"all":"one"}catch(e){}
  const ckOf=m=>m==="all"?CK+"-all":CK,cached=m=>{let o=null;try{o=JSON.parse(localStorage.getItem(ckOf(m))||"null")}catch(e){}/* v1.3.1: a copy saved before v1.2.6 holds all languages */if(o&&(m==="all"?o.tl:o.tl!==LANG.code))o=null;return o};
  const LC=()=>(window.SWL&&SWL.get(LANG.code)||{}).c||"var(--accent)";
  function sw(box){let w=document.getElementById("stsw");if(!w){w=document.createElement("div");w.id="stsw";box.parentNode.insertBefore(w,box);w.addEventListener("click",e=>{const b=e.target.closest("[data-stm]");if(!b||b.dataset.stm===MODE)return;MODE=b.dataset.stm;try{localStorage.setItem(CK+"-m",MODE)}catch(_){}load(box)})}
    const on=m=>MODE===m?" on":"",ap=m=>` aria-pressed="${MODE===m}"`;
    w.className="stsw";w.setAttribute("role","group");w.setAttribute("aria-label","통계 범위");w.style.setProperty("--lc",LC());
    w.innerHTML=`<button type="button" data-stm="one" class="stb${on("one")}"${ap("one")}><i class="stdot"></i>${esc(LANG.name)}</button><button type="button" data-stm="all" class="stb${on("all")}"${ap("all")}>🌐 모든 언어</button>`}
  function load(box){const m=MODE,old=cached(m);sw(box);
    if(window.__STATS_DEMO){draw(box,window.__STATS_DEMO[m]);return}
    if(old)draw(box,old);else box.innerHTML=`<p class="empty">통계를 불러오는 중…</p>`;
    fetch(STATS_URL+"?stats=1"+(m==="one"?"&tl="+LANG.code:""),{cache:"no-store"}).then(r=>r.json()).then(d=>{if(!d||!d.totals)throw 0;if(m==="one"?d.tl!==LANG.code:d.tl)throw 0;try{localStorage.setItem(ckOf(m),JSON.stringify(d))}catch(e){}if(box.isConnected&&MODE===m){draw(box,d);sw(box)}}).catch(()=>{if(!old&&box.isConnected&&MODE===m)box.innerHTML=`<p class="empty">통계를 불러오지 못했어요. 인터넷이 연결되면 다시 열어 보세요.</p>`})}
  function page(box){if(!box.dataset.rk){box.dataset.rk=1;const re=()=>{const c=window.__STATS_DEMO?window.__STATS_DEMO[MODE]:cached(MODE);if(c&&box.isConnected)draw(box,c)};document.addEventListener("swrank",()=>{if(MODE==="one")re()});box.addEventListener("click",e=>{const b=e.target.closest("[data-strk]");if(!b||b.dataset.strk===RKM)return;RKM=b.dataset.strk;try{localStorage.setItem(LK+"rkm",JSON.stringify(RKM))}catch(_){}re()})}requestAnimationFrame(()=>load(box));if(window.SIDEP&&SIDEP.rank)SIDEP.rank()}
  return {page};
})();

/* ---------- 도움말: 포스터 + 아기 코끼리 (10-01-01 맨 위), 사용 통계·설문 쪽 추가 ---------- */
{const h0=B[HP+"-01-01"];if(h0&&!h0._v40){h0._v40=1;
  /* v1.207.0: the poster moved to its own page HP-01-04 (안내 포스터) */h0.info=h0.info+
  `<h3>함께 공부하는 말풍선 친구</h3><p>${LANG.mascot}</p><div class="elerow"><figure>${ele("main","")}<figcaption>반가워요</figcaption></figure><figure>${ele("happy","")}<figcaption>잘했어요 (퀴즈 80% 이상)</figcaption></figure><figure>${ele("think","")}<figcaption>다음 묶음은?</figcaption></figure><figure>${ele("try","")}<figcaption>다시 해 봐요</figcaption></figure></div>`}
  const ph=PARTS.find(p=>p.id==="PH");if(ph&&STATS_URL&&!B[HP+"-03-01"]){const mk=(t,info)=>({t,h:"",i:"",w:[],tp:[],nx:[],pr:[],dl:[],sm:null,qz:[],info});
    B[HP+"-03-01"]=mk("사용 통계",`<h2>사용 통계</h2><div class="sub2">이 앱을 얼마나, 어떻게 쓰는지</div><p>몇 명이 이 앱으로 공부하는지, 어떤 묶음을 많이 여는지, 퀴즈 점수는 어떤지 모은 합계예요. 맨 위 <b>학습 시간 순위</b>에서 1·2·3위와 내 등수를 <b>오늘 · 최근 7일 · 전체</b>로 볼 수 있고, 그 아래 카드에 학습자 · 무엇을 공부하나 · 퀴즈 · 번역 · 기기 · 만족도 설문 합계가 종류별로 모여 있어요. <b>언어 | 🌐 모든 언어</b> 단추로 범위를 바꿔요.</p><p>이름이나 이메일은 모으지 않고, 기기마다 무작위 번호만 써요. 순위에는 이름 대신 동물 별명만 보여요.</p><div id="stbox"></div><h3>PC·패드 옆 칸: 내 기록</h3><p>PC와 가로로 든 패드에서는 공부 화면 양옆에 내 기록이 늘 보여요. 폰에는 옆 칸이 없고, 순위는 이 쪽 맨 위에서 볼 수 있어요.</p><table class="facts"><tr><th>오늘 공부</th><td>왼쪽 맨 위. 오늘 공부한 시간이 링으로 차올라요. 목표는 <b>30분 → 1시간 → 2시간 → 3시간…</b>처럼 다다를 때마다 한 단계씩 올라가요. 다다른 목표는 링 위 점과 <b>✓</b>로, 다음 목표는 점선 칸으로 보여요. 오늘 연 묶음 · 푼 퀴즈 · 목표까지 남은 시간도 나와요.</td></tr><tr><th>나의 공부 시간</th><td>지금까지 공부한 시간 전체예요. 목표는 <b>10 → 50 → 100 → 200 → 300 … → 1천 시간</b>, 그 뒤로 <b>1,500 → 2천 → 2,500…</b>처럼 올라가요. 링은 바로 앞 목표에서 다음 목표까지를 한 바퀴로 채우고, 다다른 목표는 <b>✓</b>로, 다음 목표는 점선 칸으로 보여요. 남은 시간과 지금 속도로 남은 날도 어림해 보여 줘요.</td></tr><tr><th>작은 링 셋</th><td><b>공부한 날</b>(기록을 센 날 가운데), <b>연속</b>(최근 7일을 7칸으로), <b>공부한 묶음</b>(전체 묶음 가운데).</td></tr><tr><th>지금 시각</th><td>오른쪽 맨 위. 내가 있는 곳과 배우는 나라 도시의 시계를 나란히 보여 주고 시차도 알려 줘요. 여러 나라에서 쓰는 언어는 도시가 몇 초마다 바뀌어요.</td></tr><tr><th>나의 순위</th><td><b>오늘 · 최근 7일 · 전체</b> 단추로 바꿔요. 1·2·3위 시상대와, 바로 위아래 사람 사이 내 자리, 한 등 올라가려면 몇 분 더 하면 되는지 보여 줘요. 학습자 수(첫 화면 숫자)와 같은 기준으로, 묶음 하나를 1분 넘게 공부한 사람만 순위에 들어가요.</td></tr><tr><th>최근 7일</th><td>오늘까지 7일 동안 날마다 공부한 분을 막대로 보여 줘요.</td></tr><tr><th>처음 열었을 때</th><td>아직 기록이 없어도 옆 칸은 내 기록이에요. 0부터 시작해서 공부한 만큼 올라가요.</td></tr><tr><th>시간 세는 법</th><td>화면을 쓰고 있거나 소리를 듣는 동안만 세요. 1분 동안 아무것도 안 하면 <b>쉬는 중</b>으로 바뀌고 멈춰요. 손대지 않고 소리만 틀어 두면 <b>10분</b>까지만 세요. <b>기기 연결</b>을 하면 연결한 기기의 시간이 합쳐지고, 같은 시각에 함께 켜 둔 시간은 한 번만 세요.</td></tr></table>`);
    B[HP+"-03-02"]=mk("의견 보내기",`<h2>이 앱 어때요?</h2><div class="sub2">짧은 만족도 설문</div><p>앱 평가 4개, 나에 대해 4개(선택), 바라는 점 1개예요. 이름 없이 보내지고, 모은 합계는 사용 통계에서 볼 수 있어요.</p><div id="svpage"></div>`);
    {/* v4.4 RYU: 한국어배우기처럼 도움말에 "통계·의견" 소분류 */const sc={id:"PH-C",name:"통계·의견",b:[HP+"-03-01",HP+"-03-02"],part:"PH",code:partNo(ph)+"-"+String(ph.subs.length+1).padStart(2,"0")};ph.subs.push(sc);SUBS[sc.id]=sc;/* v4.30 RYU: 새로고침해도 통계·의견 화면 그대로 (이 소분류는 S보다 늦게 생겨서 첫 메뉴로 돌아갔음) */if(saved.part==="PH"&&saved.sub===sc.id&&S.sub!==sc.id){S.part="PH";S.sub=sc.id;S.lastSub.PH=sc.id;try{render()}catch(_){}}}Object.assign(BLAB,{[HP+"-03-01"]:["사용 통계",""],[HP+"-03-02"]:["의견 보내기 (설문)",""]})}}

/* ---------- 내 학습 카드 ---------- */
{const sr=document.querySelector("#app>header")||document.querySelector(".search");if(sr&&!document.getElementById("mine")){sr.insertAdjacentHTML("afterend",`<div class="mine" id="mine"></div><div id="svbox"></div>`)}
 const hd=document.querySelector("#app header");if(hd&&!hd.querySelector(".elehd"))hd.insertAdjacentHTML("beforeend",`<img class="elehd" src="img/ele/main.webp" width="268" height="290" alt="">`)
 /* v1.25.0 RYU 2026-12-01: the bright circle at the hero top-right is now a designed flag (or symbol) of the language's country; the mascot moves a little left
    v1.26.0 RYU: that flag crossed with the Korean flag (friendship pin, same as JeyCampus v1.52.0), img/flag/x-<code>.svg from tools/flags/cross.py */
 if(hd&&!hd.querySelector(".hflag")&&window.LANG&&LANG.code){hd.classList.add("hasflag");hd.insertAdjacentHTML("beforeend",`<span class="hflag" aria-hidden="true"><img src="img/flag/x-${LANG.code}.svg" width="100" height="100" alt=""></span>`)}}
/* v1.21.0 RYU 2026-12-01: the 말풍선 친구 (top-right of the hero, 다음 새 묶음 card, help heads) blinks now and then, curious and waiting: a quick close-open every 2.5–6.5 s, sometimes twice in a row, and now and then a small head tilt. The closed-eye picture is a second webp swapped in for ~0.13 s; off with reduced motion and while the tab is hidden */
/* v1.21.2 RYU: blink kept with reduced motion (only the tilt stops); the closed eyes are a twin picture laid over the mascot */
(function(){const RM=matchMedia("(prefers-reduced-motion: reduce)");
 const Q="img.elehd,img.nxele,img.hhele,img.elep,#guide .wzh img",RE=/img\/ele\/(main|think)\.webp$/,L=new WeakMap();
 /* each mascot gets a twin <img> with the closed eyes, laid exactly over it and kept painted at opacity .001, so showing it is instant (swapping src waited for the decode and the eyes often never closed on screen) */
 const twin=e=>{let t=L.get(e);if(t&&t.parentNode!==e.parentNode){t.remove();t=null}
  if(!t){t=document.createElement("img");t.className="eleb";t.alt="";t.setAttribute("aria-hidden","true");t.src=e.getAttribute("src").replace(/\.webp$/,"-b.webp");e.after(t);L.set(e,t)}
  const cs=getComputedStyle(e);Object.assign(t.style,{left:e.offsetLeft+"px",top:e.offsetTop+"px",width:cs.width,height:cs.height,filter:"none",/* v1.115.0: no second shadow (it darkened the mascot's shadow at every blink) */zIndex:cs.zIndex==="auto"?"":cs.zIndex});t.style.translate=e.style.translate||"";const a=e.getBoundingClientRect(),b=t.getBoundingClientRect();if(b.width){t.style.left=e.offsetLeft+a.x-b.x+"px";t.style.top=e.offsetTop+a.y-b.y+"px"}return t};
 const vis=()=>[...document.querySelectorAll(Q)].filter(e=>RE.test(e.getAttribute("src")||"")&&e.complete&&e.offsetParent);
 const shut=(els,ms)=>{const ts=els.map(twin).filter(t=>t.complete&&t.naturalWidth);ts.forEach(t=>t.classList.add("on"));setTimeout(()=>ts.forEach(t=>t.classList.remove("on")),ms)};
 const tilt=e=>{e.classList.remove("eletilt");void e.offsetWidth;e.classList.add("eletilt")};
 let n=0;const tick=()=>{setTimeout(tick,2500+Math.random()*4000);if(document.hidden)return;const els=vis();if(!els.length)return;n++;
  els.forEach(twin);/* first round only makes the twins (they load and decode), later rounds blink */
  if(n<2)return;
  if(n%4===0&&!RM.matches)els.forEach(e=>{tilt(e);tilt(L.get(e))});
  shut(els,140+Math.random()*40);if(Math.random()<.25)setTimeout(()=>shut(vis(),120),300);
  /* v1.159.0 RYU 2026-12-12 "학습안내의 말랑이도 움직이고": the 학습안내 말랑이 (main or happy) also tilts every 4th round and does a small bounce every 3rd */
  if(!RM.matches)document.querySelectorAll("#guide .wzh img:not(.eleb)").forEach(e=>{if(!e.offsetParent||e.classList.contains("elejump"))return;const t=L.get(e),ok=t&&t.parentNode===e.parentNode?t:null;
   if(n%3===0)[e,ok].forEach(x=>{if(!x)return;x.classList.remove("eletilt","elebob");void x.offsetWidth;x.classList.add("elebob")});else if(n%4===0&&!RE.test(e.getAttribute("src")||""))tilt(e)})};
 setTimeout(tick,600);
 /* v1.114.0 RYU 2026-12-08: on the intro, a mouse over a mascot (v1.115.0: or a tap) makes it blink and hop (깡총) twice; mouse only (touch taps don't), no hop with reduced motion (the blink stays, same rule as the tilt) */
 const IQ=/img\/ele\/[a-z]+\.webp$/;
 const hop=ev=>{if(ev.type==="pointerover"&&ev.pointerType!=="mouse")return;const e=ev.target;if(!(e instanceof HTMLImageElement)||!e.closest("#intro,#guide .wzh")||e.classList.contains("eleb")||!IQ.test(e.getAttribute("src")||"")||e.classList.contains("elejump"))return;
  const t=RE.test(e.getAttribute("src"))?twin(e):null;
  if(t&&t.complete&&t.naturalWidth){t.classList.add("on");setTimeout(()=>t.classList.remove("on"),150);setTimeout(()=>{t.classList.add("on");setTimeout(()=>t.classList.remove("on"),120)},330)}
  /* v1.115.0: the hop plays even with "reduce motion" on (RYU's PC has it on and saw only the blink): it is short and only comes when the user points or taps */
  [e,t].forEach(x=>{if(!x)return;x.classList.remove("eletilt","elebob","elejump");void x.offsetWidth;x.classList.add("elejump")});
  setTimeout(()=>[e,t].forEach(x=>x&&x.classList.remove("elejump")),1020)};
 /* v1.115.0 RYU: a finger tap on the pad/phone does the same (mouse = hover, touch = tap) */
 document.addEventListener("pointerover",hop);
 /* v1.115.0 RYU: on the pad the mascot standing on the right card can be dragged left/right along that card (finger).
    The place is not kept: the intro is drawn fresh on every visit, so it starts at its own spot again */
 let dragged=0;
 /* v1.116.0 RYU: also with the mouse on PC and on the pad in landscape. Moved with the CSS translate property (the hop animates transform, so the two add up).
    Range: pad = the right card under it; PC language intro = the settings card under it; PC world screen = from the hero numbers box to where it stands.
    RYU: the place is remembered on this device (as a share of the range per layout, so it fits any width); window.elePlace() puts it back after each intro render */
 const PK="speakworld-elepos",pget=()=>{try{return JSON.parse(localStorage.getItem(PK))||{}}catch(_){return {}}};
 const area=e=>{const par=e.parentElement,R=x=>x&&x.getBoundingClientRect();e.style.translate="";const a=R(e),z=a.width/e.offsetWidth||1;
  const card=par.matches(".duo,.wduo")?par.lastElementChild:e.closest("#intro.w")?null:par.querySelector(".pass");let lo,hi;
  if(card){const c=R(card);lo=c.left;hi=c.right}else{const st=R(document.querySelector("#intro .hero .stats"));lo=st?st.right+12:a.left-200;hi=a.right;if(lo>a.left)lo=a.left}
  return {a,z,lo,hi,k:(e.closest("#intro.T")?"T":"D")+(e.closest("#intro.w")?"w":"")}};
 const setX=(e,px)=>{e.style.translate=px?px+"px 0":"";const t=L.get(e);if(t)t.style.translate=e.style.translate};
 window.elePlace=()=>{const e=document.querySelector("#intro img.elep");if(!e||!e.offsetParent)return;const r=pget(),A=area(e),f=r[A.k];if(f==null)return;
  const span=A.hi-A.lo-A.a.width;if(span<=0)return;setX(e,(A.lo+f*span-A.a.left)/A.z)};
 document.addEventListener("pointerdown",ev=>{if(ev.pointerType==="mouse"&&ev.button!==0)return;const e=ev.target;if(!(e instanceof HTMLImageElement)||!e.classList.contains("elep")||!e.closest("#intro"))return;
  const cur=e.style.translate,A=area(e);e.style.translate=cur;const tx0=parseFloat((cur||"0").split(" ")[0])||0,base=A.a.left,span=A.hi-A.lo-A.a.width;
  ev.preventDefault();const x0=ev.clientX;let moved=false,last=tx0;
  try{e.setPointerCapture(ev.pointerId)}catch(_){}
  const mv=m=>{const dx=m.clientX-x0;if(!moved&&Math.abs(dx)<6)return;moved=true;const left=Math.min(A.hi-A.a.width,Math.max(A.lo,base+tx0*A.z+dx));last=(left-base)/A.z;setX(e,last)};
  const up=()=>{e.removeEventListener("pointermove",mv);e.removeEventListener("pointerup",up);e.removeEventListener("pointercancel",up);
   if(moved){dragged=Date.now();if(span>0){const r=pget();r[A.k]=Math.round(1000*(base+last*A.z-A.lo)/span)/1000;try{localStorage.setItem(PK,JSON.stringify(r))}catch(_){}}}};
  e.addEventListener("pointermove",mv);e.addEventListener("pointerup",up);e.addEventListener("pointercancel",up)});
 /* v1.115.0 RYU 2026-12-08: a click (or a finger tap) makes the mascot say hello in the language, in a cute child's voice
    (img/ele/hi/<code>.mp3: Edge TTS female voice pitched up ×1.26 with ffmpeg; el = male voice ×1.6, rw = Swahili voice), with a speech bubble.
    The world screen (no language yet) says it in a different language each time */
 const HI={lo:["ສະບາຍດີ!","싸바이디!"],th:["สวัสดีค่ะ!","싸왓디 카!"],km:["សួស្តី!","쑤어쓰다이!"],vi:["Xin chào!","씬 짜오!"],id:["Halo!","할로!"],ne:["नमस्ते!","나마스떼!"],bn:["আসসালামু আলাইকুম!","앗살라무 알라이꿈!"],mn:["Сайн уу!","샌 오!"],sw:["Jambo!","잠보!"],rw:["Muraho!","무라호!"],en:["Hello!","헬로!"],es:["¡Hola!","올라!"],el:["Γεια σου!","야 수!"],zh:["你好！","니하오!"],ja:["こんにちは！","콘니치와!"]};
 let hiA=null,hiLast="";
 /* v1.159.0 RYU 2026-12-12 "학습안내의 말랑이도 … 터치하면 깡총": a tap or click on the 학습안내 말랑이 = hop + the same hello voice (its own speech bubble is already beside it, so no extra bubble) */
 document.addEventListener("click",ev=>{const e=ev.target;if(!(e instanceof HTMLImageElement)||e.classList.contains("eleb")||!e.closest("#guide .wzh")||!IQ.test(e.getAttribute("src")||""))return;
  const c=window.LANG&&HI[LANG.code]?LANG.code:"en";e.classList.remove("elejump");hop({type:"click",target:e});
  try{if(hiA)hiA.pause();hiA=new Audio("img/ele/hi/"+c+".mp3");hiA.setAttribute("playsinline","");const p=hiA.play();if(p&&p.catch)p.catch(()=>{})}catch(_){}});
 document.addEventListener("click",ev=>{const e=ev.target;if(!(e instanceof HTMLImageElement)||!e.closest("#intro")||!IQ.test(e.getAttribute("src")||""))return;
  if(Date.now()-dragged<400)return;
  const w=!!e.closest("#intro.w"),cs=Object.keys(HI).filter(c=>c!==hiLast);let c=!w&&window.LANG&&HI[LANG.code]?LANG.code:cs[Math.floor(Math.random()*cs.length)];hiLast=c;
  e.classList.remove("elejump");hop({type:"click",target:e});
  try{if(hiA)hiA.pause();hiA=new Audio("img/ele/hi/"+c+".mp3");hiA.setAttribute("playsinline","");const p=hiA.play();if(p&&p.catch)p.catch(()=>{})}catch(_){}
  let par=e.parentElement;while(par&&par.id!=="intro"){const ps=getComputedStyle(par);if(ps.display!=="contents"&&ps.position!=="static")break;par=par.parentElement}
  if(!par)return;document.querySelectorAll("#intro .elehi").forEach(b=>b.remove());
  const b=document.createElement("div");b.className="elehi";b.setAttribute("aria-hidden","true");b.innerHTML=`<b lang="${c}">${HI[c][0]}</b><small>${HI[c][1]}</small>`;par.appendChild(b);
  const a=e.getBoundingClientRect(),q=par.getBoundingClientRect();const z=q.width/par.offsetWidth||1;/* PC pages use CSS zoom: rects are zoomed, left/top are not */b.style.left=((a.left-q.left+a.width/2)/z-par.clientLeft+par.scrollLeft)+"px";b.style.top=((a.top-q.top)/z-par.clientTop+par.scrollTop)+"px";
  setTimeout(()=>{b.classList.add("out");setTimeout(()=>b.remove(),300)},1900)})})();
function track(id){if(!id||!B[id])return;/* v4.13: 도움말·라오스 같은 읽을거리도 통계에는 보냄 (phasaKAO처럼), 내 진도에는 넣지 않음 */if(B[id].info&&!B[id].rv){ST.lesson(id);return}ST.lesson(id,rec)}
/* v4.51 (v1.203.0부터 1분): 1분 넘게 본 묶음만 내 학습 기록에 (ST.lesson이 부름) */
function rec(id){const t=today();if(!SEEN[id]){SEEN[id]=t.d;store.set(LK+"seen",SEEN)}
  {const nd=MINE.addDay(DAYS,t.d);if(nd!==DAYS){DAYS=nd;store.set(LK+"days",DAYS)}}
  if(!t.s[id]){t.s[id]=1;store.set(LK+"td",t)}drawMine()}
const streak=()=>MINE.streak(DAYS);
function drawMine(){const box=document.getElementById("mine");if(!box)return;
  const L=LORDER(),{n,pct,bar}=MINE.prog(L,isSeen),nx=MINE.next(L,L.indexOf(curBun()),isSeen);
  const t=today(),tl=Object.keys(t.s).length,st=streak(),rv=revKeys().length;
  /* v1.93.0 RYU 2026-12-06: 공부 중에 뜨던 설문 카드 없앰 (설문은 도움말 > 의견 보내기에만) */
  box.innerHTML=/* v1.8.0 RYU: label on top, number below, unit small */`<div class="mn mn-st${st?" on":""}"><span class="ml">연속 학습</span><b><span class="fire" aria-hidden="true">🔥</span>${st}<em>일</em></b></div>`+
   `<div class="mn mn-pr"><span class="ml">내 진도</span><b>${pct}%<em>${n.toLocaleString()} / ${L.length.toLocaleString()} 묶음</em></b><div class="mbar"><i style="width:${bar}%"></i></div></div>`+
   `<div class="mn mn-td"><span class="ml">오늘 공부</span><b>${tl}<em>묶음${t.q?" · 퀴즈 "+t.q+"번":""}</em></b></div>`+
   (nx?`<button class="mn mn-nx" type="button" data-mine="next" data-id="${nx}"><small>NEXT</small><span>${esc(bname(nx))}</span><i aria-hidden="true">→</i>${ele("think","nxele")}</button>`:"")+
   ""}
document.addEventListener("click",e=>{const t=e.target.closest("[data-mine]");if(!t)return;e.stopPropagation();if(P.active)stopPlay();
  if(t.dataset.mine==="next"){goto(t.dataset.id);window.scrollTo({top:0})}
  else{S.mode="quiz";S.qkind="rev";S.quiz=null;S.q="";$("#q").value="";save();render();const s=document.getElementById("sheet");if(s)s.scrollIntoView({block:"start"})}},true);

/* ---------- 소분류 진도 막대 ---------- */
afterTop(function(){
  document.querySelectorAll("#subs .sub").forEach(b=>{const s=SUBS[b.dataset.sub];if(!s)return;const L=s.b.filter(BCOUNT);if(!L.length)return;const n=L.filter(isSeen).length;if(!n)return;
    b.insertAdjacentHTML("beforeend",`<i class="sprog${n===L.length?" full":""}" style="--p:${(100*n/L.length).toFixed(0)}%" title="${n} / ${L.length}"></i>`)})});

/* ---------- 폰: 팁을 그림 아래 버튼 안에 접기 ---------- */
let TIPOPEN=false;
afterBand(function(){const band=$("#band"),bx=band.querySelector(".box");band.classList.toggle("tipopen",TIPOPEN);
  if(bx&&!band.querySelector(".tiptog")){const n=bx.children.length;bx.insertAdjacentHTML("beforebegin",`<button class="tiptog" type="button" aria-expanded="${TIPOPEN}">팁 ${n}<i aria-hidden="true">▾</i></button>`)}});
document.addEventListener("click",e=>{const t=e.target.closest(".tiptog");if(!t)return;e.stopPropagation();TIPOPEN=!TIPOPEN;$("#band").classList.toggle("tipopen",TIPOPEN);t.setAttribute("aria-expanded",String(TIPOPEN))},true);

/* ---------- v1.7.0 RYU 2026-11-30: 묶음 머리 = 단어카드 모양 (제목 띠, 다른 묶음 단추, 주어+동사+목적어 칩, 예시 칩, 그림 높이) ---------- */
{afterBand(function(){const bd=$("#band"),bw=bd.querySelector(".brow"),o=bd.querySelector("#bsel option:checked");
  if(bw&&o){const id=o.value;bw.classList.add("bh");bw.insertAdjacentHTML("afterbegin",`<span class="bh-no" aria-hidden="true">${esc(bNo(id,isBig()))}</span><span class="bh-tt" aria-hidden="true"><b>${esc(o.dataset.ko)}</b>${o.dataset.lo?`<span class="lo">${esc(o.dataset.lo)}</span>`:""}</span><span class="bh-pick" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>${innerWidth>600?"다른 묶음":"묶음"}</span><i>▾</i></span>`)}
  /* 'A + B + C' (short Korean parts only) → coloured chips */
  const it=bd.querySelector(".bintro");if(it)it.innerHTML=it.innerHTML.replace(/[‘']([^’'<]{3,40})[’']/,(m,s)=>{const p=s.split(/\s*\+\s*/);if(p.length<2||p.length>4||p.some(x=>!x||x.length>8))return m;return `<span class="sx">${p.map((x,i)=>`<span style="--c:var(--sx${i+1})">${x}</span>`).join("<em>+</em>")}</span>`});
  /* tips ending in word(뜻) words: "label → word(뜻) word(뜻)." / "label: word(뜻), word(뜻)." / "… 빼고 word(뜻)." → label + word chips; other tips stay as text */
  const W=/<span class="lo">([^<]+)<\/span>\(([^()<]{1,16})\)/g;
  bd.querySelectorAll(".box p.bl").forEach(p=>{const h=p.innerHTML,m=h.match(/^(.+?)\s*(→|:)?\s*((?:<span class="lo">[^<]+<\/span>\([^()<]{1,16}\)[\s,.]*){1,6})$/);/* not when the label itself has arrows (before → after pairs) or, without → / :, other word(뜻) in the sentence */if(!m||/→/.test(m[1])||(!m[2]&&/<\/span>\(/.test(m[1])))return;m[2]=m[3];
    const ch=[...m[2].matchAll(W)].map(x=>`<span class="ni"><span class="lo">${x[1]}</span>${x[2]}</span>`);p.classList.add("ex");p.innerHTML=`<span class="bk">${m[1]}</span><span class="bch">${ch.join("")}</span>`});
  /* v1.20.0 RYU 2026-12-01: tips in 2 columns, balanced — the two with the most similar length on the top row, then the next most similar pair;
     with an odd count the one left over goes last and takes both columns (CSS .sp2, PC only) */
  {const bx=bd.querySelector(".bandtxt .box");if(bx){const L=[...bx.children].map((el,i)=>({el,i,n:el.textContent.replace(/\s+/g," ").trim().length+6*el.querySelectorAll(".ni").length}));const rows=[];
   while(L.length>1){let a=0,b=1,d=1e9;for(let x=0;x<L.length;x++)for(let y=x+1;y<L.length;y++){const k=Math.abs(L[x].n-L[y].n);if(k<d){d=k;a=x;b=y}}rows.push([L[a],L[b]]);L.splice(b,1);L.splice(a,1)}
   rows.forEach(r=>r.forEach(o=>bx.appendChild(o.el)));if(L.length){L[0].el.classList.add("sp2");bx.appendChild(L[0].el)}bx.classList.add("bal")}}
  const sv=bd.querySelector(".bandpic svg");if(sv)sv.setAttribute("preserveAspectRatio","xMidYMid slice")/* only stretched on PC (CSS ≥900px); elsewhere the picture keeps its own shape */});}

/* ---------- v1.35.0 RYU 2026-12-03 (B안): lesson head + settings = one compact card. Picture shrinks to a thumbnail in the title row
   with the bundle intro under the title; tips in one strip, each cell as wide as its text; settings bar = card footer, key hints off.
   Phone: thumbnail + title, intro full width below, tips folded under "알아두면 좋은 점 N ▾". Only on study bundles (settings bar shown). ---------- */
{const LH=document.getElementById("lhead"),CT=document.getElementById("controls");
 const on=()=>{if(LH)LH.classList.toggle("lh",!!CT&&!CT.hidden&&!!document.querySelector("#band .brow.bh"))};
 if(CT)new MutationObserver(on).observe(CT,{attributes:true,attributeFilter:["hidden"]});
 afterBand(function(){on();if(!CT||CT.hidden)return;const bd=$("#band"),bh=bd.querySelector(".brow.bh");if(!bh)return;const ph=innerWidth<=600;
  const pk=bh.querySelector(".bh-pick");if(pk)pk.innerHTML=`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>${ph?"묶음":"다른 묶음"}</span><i>▾</i>`;
  const tt=bh.querySelector(".bh-tt"),no=bh.querySelector(".bh-no"),pic=bd.querySelector(".bandpic"),it=bd.querySelector(".bintro"),bx=bd.querySelector(".bandtxt .box"),row=bd.querySelector(".bandrow");
  if(tt){const col=document.createElement("div");col.className="bhcol";tt.before(col);const top=document.createElement("div");top.className="bhtop";col.append(top);if(no)top.append(no);top.append(tt);if(it)(ph?bh:col).append(it)}
  if(pic)bh.prepend(pic);
  if(bx)[...bx.children].forEach((p,i)=>{p.dataset.n=i+1;p.style.setProperty("--g",Math.max(20,p.textContent.replace(/\s+/g," ").trim().length))});
  if(ph&&row){const t=bd.querySelector(".tiptog");if(bx)row.append(bx);if(t){row.insertBefore(t,bx||null);t.innerHTML=`<span>알아두면 좋은 점 ${bx?bx.children.length:""}</span><i aria-hidden="true">▾</i>`}}
  /* v1.107.5 RYU 2026-12-08: phone = no "알아두면 좋은 점 3" line; the 💡 ▾ button sits at the top right of the bundle intro (floats, text wraps) */
  if(ph&&it&&!it.hidden){const t=bd.querySelector(".tiptog");if(t){t.classList.add("tipfl");t.setAttribute("aria-label","알아두면 좋은 점 "+(bx?bx.children.length:""));it.prepend(t)}}
  /* v1.107.5 RYU: phone = Korean title and its local name on one line when both fit (else two lines as before) */
  if(ph&&tt){tt.classList.add("one");const b=tt.querySelector("b"),l=tt.querySelector(".lo");if(!b||!l||l.getBoundingClientRect().top>=b.getBoundingClientRect().bottom-2||tt.scrollWidth>tt.clientWidth+1||l.scrollWidth>l.clientWidth+1||l.getBoundingClientRect().right>tt.getBoundingClientRect().right+1)tt.classList.remove("one")}
  on()})
 /* v1.54.1 RYU 2026-12-04 ("폰 가로에서 묶음 목록이 엉뚱한 위치"): the head is built for phone (≤600px) or wider screens; turning the phone
    crosses that line, so rebuild the head when it does (it kept the portrait layout and the 묶음 button sat on the title) */
 {let ph0=innerWidth<=600,T0=0;addEventListener("resize",()=>{clearTimeout(T0);T0=setTimeout(()=>{const ph=innerWidth<=600;if(ph===ph0)return;ph0=ph;if(document.querySelector("#band .brow.bh")){document.querySelectorAll(".ddbg,.ddl,.ddtab").forEach(e=>e.remove());renderBand()}},150)})}}

/* ---------- 퀴즈 결과 화면 + 오답 노트 ---------- */
document.addEventListener("click",e=>{const t=e.target.closest("button");if(!t||t.dataset.opt===undefined||!S.quiz)return;const Q=S.quiz,q=Q.qs[Q.i];if(q&&Q.picked!==null&&q.got==null)q.got=q.opts[Q.picked]===q.answer});
const _renderAutoQuiz=renderAutoQuiz;renderAutoQuiz=function(){const Q=S.quiz;
  if(!Q||!Q.qs||!Q.qs.length||Q.i<Q.qs.length||!!Q.rev!==(S.qkind==="rev"))return _renderAutoQuiz();
  const N=Q.qs.length,R=Q.score,pct=N?Math.round(100*R/N):0,wrong=Q.qs.filter(q=>q.got===false);
  if(!Q.logged){Q.logged=1;TD=MINE.quiz(TD,t=>({d:t,s:{},q:0}));store.set(LK+"td",TD);/* 오늘 퀴즈 수 = 끝낸 퀴즈 모두, 복습도 (JeyCampus 방식, RYU 2026-11-28 v4.50) */if(!Q.rev&&!Q.again)ST.log("quiz",curBun(),R,N);setTimeout(drawMine,0)}
  const C=2*Math.PI*52,msg=pct===100?"완벽해요!":pct>=80?"잘했어요!":pct>=50?"좋아요, 조금만 더!":"다시 해 봐요.";
  const wq=q=>{const i=(q.key||"").indexOf("::"),bid=i>0?q.key.slice(0,i):"",w=bid&&B[bid]?B[bid].w.find(w=>w[0]===q.key.slice(i+2)):null;return w?[w[0],w[2],w[3]]:[q.answer,"",""]};
  return `${Q.rev?`<p class="qrev">오답 복습 · 남은 단어 ${revKeys().length}개</p>`:""}<div class="qend"><div class="qringw"><svg viewBox="0 0 120 120" class="qring"><circle cx="60" cy="60" r="52" class="qr0"/><circle cx="60" cy="60" r="52" class="qr1${pct>=80?" hi":pct<50?" lo":""}" stroke-dasharray="${C*pct/100} ${C}" transform="rotate(-90 60 60)"/></svg><div class="qrt"><b>${pct}%</b><span>${R} / ${N}</span></div></div><p class="qmsg">${msg}</p>${ele(pct>=80?"happy":pct>=50?"think":"try","qele")}</div>`+
   (wrong.length?`<div class="qwrong"><h3>다시 볼 단어</h3>${wrong.map(q=>{const w=wq(q);return `<div class="qw"><span class="lo">${esc(w[0])}</span><span class="r">${gmk(esc(w[1]))}</span><b>${esc(w[2])}</b></div>`}).join("")}</div>`:"")+
   `<div class="row qbtns"><button class="primary" id="retry" type="button">새 문제 풀기</button></div>`};/* v1.17.1 RYU 2026-12-01: 틀린 것만 다시 removed */
/* 오답 노트: 복습 탭 위에 단어 목록 (틀린 단어 + ☆), 하나씩 지울 수 있음 */
const _renderQuiz=renderQuiz;renderQuiz=function(){const html=_renderQuiz();if(S.qkind!=="rev")return html;const ks=revKeys();if(!ks.length)return html;
  const rows=ks.map(k=>{const i=k.indexOf("::"),bid=k.slice(0,i),w=B[bid].w.find(w=>w[0]===k.slice(i+2));return `<li><span class="lo">${esc(w[0])}</span><span class="r">${gmk(esc(w[2]))}</span><span class="m">${esc(w[3])}</span><span class="src">틀림</span><button type="button" class="wbgo" data-goto="${bid}" title="${esc(bname(bid))}">${bid}</button><button type="button" class="wbdel" data-wbdel="${esc(k)}" aria-label="목록에서 빼기">✕</button></li>`}).join("");
  const nb=`<details class="wbook"${S.wbOpen?" open":""}><summary>오답 노트 · ${ks.length}단어</summary><ul>${rows}</ul><p class="wbhint">퀴즈에서 틀린 단어예요. 복습 퀴즈에서 맞히면 ★(알게 된 낱말)로 빼거나 목록에 남길 수 있어요. 단어카드나 종합정리에서 ★ 한 단어도 빠져요.</p></details>`;
  const j=html.indexOf('<div class="quiz');return j<0?nb+html:html.slice(0,j)+nb+html.slice(j)};
document.addEventListener("toggle",e=>{if(e.target.classList&&e.target.classList.contains("wbook"))S.wbOpen=e.target.open},true);
document.addEventListener("click",e=>{const t=e.target.closest("[data-wbdel]");if(!t)return;e.stopPropagation();const k=t.dataset.wbdel;delete WRONG[k];store.set(LK+"wrong",WRONG);S.quiz=null;render()},true);
/* v1.11.0 RYU 2026-11-30: 확인퀴즈 redesign — head row (type pill + progress bar + n/N + ✓ score), question card (tint + left bar + ask pill),
   numbered choices with ✓/✕, feedback panel (word box + example + 다음 문제), PC card left | choices right; 받아쓰기 and 결과 match.
   v1.3.3 speaker rule kept: 뜻 고르기 from the start, other types after the answer. */
(()=>{
const wOf=q=>{const k=q.key||"",i=k.indexOf("::"),bid=i>0?k.slice(0,i):"";return bid&&B[bid]?B[bid].w.find(w=>w[0]===k.slice(i+2)):null};
const kindOf=q=>q.type==="뜻 고르기"?"mean":q.type==="듣고 고르기"?"listen":q.type==="빈칸 채우기"?"blank":"word";
const ASK={mean:"이 단어의 뜻은?",word:`알맞은 ${LANG.name}는?`,listen:"들은 단어를 고르세요",blank:"빈칸에 알맞은 단어는?"};
const ICON={mean:"가",word:"ㄱ→"+(LANG.short||"").slice(0,1),listen:"♪",blank:"_"};
const OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const qzHead=(type,i,n,score,segs)=>`<div class="qz-head"><span class="qz-type">${esc(type)}</span><div class="qz-bar${n>16?" cont":""}" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}">${n>16?`<i class="ok" style="width:${100*i/n}%"></i>`:segs.map(c=>`<i class="${c}"></i>`).join("")}</div><span class="qz-n"><b>${Math.min(i+1,n)}</b>/${n}</span><span class="qz-sc" aria-label="맞힌 개수">${OK}${score}</span></div>`;
const prev=renderAutoQuiz;
renderAutoQuiz=function(){const html=prev();const Q=S.quiz;if(!Q||!Q.qs||!Q.qs.length||Q.i>=Q.qs.length||html.indexOf('class="quiz"')<0)return html;
 const q=Q.qs[Q.i],done=Q.picked!==null,ok=done&&q.opts[Q.picked]===q.answer,k=kindOf(q),w=wOf(q),N=Q.qs.length;
 const segs=Q.qs.map((x,j)=>j<Q.i?(x.got?"ok":"no"):j===Q.i?(done?(ok?"ok":"no"):"cur"):"");
 let main="";
 if(k==="mean")main=`<span class="qz-w lo">${esc(q.say)}</span><span class="qz-r">${esc(q.rd)}</span>`;
 else if(k==="word")main=`<span class="qz-w ko">${esc(w?w[3]:"")}</span>`;
 else if(k==="listen")main=`<button class="qz-play" data-say="${esc(q.say)}" data-rd="${esc(q.rd)}" aria-label="소리 듣기">${SPK}<span>소리 듣기</span></button>`;
 else {const m=/<span class="blank">\?<\/span>/;main=`<span class="qz-s lo">${q.html.split('<span class="sub-ko">')[0].replace(m,done?`<span class="blank fill${ok?"":" no"}">${esc(q.answer)}</span>`:'<span class="blank">?</span>')}</span><span class="qz-r ko">${esc((q.html.match(/<span class="sub-ko">(.*?)<\/span>/)||[])[1]||"")}</span>`}
 const spk=(k==="mean"||(done&&k!=="listen"))?`<div class="qz-spk">${spkBtn(q.say,q.rd,"듣기")}</div>`:"";
 const card=`<div class="qz-card k-${k}"><span class="qz-ask">${ASK[k]}</span><div class="qz-main">${main}</div>${spk}</div>`;
 const opts=`<div class="opts qz-opts">${q.opts.map((o,j)=>{let c="";if(done){if(o===q.answer)c=" right";else if(j===Q.picked)c=" wrong";else c=" dim"}return `<button class="opt${q.lo?" lo":""}${c}" data-opt="${j}" ${done?"disabled":""}><span class="on">${j+1}</span><span class="ot">${esc(o)}</span>${c===" right"?`<span class="oi">${OK}</span>`:c===" wrong"?`<span class="oi">${NO}</span>`:""}</button>`}).join("")}</div>`;
 let fb="";
 if(done){const ex=w&&w[4]&&w[4][0],sent=k==="blank"?[q.say,q.rd,(q.html.match(/<span class="sub-ko">(.*?)<\/span>/)||[])[1]||""]:ex?[ex[0],ex[1],ex[2]]:null;
  const rv=ok&&Q.rev&&q.key?`<div class="rvseg" role="group" aria-label="복습 목록"><button type="button" data-rvrm="1" class="${Q.rm?"on":""}">★ 알게 됐어요</button><button type="button" data-rvrm="0" class="${Q.rm?"":"on"}">목록에 남기기</button></div>`:"";
  fb=`<div class="qz-fb ${ok?"ok":"no"}" role="status"><div class="qz-st"><span class="qz-ic">${ok?OK:NO}</span><b>${ok?"정답이에요!":"아쉬워요, 정답은"}</b>${ok||w?"":`<span class="qz-ans">정답 <b class="${q.lo?"lo":""}">${esc(q.answer)}</b></span>`}</div>
   ${w?`<div class="qz-wd">${spkBtn(w[0],w[2],"단어 듣기")}<span class="lo">${esc(w[0])}</span><span class="r">${gmk(esc(w[2]))}</span><span class="m">${esc(w[3])}</span></div>`:""}
   ${sent&&k!=="blank"?`<div class="qz-ex"><span class="qz-pill">예문</span><span class="lo">${hl(sent[0],w?w[0]:"")}</span><span class="ko">${esc(sent[2])}</span></div>`:""}
   ${rv}<button class="primary qz-next" id="next">${Q.i+1<N?"다음 문제":"결과 보기"}<span class="ar">→</span></button></div>`}
 return `<div class="quiz qz2${done?" done":""}">${qzHead(q.type,Q.i,N,Q.score,segs)}<div class="qz-grid">${card}${opts}</div>${fb}</div>`};
/* 받아쓰기: same head + card */
const pd=renderDict;renderDict=function(){let h=pd();const D=S.dict;if(!D||!D.L||D.i>=D.L.length)return h;
 const segs=D.L.map((x,j)=>j<D.i?(j%3===1?"no":"ok"):j===D.i?(D.done?(D.ok?"ok":"no"):"cur"):"");
 h=h.replace(/<div class="q-top">[\s\S]*?<\/div>\s*/,qzHead("받아쓰기",D.i,D.L.length,D.score,segs));
 h=h.replace('<p class="q-text">','<div class="qz-card k-dict"><span class="qz-ask">소리를 듣고 낱말을 순서대로 누르세요</span><p class="q-text">').replace(/<span class="sub-ko">소리를 듣고[^<]*<\/span><\/p>/,'</p></div>');
 return h.replace('class="quiz dict"','class="quiz dict qz2"')};
/* 결과: 다시 볼 단어 rows with a speaker */
const pr=renderAutoQuiz;renderAutoQuiz=function(){let h=pr();if(h.indexOf('class="qend"')<0)return h;
 return h.replace('<h3>다시 볼 단어</h3>','<h3 class="qz-sh">다시 볼 단어</h3>').replace(/<div class="qw"><span class="lo">([^<]*)<\/span><span class="r">([^<]*)<\/span>/g,(m,a,b)=>`<div class="qw">${spkBtn(a.replace(/&amp;/g,"&"),b,"듣기")}<span class="lo">${a}</span><span class="r">${b}</span>`)};
/* keys on the quiz tab: 1–4 = choice, Enter = 다음 문제 / 확인 (capture, before the 1–5 = 반복 횟수 keys) */
document.addEventListener("keydown",e=>{if(S.mode!=="quiz"||e.ctrlKey||e.metaKey||e.altKey||document.getElementById("kbhelp"))return;const t=e.target,tn=t&&t.tagName;if(tn==="INPUT"||tn==="TEXTAREA"||tn==="SELECT"||(t&&t.isContentEditable))return;
 if(/^[1-4]$/.test(e.key)){const b=document.querySelector('.qz2 [data-opt="'+(+e.key-1)+'"]');if(b){e.preventDefault();e.stopImmediatePropagation();if(!b.disabled)b.click()}return}
 if(e.key==="Enter"&&tn!=="BUTTON"&&tn!=="A"){const b=document.querySelector("#next,#dnext,#dcheck:not(:disabled)");if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}}},true);
})();

/* ---------- 화면(자동/밝게/어둡게)과 글자 크기 ---------- */
/* v1.186.0 (RYU 2026-12-16 정리 2단계, "앱 설정 어둡게 쪽으로 맞추기"): one dark path. <html data-theme> always says light or dark,
   also for 자동 (= the device's choice), so every dark rule is written once as [data-theme="dark"] (no OS-only @media copies, no runtime copy) */
{const R=document.documentElement,mq=matchMedia("(prefers-color-scheme: dark)"),dev=()=>mq.matches?"dark":"light";
 const fix=()=>{if(!R.hasAttribute("data-theme"))R.setAttribute("data-theme",dev())};
 new MutationObserver(fix).observe(R,{attributes:true,attributeFilter:["data-theme"]});fix();
 mq.addEventListener("change",()=>{let t="auto";try{t=PREF.theme||"auto"}catch(e){}if(t!=="light"&&t!=="dark")R.setAttribute("data-theme",dev())})}
/* 화면·글자 크기 단추: 공용 부품 core prefs (tools/core/prefs.js, 위 core 블록, 2026-11-28). 값은 lao-pref에 그대로 저장 */
/* v1.162.0 (RYU 2026-12-12 "새로고침하면 밝은 화면·다른 크기가 떴다가 바뀜"): a copy of this language's theme + text size under sw-pref-now, so index.html sets them before the first paint */
function prefNow(){try{localStorage.setItem("sw-pref-now",JSON.stringify({theme:PREF.theme||"auto",fz:PREF.fz||1}))}catch(e){}}
function applyPrefs(){PREFS.apply();prefNow()}
PREFS.init({get:()=>PREF,set:(k,v)=>{PREF[k]=v;store.set(LK+"pref",PREF);prefNow()},
  box:()=>{let box=document.getElementById("prefs");if(!box){const v=document.querySelector(".ver");if(!v)return null;v.insertAdjacentHTML("beforebegin",`<div class="prefs" id="prefs"></div>`);box=document.getElementById("prefs")}return box},
  after:()=>{if(S.mode==="cards")try{fitBig()}catch(_){}else try{fitNotes();placeTones()}catch(_){}}});prefNow();

/* ---------- 제목(또는 위 고정 줄의 SpeakWorld)을 누르면 첫 메뉴 첫 묶음, 맨 위로 ---------- */
for(const el of [document.querySelector("#app header .brand"),document.querySelector("#stick .strow > b")])if(el){el.style.cursor="pointer";el.setAttribute("role","link");el.setAttribute("tabindex","0");el.title="처음으로";
  const home=ev=>{if(ev)ev.stopPropagation();if(P.active)stopPlay();/* v4.17 RYU: the title opens the intro page */if(window.PL_INTRO){window.PL_INTRO();return}goto(PARTS[0].subs[0].b[0]);setTimeout(()=>window.scrollTo(0,0),60)};
  el.addEventListener("click",home);el.addEventListener("keydown",ev=>{if(ev.key==="Enter")home(ev)})}

/* ---------- 재생 기록 (통계) ---------- */
document.addEventListener("click",e=>{const t=e.target.closest("[data-playbundle]");if(t&&!P.active)ST.log("play",t.dataset.playbundle,t.dataset.chain?"chain":"bundle")},true);

/* ---------- render: 기록, 내 학습, 도움말 쪽 ---------- */
afterRender(function(){if(!S.q.trim()){const b=curBun();track(b);
  if(b===HP+"-03-01"){const x=document.getElementById("stbox");if(x)STP.page(x)}
  if(b===HP+"-03-02"){const x=document.getElementById("svpage");if(x)SV.form(x)}}
  drawMine()});
/* render(); RYU 2026-11-29 (faster start): the render() after the help-page wrapper below draws this too, so the main page is drawn twice at start, not three times */

/* ===== v1.109.0 RYU 2026-12-08: 도움말 = 지금 화면 (아래 단추 줄 ⌂ 🔍 ⚙ ▶ 묶음 ▶▶ 연속 ⌄, ⚙ 나의 학습 설정, 🔍 찾기 · 번역, 위 검색 칸·맨 아래 화면 설정 없음, H 키 목록).
   One patch for all 13 packs (their help pages are copies of one text), so a pack rebuild does not undo it. Pages found by title. */
{const N=LANG.name,WS=["lo","th","km"].includes(LANG.code),k=x=>`<kbd class="kc">${x}</kbd>`,pg=t=>Object.keys(B).filter(x=>x.startsWith(HP+"-0")).map(x=>B[x]).find(b=>b&&b.t===t);
 const p1=pg("처음 시작하기");if(p1&&p1.info&&!p1._hf){p1._hf=1;p1.info=p1.info
  .replace(/<p>맨 위 제목을 누르면[^<]*<\/p>/,`<p>왼쪽 위 <b>SpeakWorld</b> 로고나 아래 단추 줄의 <b>⌂</b>를 누르면 처음 화면(인트로)으로 가요. 배울 언어도 거기서 바꿔요.</p>`)
  .replace(/<th>③ 묶음<\/th><td>[^<]*<\/td>/,`<th>③ 묶음</th><td>묶음 제목 오른쪽 <b>≡ 다른 묶음</b>(폰은 <b>≡ ▾</b>)을 누르면 그 소분류의 묶음 목록이 나와요. 한 번 더 누르면 닫혀요.</td>`)
  .replace(/<th>이전·다음 묶음<\/th><td>화면 맨 아래 [^<]*/,"<th>이전·다음 묶음</th><td>묶음 맨 아래 <b>← 이전 묶음 / 다음 묶음 →</b> 칸. PC·패드는 "+k("&lt;")+" "+k("&gt;")+" 키, 이전·다음 종합정리는 "+k("[")+" "+k("]")+" 키 (종합정리가 아닌 묶음에서는 그 분류의 종합정리로). 폰에서는 화면을 ")
  .replace("(PC에서 묶음 이름 칸의 [ ] 안 번호와 같아요)","(묶음 제목 앞 번호와 같아요)")
  .replace(/<h3>검색<\/h3><p>맨 위 검색 칸에 ([^]*?)<\/p>/,(m,r)=>`<h3>찾기 · 번역</h3><p>아래 단추 줄의 <b>🔍</b>를 누르면 <b>찾기 · 번역</b> 화면이 열려요(PC·패드는 ${k("/")} 키). 찾기 칸에 ${r}</p><p>찾기 칸이 비어 있으면 아래에 <b>번역</b>이 나와요. 앱에 없는 말을 한국어 ↔ ${N}로 번역해요(🎤 말하기도 돼요). 기계 번역이라 중요한 말은 현지 분께 한 번 더 확인하세요.</p><p><b>✕</b>나 <b>🔍</b>를 한 번 더 누르면 공부하던 곳으로 돌아가요.</p>`)}
 const p2=pg("문장연습·단어카드·확인퀴즈");if(p2&&p2.info&&!p2._hf){p2._hf=1;p2.info=p2.info
  .replace(/(<th>문장연습<\/th><td>[^<]*?)<\/td>/,"$1 단어 오른쪽 <b>⇄ 단어 반복</b>을 누르면 그 단어와 예문을 차례로 들려줘요.</td>")
  .replace(/(<th>문장연습<\/th>)/,`<th>문장연습 ${k("S")}</th>`).replace(/<th>단어카드<\/th>/,`<th>단어카드 ${k("W")}</th>`).replace(/<th>확인퀴즈<\/th>/,`<th>확인퀴즈 ${k("Q")}</th>`)
  .replace(/<p>독음이나 뜻을 가리고 싶으면 문장연습 위의 가리기 버튼을 쓰세요\./,"<p>듣기 본문에서는 위의 <b>가리기</b> 버튼으로 "+N+"·독음·뜻을 가릴 수 있어요.")
  .replace("<h3>퀴즈 결과</h3>","<h3>공부 화면 고르기</h3><p>묶음 제목 아래 <b>문장연습 · 단어카드 · 확인퀴즈</b>에서 골라요. 고른 것이 색으로 채워져요. PC·패드는 "+k("S")+" "+k("W")+" "+k("Q")+" 키로도 바꿔요.</p><h3>퀴즈 결과</h3>")}
 const p3=pg("재생 방법");if(p3&&!p3._hf){p3._hf=1;p3.info=`<h2>재생 방법</h2><div class="sub2">듣기 버튼과 아래 단추 줄</div><table class="facts">`+
  `<tr><th>🔊</th><td>그 단어나 문장 하나를 정한 횟수만큼 들려줘요. 다시 누르면 멈춰요.</td></tr>`+
  `<tr><th>⇄ 단어 반복</th><td>문장연습에서 단어 오른쪽 단추. 그 단어와 예문을 차례로 들려줘요.</td></tr>`+
  `<tr><th>▶ 묶음 ${k("G")}</th><td>지금 묶음의 단어·예문·대화를 처음부터 끝까지 들려줘요.</td></tr>`+
  `<tr><th>▶▶ 연속 ${k("C")}</th><td>지금 묶음이 끝나면 다음 묶음으로 넘어가며 계속 들려줘요. 출퇴근길에 틀어 두기 좋아요.</td></tr>`+
  `<tr><th>❙❙ · ■</th><td>재생 중에는 ▶ 자리에 <b>❙❙ 일시정지/다시 재생</b>과 <b>■ 정지</b>가 나와요.</td></tr></table>`+
  `<h3>아래 단추 줄</h3><p>묶음 화면에서는 폰·패드·PC 모두 아래쪽에 단추 줄이 늘 떠 있어서, 위로 올라가지 않아도 돼요. 인트로(처음 화면)에서는 보이지 않아요.</p><table class="facts">`+
  `<tr><th>⌂</th><td>처음 화면(인트로)으로 가요. 배울 언어를 바꾸는 곳이에요.</td></tr>`+
  `<tr><th>🔍 ${k("/")}</th><td><b>찾기 · 번역</b> 화면을 열어요. 한 번 더 누르면 공부하던 곳으로 돌아가요.</td></tr>`+
  `<tr><th>⚙</th><td><b>나의 학습 설정</b> 창을 열어요. 반복·배속·음량·한국어 음성·화면·글자 크기를 여기서 바꿔요.</td></tr>`+
  `<tr><th>▶ 묶음 · ▶▶ 연속</th><td>위의 묶음 재생·연속 재생과 같아요.</td></tr>`+
  `<tr><th>⌄</th><td>오른쪽 아래 작은 단추로 줄어들어요. 누르면 다시 펼쳐져요.</td></tr></table>`+
  `<h3>⚙ 나의 학습 설정</h3><table class="facts">`+
  `<tr><th>반복</th><td>한 문장을 몇 번 들을지 정해요 (1~5회, ∞). 같은 문장은 짧게 쉬고 바로 반복해요.</td></tr>`+
  `<tr><th>배속</th><td>x 0.7(느리게)부터 x 2.0(빠르게)까지 0.1씩 바꿀 수 있어요.</td></tr>`+
  `<tr><th>음량</th><td>앱 소리 크기 (0~100%).</td></tr>`+
  (WS?`<tr><th>단어 띄우기</th><td>붙여 쓰는 ${N} 문장을 단어마다 띄어서 보여 줘요.</td></tr>`:"")+
  `<tr><th>한국어 음성</th><td>켜 두면 ${N} 다음에 한국어 뜻을 읽어 줘요. 끄면 ${N}만 들려줘요.</td></tr>`+
  `<tr><th>화면 · 글자 크기</th><td>자동·밝게·어둡게, A−·A·A+·A++ (내 학습과 화면 설정 쪽 참고).</td></tr></table>`}
 const p4=pg("키보드 단축키");if(p4&&!p4._hf){p4._hf=1;p4.info=p4.info
  .replace(/<tr><th><kbd class="kc">\?<\/kbd><\/th><td>단축키 목록 보기<\/td><\/tr>/,`<tr><th>${k("/")} ${k("?")}</th><td>찾기 · 번역</td></tr><tr><th>${k("H")}</th><td>단축키 목록 보기 (공부 상자 오른쪽 ⌨ ${k("H")} 단추와 같아요)</td></tr>`)
  .replace(/<td>단축키 목록 보기<\/td>/,`<td>단축키 목록 보기 (공부 상자 오른쪽 ⌨ ${k("H")} 단추와 같아요)</td>`)
  /* v1.113.0 RYU 2026-12-08: O = 나의 학습 설정 */.replace(/(<tr><th>(?:<kbd class="kc">\/<\/kbd> <kbd class="kc">\?<\/kbd>|[^<]*<kbd class="kc">\/<\/kbd>[^<]*<kbd class="kc">\?<\/kbd>[^<]*)<\/th>)/,`<tr><th>${k("O")}</th><td>나의 학습 설정 열기 · 닫기 (아래 ⚙ 단추와 같아요)</td></tr>$1`)
  /* v1.202.0 RYU 2026-12-17: V = ★ 별표 */.replace(/(<tr><th><kbd class="kc">O<\/kbd><\/th>)/,`<tr><th>${k("V")}</th><td>★ 별표 켜기 · 끄기 — 단어카드·종합정리에서 재생 중이거나 마지막으로 누른 낱말·문장</td></tr>$1`)}
 const p7=pg("내 학습과 화면 설정");if(p7&&!p7._hf){p7._hf=1;p7.info=`<h2>내 학습과 화면 설정</h2><div class="sub2">진도 보기, 글자 크기, 어두운 화면</div><table class="facts">`+
  `<tr><th>내 학습</th><td>맨 위 제목 띠의 카드예요. <b>🔥 연속 학습</b>(며칠째 이어서 공부했는지), <b>내 진도</b>(열어 본 묶음 수), <b>오늘 공부</b>(오늘 연 묶음·푼 퀴즈)를 보여 줘요. 묶음은 1분 넘게 보면 연 것으로 쳐요.</td></tr>`+
  `<tr><th>NEXT</th><td>아직 안 연 묶음 중 지금 묶음 다음 것을 알려 줘요(PC·패드). 누르면 바로 그 묶음으로 가요.</td></tr>`+
  `<tr><th>진도 막대</th><td>소분류 버튼 아래 가는 막대가 그 소분류에서 연 묶음의 비율이에요. 다 열면 초록색이 돼요.</td></tr>`+
  `<tr><th>화면</th><td>아래 단추 줄 <b>⚙</b> → <b>자동 · 밝게 · 어둡게</b>. 자동은 휴대폰·PC 설정을 따라요.</td></tr>`+
  `<tr><th>글자 크기</th><td>아래 단추 줄 <b>⚙</b> → <b>A− · A · A+ · A++</b>. 묶음 설명과 본문 글자가 커지거나 작아져요.</td></tr>`+
  `<tr><th>팁 💡</th><td>폰에서는 묶음 설명 오른쪽 위 <b>💡 ▾</b>를 누르면 팁이 펼쳐져요.</td></tr>`+
  `<tr><th>처음으로</th><td>왼쪽 위 <b>SpeakWorld</b> 로고나 아래 <b>⌂</b>를 누르면 처음 화면(인트로)으로 가요.</td></tr>`+
  `<tr><th>언어 바꾸기</th><td>처음 화면의 <b>배울 언어 고르기</b>에서 골라요. 폰에서는 오른쪽 위 <b>🌐 ${N} ▾</b> 단추로도 바꿔요. 진도·설정은 언어마다 따로 저장돼요.</td></tr>`+
  `<tr><th>사용 통계·설문</th><td>몇 명이 어떤 묶음을 보는지 이름 없이 모아요. 도움말 > <b>통계·의견</b> > <b>사용 통계</b>에서 합계와 학습 시간 순위(1·2·3위, 내 등수)를 보고, PC·패드 옆 칸(오늘 공부 목표 링, 시계, 순위, 최근 7일) 설명도 거기 있어요. 설문으로 의견을 보낼 수도 있어요.</td></tr></table>`}}
/* ===== v1.218.0 RYU 2026-12-19: 도움말을 지금 앱에 맞게 — 메뉴 구성 = 지금 메뉴 탭(번호·학습안내 포함), 이 앱은 묶음 수 = 지금 묶음 수(종합정리 포함), 처음 시작하기 대분류 줄,
   찾기·번역에 AI에게 묻기, 키보드 [ ] B, 재생 방법에 음성 명령 시험판, 음성 저장 쪽에 설치 단추·기기 연결. */
{const N=LANG.name,WS=["lo","th","km"].includes(LANG.code),k=x=>`<kbd class="kc">${x}</kbd>`,pg=t=>Object.keys(B).filter(x=>x.startsWith(HP+"-0")).map(x=>B[x]).find(b=>b&&b.t===t);
 const tabs=PARTS.map(p=>({no:partNo(p),ko:p.ko||p.name||"",d:p.desc||""}));tabs.push({no:GDNO,ko:"학습안내",d:"목적·실력·하루 시간을 고르면 있는 묶음으로 나만의 공부 길과 오늘 할 일을 만들어 줘요"});tabs.sort((a,b)=>a.no-b.no);
 const m=pg("메뉴 구성");if(m&&!m._v218){m._v218=1;m.info=`<h2>메뉴 구성</h2><div class="sub2">${tabs.length}개 대분류</div><p>메뉴 탭 왼쪽 위의 작은 숫자가 대분류 번호예요. 묶음 번호(예: 1-03-02)의 맨 앞 숫자와 같아요.</p><table class="facts">`+tabs.map(t=>`<tr><th>${t.no} ${t.ko}</th><td>${t.d}</td></tr>`).join("")+`</table>`}
 const a=pg("이 앱은");if(a&&!a._v218){a._v218=1;const n=Object.keys(B).filter(id=>!id.startsWith(HP+"-")&&BCOUNT(id)).length;a.info=a.info.replace(/(<th>묶음<\/th><td>)[^<]*(<\/td>)/,`$1${n.toLocaleString("ko-KR")}개${typeof RVW!=="undefined"?" (소분류마다 끝의 종합정리 포함)":""}$2`)
  .replace(/(<h3>이렇게 공부해요<\/h3><p>[^]*?<\/p>)/,`$1<p>무엇부터 할지 모르겠으면 메뉴 ${GDNO}번 <b>학습안내</b>에서 목적과 하루 시간을 고르세요. 나만의 공부 길과 오늘 할 일이 나와요.</p>`)}
 const p1=pg("처음 시작하기");if(p1&&!p1._v218){p1._v218=1;p1.info=p1.info.replace(/(<th>① 대분류<\/th><td>)[^<]*(<\/td>)/,`$1맨 위 메뉴: ${tabs.map(t=>t.ko).join(", ")}. 탭 왼쪽 위 작은 숫자가 번호예요.$2`)
  .replace(/(<p><b>✕<\/b>나 <b>🔍<\/b>를 한 번 더 누르면)/,`<p>세 번째 카드 <b>AI에게 묻기</b>에서는 궁금한 말을 AI에게 한국어로 물어볼 수 있어요(도움말 › 앱 사용법 › AI에게 묻기).</p>$1`)}
 const p4=pg("키보드 단축키");if(p4&&!p4._v218){p4._v218=1;p4.info=p4.info.replace(/(<tr><th><kbd class="kc">&lt;<\/kbd>[^]*?<\/tr>)/,`$1<tr><th>${k("[")} ${k("]")}</th><td>이전 · 다음 종합정리</td></tr>`+(WS?`<tr><th>${k("B")}</th><td>단어 띄우기 켜기 · 끄기</td></tr>`:""))}
 const p3=pg("재생 방법");if(p3&&!p3._v218){p3._v218=1;p3.info+=`<h3>음성 명령 (시험판)</h3><p>⚙ 학습 설정의 <b>음성 명령 시험판</b>을 켜면 손을 쓰지 않고 말로 움직여요. 먼저 <b>“말랑아”</b>라고 부른 뒤 <b>다음 · 이전 · 다시 · 멈춰 · 계속 · 다음 묶음 · 이전 묶음</b>이라고 말해요(“말랑아 다음”처럼 한 번에 말해도 돼요). 앱을 닫으면 다시 꺼져요. 이어폰·잠금 화면의 ⏭ ⏮ 단추는 다음 · 이전 문장이에요.</p>`}
 const p6=pg("음성 저장과 오프라인");if(p6&&!p6._v218){p6._v218=1;p6.info=p6.info.replace(/(<th>홈 화면에 추가<\/th><td>[^<]*)/,"$1 브라우저로 열었을 때는 아래 단추 줄의 <b>설치</b> 단추를 누르면 기기에 맞는 설치 방법이 나와요.")
  .replace(/(<th>기록<\/th><td>[^<]*)/,"$1 다른 기기와 기록을 합치려면 ⚙ 학습 설정의 <b>기기 연결</b>을 쓰세요.")}}
/* ===== v4.6 RYU 2026-11-26: 도움말 쪽 디자인 = 영역별 카드 묶음 + 화면 캡처 (KoJey 방식, img/help, tools/help_shots.js) ===== */
const HELPSHOTS={/* v1.109.0 (2026-12-08): shots of the current screens, tools/help_shots.js v5 */"처음 시작하기":[["menu","① 대분류 ② 소분류"],["band","③ 다른 묶음 ④ 팁 💡"],["search","🔍 찾기 · 번역"]],
 "문장연습·단어카드·확인퀴즈":[["dlg","문장연습"],["cards","단어카드"],["quizres","퀴즈 결과"]],
 "재생 방법":[["dock","아래 단추 줄 (위: 평소 · 아래: 재생 중)"]],
 "키보드 단축키":[["keys","PC·패드 공부 상자: S W Q 키, ⌨ H 단축키 목록"]],
 "내 학습과 화면 설정":[["mine","내 학습 카드 (폰)"],["sets","⚙ 화면 · 글자 크기"]],
 /* v1.218.0 (2026-12-19): new pages, tools/help_shots.js v6 */"학습안내와 오늘 할 일":[["guide","학습안내: 나에게 맞추기 · 오늘 할 일"]],"종합정리":[["review","종합정리: 하 · 중 · 상, 관련 낱말 종이띠"]],
 "녹음하고 비교하기":[["rec","🎙 녹음 뒤 원음과 비교"]],"AI에게 묻기":[["ai","🔍 찾기 · 번역의 AI에게 묻기"]],"기기 연결":[["sync","⚙ 학습 설정 › 기기 연결"]]};
function helpDeco(art,bid){if(!art||art.dataset.deco)return;art.dataset.deco="1";art.classList.add("hdeco");
  const h2=art.querySelector(":scope>h2"),s2=h2&&h2.nextElementSibling&&h2.nextElementSibling.classList.contains("sub2")?h2.nextElementSibling:null;
  if(h2){const hd=document.createElement("div");hd.className="hhd";art.prepend(hd);hd.append(h2);if(s2)hd.append(s2);hd.insertAdjacentHTML("afterbegin",`<img class="hhele" src="img/ele/main.webp" alt="" loading="lazy">`)}
  const sh=HELPSHOTS[(B[bid]||{}).t],HI=LANG.helpimg||"img/help/";if(sh&&h2){const f=document.createElement("div");f.className="shots";f.innerHTML=sh.map(([n,c])=>`<figure class="shot${n==="keys"?" wide":""}"><img class="hl-l" src="${HI}${n}.jpg?v=218" alt="${esc(c)}" loading="lazy"><img class="hl-d" src="${HI}${n}-d.jpg?v=218" alt="" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`).join("");
    const first=art.querySelector(":scope>h3");if(first)first.before(f);else art.append(f);f.insertAdjacentHTML("beforebegin","<h3>화면 보기</h3>")}
  art.querySelectorAll(":scope>table.facts").forEach(t=>{const g=document.createElement("div");g.className="hgrid";
    for(const tr of t.querySelectorAll("tr")){const th=tr.querySelector("th"),td=tr.querySelector("td");if(!th||!td)continue;const c=document.createElement("div");c.className="hc";c.innerHTML=`<b class="hct">${th.innerHTML}</b><div class="hcd">${td.innerHTML}</div>`;g.append(c)}
    if(g.children.length>=5)g.classList.add("many");if([...g.querySelectorAll(".hcd")].every(x=>x.textContent.length<=40))g.classList.add("short");t.replaceWith(g)});
  [...art.children].filter(e=>e.tagName==="H3").forEach(h3=>{const box=document.createElement("div"),bb=document.createElement("div");box.className="hbox";bb.className="hbb";h3.before(box);box.append(h3,bb);
    let n=box.nextSibling;while(n&&!(n.nodeType===1&&(/^H[23]$/.test(n.tagName)||n.classList.contains("hbox")))){const x=n.nextSibling;bb.append(n);n=x}});
  const lead=[...art.children].find(e=>e.tagName==="P");if(lead&&!lead.closest(".hbox"))lead.classList.add("hlead");
  art.querySelectorAll(":scope>.hbox").forEach((bx,i)=>{bx.dataset.c=String(i%4);bx.querySelector("h3").insertAdjacentHTML("afterbegin",`<i class="hnum">${i+1}</i>`)})}
{afterRender(function(){const b=curBun();if(!S.q.trim()&&new RegExp("^"+HP+"-0[12]-").test(b))helpDeco(document.querySelector("#view article.info"),b)})}
render();
/* v4.48 bundle address: a new bundle on screen adds "#id" to the address (a history step, so ← back returns to the bundle before); the first visit without an address keeps it clean. ← back to that first step reopens the bundle it showed */
{let HB=curBun();const HB0=HB;afterRender(function(){if(S.q.trim())return;const b=curBun();if(b===HB)return;HB=b;try{history.pushState(null,"","#"+LANG.code+"/"+b)}catch(e){location.hash=LANG.code+"/"+b}});
addEventListener("hashchange",()=>{if(S.q.trim()&&Date.now()-(window.SR_TAP||0)<900)return;/* v1.155.2: not right after a tap in the search results */const r=hashBun(),id=r?r[0]:location.hash.length<2?HB0:null;if(!id||(id===curBun()&&!S.q.trim()))return;if(P.active)stopPlay();const s=Object.values(SUBS).find(x=>x.b.includes(id));S.part=s.part;S.sub=s.id;S.bun[s.id]=id;S.q="";$("#q").value="";S.quiz=null;HB=id;save();render();window.scrollTo({top:0})})}

// 당겨서 새로고침 (RYU 2026-11-27): the shared part core/ptr.js
/* v1.2.4 RYU 2026-11-29 (A안, as JeyCampus): on PC and iPad the key list is one ⌨ button in the play row; it opens the key list (same as ?) */
(function(){const kb=document.getElementById("kbinfo");if(!kb)return;kb.querySelectorAll(".kbbtn").forEach(x=>x.remove());const b=document.createElement("button");b.type="button";b.className="kbbtn";b.title="키보드 단축키 (H)";b.setAttribute("aria-label","키보드 단축키");b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 13.5h.01M18 13.5h.01M8.5 14.5h7"/></svg><span class="kc">H</span>';b.addEventListener("click",()=>document.dispatchEvent(new KeyboardEvent("keydown",{key:"h",bubbles:true})));kb.insertBefore(b,kb.querySelector("label"))})();

/* v1.32.0 lesson dock, as JeyCampus v1.63 / PhasaKAO v3.52 (RYU 2026-12-02, 시안 A안 https://claude.ai/artifact/VVosjmZiV8Mg9QENxwjqZ9): phones, iPads and (v1.33.0) PC
   keep one bar at the bottom of the lesson screens, never on the intro: 홈 · 뒤로 | 반복 · 배속 | 묶음 재생 (playing: 일시정지/재개 · 정지) · ⌄.
   It takes the player bar's place (the player stays in the page, invisible, with the dock's height, so centerEl still places the line above it).
   iPhone: the bar sits lower, into the home-bar strip (inset − 14px). ⌄ = a small pill at the bottom right, kept on this device (sw-dock = min). */
(function(){const PCF=matchMedia("(hover:hover) and (pointer:fine)"),H=document.documentElement,KEY="sw-dock";
  const SV={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',back:'<path d="m14.5 5.5-7 6.5 7 6.5"/>',min:'<path d="m6 9.5 6 6 6-6"/>',
    rep:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    keys:'<rect x="2.5" y="6" width="19" height="12.5" rx="2.4"/><path d="M6.2 10h.01M10.1 10h.01M13.9 10h.01M17.8 10h.01M8.4 14.6h7.2"/>',
    set:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'};
  const FI={play:'<path d="M7 4.5v15l13-7.5z"/>',pause:'<rect x="5.5" y="4.5" width="4.5" height="15" rx="1"/><rect x="14" y="4.5" width="4.5" height="15" rx="1"/>',stop:'<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/>'};
  const ic=k=>'<span class="ico" aria-hidden="true">'+(FI[k]?'<svg viewBox="0 0 24 24" fill="currentColor">'+FI[k]+'</svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+SV[k]+'</svg>')+'</span>';
  const st=document.createElement("style");
  st.textContent='#dock{display:none}html.dkon:not(.introon):not(.introwait) #dock{display:block}'+
    'html.dkon:not(.introon) body{padding-bottom:var(--dkh,0px)}'+
    'html.dkon #player{visibility:hidden!important;pointer-events:none!important;height:var(--dkp,56px)!important;box-sizing:border-box!important}'+
    '#dock .dkbar{position:fixed;left:0;right:0;bottom:0;z-index:30;box-sizing:border-box;display:flex;align-items:center;gap:6px;background:var(--sheet);color:var(--ink);border-top:1px solid var(--line);box-shadow:0 -6px 22px rgba(10,30,60,.10);'+
      'padding:7px max(10px,env(safe-area-inset-right,0px)) max(7px,calc(env(safe-area-inset-bottom,0px) - 14px)) max(10px,env(safe-area-inset-left,0px));font-size:14px;font-weight:600;line-height:1}'+
    '#dock button{flex:none;height:40px;min-width:40px;border-radius:12px;border:1px solid var(--line);background:var(--raise,var(--bg));color:var(--ink);display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 9px;font:inherit;font-weight:600;white-space:nowrap;-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer}'+
    '#dock button:disabled{opacity:.35}#dock .ico,#dock .ico svg{width:18px;height:18px;display:inline-flex}#dock .dkrep .ico,#dock .dkrep .ico svg{width:15px;height:15px}'+
    '#dock .dksep{width:1px;height:24px;background:var(--line);flex:none}'+
    '#dock .dkt{flex:1;min-width:0;font-weight:500;font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none}'+
    '#dock .dkgo,#dock .dkpa{flex:1;min-width:0;background:var(--accent);border-color:var(--accent);color:var(--sheet)}'+
    '#dock .dkmin{border-color:transparent;background:transparent;color:var(--muted);min-width:30px;padding:0 3px}'+
    '#dock .dkst,#dock .dkpa{display:none}#dock.play .dkst,#dock.play .dkpa{display:inline-flex}#dock.play .dkgo,#dock.noplay .dkgo{display:none}#dock .dksp{display:none}#dock.noplay:not(.play) .dksp{display:block;flex:1}'+
    '@media (max-width:560px){#dock .dkgo .bt,#dock .dkpa .bt{display:none}#dock .dkgo .ico,#dock .dkgo .ico svg,#dock .dkpa .ico,#dock .dkpa .ico svg{width:20px;height:20px}}'+
    '@media (min-width:561px){#dock .dkbar{left:calc(max(16px,env(safe-area-inset-left,0px)) + max(0px,(100% - 1000px)/2));right:calc(max(16px,env(safe-area-inset-right,0px)) + max(0px,(100% - 1000px)/2));border:1px solid var(--line);border-bottom:0;border-radius:18px 18px 0 0;padding:8px 14px max(8px,calc(env(safe-area-inset-bottom,0px) - 10px));gap:8px}'+
      '#dock button{height:44px;min-width:44px;padding:0 12px;font-size:15px}#dock.play .dkt{display:block}#dock.play .dkpa{flex:none}#dock .dkgo{flex:none;padding:0 18px}#dock:not(.play) .dksp{display:block;flex:1}}'+
    '#dock .dkmi{display:none;position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:max(14px,calc(env(safe-area-inset-bottom,0px) - 6px));z-index:30;align-items:center;gap:4px;height:46px;padding:0 5px 0 4px;border-radius:23px;background:var(--accent);color:var(--sheet);box-shadow:0 6px 18px rgba(10,30,60,.28)}'+
    '#dock .dkmi button{background:transparent;border:0;color:inherit;height:36px;font-size:13px;padding:0 10px;max-width:58vw}#dock .dkmi .dkmt{overflow:hidden;text-overflow:ellipsis;display:block}'+
    '#dock .dkmi .dkmp{width:36px;min-width:36px;padding:0;border-radius:50%;background:rgba(255,255,255,.2)}#dock .dkmi .ico,#dock .dkmi .ico svg{width:16px;height:16px}'+
    '#dock.min .dkbar{display:none}#dock.min .dkmi{display:flex}' +
    /* PC: thinner bar and top menu, about 2/3 (RYU 2026-12-02) */
    '@media (hover:hover) and (pointer:fine){#dock .dkbar{padding-top:4px;padding-bottom:4px}#dock button{height:32px;min-width:32px;font-size:14px;border-radius:10px}#dock .dkgo{padding:0 14px}#dock .dksep{height:20px}' +
      'html body #stick.stick .stin{padding-top:3px!important;padding-bottom:3px!important}html body #stick.stick #stickG.groups{padding-top:3px!important}html body #stick.stick #stickG.groups .group{padding-top:4px!important;padding-bottom:5px!important}}'+
    /* v1.34.0 PC 900px+: the page is zoomed 1.3 here (1.1 in JeyCampus / PhasaKAO), so the bar's buttons and the small pill are zoomed back to
       the same size as theirs; the bar itself keeps the card width */
    '@media (hover:hover) and (pointer:fine) and (min-width:900px){#dock .dkbar>*,#dock .dkmi{zoom:calc(1.1/1.3)}#dock .dkbar{padding-top:3.4px;padding-bottom:3.4px}}';
  document.head.appendChild(st);
  const dock=document.createElement("div");dock.id="dock";dock.setAttribute("role","toolbar");dock.setAttribute("aria-label","학습 단추");
  /* v1.107.0 (RYU 2026-12-08, phone 시안 A): on phones the bar is ⌂ · 🔍 · ⚙ (학습 설정 sheet) · ▶ 묶음 · ▶▶ 연속 · ⌄ — no 뒤로, no 반복·배속 chips
     (they are in the ⚙ sheet). .dkset and .dkpair show only up to 600px (index.html v1.107.0); PC and iPad keep the bar as it was. */
  const DBL='<span class="ico" aria-hidden="true"><svg viewBox="0 0 30 24"><path d="M2 4.5v15l13-7.5z" fill="currentColor" opacity=".42"/><path d="M11 4.5v15l13-7.5z" fill="currentColor" stroke="var(--dkpb,#fff)" stroke-width="1.8" stroke-linejoin="round"/></svg></span>';
  dock.innerHTML='<div class="dkbar"><button type="button" class="dkhome" aria-label="처음 화면">'+ic("home")+'</button><button type="button" class="dkset" aria-label="학습 설정">'+ic("set")+'</button><button type="button" class="dkkey" aria-label="키보드 단축키" title="키보드 단축키 (H)">'+ic("keys")+'</button><button type="button" class="dkback" aria-label="뒤로">'+ic("back")+'</button><span class="dksep"></span>'+
    '<button type="button" class="dkrep" aria-label="반복 횟수">'+ic("rep")+'<span></span></button><button type="button" class="dkrate" aria-label="재생 속도"><span></span></button><span class="dkt"></span><span class="dksp"></span>'+
    '<span class="dkpair"><button type="button" class="dkgo1" aria-label="묶음 재생">'+ic("play")+'<span class="lb">묶음</span></button><button type="button" class="dkch" aria-label="연속 재생">'+DBL+'<span class="lb">연속</span></button></span>'+
    '<button type="button" class="dkgo" aria-label="묶음 재생">'+ic("play")+'<span class="bt">묶음 재생</span></button><button type="button" class="dkpa"></button><button type="button" class="dkst" aria-label="정지">'+ic("stop")+'</button>'+
    '<button type="button" class="dkmin" aria-label="작게">'+ic("min")+'</button></div><div class="dkmi"><button type="button" class="dkmx" aria-label="단추 보기"><span class="dkmt"></span></button><button type="button" class="dkmp" aria-label="재생"></button></div>';
  document.body.appendChild(dock);
  const q=c=>dock.querySelector(c),lbl=id=>{const s=document.getElementById(id),o=s&&s.options[s.selectedIndex];return o?o.textContent.replace(/^x /,"×"):""};
  const playB=()=>document.querySelector('#bact [data-playbundle]:not([data-chain])');
  const pauseT=()=>P.hold!=null?"계속":P.paused?"재개":"일시정지";
  const toggle=()=>{if(!P.active)return;if(P.hold!=null)releaseHold();else setPaused(!P.paused);upd()};
  let isMin=false;try{isMin=localStorage.getItem(KEY)==="min"}catch(e){}
  const setMin=v=>{isMin=v;try{v?localStorage.setItem(KEY,"min"):localStorage.removeItem(KEY)}catch(e){}upd()};
  const stack=[];
  q(".dkhome").onclick=()=>{try{if(P.active)stopPlay()}catch(e){}window.PL_INTRO&&window.PL_INTRO()};
  q(".dkback").onclick=()=>{if(stack.length>1)history.back()};
  q(".dkrep").onclick=e=>window.SW_DIAL&&window.SW_DIAL(document.getElementById("repSel"),e.currentTarget);
  q(".dkrate").onclick=e=>window.SW_DIAL&&window.SW_DIAL(document.getElementById("rateSel"),e.currentTarget);
  q(".dkgo").onclick=()=>{const b=playB();if(b)b.click()};
  q(".dkgo1").onclick=()=>{const b=playB();if(b)b.click()};q(".dkch").onclick=()=>{const b=document.querySelector('#bact [data-playbundle][data-chain]');if(b)b.click()};
  q(".dkset").onclick=()=>{window.SW_SETS&&window.SW_SETS.open()};
  /* v1.225.0 (RYU 2026-12-22): ⌨ next to ⚙ on PC and pad = the H key's list */q(".dkkey").onclick=e=>{e.currentTarget.blur();document.dispatchEvent(new KeyboardEvent("keydown",{key:"h",bubbles:true}))};
  q(".dkpa").onclick=toggle;q(".dkst").onclick=()=>{stopPlay();upd()};q(".dkmin").onclick=()=>setMin(true);q(".dkmx").onclick=()=>setMin(false);
  q(".dkmp").onclick=()=>{if(P.active)toggle();else{const b=playB();if(b)b.click()}};
  function upd(){
    H.classList.toggle("dkon",true);/* v1.33.0: PC too (RYU 2026-12-02) */
    const play=!!P.active,pt=document.getElementById("pt"),ptx=pt?pt.textContent.trim():"";
    dock.classList.toggle("play",play);dock.classList.toggle("min",isMin);dock.classList.toggle("noplay",!playB());
    q(".dkrep span:last-child").textContent=lbl("repSel");q(".dkrate span").textContent=lbl("rateSel");
    const pa=q(".dkpa"),on=play&&!P.paused&&P.hold==null;pa.innerHTML=ic(on?"pause":"play")+'<span class="bt">'+pauseT()+'</span>';pa.setAttribute("aria-label",pauseT());
    q(".dkmp").innerHTML=ic(on?"pause":"play");
    q(".dkback").disabled=stack.length<2;
    q(".dkt").textContent=play?ptx:"";q(".dkmt").textContent=play?ptx:lbl("repSel")+" · "+lbl("rateSel");
    requestAnimationFrame(()=>{const bh=isMin?0:dock.firstChild.getBoundingClientRect().height;H.style.setProperty("--dkh",(isMin?70:bh+8)+"px");H.style.setProperty("--dkp",(isMin?70:bh)+"px")})}
  const seen=()=>{const b=curBun();if(!b||stack[stack.length-1]===b)return;if(stack[stack.length-2]===b)stack.pop();else stack.push(b)};
  {afterRender(function(){try{seen();upd()}catch(e){}})}
  const mo=new MutationObserver(()=>upd());const pl=document.getElementById("player");
  if(pl){mo.observe(pl,{attributes:true,attributeFilter:["hidden"],childList:true,subtree:true,characterData:true})}
  mo.observe(document.getElementById("bact"),{childList:true});
  ["repSel","rateSel"].forEach(id=>{const s=document.getElementById(id);if(s)s.addEventListener("change",upd)});
  try{PCF.addEventListener("change",upd)}catch(e){}addEventListener("resize",upd);addEventListener("hashchange",()=>setTimeout(()=>{seen();upd()},0));
  seen();upd()})();
/* iPad (RYU 2026-12-02, photos): after turning the iPad, iOS kept the old zoom, so the page stayed wide or off centre and fixed parts
   (the intro, the bottom bar) were drawn halfway up the screen. At start and whenever the width changes a lot, the zoom is locked
   for a moment (that resets it to 1) and any sideways scroll goes back to 0. Pinch zoom works again right after */
(function(){var m=document.querySelector('meta[name="viewport"]');if(!m)return;var c=m.content,w=innerWidth,tm=0;
  function reset(){m.content=c.replace(/,?\s*maximum-scale=[^,]*/,"")+",maximum-scale=1";clearTimeout(tm);tm=setTimeout(function(){m.content=c;if(window.scrollX)window.scrollTo(0,window.scrollY)},400)}
  function fix(){if(Math.abs(innerWidth-w)<60)return;w=innerWidth;reset()}
  addEventListener("orientationchange",function(){setTimeout(function(){w=-999;fix()},250)});addEventListener("resize",fix);
  addEventListener("pageshow",function(e){if(e.persisted)reset()});reset()})();
/* v1.63.2 RYU 2026-12-04: the 횟수 / 배속 selects take no mouse events (html.cdd), so the hover look is set here: .hv on the one under the mouse */
(function(){if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;let cur=null;const set=s=>{if(s===cur)return;if(cur)cur.classList.remove("hv");cur=s;if(s)s.classList.add("hv")};
document.addEventListener("mousemove",e=>{const o=e.target.closest&&e.target.closest("#controls .opts");if(!o){set(null);return}let hit=null;for(const s of o.querySelectorAll("select.bsel")){const r=s.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){hit=s;break}}set(hit)},{passive:true});
document.addEventListener("mouseleave",()=>set(null))})();
/* v1.65.0 RYU 2026-12-04 (option B): the sticky bar's side maps on a wide computer screen. The SVGs carry stand-in colours (#010101 …, see tools/world/stick-map.mjs);
   here they get the theme's accent / sheet / muted / bar colours. Shown only when the room beside the menu is at least 200px (about 1700px windows and wider) */
(function(){const mq=matchMedia("(hover:hover) and (pointer:fine) and (min-width:900px)"),st=document.getElementById("stick"),app=document.getElementById("app");if(!st||!app)return;
 const c=window.LANGCODE||"lo",si=st.querySelector(".stin");let svg=null,key="",busy=false;
 const col=v=>{const t=document.createElement("i");t.style.cssText="position:absolute;width:0;height:0;color:var("+v+")";app.appendChild(t);const r=getComputedStyle(t).color;t.remove();return r};
 const bar=()=>{const t=document.createElement("i");t.style.cssText="position:absolute;width:0;height:0;background:var(--tbar)";app.appendChild(t);const r=getComputedStyle(t).backgroundColor;t.remove();return r};
 const paint=()=>{if(!svg)return;const k=[col("--accent"),col("--sheet"),col("--muted"),bar()];const kk=k.join();if(kk===key)return;key=kk;
  const f=s=>'url("data:image/svg+xml,'+encodeURIComponent(s.replace(/#010101/g,k[0]).replace(/#020202/g,k[0]).replace(/#030303/g,k[1]).replace(/#040404/g,k[2]).replace(/#050505/g,k[3]))+'")';
  st.style.setProperty("--sbw",f(svg[0]));st.style.setProperty("--sbr",f(svg[1]))};
 const side=()=>{if(!mq.matches||st.hidden){return}const r=si.getBoundingClientRect();if(!r.width)return;const z=si.offsetWidth/r.width,sd=(document.documentElement.clientWidth-r.width)/2*z;
  st.style.setProperty("--side",sd.toFixed(1)+"px");const on=sd>=200;st.classList.toggle("sbmap",on&&!!svg);
  if(on&&!svg&&!busy){busy=true;Promise.all(["w","r"].map(x=>fetch("img/stick/"+c+"-"+x+".svg").then(q=>q.ok?q.text():Promise.reject()))).then(a=>{svg=a;paint();side()}).catch(()=>{})}};
 new MutationObserver(()=>{side();paint()}).observe(st,{attributes:true,attributeFilter:["hidden"]});
 new MutationObserver(()=>{key="";paint()}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class"]});
 matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{key="";paint()});
 addEventListener("resize",side,{passive:true})})();
/* v1.69.3 (RYU 2026-12-04): on phones the header reads "[logo] SpeakWorld | 라오스어" on one line — the part after the comma is wrapped so CSS can hide it there */
(function(){
  function split(){var e=document.getElementById("hdsub");if(!e||e.querySelector(".hs2"))return;var t=e.textContent,i=t.indexOf(",");if(i<0)return;
    var a=document.createElement("span");a.className="hs2";a.textContent=t.slice(i);e.textContent=t.slice(0,i);e.appendChild(a);}
  function go(){split();var e=document.getElementById("hdsub");if(e&&window.MutationObserver)new MutationObserver(split).observe(e,{childList:true,characterData:true,subtree:true});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
/* v1.70.0 (RYU 2026-12-04): word-card front — the word parts sit under one hairline drawn at the same height in every card of a set, listed with dots (not chips), tight lines */
(function(){if(typeof fitBig!=="function")return;var fb=fitBig;
  function cardLine(){document.querySelectorAll(".cards").forEach(function(g){var hs=[].slice.call(g.querySelectorAll(".face .fr>.hcs"));if(!hs.length)return;
    hs.forEach(function(h){h.style.marginTop=""});var cs=g.querySelectorAll(".card");if(cs.length<2||cs[0].getBoundingClientRect().top!==cs[1].getBoundingClientRect().top)return;/* one column (phone): no alignment */var top=hs.map(function(h){var f=h.parentElement,r=f.getBoundingClientRect(),k=f.offsetHeight?r.height/f.offsetHeight:1;return (h.getBoundingClientRect().top-r.top)/(k||1)}),m=Math.max.apply(null,top);
    hs.forEach(function(h,i){h.style.marginTop=Math.max(0,m-top[i]).toFixed(1)+"px"})})}
  /* v1.70.2: card back starts below the ☆/speaker buttons */
  function backPad(){document.querySelectorAll(".cards .card").forEach(function(c){var f=c.querySelector(".card-foot"),b=c.querySelector(".face>.bk");if(!f||!b)return;b.style.paddingTop="";
    var r=b.getBoundingClientRect(),k=b.offsetHeight?r.height/b.offsetHeight:1,d=(f.getBoundingClientRect().bottom-r.top)/(k||1);if(d>0)b.style.paddingTop=(d+4).toFixed(1)+"px"})}
  fitBig=function(){fb.apply(this,arguments);cardLine();backPad()};
})();
/* v1.70.3 (RYU 2026-12-04): header subtitle bottom lines up with the app name's bottom (text baselines measured) */
(function(){function fix(){var b=document.querySelector("header .eyebrow .lt b"),h=document.getElementById("hdsub");if(!b||!h)return;h.style.removeProperty("--hd-dy");
  if(getComputedStyle(h).display==="none")return;var bl=function(e){var r=document.createRange();r.selectNodeContents(e);var x=r.getClientRects();return x.length?x[x.length-1].bottom:0};
  var k=h.getBoundingClientRect().height/(h.offsetHeight||1)||1,d=(bl(b)-bl(h))/k;if(Math.abs(d)<.5)return;h.style.setProperty("--hd-dy",d.toFixed(1)+"px")}
  function go(){fix();document.fonts&&document.fonts.ready.then(fix);addEventListener("resize",function(){clearTimeout(fix.t);fix.t=setTimeout(fix,150)})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();})();
/* core xlate BEGIN: from tools/core/xlate.js (node tools/core/xlate-embed.js); do not edit between BEGIN and END */
/* core xlate v1.7 (RYU 2026-12-05; v1.1 server voice for 듣기, v1.2 reading of machine output, v1.3 C.log per machine call for stats, v1.4 C.say app clips first, v1.5 count a sentence after 3 s, v1.6 말하기 one recognizer, always ends, v1.7 words show while speaking). Translation page: Korean <-> the app's other language, made in SpeakWorld first and shared with PhasaKAO and JeyCampus
   (they copy this file unchanged; when ported, the master moves to kor-app src/core like the other core parts).
   Shows sentences the app already has (offline, native voice, link to the lesson) and a machine translation from the shared server
   (Cloudflare Pages Function /api/tr of SpeakWorld, Microsoft Translator; the key stays on the server). No app names, data or colours here:
   everything app-specific comes from XLATE.init(cfg):
     a, b      the two languages {code, name, tag, tts}: a = the language typed first (SpeakWorld: Korean; KAO/Jey: the learner's language)
     find(q, code)  -> [{t, rd, ko, id, where}] app sentences like the text q written in language code (t = study-language text, ko = Korean)
     spk(t, rd)     -> HTML of the app's own speaker button for an app sentence (native clip)
     go(id)         -> attributes of a button that opens that lesson (e.g. data-goto="1-03-05")
     voice     address of the voice server ("/api/tts"): 듣기 plays its mp3, the device voice only if it fails
     read(t, code)  -> Korean reading (한글 독음) of a machine translation into the study language, or "" (optional)
     api       server address ("/api/tr" or "https://speakworld.pages.dev/api/tr")
     open()    the app shows the page (its own render), then calls XLATE.mount(el)
     L         labels (Korean defaults below)
   Look: core xlate CSS (classes .xl-*), shared tokens only (--accent, --sheet, --line, --muted, --ink, --ts-*, --tzn). */
(function(){
  if (window.XLATE) return;
  var C = {}, st = {dir: 0, text: "", out: null, err: "", busy: false}, cache = {}, tmr = 0, seq = 0, root = null;
  var D = {title: "번역", lead: "앱에 있는 문장을 먼저 찾고, 없으면 기계 번역으로 바꿔 드려요.", swap: "방향 바꾸기", clear: "지우기", mic: "말하기",
    ph: "번역할 말을 쓰세요", wait: "번역 중…", empty: "번역이 여기에 나와요", mt: "기계 번역", back: "다시 {a}로:", listen: "듣기", copy: "복사", copied: "복사했어요",
    big: "크게 보여 주기", bigS: "크게", same: "앱에 있는 비슷한 문장", sameS: "원어민 음성으로 들을 수 있어요", n: "{n}개", none: "앱에 비슷한 문장이 없어요.",
    nokey: "기계 번역은 아직 준비 중이에요. 앱에 있는 문장만 보여요.", off: "인터넷에 연결되지 않아 앱에 있는 문장만 보여요.", fail: "번역 서버가 답하지 않아요. 잠시 뒤 다시 해 보세요.",
    show: "{b} · 현지 분께 보여 주세요", reply: "답 받기", close: "닫기", btn: "번역",
    note: "기계 번역은 틀릴 수 있어요. 병원·안전처럼 중요한 말은 위의 앱 문장을 쓰거나 현지 분께 한 번 더 확인하세요. 번역할 글은 번역 서버로 보내지고 저장되지 않아요."};
  var I = {tr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>',
    sw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h18"/><path d="m17 20 4-4-4-4"/><path d="M21 16H3"/></svg>',
    spk: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    cp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    big: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>'};
  var MAX = 300;
  function L(k, o){ var s = (C.L && C.L[k]) || D[k]; for (var x in o || {}) s = s.split("{" + x + "}").join(o[x]); return s; }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function src(){ return st.dir ? C.b : C.a; } function dst(){ return st.dir ? C.a : C.b; }
  function q(s){ return root && root.querySelector(s); }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function page(){
    var a = src(), b = dst();
    return '<section class="xl" aria-label="' + esc(L("title")) + '">' +
      '<div class="xl-head"><div><h2>' + I.tr + esc(L("title")) + '</h2><p>' + esc(L("lead")) + '</p></div>' +
      '<div class="xl-pair"><span class="xl-lang"><em>' + esc(a.tag) + '</em>' + esc(a.name) + '</span><button type="button" class="xl-swap" aria-label="' + esc(L("swap")) + '" title="' + esc(L("swap")) + '">' + I.sw + '</button><span class="xl-lang"><em>' + esc(b.tag) + '</em>' + esc(b.name) + '</span></div></div>' +
      '<div class="xl-grid"><div class="xl-card"><div class="xl-lab"><span>' + esc(a.name) + '</span><button type="button" class="xl-b ic gh xl-clr" aria-label="' + esc(L("clear")) + '">' + I.x + '</button></div>' +
      '<textarea class="xl-in" rows="3" maxlength="' + MAX + '" lang="' + esc(a.code) + '" placeholder="' + esc(L("ph")) + '"></textarea>' +
      '<div class="xl-foot"><span class="cnt"></span>' + (SR ? '<button type="button" class="xl-b gh xl-mic">' + I.mic + '<span>' + esc(L("mic")) + '</span></button>' : '') + '</div></div>' +
      '<div class="xl-card out" aria-live="polite"><div class="xl-lab"><span class="xl-ol"></span></div><div class="xl-o"></div><div class="xl-foot xl-acts"></div></div></div>' +
      '<div class="xl-from"></div>' +
      '<p class="xl-note">' + I.info + '<span>' + esc(L("note")) + '</span></p></section>';
  }
  function exact(t){ var f = function(s){ return String(s || "").toLowerCase().replace(/[\s.,!?¿¡。、，！？…"'“”‘’·-]/g, ""); }; var k = f(t); if (!k) return null;
    var r = (st.hits || []).filter(function(h){ return f(st.dir ? h.ko : h.t) === k || f(st.dir ? h.t : h.ko) === k; }); return r[0] || null; }
  function drawOut(){
    if (!root) return; var b = dst(), o = q(".xl-o"), acts = q(".xl-acts"), lab = q(".xl-ol"), t = st.text.trim();
    var hit = !st.dir && t ? exact(t) : null;   /* typed Korean that is exactly an app sentence: show the app's own text, reading and voice */
    var res = hit ? {t: hit.t, rd: hit.rd, app: hit} : st.out;
    if (res && !res.app && !res.rd && C.read && !st.dir) try{ res.rd = C.read(res.t, b.code) || ""; }catch(e){}   /* v1.2: Korean reading of a machine translation (app words, then spelling rules) */
    lab.textContent = b.name.toUpperCase() + (res && !res.app ? " · " + L("mt") : "");
    if (!t){ o.innerHTML = '<div class="xl-ph">' + esc(L("empty")) + '</div>'; acts.innerHTML = ""; return; }
    if (!res){ o.innerHTML = '<div class="xl-ph">' + esc(st.busy ? L("wait") : (st.err ? L(st.err) : L("empty"))) + '</div>'; acts.innerHTML = ""; return; }
    o.innerHTML = '<div class="t" lang="' + esc(b.code) + '">' + esc(res.t) + '</div>' + (res.rd ? '<div class="r">' + esc(res.rd) + '</div>' : '') +
      (res.back && !res.app ? '<div class="bk">' + esc(L("back", {a: src().name})) + ' <b>' + esc(res.back) + '</b></div>' : '');
    var say = res.app ? C.spk(res.app.t, res.app.rd).replace(/^<button /, '<button data-xl="1" ') : ((C.voice || window.speechSynthesis) && b.tts ? '<button type="button" class="xl-b xl-say">' + I.spk + '<span>' + esc(L("listen")) + '</span></button>' : '');
    if (res.app) say = '<span class="xl-appsay">' + say + '<span>' + esc(L("listen")) + '</span></span>';
    acts.innerHTML = say + '<button type="button" class="xl-b xl-cp">' + I.cp + '<span>' + esc(L("copy")) + '</span></button><button type="button" class="xl-b xl-bigb">' + I.big + '<span class="lg">' + esc(L("big")) + '</span><span class="sm">' + esc(L("bigS")) + '</span></button>';
    st.res = res;
  }
  function drawFrom(){
    var f = q(".xl-from"); if (!f) return; var h = st.hits || [];
    if (!st.text.trim()){ f.hidden = true; return; } f.hidden = false;
    f.innerHTML = '<div class="fh"><b>' + esc(L("same")) + '</b><span>' + (h.length ? esc(L("sameS")) + ' · ' + esc(L("n", {n: h.length})) : esc(L("none"))) + '</span></div>' +
      h.map(function(r){ return '<div class="xl-row">' + C.spk(r.t, r.rd) + '<div class="xl-tx"><div class="t1">' + esc(r.t) + '</div>' + (r.rd ? '<div class="rd">' + esc(r.rd) + '</div>' : '') + '<div class="ko">' + esc(r.ko) + '</div></div>' +
        '<button type="button" class="xl-go" ' + C.go(r.id) + '>' + esc(r.where || r.id) + ' <i aria-hidden="true">→</i></button></div>'; }).join("");
  }
  function count(){ var c = q(".cnt"); if (c) c.textContent = st.text.length + " / " + MAX; }
  /* v1.5 (RYU 2026-12-05: fixing a typo counted again): one count per sentence = a machine result that stays 3 s with the
     text unchanged, once per text per visit (C.log) */
  var logged = {}, ltmr = 0;
  function logLater(key, t, from, to, via){ if (!C.log) return; clearTimeout(ltmr);
    ltmr = setTimeout(function(){ if (logged[key] || st.text.trim() !== t || !root || !root.isConnected) return; logged[key] = 1; try{ C.log({from: from, to: to, n: t.length, via: via}); }catch(e){} }, 3000); }
  function run(){
    var t = st.text.trim(); st.out = null; st.err = ""; st.hits = t ? (C.find(t, src().code) || []).slice(0, 5) : [];
    drawFrom(); count();
    if (!t || (!st.dir && exact(t))){ st.busy = false; drawOut(); return; }
    var key = src().code + ">" + dst().code + ":" + t;
    if (cache[key]){ st.out = cache[key]; drawOut(); return; }
    if (!C.api){ st.err = "nokey"; drawOut(); return; }
    if (navigator.onLine === false){ st.err = "off"; drawOut(); return; }
    st.busy = true; drawOut(); var my = ++seq; var src0 = src().code, dst0 = dst().code;
    fetch(C.api, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({text: t, from: src().code, to: dst().code, back: 1})})
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ j.status = r.status; return j; }); })
      .then(function(j){ /* v1.5: counted later by logLater (3 s on screen) */ if (j.t && my === seq) logLater(key, t, src0, dst0, j.via || "");
        if (my !== seq) return; st.busy = false;
        if (j.t){ st.out = cache[key] = {t: j.t, back: j.back || ""}; } else st.err = j.status === 503 ? "nokey" : "fail"; drawOut(); })
      .catch(function(){ if (my !== seq) return; st.busy = false; st.err = navigator.onLine === false ? "off" : "fail"; drawOut(); });
  }
  function later(){ clearTimeout(tmr); st.text = q(".xl-in").value; count(); tmr = setTimeout(run, 450); }
  /* v1.1: the server's voice first (C.voice, e.g. "/api/tts"; many devices have no Swahili/Khmer voice), then the device voice */
  var VA = null;
  function devVoice(t, code){ try{ var s = window.speechSynthesis; s.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = code; var v = s.getVoices().filter(function(v){ return v.lang.replace("_", "-").toLowerCase().indexOf(code.split("-")[0].toLowerCase()) === 0; })[0]; if (v) u.voice = v; s.speak(u); }catch(e){} }
  function tts(t, code){
    var L2 = dst(); /* v1.4: the app's own clips first (C.say returns true when it plays them) */ try{ if (C.say && C.say(t, L2.code)) return; }catch(e){}
    if (!C.voice){ devVoice(t, code); return; }
    try{ if (VA){ VA.pause(); } VA = new Audio(C.voice + (C.voice.indexOf("?") < 0 ? "?" : "&") + "l=" + encodeURIComponent(L2.code) + "&t=" + encodeURIComponent(t)); VA.setAttribute("playsinline", "");
      var a = VA, done = false, fb = function(){ if (done) return; done = true; devVoice(t, code); };
      a.onerror = fb; var p = a.play(); if (p && p.catch) p.catch(fb); }catch(e){ devVoice(t, code); }
  }
  function showBig(){
    var r = st.res; if (!r) return; var d = document.createElement("div"), b = dst();
    d.className = "xl-big"; d.setAttribute("role", "dialog");
    d.innerHTML = '<div class="top"><span>' + esc(L("show", {b: b.name})) + '</span><button type="button" class="xl-b ic gh xl-bx" aria-label="' + esc(L("close")) + '">' + I.x + '</button></div>' +
      '<div class="t" lang="' + esc(b.code) + '">' + esc(r.t) + '</div>' + (r.rd ? '<div class="r">' + esc(r.rd) + '</div>' : '') + '<div class="ko">' + esc(st.text.trim()) + '</div>' +
      '<div class="bot">' + (r.app ? '<span class="xl-appsay">' + C.spk(r.app.t, r.app.rd) + '<span>' + esc(L("listen")) + '</span></span>' : ((C.voice || window.speechSynthesis) && b.tts ? '<button type="button" class="xl-b xl-say">' + I.spk + '<span>' + esc(L("listen")) + '</span></button>' : '')) +
      '<button type="button" class="xl-b xl-rep">' + I.sw + '<span>' + esc(L("reply")) + '</span></button></div>';
    try{ var z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; if (z !== 1) d.style.zoom = String(1 / z); }catch(e){}
    d.addEventListener("click", function(e){ var t = e.target.closest("button"); if (!t) return;
      if (t.classList.contains("xl-bx")){ d.remove(); return; }
      if (t.classList.contains("xl-say")){ tts(r.t, dst().tts); return; }
      if (t.classList.contains("xl-rep")){ d.remove(); swap(true); } });
    (root.closest("#app") || document.body).appendChild(d);
  }
  function swap(clear){
    micOff();
    var o = st.res && st.res.t; st.dir = st.dir ? 0 : 1; st.text = clear ? "" : (o || st.text); st.out = null; st.res = null;
    root.innerHTML = page(); bind(); q(".xl-in").value = st.text; run(); if (clear) q(".xl-in").focus();
  }
  /* v1.6 (RYU 2026-12-05 "말하기 단추가 한 번 쓰면 꺼지지 않고 말도 못 받음"): one recognizer at a time. A press while listening stops it;
     every way it can end (result, error, no speech, end, 12 s watchdog) clears the button, and a new press always starts from a fresh one */
  var REC = null, RTM = 0;
  function micOff(btn){ clearTimeout(RTM); var r = REC; REC = null; if (r){ r.onresult = r.onerror = r.onend = null; try{ r.abort(); }catch(e){} } if (btn) btn.classList.remove("on"); var b = q(".xl-mic"); if (b) b.classList.remove("on"); }
  function mic(btn, inp){
    if (REC){ var r0 = REC; try{ r0.stop(); }catch(e){ micOff(btn); } RTM = setTimeout(function(){ micOff(btn); }, 1500); return; }
    var r; try{ r = new SR(); }catch(e){ return; } REC = r;
    /* v1.7 (RYU 2026-12-05 "폰은 느리거나 안 받아주는 느낌"): words show while speaking (interim results); the translation starts on the final text */
    var base = inp.value ? inp.value.replace(/\s+$/, "") + " " : "";
    r.lang = src().tts || src().code; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = function(ev){ var fin = "", tmp = ""; for (var i = 0; i < ev.results.length; i++){ var x = ev.results[i], t0 = x && x[0] ? x[0].transcript : ""; if (x.isFinal) fin += t0; else tmp += t0; }
      inp.value = (base + fin + tmp).slice(0, MAX); st.text = inp.value; count(); if (fin && !tmp){ base = inp.value.replace(/\s+$/, "") + " "; later(); } };
    r.onerror = function(){ if (REC === r) micOff(btn); };
    r.onend = function(){ if (REC === r){ micOff(btn); later(); } };
    btn.classList.add("on"); RTM = setTimeout(function(){ if (REC === r) micOff(btn); }, 12000);
    try{ r.start(); }catch(e){ micOff(btn); }
  }
  function bind(){
    var inp = q(".xl-in");
    inp.addEventListener("input", later);
    root.querySelector(".xl").addEventListener("click", function(e){
      var t = e.target.closest("button"); if (!t) return;
      if (t.classList.contains("xl-swap")){ swap(false); return; }
      if (t.classList.contains("xl-clr")){ inp.value = ""; later(); inp.focus(); return; }
      if (t.classList.contains("xl-say")){ tts(st.res.t, dst().tts); return; }
      if (t.classList.contains("xl-cp")){ try{ navigator.clipboard.writeText(st.res.t); }catch(x){} var s = t.querySelector("span"), o = s.textContent; s.textContent = L("copied"); setTimeout(function(){ s.textContent = o; }, 1400); return; }
      if (t.classList.contains("xl-bigb")){ showBig(); return; }
      if (t.classList.contains("xl-mic") && SR){ mic(t, inp); return; }
    });
  }
  window.XLATE = {
    init: function(cfg){ C = cfg || {}; },
    /* the page inside el; keeps what was typed when the app draws it again */
    mount: function(el){ micOff(); root = el; el.innerHTML = page(); bind(); q(".xl-in").value = st.text; count(); run(); },
    open: function(){ C.open && C.open(); },
    /* the 번역 button at the right end of the app's search box (RYU 2026-12-05: B) */
    button: function(box){ if (!box || box.querySelector(".xl-hbtn")) return; var b = document.createElement("button"); b.type = "button"; b.className = "xl-hbtn"; b.title = L("title");
      b.innerHTML = I.tr + '<span>' + esc(L("btn")) + '</span>'; b.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); C.open && C.open(); }); box.appendChild(b); box.classList.add("xl-has"); },
    /* the same as an icon beside the sticky bar's search icon */
    stickButton: function(after){ if (!after || after.parentNode.querySelector(".xl-sbtn")) return; var b = document.createElement("button"); b.type = "button"; b.className = "xl-sbtn"; b.setAttribute("aria-label", L("title")); b.title = L("title");
      b.innerHTML = I.tr; b.addEventListener("click", function(e){ e.stopPropagation(); C.open && C.open(); }); after.parentNode.insertBefore(b, after.nextSibling); },
    focus: function(){ var i = q(".xl-in"); if (i) try{ i.focus({preventScroll: true}); }catch(e){} }
  };
})();
/* core xlate END */
/* v1.73.0 (RYU 2026-12-05): 번역 page (core xlate above). Opened by the 번역 button at the right end of the search box (RYU chose B) or the icon
   beside the sticky bar's search icon; address #<code>/tr. Korean <-> this language; app sentences first (native clip, link to the lesson),
   then Microsoft machine translation through functions/api/tr.js (key in Cloudflare; without it only app sentences show). */
(function(){
  if(!window.XLATE)return;let XO=false;const R=document.documentElement;
  const NS=/[\s.,!?¿¡。、，！？…"'“”‘’·:;()\[\]\-—–~]+/g;
  const grams=s=>{s=String(s||"").toLowerCase().replace(NS,"");const a=new Set();if(s.length===1)a.add(s);for(let i=0;i<s.length-1;i++)a.add(s.slice(i,i+2));return a};
  let IX=null,DF=null;
  function index(){if(IX)return IX;IX=[];DF={k:new Map(),t:new Map()};const seen=new Set();
    const ad=(id,t,rd,ko)=>{if(!t||!ko||seen.has(t))return;seen.add(t);const x={id,t,rd:rd||"",ko,k:grams(ko),f:grams(fold(t))};IX.push(x);for(const g of x.k)DF.k.set(g,(DF.k.get(g)||0)+1);for(const g of x.f)DF.t.set(g,(DF.t.get(g)||0)+1)};
    for(const [id,b] of Object.entries(B)){if(b.info)continue;for(const d of b.dl||[])ad(id,d[1],d[2],d[3]);for(const w of b.w)for(const e of w[4]||[])ad(id,e[0],e[1],e[2])}return IX}
  const subOf=id=>Object.values(SUBS).find(s=>s.b.includes(id));
  /* rare letter pairs count more (idf), so 물/병 beat 주세요; a sentence must share at least 30% of the typed text's weight */
  function find(q,code){const ko=code==="ko",ix=index(),df=ko?DF.k:DF.t,N=ix.length,qg=grams(ko?q:fold(q));if(!qg.size)return[];
    const w=g=>Math.log(1+N/(1+(df.get(g)||0)));let tot=0;for(const g of qg)tot+=w(g);const r=[];
    for(const x of ix){const s=ko?x.k:x.f;let m=0;for(const g of qg)if(s.has(g))m+=w(g);if(!m)continue;const cov=m/tot;if(cov<.25)continue;r.push([cov-Math.max(0,s.size-qg.size)*.004,x])}
    r.sort((a,b)=>b[0]-a[0]);return r.slice(0,5).map(([,x])=>{const s=subOf(x.id);return{t:x.t,rd:x.rd,ko:x.ko,id:x.id,where:x.id+(s?" · "+s.name:"")}})}
  /* v1.78.0 (RYU 2026-12-05 "외국어를 글자 그대로 한국독음"): reading of a machine translation. Words the app knows keep the app's own reading
     (word and example lines whose word counts match); other words: spelling rules for languages read as written (sw id rw es), else none */
  const RDX=(function(){
/* Latin letters -> Hangul reading for languages read as written (sw, id, rw, es). Words the app knows use the app's own reading instead. */
const CHO={g:0,kk:1,n:2,d:3,tt:4,r:5,m:6,b:7,pp:8,s:9,ss:10,"":11,j:12,jj:13,ch:14,k:15,t:16,p:17,h:18};
const JUNG={a:0,ya:2,e:5,ye:7,o:8,wa:9,we:15,yo:12,u:13,wo:14,wi:16,yu:17,eu:18,i:20,wae:10};
const JONG={"":0,k:1,n:4,t:7,l:8,m:16,p:17,s:19,ng:21};
const syl=(c,v,f)=>String.fromCharCode(0xAC00+(CHO[c]*21+JUNG[v])*28+JONG[f||""]);
const TENSE={sw:1,id:1,rw:1,es:1};
const CONS=(code)=>{const t=TENSE[code];const m={b:"b",c:t?"kk":"k",d:"d",f:"p",g:"g",h:"h",j:"j",k:t?"kk":"k",l:"r",m:"m",n:"n",p:t?"pp":"p",q:"k",r:"r",s:t?"ss":"s",t:t?"tt":"t",v:"b",x:"s",z:"j",
  ch:"ch",sh:"s",th:"ss",dh:"d",gh:"g",kh:"h",ny:"n",ph:"p",ll:"",w:"",y:""};
  if(code==="id"||code==="rw")m.c="ch";if(code==="es"){m.j="h";m.h="";m.z="ss";m.ll=""}if(code==="id")m.c="jj";return m};
const V=/[aeiou]/;
function word(w,code){
  const X=CONS(code);w=w.toLowerCase().replace(/['’]/g,"").normalize("NFD").replace(/[̀-ͯ]/g,m=>m==="̃"?m:"").normalize("NFC").replace(/ñ/g,"ny");
  if(code==="id")w=w.replace(/h$/,"").replace(/h(?=[^aeiou])/g,"");
  if(code==="es")w=w.replace(/y$/,"i");
  if(code==="es"){w=w.replace(/qu(?=[ei])/g,"k").replace(/gu(?=[ei])/g,"g").replace(/c(?=[ei])/g,"s").replace(/g(?=[ei])/g,"h").replace(/ll/g,"y")}
  const S=[];let i=0;const last=()=>S[S.length-1];const open=()=>last()&&!last().f;
  const coda=f=>{if(open())last().f=f;else S.push({c:"",v:"eu",f})};
  while(i<w.length){
    let c="";for(const k of ["ch","sh","th","dh","gh","kh","ny","ng","ph"])if(w.startsWith(k,i)){c=k;break}
    if(!c&&!V.test(w[i]))c=w[i];i+=c.length;
    const nx=w[i]||"";
    if(c==="ng"){ coda("ng"); if(!V.test(nx))continue; c=(code==="id")?"":"g"; }
    if(c==="g"&&S.length&&last().f==="ng"&&V.test(nx)){} 
    if((c==="m"||c==="n")&&nx&&!V.test(nx)&&nx!=="y"&&!(c==="m"&&nx==="w")&&!(c==="n"&&nx==="y")){coda(c);continue}
    let gl="";if(nx==="w"&&V.test(w[i+1]||"")&&c&&c!=="w"){gl="w";i++}else if(nx==="y"&&V.test(w[i+1]||"")&&c&&c!=="y"){gl="y";i++}
    if(c==="w")gl="w";if(c==="y")gl="y";if(c==="sh"||c==="ny")gl=gl||"y";
    let cho=c?(X[c]!==undefined?X[c]:""):"";
    if(c==="l"){ if(open()&&last().v!=="eu")last().f="l"; cho="r"; }
    if(c==="l"&&S.length===0)cho="r";
    if(V.test(w[i]||"")){
      const v=w[i++];let jv={a:"a",e:"e",i:"i",o:"o",u:"u"}[v];
      if(gl==="w")jv={a:"wa",e:"we",i:"wi",o:"wo",u:"u"}[v];
      if(gl==="y")jv={a:"ya",e:"ye",i:"i",o:"yo",u:"yu"}[v];
      if(c==="sh"&&v==="i"){jv="wi"}
      if(cho==="ch"&&jv[0]==="y")jv=jv.slice(1)||"i";
      S.push({c:cho in CHO?cho:"",v:jv,f:""});
    }else if(c&&c!=="w"&&c!=="y"){
      const cm={m:"m",n:"n",l:"l",k:"k",p:"p",t:code==="id"?"t":"",d:code==="es"?"t":""}[c];
      if(cm&&open()&&(code==="es"||code==="id"||!nx))last().f=cm;
      else if(c==="r"&&code==="es"&&!nx){S.push({c:"r",v:"eu",f:""})}
      else S.push({c:cho in CHO?cho:"",v:c==="sh"||c==="ch"?"i":"eu",f:""});
    }
  }
  return S.map(x=>syl(x.c,x.v||"eu",x.f)).join("");
}


    return {word};})();
/* v1.80.0 (RYU 2026-12-05 "라오어 독음 안 나온다"): Lao script -> 한글 독음 for machine output. Rules ported from
   tools/lo/source/src/review_tools/tr.py (the app's reading rules: ㅅ계열 ㅆ, ຍ = ㄴ+y, ə 닫힌 ㅡ/열린 ㅓ, ເ-ັ ㅔ, ແ ㅒ …);
   segmentation = cheapest path over app words (exact readings) + rule syllables. */
var LORD = (function(){
  var C0 = "ກຂຄງຈສຊຍດຕຖທນບປຜຝພຟມຢຣລວຫອຮໜໝ", TONE = "່້໊໋";
  var FIN = {"ກ":1,"ງ":21,"ດ":7,"ນ":4,"ບ":17,"ມ":16};
  var L = {"ກ":1,"ຂ":15,"ຄ":15,"ຈ":13,"ສ":10,"ຊ":10,"ດ":3,"ຕ":4,"ຖ":16,"ທ":16,"ນ":2,"ບ":7,"ປ":8,"ຜ":17,"ຝ":17,"ພ":17,"ຟ":17,"ມ":6,"ຣ":5,"ລ":5,"ຫ":18,"ອ":11,"ຮ":18,"ໜ":2,"ໝ":6};
  var A=0,AE=1,YA=2,YAE=3,EO=4,E=5,YEO=6,YE=7,O=8,WA=9,WAE=10,OE=11,YO=12,U=13,WEO=14,WE=15,WI=16,YU=17,EU=18,UI=19,I=20;
  var YG = {}; YG[A]=[YA]; YG[AE]=[YAE]; YG[EO]=[YEO]; YG[E]=[YE]; YG[O]=[YO]; YG[U]=[YU]; YG[I]=[I]; YG[EU]=[EU];
  var WG = {}; WG[A]=[WA]; WG[AE]=[WAE]; WG[EO]=[WEO]; WG[E]=[WE]; WG[I]=[WI]; WG[O]=[O]; WG[U]=[U]; WG[EU]=[EU];
  function H(l,v,t){ return String.fromCharCode(0xAC00 + l*588 + v*28 + (t||0)); }
  function onset(init){
    var i = init === "ຫຼ" ? "ລ" : init.replace("ຼ","");
    if (i.length===2 && i[0]==="ຫ" && "ງຍນມລວ".indexOf(i[1])>=0) i = i[1];
    var cl = null;
    if (i.length===2 && i[1]==="ວ"){ cl="w"; i=i[0]; } else if (i.length===2 && i[1]==="ຣ"){ cl="r"; i=i[0]; }
    var base = i==="ງ" ? [["응",11,null]] : i==="ຍ" ? [["",2,"y"]] : i==="ຢ" ? [["",11,"y"]] : i==="ວ" ? [["",11,"w"]] : [["",L[i],null]];
    var out = [];
    base.forEach(function(b){
      if (cl==="w") out.push([b[0],b[1],"w"]);
      else if (cl==="r") out.push([b[0],b[1],null]);
      else out.push(b);
    });
    return out;
  }
  function build(init,pieces,fin,off){
    var b = onset(init)[0], l = b[1], g = b[2], v0 = pieces[0];
    if (l == null) return "";
    var v = g==null ? v0 : ((g==="y" ? YG : WG)[v0] || [v0])[0];
    /* RYU 2026-12-16: C+ວ+າ = 꾸와/쿠와 (ກວາດ 꾸왇, ຂວາ 쿠와, ຄວາມ 쿠왐), not ㅘ in one syllable and not 꾸아 (that is ◌ວ◌ ua, ກວດ 꾸앋) */
    var pre = ""; if (g==="w" && l!==11 && v0===A){ pre = H(l,U); l = 11; }
    var seq = [[l,v]].concat(pieces.slice(1).map(function(p){ return [11,p]; }), (off||[]).map(function(p){ return [11,p]; }));
    var s = b[0] + pre;
    seq.forEach(function(x,k){ s += H(x[0], x[1], k===seq.length-1 ? fin : 0); });
    return s;
  }
  var T = "["+TONE+"]?", Fc = "[ກງດນບມ]", RULES = [];
  function R(p,fn){ RULES.push([new RegExp(p,"y"), fn]); }
  function fin(m){ var f = m.groups.f; return f ? FIN[f] : 0; }
  function offg(m,p){ var o = m.groups.o; return o==="ຍ" ? [I] : o==="ວ" ? [p && p[p.length-1]===A ? O : U] : null; }
  function make(I_){
    function V3(pre,mid,p){
      R(pre+I_+mid+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,p,fin(m)); });
      R(pre+I_+mid+"(?<o>[ຍວ])", function(m){ return build(m.groups.i,p,0,offg(m,p)); });
      R(pre+I_+mid, function(m){ return build(m.groups.i,p,0); });
    }
    R("ເ"+I_+"[ິີ]"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[EU],fin(m)); });
    R("ເ"+I_+"[ິີ]"+T+"ຍ", function(m){ return build(m.groups.i,[EU],0,[I]); });
    R("ເ"+I_+"[ິີ]"+T, function(m){ return build(m.groups.i,[EO],0)+"ᵚ"; }); /* RYU 2026-12-16: open ເ◌ີ = 어 with small ᵚ (between 어 and 으) */
    V3("ເ","[ຶື]"+T+"ອ",[EU,A]);
    R("ເ"+I_+T+"ົ"+T+"າ", function(m){ return build(m.groups.i,[A,O],0); });
    R("ເ"+I_+T+"າະ", function(m){ return build(m.groups.i,[EO],0); });
    R("ເ"+I_+"ັ"+T+"ຍ", function(m){ return build(m.groups.i,[I,YA],0); });
    R("ເ"+I_+"ັ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[E],fin(m)); });
    R("ເ"+I_+T+"ະ", function(m){ return build(m.groups.i,[E],0); });
    R("ເ"+I_+T+"ຍ", function(m){ return build(m.groups.i,[I,YA],0); });
    V3("ເ",T,[E]);
    R("ແ"+I_+T+"ະ", function(m){ return build(m.groups.i,[AE],0); });
    R("ແ"+I_+"ັ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[AE],fin(m)); });
    V3("ແ",T,[AE]);
    R("ໂ"+I_+T+"ະ", function(m){ return build(m.groups.i,[O],0); });
    V3("ໂ",T,[O]);
    R("[ໄໃ]"+I_+T, function(m){ return build(m.groups.i,[A,I],0); });
    R(I_+"ັ"+T+"ອ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[EO],fin(m)); });
    R(I_+"ັ"+T+"ຽ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[I,YA],fin(m)); });
    R(I_+"ັ"+T+"ວ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[U,A],fin(m)); });
    R(I_+"ັ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[A],fin(m)); });
    R(I_+"ັ"+T+"(?<o>[ຍວ])", function(m){ return build(m.groups.i,[A],0,offg(m,[A])); });
    R(I_+"ົ"+T+"ວະ?", function(m){ return build(m.groups.i,[U,A],0); });
    R(I_+"ົ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[O],fin(m)); });
    R(I_+"ົ"+T+"(?<o>[ຍວ])", function(m){ return build(m.groups.i,[O],0,offg(m)); });
    R(I_+T+"ະ", function(m){ return build(m.groups.i,[A],0); });
    V3("",T+"າ",[A]);
    R(I_+T+"(?:ຳ|ໍ"+T+"າ)", function(m){ return build(m.groups.i,[A],16); });
    R(I_+T+"ໍ"+T, function(m){ return build(m.groups.i,[EO],0); });
    V3("","[ິີ]"+T,[I]);
    V3("","[ຶື]"+T,[EU]);
    V3("","[ຸູ]"+T,[U]);
    R(I_+T+"ອ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[EO],fin(m)); });
    R(I_+T+"ອ(?<o>ຍ)", function(m){ return build(m.groups.i,[EO],0,[I]); });
    R(I_+T+"ຽ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[I,YA],fin(m)); });
    R(I_+T+"ຽວ", function(m){ return build(m.groups.i,[I,YA],0,[U]); });
    R(I_+T+"ວ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[U,A],fin(m)); });
    R(I_+T+"ວຍ", function(m){ return build(m.groups.i,[U,A],0,[I]); });
  }
  make("(?<i>(?:ຫ[ງຍນມລວ]|ຫຼ|["+C0+"])ຼ?)");
  make("(?<i>["+C0+"][ວຣ])");
  var LAO = /[຀-໿]/;
  /* RYU 2026-12-16: ລ between vowels = ㄹㄹ (ເວລາ 웰라, ຫຼາຍໆ 라일라이): inside one word an open syllable before ㄹ gets ㄹ 받침 */
  function ll(s){ var a = s.split(""); for (var i = 1; i < a.length; i++){ var x = a[i-1].charCodeAt(0)-0xAC00, y = a[i].charCodeAt(0)-0xAC00;
    if (x>=0 && x<11172 && y>=0 && y<11172 && Math.floor(y/588)===5 && x%28===0) a[i-1] = String.fromCharCode(0xAC00 + x + 8); } return a.join(""); }
  function cands(s,p){ var out = [];
    RULES.forEach(function(r){ r[0].lastIndex = p; var m = r[0].exec(s); if (m){ var k = r[1](m); if (k) out.push([p + m[0].length, k]); } });
    return out; }
  /* text -> reading; dict = Map(lao word -> reading); returns {rd, known (0..1)} */
  function read(text, dict, maxw){
    var out = [], segs = [], rds = [], parts = String(text).split(/(\s+)/);
    var tot = 0, ok = 0;
    parts.forEach(function(seg){
      if (!seg) return;
      if (!LAO.test(seg)){ out.push(seg); return; }
      var n = seg.length, best = new Array(n+1).fill(null); best[0] = {c:0, path:[]};
      for (var p = 0; p < n; p++){ var b = best[p]; if (!b) continue;
        var add = function(e,c,item){ if (e>n) return; var nc = b.c + c; if (!best[e] || nc < best[e].c) best[e] = {c:nc, path:b.path.concat([item])}; };
        var ch = seg[p];
        if (!LAO.test(ch) || /[໐-໙]/.test(ch)){ add(p+1, 0.2, {t:"x", s:ch}); continue; }
        if (ch === "ໆ"){ add(p+1, 0.1, {t:"rep"}); continue; }
        for (var e = Math.min(n, p+maxw); e > p+1; e--){ var w = seg.slice(p,e); if (dict.has(w)) add(e, 1, {t:"d", s:dict.get(w), n:e-p, w:w}); }
        if (dict.has(ch)) add(p+1, 1, {t:"d", s:dict.get(ch), n:1, w:ch});
        cands(seg,p).forEach(function(c){ add(c[0], 1.6, {t:"r", s:c[1], n:c[0]-p, src:seg.slice(p,c[0])}); });
        add(p+1, 8, {t:"u", n:1});
      }
      var path = best[n].path, buf = "", prev = "", lastS = "", lastW = null;
      path.forEach(function(it, k){
        if (it.t==="x"){ buf += it.s; prev = "x"; return; }
        if (it.t==="rep"){ if (lastS){ buf += " " + lastS; prev = "d"; segs.push(lastW); rds.push(lastS); } return; }
        if (it.t==="u"){ tot += 1; prev = "u"; segs.push(null); rds.push(null); lastW = null; return; }
        tot += it.n; ok += it.n;
        if (it.t==="d"){ buf += (buf && !/\s$/.test(buf) ? " " : "") + it.s; prev = "d"; lastS = it.s; lastW = it.w; segs.push(it.w); rds.push(it.s); }
        else { var s1 = it.s;
          buf += (prev==="r" || !buf || /\s$/.test(buf) ? "" : " ") + s1; prev = "r"; lastS = s1; lastW = it.src || null; segs.push(it.src || null); rds.push(s1); }
      });
      out.push(ll(buf));
    });
    return {rd: out.join("").replace(/\s+([?.!,])/g,"$1").trim(), known: tot ? ok/tot : 0, segs: segs, rds: rds};
  }
  return {read: read};
})();
/* v1.81.0 (RYU 2026-12-05 "태국어도 독음"): Thai script -> 한글 독음 for machine output, same way as LORD (tools/lo/lord.js):
   cheapest path over app words (exact readings) + rule syllables. App style: ก ㄲ, ต ㄸ, ป ㅃ, จ ㅉ, ส-group ㅆ, finals k ㄱ / t ㅌ / p ㅂ. */
var THRD = (function(){
  var A=0,AE=1,YA=2,YAE=3,EO=4,E=5,YEO=6,YE=7,O=8,WA=9,WAE=10,OE=11,YO=12,U=13,WEO=14,WE=15,WI=16,YU=17,EU=18,UI=19,I=20;
  var YG = {}; YG[A]=YA; YG[AE]=YAE; YG[EO]=YEO; YG[E]=YE; YG[O]=YO; YG[U]=YU;
  var WG = {}; WG[A]=WA; WG[AE]=WAE; WG[EO]=WEO; WG[E]=WE; WG[I]=WI;
  var CH = {"ก":1,"ข":15,"ฃ":15,"ค":15,"ฅ":15,"ฆ":15,"ง":-1,"จ":13,"ฉ":14,"ช":14,"ซ":10,"ฌ":14,"ญ":-2,"ฎ":3,"ฏ":4,"ฐ":16,"ฑ":16,"ฒ":16,"ณ":2,"ด":3,"ต":4,"ถ":16,"ท":16,"ธ":16,"น":2,"บ":7,"ป":8,"ผ":17,"ฝ":17,"พ":17,"ฟ":17,"ภ":17,"ม":6,"ย":-2,"ร":5,"ล":5,"ว":-3,"ศ":10,"ษ":10,"ส":10,"ห":18,"ฬ":5,"อ":11,"ฮ":18};
  var FN = {"ก":1,"ข":1,"ค":1,"ฆ":1,"ง":21,"น":4,"ณ":4,"ญ":4,"ร":4,"ล":4,"ฬ":4,"ม":16,"บ":17,"ป":17,"พ":17,"ฟ":17,"ภ":17};
  function H(l,v,t){ return String.fromCharCode(0xAC00 + l*588 + v*28 + (t||0)); }
  function onset(c){
    var pre = "", g = null;
    if (c.length > 1 && (c[0]==="ห" || (c[0]==="อ" && c[1]==="ย"))) c = c.slice(1);
    if (c==="ทร" || c==="ศร" || c==="สร" || c==="ซร") c = "ซ";
    if (c.length===2 && c[1]==="ว"){ g = "w"; c = c[0]; }
    else if (c.length===2 && (c[1]==="ร" || c[1]==="ล")){ var l0 = CH[c[0]]; pre = H(l0 < 0 ? 11 : l0, EU, c[1]==="ล" ? 8 : 0); c = c[1]; }
    var l = CH[c]; if (l == null) return null;
    if (l === -1){ pre += "응"; l = 11; } else if (l === -2){ l = 11; g = "y"; } else if (l === -3){ l = 11; g = "w"; }
    return [pre, l, g];
  }
  function fin(f){ if (!f) return [0, null]; var c = f[0]; if (c==="ย") return [0, I]; if (c==="ว") return [0, U]; return [FN[c] != null ? FN[c] : 25, null]; }
  function build(c, pieces, f){
    var o = onset(c); if (!o) return ""; var v = pieces[0], fx = fin(f);
    if (o[2]==="y" && YG[v] != null) v = YG[v]; else if (o[2]==="w" && WG[v] != null) v = WG[v]; else if (o[2]==="w") pieces = [U].concat(pieces);
    if (o[2]==="w" && pieces[0]===U && pieces.length > 1) v = U;
    var seq = [[o[1], o[2]==="w" && pieces[0]===U && pieces.length>1 ? U : v]].concat(pieces.slice(1).map(function(p){ return [11,p]; }));
    if (fx[1] != null) seq.push([11, fx[1]]);
    var s = o[0];
    seq.forEach(function(x,k){ s += H(x[0], x[1], k===seq.length-1 && fx[1]==null ? fx[0] : 0); });
    return s;
  }
  var C = "(?<c>ห[งญนมยรลว]|อย|[กขคปผพตบดฟ][รล]|[กขค]ว|ทร|ศร|สร|ซร|[ก-ฮ])", T = "[่้๊๋]?";
  var F = "(?<f>(?![อหฮฉผฝฌ])[ก-ฬ](?:[ก-ฮ]?[ิุ]?์)?)(?![ะัาำิีึืุู็่้๊๋์ๅ])", RULES = [];
  function R(p, fn, cost){ RULES.push([new RegExp(p, "y"), fn, cost || 1]); }
  function V(pre, mid, pieces, open, cost){ /* closed and open forms */
    R(pre + C + mid + F, function(m){ return build(m.groups.c, pieces, m.groups.f); }, cost);
    R(pre + C + mid + "(?![ะัาำิีึืุู็่้๊๋์ๅ])", function(m){ return build(m.groups.c, open || pieces, ""); }, cost);
  }
  R("เ" + C + "็" + T + F, function(m){ return build(m.groups.c, [E], m.groups.f); });
  R("แ" + C + "็" + T + F, function(m){ return build(m.groups.c, [AE], m.groups.f); });
  R("เ" + C + T + "าะ", function(m){ return build(m.groups.c, [EO], ""); });
  V("เ", T + "า", [A, O]);
  V("เ", "ี" + T + "ย", [I, A], [I, YA]);
  V("เ", "ื" + T + "อ", [EU, A]);
  R("เ" + C + "ิ" + T + F, function(m){ return build(m.groups.c, [EU], m.groups.f); });
  R("เ" + C + T + "อะ?", function(m){ return build(m.groups.c, [EO], ""); });
  R("เ" + C + T + "ย", function(m){ return build(m.groups.c, [EO, I], ""); });
  R("เ" + C + T + "ะ", function(m){ return build(m.groups.c, [E], ""); });
  V("เ", T, [E]);
  R("แ" + C + T + "ะ", function(m){ return build(m.groups.c, [AE], ""); });
  V("แ", T, [AE]);
  R("โ" + C + T + "ะ", function(m){ return build(m.groups.c, [O], ""); });
  V("โ", T, [O]);
  R("[ใไ]" + C + T + "ย?", function(m){ return build(m.groups.c, [A, I], ""); });
  V("", "ั" + T + "ว", [U, A]);
  R(C + T + "ว" + F, function(m){ return build(m.groups.c, [U, A], m.groups.f); });
  R(C + "ั" + T + F, function(m){ return build(m.groups.c, [A], m.groups.f); });
  R(C + T + "ะ", function(m){ return build(m.groups.c, [A], ""); });
  V("", T + "า", [A]);
  R(C + T + "ำ", function(m){ return build(m.groups.c, [A], "ม"); });
  V("", "[ิี]" + T, [I]);
  V("", "[ึ]" + T, [EU]);
  V("", "ื" + T + "อ?", [EU]);
  V("", "[ุู]" + T, [U]);
  V("", T + "อ", [EO]);
  R(C + T + F, function(m){ return build(m.groups.c, [O], m.groups.f); }, 1.3);
  R(C + T + "(?![ะัาำิีึืุู็่้๊๋์ๅ])", function(m){ return build(m.groups.c, [A], ""); }, 1.6);
  R("ฤๅ?", function(){ return "르"; });
  var TH = /[฀-๿]/;
  function cands(s, p){ var out = [];
    RULES.forEach(function(r){ r[0].lastIndex = p; var m = r[0].exec(s); if (m){ var k = r[1](m); if (k) out.push([p + m[0].length, k, r[2]]); } });
    return out; }
  function read(text, dict, maxw){
    var out = [], segs = [], parts = String(text).split(/(\s+)/), tot = 0, ok = 0;
    parts.forEach(function(seg){
      if (!seg) return;
      if (!TH.test(seg)){ out.push(seg); return; }
      var n = seg.length, best = new Array(n+1).fill(null); best[0] = {c:0, path:[]};
      for (var p = 0; p < n; p++){ var b = best[p]; if (!b) continue;
        var add = function(e,c,item){ if (e>n) return; var nc = b.c + c; if (!best[e] || nc < best[e].c) best[e] = {c:nc, path:b.path.concat([item])}; };
        var ch = seg[p];
        if (ch === "ฯ"){ add(p+1, 0.1, {t:"x", s:""}); continue; }
        if (!TH.test(ch) || /[๐-๙]/.test(ch)){ add(p+1, 0.2, {t:"x", s:ch}); continue; }
        if (ch === "ๆ"){ add(p+1, 0.1, {t:"rep"}); continue; }
        if (ch === "์" || /[่้๊๋]/.test(ch)){ add(p+1, 0.5, {t:"x", s:""}); continue; }
        for (var e = Math.min(n, p+maxw); e > p; e--){ var w = seg.slice(p,e); if (dict.has(w)) add(e, 1, {t:"d", s:dict.get(w), n:e-p, w:w}); }
        cands(seg,p).forEach(function(c){ add(c[0], 1.6 * c[2], {t:"r", s:c[1], n:c[0]-p}); });
        add(p+1, 8, {t:"u", n:1});
      }
      var path = best[n].path, buf = "", prev = "", lastS = "", lastW = null;
      path.forEach(function(it){
        if (it.t==="x"){ buf += it.s; return; }
        if (it.t==="rep"){ if (lastS){ buf += " " + lastS; prev = "d"; segs.push(lastW); } return; }
        if (it.t==="u"){ tot += 1; prev = "u"; segs.push(null); lastW = null; return; }
        tot += it.n; ok += it.n;
        if (it.t==="d"){ buf += (buf && !/\s$/.test(buf) ? " " : "") + it.s; prev = "d"; lastS = it.s; lastW = it.w; segs.push(it.w); }
        else { buf += (prev==="r" || !buf || /\s$/.test(buf) ? "" : " ") + it.s; prev = "r"; lastS = it.s; lastW = null; segs.push(null); }
      });
      out.push(buf);
    });
    return {rd: out.join("").replace(/\s+([?.!,])/g,"$1").trim(), known: tot ? ok/tot : 0, segs: segs};
  }
  return {read: read};
})();
  let LOD=null,LOW=1;function lodict(){if(LOD)return LOD;LOD=new Map();for(const b of Object.values(B)){if(b.info)continue;for(const w of b.w)if(w[0]&&w[2]&&w[0].length>1&&!/[\s◌]/.test(w[0])&&!LOD.has(w[0])){LOD.set(w[0],w[2]);LOW=Math.max(LOW,w[0].length)}}return LOD}
  const SCRD={lo:LORD,th:THRD};
  /* v1.81.1: a Lao syllable with no clip borrows the clip of a one-syllable app word read the same in 한글 (tone may differ) */
  let LSY=null;function loSyl(h){if(!LSY){LSY=new Map();for(const b of Object.values(B)){if(b.info)continue;for(const w of b.w){const r=w[2]||"";if(/^[가-힣]$/.test(r)&&!LSY.has(r)){const k=keyOf({text:w[0]});if(k)LSY.set(r,k)}}}}
    if(!/^[가-힣]+$/.test(h))return null;if(LSY.has(h))return LSY.get(h);return null}/* script languages with a reader (v1.81.0: th) */
  let RDD=null;const rtok=s=>String(s||"").replace(/[,.!?¿¡;:…"“”()\[\]—–]/g," ").trim().split(/\s+/).filter(Boolean);
  function rdict(){if(RDD)return RDD;RDD=new Map();const add=(t,r)=>{if(!t||!r)return;const a=rtok(t),c=rtok(r);if(a.length!==c.length)return;a.forEach((x,i)=>{const k=fold(x);if(!RDD.has(k))RDD.set(k,c[i])})};
    for(const b of Object.values(B)){if(b.info)continue;for(const w of b.w){add(w[0],w[2]);for(const e of w[4]||[])add(e[0],e[1])}for(const d of b.dl||[])add(d[1],d[2])}return RDD}
  const RULES={sw:1,id:1,rw:1,es:1};
  /* v1.80.0 (RYU 2026-12-05 "라오어 듣기 안 됨": Google has no Lao voice): 듣기 plays the app's native clips first —
     the whole sentence if it is an app sentence, else (Lao) the app words found in it, one after another */
  let XSQ=0,XAC=null,XSRC=[];
  /* v1.81.1 (RYU 2026-12-05 "단어별로 끊어져서 부드럽지 않다"): word clips decoded with Web Audio, silence at both ends cut
     (level < 2%, 20 ms kept before / 40 ms after), then played back to back with a 30 ms gap */
  function sayWA(ks,my){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    try{if(!XAC)XAC=new AC();const r=XAC.resume();if(r&&r.catch)r.catch(()=>{})}catch(e){return false}
    Promise.all(ks.map(k=>(ABLOB[k]?Promise.resolve(ABLOB[k]):blobUrl(k)).then(u=>fetch(u)).then(r=>r.arrayBuffer()).then(b=>new Promise((res,rej)=>XAC.decodeAudioData(b,res,rej))).catch(()=>null))).then(bufs=>{
      if(my!==XSQ)return;let t=XAC.currentTime+.05;
      bufs.forEach(b=>{if(!b)return;const d=b.getChannelData(0),sr=b.sampleRate;let s=0,e=d.length-1;while(s<e&&Math.abs(d[s])<.02)s++;while(e>s&&Math.abs(d[e])<.02)e--;
        s=Math.max(0,s-(sr*.02|0));e=Math.min(d.length,e+(sr*.04|0));if(e<=s)return;const src=XAC.createBufferSource();src.buffer=b;src.connect(XAC.destination);src.start(t,s/sr,(e-s)/sr);XSRC.push(src);t+=(e-s)/sr+.03})});
    return true}
  function sayX(t,code){if(code!==LANG.code||!AUD||!hasTTS)return false;let ks=[];const k0=keyOf({text:String(t).trim()});
    if(k0)ks=[k0];else if(code==="lo"){const r=LORD.read(t,lodict(),LOW),n=r.segs.length;ks=r.segs.map((w,j)=>w&&(keyOf({text:w})||(r.rds&&r.rds[j]&&loSyl(r.rds[j])))).filter(Boolean);if(!ks.length||ks.length<n*.5)return false}else return false;
    try{if(P.active)stopPlay()}catch(e){}const my=++XSQ;XSRC.forEach(x=>{try{x.stop()}catch(e){}});XSRC=[];
    if(ks.length>1&&sayWA(ks,my))return true;const a=aud();let i=0;
    const go=u=>{if(my!==XSQ)return;a.src=u;const p=a.play();if(p&&p.catch)p.catch(()=>{})};
    const next=()=>{if(my!==XSQ||i>=ks.length){a.onended=null;return}const k=ks[i++];if(ABLOB[k])go(ABLOB[k]);else blobUrl(k).then(go,next)};
    a.onended=()=>{if(my===XSQ)setTimeout(next,ks.length>1?90:0)};a.onerror=null;next();return true}
  function readOf(t,code){if(code!==LANG.code)return "";
    if(SCRD[code]){const r=SCRD[code].read(t,lodict(),LOW);if(code==="lo")try{r.segs.forEach(w=>{const k=w&&keyOf({text:w});if(k)blobUrl(k).catch(()=>{})})}catch(e){}return r.known>=.6?r.rd:""}
    const D=rdict();let known=0,n=0;
    const out=String(t).split(/(\s+|[,.!?¿¡;:…"“”()\[\]—–]+)/).map(p=>{if(!p||/^(\s+|[,.!?¿¡;:…"“”()\[\]—–]+)$/.test(p))return p;n++;const r=D.get(fold(p));if(r){known++;return r}
      if(RULES[code]&&/^[A-Za-zÀ-ÿñ'’-]+$/.test(p)){known++;return RDX.word(p,code)}return "…"}).join("");
    return n&&known/n>=.6?out:""}
  XLATE.init({a:{code:"ko",name:"한국어",tag:"KO",tts:"ko-KR"},b:{code:LANG.code,name:LANG.native||LANG.name,tag:LANG.code.toUpperCase(),tts:LANG.tts},
    find,spk:(t,rd)=>spkBtn(t,rd),go:id=>'data-goto="'+esc(id)+'"',api:location.protocol==="https:"||window.XL_API?"/api/tr":"",voice:location.protocol==="https:"||window.XL_API?"/api/tts":"",read:readOf,say:sayX,log:o=>{/* v1.79.0 RYU: 번역 수 통계 */try{ST.log("tr",o.from+">"+o.to,o.n,o.via)}catch(e){}},open:()=>open(true)});
  function open(push){if(P.active)stopPlay();/* v1.154.3 RYU: emptying the 찾기 box goes back here but the cursor stays in 찾기 (was jumping to the 번역 box) */const kq=window.XL_KEEPQ;window.XL_KEEPQ=0;const was=XO;XO=true;S.q="";$("#q").value="";R.classList.add("xlon");if(!was)$("#view").innerHTML="";render();
    if(push)try{history.pushState(null,"","#"+LANG.code+"/tr")}catch(e){}
    const sh=$("#app .menubox")||$("#sheet");if(sh&&!kq){const y=sh.getBoundingClientRect().top+scrollY-8;/* v1.91.0: from the dock 🔍 deep in a lesson, land on the menu row so the sticky band does not cover the 번역 title */if(Math.abs(scrollY-y)>40)scrollTo({top:Math.max(0,y)})}
    if(kq){const q=$("#q");if(q&&document.activeElement!==q)q.focus()}else if(matchMedia("(hover:hover) and (pointer:fine)").matches)setTimeout(()=>XLATE.focus(),60)}
  function close(){if(!XO)return;XO=false;R.classList.remove("xlon");try{history.replaceState(null,"","#"+LANG.code+"/"+curBun())}catch(e){}}
  /* v1.107.10 (RYU 2026-12-08 "검색에 들어갔다가 다시 공부로"): 🔍 again or the ✕ beside 찾기 · 번역 leaves 번역 and the search and goes back to the lesson */
  window.SW_LEAVE=function(){close();S.q="";const q=$("#q");if(q){q.value="";try{q.blur()}catch(e){}}render();requestAnimationFrame(()=>{const h=$("#lhead")||$("#sheet");if(h){const y=h.getBoundingClientRect().top+scrollY-70;scrollTo({top:Math.max(0,y)})}})};
  /* v1.82.0 (RYU 2026-12-05): 총 번역 · 이번 달 번역 under the page title, from the stats sheet (?tr=1, all languages, 5 min cache) */
  function trCount(v){if(!STATS_URL)return;const CK=LK+"trc",fmt=n=>Number(n||0).toLocaleString("en-US");
    const put=d=>{const h=v.querySelector(".xl-head p");if(!h||!d||d.total==null)return;let e=v.querySelector(".xl-cnt");if(!e){e=document.createElement("p");e.className="xl-cnt";h.after(e)}
      e.innerHTML=`지금까지 번역 <b>${fmt(d.total)}</b>문장 · 이번 달 <b>${fmt(d.month)}</b>문장`};
    let old=null;try{old=JSON.parse(localStorage.getItem(CK)||"null")}catch(e){}if(old)put(old);
    fetch(STATS_URL+"?tr=1",{cache:"no-store"}).then(r=>r.json()).then(d=>{if(d&&d.total!=null){try{localStorage.setItem(CK,JSON.stringify(d))}catch(e){}put(d)}}).catch(()=>{})}
  const _r=render;render=function(){if(!XO)return _r();rvOff();R.classList.remove("sron");renderTop();showSel($("#groups"),'[aria-pressed="true"]');$("#controls").hidden=true;$("#app").dataset.g=S.part;const v=$("#view");if(!v.querySelector(".xl")){XLATE.mount(v);trCount(v)}};
  document.addEventListener("click",e=>{if(!XO)return;const t=e.target.closest&&e.target.closest("[data-part],[data-sub],[data-goto],[data-mode],.dkhome,#stickG .group");if(t&&!t.closest(".xl-big"))close()},true);
  document.addEventListener("input",e=>{if(XO&&e.target&&e.target.id==="q")close()},true);
  document.addEventListener("keydown",e=>{const t=e.target,tn=t&&t.tagName;if(!XO||tn==="INPUT"||tn==="TEXTAREA")return;if(e.key===","||e.key==="."||e.key==="<"||e.key===">")close();if(e.key==="Escape"){const b=document.querySelector(".xl-big");if(b)b.remove()}},true);
  addEventListener("hashchange",()=>{const tr=/\/tr$/.test(location.hash);if(tr&&!XO)open(false);else if(!tr&&XO){XO=false;R.classList.remove("xlon");render()}});
  /* v1.181.0: the AI에게 묻기 block (end of this file) reads, plays and finds app sentences the same way as 번역 */
  window.SW_AIX={read:readOf,say:sayX,find,spk:spkBtn,open:()=>open(true)};
  XLATE.button(document.querySelector("#app header .search"));
  /* v1.91.0 (RYU 2026-12-06): 🔍 next to ⌂ in the bottom dock opens this 번역 page from anywhere on the page (the top search box is out of sight once scrolled; the sticky band is full). The dock now also stays on the 번역 page; its play buttons first close the page and draw the lesson again. */
  (function dkSearch(n){const h=document.querySelector("#dock .dkhome");if(!h){if(n<40)setTimeout(()=>dkSearch(n+1),250);return}if(h.parentNode.querySelector(".dksrch"))return;
    const b=document.createElement("button");b.type="button";b.className="dksrch";b.setAttribute("aria-label","번역");b.title="번역";
    b.innerHTML='<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>';
    b.onclick=()=>{if(XO||R.classList.contains("sqon")||(S.q&&S.q.trim())){window.SW_LEAVE();return}XLATE.open()};h.after(b)})(0);
  document.addEventListener("click",e=>{if(!XO)return;const t=e.target.closest&&e.target.closest("#dock .dkgo,#dock .dkgo1,#dock .dkch,#dock .dkmp");if(t){close();render()}},true);/* the sticky bar shows no search row now (only tabs), so no stick icon */
  if(/\/tr$/.test(location.hash))open(false);
})();
/* v1.72.0 RYU 2026-12-04 (option B): the title band reaches both screen edges and the very top (CSS block v1.72.0 in index.html). Measures the room beside/above the header
   in header px (the header sits inside the PC zoom) and picks the wide map img/hero/band-<code>.svg wherever the hero shows map-<code>.svg (PC, iPad landscape) */
(function(){const R=document.documentElement,h=document.querySelector("#app header");if(!h)return;let busy=false;
 const fit=()=>{if(busy)return;busy=true;R.classList.remove("hband","hbw");
  const b=getComputedStyle(h,"::before"),img=b.backgroundImage||"",px=b.backgroundPositionX||"",rc=h.getBoundingClientRect();
  if(!rc.width||!h.offsetWidth){busy=false;return}
  const s=rc.width/h.offsetWidth,side=Math.max(0,(R.clientWidth-rc.width)/2/s),top=Math.max(0,(rc.top-R.getBoundingClientRect().top)/s),hh=h.offsetHeight;
  h.style.setProperty("--bs",side.toFixed(2)+"px");h.style.setProperty("--bt",top.toFixed(2)+"px");h.style.setProperty("--bh",hh+"px");
  const m=/^url\("?(.*)\/map-([a-z]+)\.svg"?\)$/.exec(img);
  if(m){h.style.setProperty("--bimg",'url("'+m[1]+"/band-"+m[2]+'.svg")');h.style.setProperty("--bx",(hh*1820/320).toFixed(1)+"px");R.classList.add("hbw")}
  else{const q=/100% - ([\d.]+)px/.exec(px);h.style.setProperty("--bx",(q?-q[1]:0)+"px")}
  R.classList.add("hband");busy=false};
 let t=0;const later=()=>{clearTimeout(t);t=setTimeout(fit,60)};
 fit();addEventListener("resize",later,{passive:true});addEventListener("pageshow",later);
 if(window.ResizeObserver)new ResizeObserver(later).observe(h);
 document.fonts&&document.fonts.ready.then(later)})();
/* v1.95.0 RYU 2026-12-06 (mockup A): 단어 띄우기 — Lao/Thai/Khmer sentences get a small gap between words.
   Words come from lang/<code>/ws.js (tools/ws/build.js, the same on every device); the gap is an empty span, so the text, ※ notes and the play glow stay as they are. */
(function(){const C=window.LANGCODE||LANG.code;if(!/^(lo|th|km)$/.test(C))return;
 const K=LK+"ws";let on=!!store.get(K,false),V=null,MX=0,X={},busy=false;
 const lbl=document.getElementById("wsLbl"),chk=document.getElementById("wsChk");if(lbl)lbl.hidden=false;document.documentElement.classList.add("wsl");/* the phone row was laid out before the toggle showed: lay it out again */try{if(matchMedia("(max-width:600px)").matches)renderBand()}catch(_){}
 const RUN=new RegExp("["+FLC+"ๆໆៗ]+","g");
 /* fewest words from the list (a lone unknown letter costs 5); unknown letters next to each other stay one piece */
 const split=t=>{if(X[t])return X[t].split("|");const n=t.length,b=new Array(n+1).fill(null);b[n]={c:0,p:[]};
   for(let i=n-1;i>=0;i--){let r=null;for(let l=Math.min(MX,n-i);l>=1;l--){const s=t.substr(i,l),k=V.has(s)?1:l===1?5:-1;if(k<0)continue;const nx=b[i+l];if(nx&&(!r||nx.c+k<r.c))r={c:nx.c+k,p:[s].concat(nx.p)}}b[i]=r}
   const o=[];for(const p of b[0].p){if(o.length&&!V.has(p)&&!V.has(o[o.length-1]))o[o.length-1]+=p;else o.push(p)}return o};
 const gapsOf=s=>{const g=[];let m;RUN.lastIndex=0;while((m=RUN.exec(s))){let p=m.index;const ps=split(m[0]);for(let i=0;i<ps.length-1;i++){p+=ps[i].length;g.push(p)}}return g};
 const one=t=>{if(t.dataset.ws)return;t.dataset.ws="1";const nodes=[];const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement.closest(".tm")?2:1});for(let n;(n=w.nextNode());)nodes.push(n);
   const g=gapsOf(nodes.map(n=>n.nodeValue).join("")).reverse();
   for(const c of g){let a=0;for(let i=0;i<nodes.length;i++){const n=nodes[i],L=n.nodeValue.length;if(c>a&&c<a+L){const r=n.splitText(c-a);nodes.splice(i+1,0,r);r.before(Object.assign(document.createElement("span"),{className:"wg"}));break}
     if(c===a+L&&nodes[i+1]){let e=nodes[i+1];while(e.parentNode!==t)e=e.parentNode;e.before(Object.assign(document.createElement("span"),{className:"wg"}));break}a+=L}}
   delete t._km};
 const SEL="#view .line .t1, #view .xl-row .t1, #view .rvw .rvs .sl, #intro .sample .s1";/* v1.153.1 RYU: 종합정리 key sentences too (B key) *//* v1.95.3: the intro sample sentence too */
 const apply=()=>{if(busy)return;busy=true;try{if(on&&V)document.querySelectorAll(SEL).forEach(one);else document.querySelectorAll(SEL).forEach(t=>{if(!t.dataset.ws)return;t.querySelectorAll(".wg").forEach(e=>e.remove());t.normalize();delete t.dataset.ws;delete t._km})}finally{busy=false}};
 const load=()=>{if(V){apply();return}const s=document.createElement("script");s.src="lang/"+C+"/ws.js"+((window.SWH&&SWH[C+"/ws.js"])?"?v="+SWH[C+"/ws.js"]:"?v=1.95.0");
   s.onload=()=>{V=new Set((window.WSV||"").split("|"));X=window.WSX||{};MX=0;for(const v of V)MX=Math.max(MX,v.length);apply();try{if(S.mode==="dlg")fitNotes()}catch(_){}};document.head.appendChild(s)};
 /* v1.96.0: the play glow uses the same words (loads the list even when 단어 띄우기 is off; apply() only spaces when on) */
 window.WSG={ready:()=>!!V,gaps:t=>V?gapsOf(t):[],need:()=>{if(!V&&!WSG._l){WSG._l=1;load()}}};
 const set=v=>{on=!!v;store.set(K,on);if(chk)chk.checked=on;document.documentElement.classList.toggle("wson",on);if(on)load();else apply()};
 if(chk){chk.checked=on;chk.addEventListener("change",()=>{set(chk.checked);try{chk.blur()}catch(_){}})}
 document.documentElement.classList.toggle("wson",on);if(on)load();
 const MO=()=>{if(on&&V&&!busy)requestAnimationFrame(apply)};if(window.MutationObserver){const vw=document.getElementById("view");if(vw)new MutationObserver(MO).observe(vw,{childList:true,subtree:true});const it=()=>{const e=document.getElementById("intro");if(e)new MutationObserver(MO).observe(e,{childList:true,subtree:true});return !!e};if(!it())addEventListener("load",it,{once:true})}
})();


/* ---------- v1.106.0 RYU 2026-12-07: phone main top = intro band (logo + name → intro, language pill) + search; CSS index.html "v1.106.0" ---------- */
(function(){const h=document.querySelector("#app header");if(!h||h.querySelector(".pband"))return;
 const hs=document.getElementById("hdsub"),nm=(hs&&hs.firstChild?hs.firstChild.textContent:(typeof LANG!=="undefined"&&LANG.name)||"").trim();
 const gl='<svg class="gl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
 const b=document.createElement("div");b.className="pband";
 b.innerHTML=`<div class="pbr" role="link" tabindex="0" title="처음으로"><img src="icon-192.png" alt="" width="38" height="38"><span><b>SpeakWorld</b><small>바로 쓰는 현지어</small></span></div><button type="button" class="ppill" aria-label="배울 언어 바꾸기">${gl}<span class="pn"></span><svg class="cv" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 7 6-7z" fill="currentColor"/></svg></button>`;
 b.querySelector(".pn").textContent=nm;
 const home=ev=>{if(ev)ev.stopPropagation();try{if(P.active)stopPlay()}catch(_){}if(window.PL_INTRO){window.PL_INTRO();return}const br=h.querySelector(".brand");if(br)br.click()};
 const r=b.querySelector(".pbr");r.addEventListener("click",home);r.addEventListener("keydown",ev=>{if(ev.key==="Enter")home(ev)});
 b.querySelector(".ppill").addEventListener("click",ev=>{ev.stopPropagation();const l=document.getElementById("langbtn");if(l)l.click()});
 h.prepend(b);
 if(hs&&window.MutationObserver)new MutationObserver(()=>{const t=hs.firstChild?hs.firstChild.textContent.trim():"";if(t)b.querySelector(".pn").textContent=t}).observe(hs,{childList:true,characterData:true,subtree:true});
})();
/* v1.107.0 (RYU 2026-12-08, phone): the main top has no search box any more. The search box (#q with its 번역 button) moves into #sqhost at the
   top of the page card, shown while the 번역 page is open (dock 🔍 = 찾기 · 번역: search on top, 번역 under it) or while a search is typed
   (results under it). Clearing the box goes back to 찾기 · 번역; its 번역 button takes the typed words into the translator.
   iPad/PC: the box stays in the main top as before (moved back when the width grows past 600px). */
(function(){const PH={matches:true,addEventListener(){}},R=document.documentElement;/* v1.108.0: search lives in 🔍 찾기 · 번역 at every width */
  const lab=document.querySelector("#app header label.search"),sheet=document.getElementById("sheet");if(!lab||!sheet)return;
  const hd=lab.parentNode,nx=lab.nextSibling;
  const host=document.createElement("div");host.id="sqhost";
  host.innerHTML='<h2 class="sqh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>찾기 · 번역<button type="button" class="sqx" aria-label="닫고 공부로 돌아가기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></h2><p class="sqp">배운 단어와 문장을 찾고, 없는 말은 아래에서 번역해요.</p><div class="sqbox"></div><div class="sqdiv">앱에 없는 말은 번역</div>';
  sheet.prepend(host);const box=host.querySelector(".sqbox");
  const place=()=>{if(PH.matches){if(lab.parentNode!==box)box.appendChild(lab)}else if(lab.parentNode!==hd)hd.insertBefore(lab,nx&&nx.parentNode===hd?nx:null)};
  let comp=false,ct=0;const q0=document.getElementById("q");
  const sync=()=>{place();R.classList.toggle("sqon",PH.matches&&(R.classList.contains("xlon")||!!(S.q&&S.q.trim())||comp||document.activeElement===document.getElementById("q")))};
  {afterRender(function(){try{sync()}catch(e){}})}
  try{PH.addEventListener("change",sync)}catch(e){}
  /* v1.107.8 (RYU: Korean typing kicked out of the box): while a Hangul syllable is being composed the phone keyboard can send an input with an
     empty box for a moment (ㄱ → 가 replaces the letter), and going back to 찾기 · 번역 then wiped what was typed. Only go back when the box is
     still empty after the composition is over and a short wait. */
  if(q0){q0.addEventListener("compositionstart",()=>{comp=true});q0.addEventListener("compositionend",()=>{comp=false})}
  document.addEventListener("input",e=>{if(!(e.target&&e.target.id==="q"&&PH.matches&&window.XLATE))return;clearTimeout(ct);if(e.isComposing||comp||e.target.value.trim())return;
    ct=setTimeout(()=>{const q=document.getElementById("q");if(!comp&&q&&!q.value.trim()&&!S.q.trim()){window.XL_KEEPQ=document.activeElement===q?1:0;XLATE.open()}},400)});
  host.querySelector(".sqx").addEventListener("click",e=>{e.preventDefault();clearTimeout(ct);if(window.SW_LEAVE)SW_LEAVE()});
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#sqhost .xl-hbtn");if(!b)return;const t=$("#q").value.trim();if(!t)return;
    setTimeout(()=>{const i=document.querySelector("#view .xl .xl-in");if(i){i.value=t;i.dispatchEvent(new Event("input",{bubbles:true}))}},60)},true);
  sync()})();
/* v1.108.0 RYU 2026-12-08: the top search box is gone on PC/iPad too → "/" opens 🔍 찾기 · 번역 (like the dock button) */
document.addEventListener("keydown",e=>{if((e.key!=="/"&&e.key!=="?")||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;const b=document.querySelector("#dock .dksrch");if(!b||document.documentElement.classList.contains("sqon"))return;e.preventDefault();b.click();setTimeout(()=>{const q=document.getElementById("q");if(q)q.focus()},120)});
/* v1.117.7 RYU 2026-12-09: the name is shown as “말!랑!아!” everywhere (said syllable by syllable it is heard far better than in one smooth breath).
   v1.117.0 RYU 2026-12-09 (시안 B, 시험판): 음성 명령. Off by default; turned on in ⚙ 나의 학습 설정 ("음성 명령 시험판" row). The first time,
   a notice (mic only while the app is open, speech goes to the browser maker (Chrome = Google), earphones help, iPhone may not work), then
   the browser's own mic question. Web Speech API, Korean (ko-KR), listening keeps going while it is on and the page is visible.
   Commands, said alone (a lesson sentence that only CONTAINS 다시 does not count): 다음 · 이전 · 다시 · 멈춰 · 계속 · 시작 · 다음 묶음 · 이전 묶음.
   RYU: "말랑아" (the mascot's name) = playback pauses, 말랑이 hops up above the dock and answers (예 / 부르셨어요? / 안녕하세요 / 네, 말씀하세요,
   device voice, raised pitch), then waits ~8 s for a command (any phrase containing one); no command → playback goes on.
   "말랑아 다음" in one breath works too. While on: the dock gets a red edge and a small pill above it (tap = command list, 끄기). */
(function(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition,H=document.documentElement,KEY="sw-vc",OK="sw-vc-ok",RED="#D9363E";
 const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/></svg>';
 const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
 /* v1.117.2 RYU: on/off lives for this session only — closing the app (or the tab) turns 음성 명령 off again; the notice-seen mark (OK) stays */
 const sget=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},sput=(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};
 const st=document.createElement("style");st.textContent=
  '.vctag{display:inline-block;vertical-align:2px;margin-left:5px;font-size:11.5px;font-weight:700;line-height:1;padding:3px 7px;border-radius:99px;border:1px solid color-mix(in srgb,#E07A00 55%,transparent);color:#C76A00;background:transparent}'+
  'html.vcon #dock .dkbar{box-shadow:0 -6px 22px rgba(10,30,60,.10),0 0 0 2px color-mix(in srgb,'+RED+' 45%,transparent)}'+
  '#vcpill{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--vcb,70px) + 10px);z-index:31;align-items:center;gap:8px;padding:5px 6px 5px 5px;border-radius:999px;background:var(--sheet);color:var(--ink);border:1.5px solid color-mix(in srgb,'+RED+' 45%,var(--line));box-shadow:0 8px 24px rgba(10,30,60,.18);white-space:nowrap;font-size:13px;max-width:calc(100vw - 24px);box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
  'html.vcon.dkon:not(.introon):not(.introwait):not(.swsetson) #vcpill{display:flex}'+
  '#vcpill .vci{width:28px;height:28px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;background:color-mix(in srgb,'+RED+' 13%,transparent);color:'+RED+';font-weight:800;font-size:15px}#vcpill .vci svg{width:15px;height:15px}'+
  '#vcpill.live .vci{animation:vcpulse 1.6s ease-in-out infinite}@keyframes vcpulse{50%{box-shadow:0 0 0 5px color-mix(in srgb,'+RED+' 16%,transparent)}}'+
  '#vcpill .vct{overflow:hidden;text-overflow:ellipsis;min-width:0}#vcpill .vct b{font-weight:700}#vcpill .vct small{color:var(--muted);font-size:12.5px;margin-left:5px}'+
  '#vcpill .vcoff{flex:none;height:28px;padding:0 11px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}'+
  '#vcpill.ok{border-color:color-mix(in srgb,#1F9D55 55%,var(--line))}#vcpill.ok .vci{background:color-mix(in srgb,#1F9D55 15%,transparent);color:#1F9D55;animation:none}#vcpill.ok .vct b{color:#1F9D55}'+
  '#vcpill.wait{border-color:color-mix(in srgb,var(--accent) 55%,var(--line))}#vcpill.wait .vci{background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}'+
  '#vchelp{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--vcb,70px) + 58px);z-index:32;width:min(330px,calc(100vw - 32px));box-sizing:border-box;background:var(--sheet);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 40px rgba(10,30,60,.22);padding:12px 16px 10px;font-size:14px}'+
  '#vchelp .h{display:flex;align-items:center;gap:7px;margin-bottom:6px;font-weight:700;font-size:15.5px}#vchelp .h svg{width:17px;height:17px;color:'+RED+'}'+
  '#vchelp{max-height:calc(100vh - var(--vcb,70px) - 74px);overflow:auto;overscroll-behavior:contain}#vchelp .g{margin:10px 0 2px;font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.04em}'+
  '@media (min-width:700px){#vchelp{width:min(640px,calc(100vw - 32px))}#vchelp .cols{display:grid;grid-template-columns:1.15fr 1fr;gap:0 22px}}'+
  '#vchelp .r{display:flex;gap:10px;padding:6px 0;border-top:1px dashed var(--line);color:var(--muted)}#vchelp .r b{min-width:84px;color:var(--accent)}#vchelp p{margin:7px 0 0;font-size:12.5px;color:var(--muted)}'+
  /* v1.117.2 RYU: while 말랑이 waits for a command, the page behind dims a little (dock, pill and 말랑이 stay bright) = "말랑이가 듣고 있어요" */
  '#vcdim{position:fixed;inset:0;z-index:29;background:rgba(10,20,40,.32);opacity:0;pointer-events:none;transition:opacity .25s}html.vcwait #vcdim{opacity:1}:root[data-theme=dark] #vcdim{background:rgba(0,0,0,.5)}'+
  '#vcmas img{transition:filter .2s}html.vcwait #vcmas img{animation:vcglow 1.6s ease-in-out infinite}@keyframes vcglow{50%{filter:drop-shadow(0 0 14px rgba(255,214,90,.9)) drop-shadow(0 6px 10px rgba(10,30,60,.25))}}'+
  '#vcmas{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(var(--vcb,70px) + 52px);z-index:33;width:92px;pointer-events:none;animation:vcin .25s ease-out both}@keyframes vcin{from{opacity:0;translate:0 24px}}'+
  '#vcmas.out{animation:vcout .3s ease-in both}@keyframes vcout{to{opacity:0;translate:0 24px}}'+
  '#vcmas img{width:92px;height:auto;display:block;filter:drop-shadow(0 6px 10px rgba(10,30,60,.25))}'+
  '#vcmas .bb{position:absolute;right:84px;bottom:70px;background:var(--sheet);color:var(--ink);border:1.5px solid var(--accent);border-radius:16px 16px 4px 16px;padding:7px 12px;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 6px 18px rgba(10,30,60,.16)}'+
  '.vcask{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center}.vcask .bg{position:absolute;inset:0;background:rgba(10,20,40,.45)}'+
  '.vcask .bx{position:relative;width:min(380px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;background:var(--sheet);color:var(--ink);border-radius:22px;padding:20px 20px 16px;box-shadow:0 20px 60px rgba(0,0,0,.3)}'+
  '.vcask .ic{width:48px;height:48px;border-radius:15px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,'+RED+' 12%,transparent);color:'+RED+';margin-bottom:10px}.vcask .ic svg{width:26px;height:26px}'+
  '.vcask h3{margin:0 0 6px;font-size:19px}.vcask .ld{margin:0 0 8px;font-size:14.5px;line-height:1.5}.vcask ul{margin:0;padding:0 0 0 18px;font-size:13.5px;line-height:1.5;color:var(--muted)}.vcask li{margin:3px 0}.vcask li b{color:var(--ink)}'+
  '.vcask .nx{font-size:12.5px;color:var(--muted);margin:10px 0;text-align:center}.vcask .bt{display:flex;gap:10px}.vcask .bt button{flex:1;height:46px;border-radius:14px;font:inherit;font-size:16px;font-weight:700;background:transparent;cursor:pointer}'+
  '.vcask .no{border:1px solid var(--line);color:var(--muted)}.vcask .yes{border:2px solid var(--accent);color:var(--accent)}'+
  '#swsets .row.vcrow .lab small.vcno,#intro .row.vcrow .lab small.vcno{color:'+RED+'}'+
  /* RYU 2026-12-09: while 음성 명령 is on, the playing line's 🔊 is the small 말랑이 (from the intro); it hops onto each new line it follows */
  'html.vcon #app .line.playing .speak,html.vcon #app .card.playing .speak{position:relative;overflow:visible!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important}'+
  'html.vcon #app .line.playing .speak>*,html.vcon #app .card.playing .speak>*{opacity:0}'+
  'html.vcon #app .line.playing .speak::after,html.vcon #app .card.playing .speak::after{content:"";position:absolute;left:-30%;right:-30%;top:-55%;bottom:-8%;background:url(img/ele/main.webp) center bottom/contain no-repeat;transform-origin:50% 100%;animation:vchop .7s ease-out both;filter:drop-shadow(0 3px 4px rgba(10,30,60,.22));pointer-events:none}'+
  '@keyframes vchop{0%{transform:translateY(-70%) scale(.85,1.1);opacity:.2}45%{transform:translateY(0) scale(1.12,.86);opacity:1}65%{transform:translateY(-14%) scale(.96,1.05)}85%{transform:translateY(0) scale(1.04,.96)}100%{transform:none}}';
 document.head.appendChild(st);
 /* v1.117.2 RYU (phone, intro → lesson: the pill sat on the dock, --dkh was measured while the dock was hidden): the pill, list and 말랑이 stand on the dock's real top edge */
 setInterval(()=>{if(!H.classList.contains("vcon"))return;const d=document.querySelector("#dock .dkbar");if(!d||!d.offsetParent)return;const k=parseFloat(getComputedStyle(H).zoom)||1,v=Math.max(0,Math.round(innerHeight-d.getBoundingClientRect().top/k))+"px";if(H.style.getPropertyValue("--vcb")!==v)H.style.setProperty("--vcb",v)},300);
 /* the last way of listening (one line / 묶음 / 연속), for 시작 */let lastMd="one";setInterval(()=>{if(P.active)lastMd=(P.single||P.one)?"one":P.chain?"chain":"bundle"},400);
 let noPhr=false,recT=0,resT=0,on=false,rec=null,live=false,ends=[],waitT=0,wasPlay=false,mas=null,okT=0,done=new Set(),sess=0;
 /* the pill */
 const dim=document.createElement("div");dim.id="vcdim";document.body.appendChild(dim);const pill=document.createElement("div");pill.id="vcpill";pill.setAttribute("role","status");document.body.appendChild(pill);
 const IDLE='<b>“말!랑!아!”</b><small>부른 뒤 다음 · 이전 · 다시 · 멈춰</small>';
 const pset=(cls,ico,html)=>{pill.className=(live?"live ":"")+cls;pill.innerHTML='<span class="vci">'+ico+'</span><span class="vct">'+html+'</span><button type="button" class="vcoff">끄기</button>'};
 const idle=()=>{if(waitT)return;pset("",MIC,IDLE)};
 const flash=t=>{clearTimeout(okT);pset("ok","✓",'<b>“'+t+'”</b>');okT=setTimeout(idle,1600)};
 const rw=L=>L.map(a=>'<div class="r"><b>“'+a[0]+'”</b><span>'+a[1]+'</span></div>').join("");
 pill.addEventListener("click",e=>{if(e.target.closest(".vcoff")){setOn(false);return}const h=document.getElementById("vchelp");if(h){h.remove();return}
  const d=document.createElement("div");d.id="vchelp";d.innerHTML='<div class="h">'+MIC+'이렇게 말하세요 <span class="vctag">시험판</span></div>'+
   rw([["말!랑!아!","또박또박 끊어서 먼저 불러요. 멈추고 대답한 뒤 기다려요"]])+
   /* v1.127.0: two groups (재생 · 화면), side by side where there is room */'<div class="cols"><div><div class="g">재생</div>'+rw([["다음","다음 문장"],["이전","앞 문장"],["다시","지금 문장 한 번 더"],["멈춰","잠깐 멈추기 (그만·정지)"],["계속","멈춘 곳부터 이어서"],["중지","재생을 완전히 끝내기"],["시작","지금 화면에 보이는 곳부터 재생"],["처음","이 묶음 첫 문장부터"],["건너","다음 묶음으로"],["돌아","앞 묶음으로"]])+'</div>'+
   '<div><div class="g">화면</div>'+rw([["문장","문장연습"],["단어","단어카드"],["퀴즈","확인퀴즈"],["홈","처음 화면 (인트로)"],["설정","학습 설정 열기·닫기"],["찾기","찾기 · 번역"]])+'<div class="g">설정</div>'+rw([["빠르게 · 느리게","배속 한 단계"],["한 번 … 다섯 번","반복 횟수 (“무한” = ∞)"],["뜻","지금 문장의 뜻 한 번"],["크게 · 작게","글자 크기 한 단계"]])+'</div></div>'+
   '<p>“말!랑!아! 다음”처럼 한 번에 말해도 돼요. 🎧 이어폰을 끼면 더 잘 알아들어요.</p>'+(HEARD.length?'<p class="hd">최근에 들린 말: '+HEARD.map(x=>'“'+x.replace(/[<&]/g,"")+'”').join(" · ")+'</p>':'');d.addEventListener("click",()=>d.remove());document.body.appendChild(d)});
 /* commands */
 /* v1.117.8 RYU 2026-12-09: 다음 묶음 / 이전 묶음 → 건너 / 돌아 (two syllables of their own: "다음 묶음" ran 다음 at once, as words act while still
    being said); 처음 = the first sentence of this 묶음, the way of listening kept (like 시작) */
 const CMD=[["nb",/^(건너|건너가|건너뛰어|건너뛰기|건너요)$/],["pb",/^(돌아|돌아가|돌아가기|돌아와)$/],["first",/^(처음|처음부터|맨처음|첨)$/],["next",/^(다음|다음거|다음문장|넘겨|넘어가|next)$/],["prev",/^(이전|이전거|이전문장|앞에|앞으로|뒤로|전)$/],
  ["again",/^(다시|다시해|한번더|또|다시듣기|반복)$/],["stop",/^(멈춰|멈춤|그만|정지|스톱|stop|잠깐|잠깐만)$/],["start",/^(시작|시작해|여기부터|여기서부터)$/],["go",/^(계속|재생|플레이|play|계속해)$/],
  /* v1.127.0 RYU 2026-12-10: screen commands + 중지 (full stop, 멈춰 only pauses) */
  ["halt",/^(중지|중지해|완전정지|끝|끝내|끝내기|종료)$/],["m_dlg",/^(문장|문장연습|문장으로|문장연습으로|문장화면)$/],["m_cards",/^(단어|단어카드|단어로|단어카드로|단어화면|카드)$/],["m_quiz",/^(퀴즈|확인퀴즈|퀴즈로|퀴즈화면|문제)$/],["home",/^(홈|홈으로|홈화면|인트로|처음화면|첫화면)$/],["sets",/^(설정|학습설정|설정화면|세팅|옵션)$/],["srch",/^(찾기|번역|검색|찾기화면|번역화면|찾아|찾아줘)$/],
  /* v1.128.0 RYU 2026-12-10 ("모두 넣어줘"): 빠르게/느리게 (배속 one step), 한 번…다섯 번/무한 (반복), 뜻 (the line's Korean meaning once), 크게/작게 (text size) */
  ["fast",/^(빠르게|빨리|더빨리|더빠르게|빠르게해)$/],["slow",/^(느리게|천천히|더천천히|더느리게|느리게해)$/],["mean",/^(뜻|뜻은|뜻이뭐야|무슨뜻|무슨뜻이야|뜻알려)$/],["big",/^(크게|더크게|글자크게|글씨크게)$/],["small",/^(작게|더작게|글자작게|글씨작게)$/],
  ["r1",/^(한번|1번|일번|한번만|1회|일회)$/],["r2",/^(두번|2번|2회|이회)$/],["r3",/^(세번|3번|삼번|3회|삼회)$/],["r4",/^(네번|4번|사번|4회|사회)$/],["r5",/^(다섯번|5번|오번|5회|오회)$/],["r0",/^(무한|무한반복|무한대|끝없이|계속반복)$/]];
 const LAB={nb:"건너",pb:"돌아",first:"처음",next:"다음",prev:"이전",again:"다시",stop:"멈춰",go:"계속",start:"시작",halt:"중지",m_dlg:"문장",m_cards:"단어",m_quiz:"퀴즈",home:"홈",sets:"설정",srch:"찾기",fast:"빠르게",slow:"느리게",mean:"뜻",big:"크게",small:"작게",r1:"한 번",r2:"두 번",r3:"세 번",r4:"네 번",r5:"다섯 번",r0:"무한"};
 /* commands after which a paused lesson must not be resumed first */const NORES=new Set(["mean","next","prev","again","start","first","go","halt","m_dlg","m_cards","m_quiz","home","sets","srch"]);
 /* v1.117.5 RYU 2026-12-09 ("PC에서 소음 없이 해도 들을 때도 있고 못 들을 때도 있네"): the name is found more loosely. The recogniser often writes
    a short unusual name a little wrong (마랑아, 발랑아, 말란 아, 말랑해 …), so the words are compared sound by sound (자모): any two syllables in a
    row that differ from 말·랑 in at most one sound count (two when a calling ending 아/야/이 follows); every alternative the recogniser offers is
    checked, and Chrome 140+ is told to expect the name (contextual biasing, SpeechRecognitionPhrase). Mallang / malang in Latin letters too. */
 const WAKE=/(말랑|마랑|발랑|말랭|만랑)(아|이야|이|야)?|m[ae]l+[ae]ng?/i,WJ=[[6,0,8],[5,0,21]],VOC=/^[아야이]/;
 const jm=c=>{const k=c.charCodeAt(0)-0xAC00;return k<0||k>11171?null:[Math.floor(k/588),Math.floor(k%588/28),k%28]};
 const wk=t=>{const w=t.match(WAKE);if(w)return t.indexOf(w[0])+w[0].length;
  const H=[];for(let i=0;i<t.length;i++){const j=jm(t[i]);if(j)H.push([j,i])}
  for(let i=0;i+1<H.length;i++){let d=0;for(let q=0;q<2;q++)for(let r=0;r<3;r++)if(H[i+q][0][r]!==WJ[q][r])d++;
   const nx=H[i+2]&&H[i+2][1]===H[i+1][1]+1?t[H[i+2][1]]:"",voc=VOC.test(nx);
   const e=H[i+1][1]+1+(voc?1:0),tail=t.slice(e).trim(),cmd=!tail||!!find(tail.split(/\s+/).slice(0,2).join(""),false)||!!find(tail.split(/\s+/)[0],false);
   if(d===0||(d===1&&(voc||cmd))||(d===2&&voc&&H[i][0][1]===0&&(H[i+1][0][2]===21||H[i+1][0][2]===4)))return e}
  return -1};
 /* what the recogniser wrote lately (for the 명령 list: so RYU can see what it heard) */const HEARD=[];
 const norm=s=>s.toLowerCase().replace(/[\s.,!?~·'"]/g,"").replace(/(요|해줘|해주세요|해요|주세요)$/,"");
 const find=(s,loose)=>{const n=norm(s);for(const [k,re] of CMD){if(re.test(n))return k}if(loose){for(const [k,re] of CMD){const w=re.source.slice(2,-2).split("|");if(w.some(x=>x.length>1&&n.includes(x)))return k}}return null};
 const key=k=>document.dispatchEvent(new KeyboardEvent("keydown",{key:k,bubbles:true,cancelable:true}));
 const pbtn=()=>document.querySelector('#bact [data-playbundle]:not([data-chain])');
 let fMd=null,qf=0;function run(k){const R=document.documentElement;
  /* v1.127.0 RYU 2026-12-10: 문장 · 단어 · 퀴즈 · 홈 · 설정 · 찾기 · 중지. Screen commands first leave whatever covers the page (settings sheet, intro, 찾기·번역) */
  if(k==="sets"){if(R.classList.contains("swsetson")){window.SW_SETS&&SW_SETS.close()}else{if(P.active&&!P.paused)setPaused(true);window.SW_SETS&&SW_SETS.open()}flash(LAB[k]);return}
  if(k==="halt"||k==="home"||k==="srch"||/^m_/.test(k)){if(R.classList.contains("swsetson")&&window.SW_SETS)SW_SETS.close();try{if(P.active)stopPlay()}catch(e){}
   if(k==="home"){if(!R.classList.contains("introon")){const h=document.querySelector("#dock .dkhome");if(h)h.click();else if(window.PL_INTRO)PL_INTRO()}}
   else if(k==="srch"){if(R.classList.contains("introon")&&window.PL_INTRO_CLOSE)PL_INTRO_CLOSE();setTimeout(()=>{if(R.classList.contains("xlon"))return;if(window.XLATE&&XLATE.open)XLATE.open();else{const b=document.querySelector("#dock .dksrch");if(b)b.click()}},R.classList.contains("introon")?900:0)}
   else if(k!=="halt"){const m=k.slice(2),go=()=>{if(R.classList.contains("xlon")&&window.SW_LEAVE)SW_LEAVE();const b=document.querySelector('[data-mode="'+m+'"]');if(b){if(S.mode!==m)b.click()}else if(!B[curBun()].info&&S.mode!==m){S.mode=m;S.quiz=null;save();render()}};if(R.classList.contains("introon")&&window.PL_INTRO_CLOSE){PL_INTRO_CLOSE();setTimeout(go,400)}else go()}
   flash(LAB[k]);return}
  /* v1.128.0: settings by voice (playback goes on): 배속 one step, 반복 count, text size; the flash shows the new value */
  if(k==="fast"||k==="slow"){const r=document.getElementById("rateSel");if(r){const j=Math.max(0,Math.min(r.options.length-1,r.selectedIndex+(k==="fast"?1:-1)));if(j!==r.selectedIndex){r.selectedIndex=j;r.dispatchEvent(new Event("change",{bubbles:true}))}flash(LAB[k]+" "+r.options[r.selectedIndex].text.replace(/\s/g,""))}return}
  if(/^r[0-5]$/.test(k)){const r=document.getElementById("repSel");if(r){r.value=k.slice(1);r.dispatchEvent(new Event("change",{bubbles:true}))}flash(LAB[k]+" 반복");return}
  if(k==="big"||k==="small"){const v=window.SW_FZ?SW_FZ(k==="big"?1:-1):"";flash(LAB[k]+(v?" "+v:""));return}
  if(R.classList.contains("swsetson"))return;
  /* 뜻: the Korean meaning of the line playing now (else the line on top of the screen), said once; the lesson stops (계속 / 시작 go on) */
  if(k==="mean"){let id=null;if(P.active){const c=P.queue[Math.min(P.i,P.queue.length-1)];id=c&&c.id}
   if(!id){let its=[];try{its=bundleItems(curBun())}catch(e){}const st=document.getElementById("stick"),T=st&&!st.hidden?Math.max(0,st.getBoundingClientRect().bottom):0,R2=it=>{const el=it.id&&document.getElementById(it.id);return el&&el.offsetParent?el.getBoundingClientRect():null};
    let j=its.findIndex(it=>{const r=R2(it);return r&&r.top>=T-8&&r.top<innerHeight*.75});if(j<0)j=its.findIndex(it=>{const r=R2(it);return r&&r.bottom>T+24&&r.top<innerHeight*.75});const it=its[Math.max(0,j)];id=it&&it.id}
   const ko=id&&koOf(id);if(ko){if(P.active)stopPlay();play([{text:ko,ko:1,id}],true);P.eff=1}flash(LAB[k]);return}
  /* v1.117.6 RYU 2026-12-09 ("묶음 재생이 아닌데도 무한반복에서 다음 줄로 간다"): with nothing playing, 다음 / 이전 / 다시 = 시작 (the line on top of the
     screen, the way of listening last used; one line by the 반복 setting at first). They used to start 묶음 재생 from the top, so a later 시작 kept 묶음. */
  if(k==="next"||k==="prev"){if(P.active){if(P.paused&&P.hold==null)setPaused(false);key(k==="next"?"ArrowRight":"ArrowLeft")}else{run("start");return}}
  else if(k==="again"){if(!P.active){run("start");return}else if(P.single){/* v1.117.6: tapping the playing line would stop it; stop, then play it again */const q0=P.queue[0],el=q0&&q0.id&&document.getElementById(q0.id),b=el&&el.querySelector("[data-say]");if(b){stopPlay();if(el.classList.contains("entry-head")){const ab=el.querySelector("[data-sayall]");if(ab)tapHead(el,ab);else b.click()}else b.click()}}
   else if(P.hold!=null){try{holdAt(P.hold)}catch(e){}}else{const tok=P.token;try{aud().pause()}catch(e){}P.k=0;P.rel=0;const c=P.queue[Math.min(P.i,P.queue.length-1)];if(c&&c.gs!=null)P.i=c.gs;if(P.paused)setPaused(false);P.ctr=1;nextPlay(tok)}}
  else if(k==="stop"){if(P.active&&!P.paused)setPaused(true)}
  /* v1.117.2 RYU: "계속" goes on from the paused line only while that line is still on screen; after the page was moved away it plays from what is on screen now (= 시작) */
  else if(k==="go"){const c=P.active&&P.queue[Math.min(P.i,P.queue.length-1)],el=c&&c.id&&document.getElementById(c.id),r=el&&el.offsetParent&&el.getBoundingClientRect(),seen=r&&r.bottom>40&&r.top<innerHeight-60;
   if(P.active&&seen){if(P.hold!=null)releaseHold();else if(P.paused)setPaused(false)}else{run("start");return}}
  /* v1.117.2 RYU: "시작" = play the bundle from the word / sentence now at the top of the screen (not from its first line) */
  /* v1.117.3 RYU: 시작 keeps the way the user was listening: after a one-line repeat (or before anything played) = like tapping the line now on top
     of the screen (반복 setting, ∞ = endless); after 묶음 재생 = 묶음 from there; after 연속 재생 = 연속 from there */
  else if(k==="start"||k==="first"){/* v1.117.9 RYU: 처음 keeps 묶음/연속 only while one is playing; otherwise the first line alone, the 반복 count */const md=fMd||(P.active?((P.single||P.one)?"one":P.chain?"chain":"bundle"):k==="first"?"one":lastMd);fMd=null;if(P.active)stopPlay();let its=[];try{its=bundleItems(curBun())}catch(e){}
   if(!its.length){const b=pbtn();if(b)b.click()}else{const st=document.getElementById("stick"),T=st&&!st.hidden?Math.max(0,st.getBoundingClientRect().bottom):0;
    const R=it=>{const el=it.id&&document.getElementById(it.id);return el&&el.offsetParent?el.getBoundingClientRect():null};/* the first one that starts on screen; else one cut at the top */let j=its.findIndex(it=>{const r=R(it);return r&&r.top>=T-8&&r.top<innerHeight*.75});if(j<0)j=its.findIndex(it=>{const r=R(it);return r&&r.bottom>T+24&&r.top<innerHeight*.75});if(k==="first")j=0;
    if(md==="one"){const it=its[Math.max(0,j)],el=it&&it.id&&document.getElementById(it.id);if(el&&el.classList.contains("entry-head")){const ab=el.querySelector("[data-sayall]");if(ab){tapHead(el,ab)}else play([it],true)}else{const sb=el&&el.querySelector("[data-say]");if(sb)sb.click();else if(it)play([it],true)}}
    else play(its.slice(Math.max(0,j)),true,2,md==="chain")}}
  else if(k==="nb"||k==="pb"){/* v1.118.1 RYU 2026-12-09 ("개별문장으로 진행되다가 건너를 하면 다음묶음 연속재생이 됨"): 건너/돌아 keep the way of listening:
    one line → the first line of the next/previous 묶음 alone (반복 count); 묶음/연속 → that from its first line */
   const was=P.active,md=was?((P.single||P.one)?"one":P.chain?"chain":"bundle"):null;key(k==="nb"?".":",");if(was)setTimeout(()=>{if(P.active)return;fMd=md;run("first")},700)}
  if(!qf)flash(LAB[k])}
 /* 말랑아 */
 /* v1.117.4 RYU 2026-12-09 "말랑이와 제이는 좀 귀여운 목소리로": the answers are short recordings in a cute child's voice (img/ele/ans/*.mp3 = JeyCampus'
    own Korean clips (Edge TTS SunHi), silence cut, pitched up ×1.26 with ffmpeg, like the intro greeting); the device voice only if one fails */
 const ANS=[["네!","ne"],["예!","ye"],["안녕하세요!","annyeong"],["말씀하세요!","malsseum"],["네, 말씀하세요!","ne-malsseum"]];let ansLast="",ansA=null;
 /* v1.118.3 RYU 2026-12-09 ("폰과 패드에서 한번도 재생하지 않은 상태에서 처음, 계속 등을 하면 … 소리가 안나"): phones and iPads let a sound
    element play only after it was started once by a tap; a spoken command is not a tap. So while voice is on, any tap (also the one that turns
    voice on) starts the lesson's player and the answer player once with a silent clip (and wakes the volume path); answers reuse one element. */
 function ansEl(){if(!ansA){ansA=new Audio();ansA.setAttribute("playsinline","")}return ansA}
 function prime(){if(!on)return;try{if(!P.active)unlockAud()}catch(e){}const a=ansEl();if(!a._u){a._u=1;try{a.src=LANG.audio+"_gap75.mp3";const p=a.play();if(p&&p.catch)p.catch(()=>{a._u=0})}catch(e){a._u=0}}
  try{if(window.speechSynthesis&&!prime.ss){prime.ss=1;const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}}catch(e){}}
 ["touchend","click","keydown"].forEach(n=>document.addEventListener(n,()=>prime(),true));
 function say(a){try{ansEl();ansA.pause();ansA.src="img/ele/ans/"+a[1]+".mp3";let fell=false;const fb=()=>{if(!fell){fell=true;tts(a[0])}};ansA.onerror=fb;const p=ansA.play();if(p&&p.catch)p.catch(fb)}catch(e){tts(a[0])}}
 function tts(t){try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().find(x=>/^ko([-_]|$)/i.test(x.lang));u.lang="ko-KR";if(v)u.voice=v;u.pitch=1.7;u.rate=1.08;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
 function masOff(){H.classList.remove("vcwait");if(!mas)return;const m=mas;mas=null;m.classList.add("out");setTimeout(()=>m.remove(),300)}
 function wake(cmd){clearTimeout(waitT);waitT=0;
  if(!mas){wasPlay=P.active&&!P.paused&&P.hold==null}if(P.active&&!P.paused)setPaused(true);
  if(!mas){mas=document.createElement("div");mas.id="vcmas";mas.innerHTML='<div class="bb"></div><img src="img/ele/main.webp" alt="">';document.body.appendChild(mas)}
  const im=mas.querySelector("img");im.classList.remove("elejump");void im.offsetWidth;im.classList.add("elejump");
  if(cmd){mas.querySelector(".bb").textContent="네!";setTimeout(()=>{if(P.active&&P.paused&&wasPlay&&!NORES.has(cmd))setPaused(false);run(cmd);setTimeout(masOff,900)},250);return}
  H.classList.add("vcwait");const c=ANS.filter(x=>x[0]!==ansLast);const a=c[Math.floor(Math.random()*c.length)];ansLast=a[0];mas.querySelector(".bb").textContent=a[0];say(a);
  pill.className="wait"+(live?" live":"");pill.innerHTML='<span class="vci">'+MIC+'</span><span class="vct"><b>말씀하세요</b><small>다음 · 이전 · 다시 · 멈춰 · 시작</small></span><button type="button" class="vcoff">끄기</button>';
  waitT=setTimeout(()=>{waitT=0;masOff();idle();if(wasPlay&&P.active&&P.paused)setPaused(false)},8000)}
 function heard(t){if(!t)return;
  const we=wk(t);if(we>=0){wake(find(t.slice(we),true));return}
  if(waitT){const k=find(t,true);if(!k)return;clearTimeout(waitT);waitT=0;/* after 말랑아: 계속/다음… go on from the paused place */if(wasPlay&&P.active&&P.paused&&!NORES.has(k))setPaused(false);run(k);setTimeout(masOff,700);return}
  const k=find(t,false);if(k)run(k)}
 /* the recogniser */
 function start(){if(!on||!SR||rec||document.hidden)return;sess++;done=new Set();const my=sess;
  try{rec=new SR();rec.lang="ko-KR";rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=5}catch(e){rec=null;return}
  if(!noPhr&&window.SpeechRecognitionPhrase){try{rec.phrases=[new SpeechRecognitionPhrase("말랑아",5),new SpeechRecognitionPhrase("말랑",4)].concat(["다음","이전","다시","멈춰","계속","시작","처음","건너","돌아","중지","문장","단어","퀴즈","홈","설정","찾기","빠르게","느리게","뜻","크게","작게","한 번","세 번","무한"].map(x=>new SpeechRecognitionPhrase(x,2)))}catch(e){}}
  rec.onstart=()=>{live=true;stopAsk=0;recT=resT=Date.now();pill.classList.add("live")};
  /* v1.117.1 RYU 2026-12-09 (iPhone: answers came late): act on the words while they are still being said, not after the final result
     (iPhone gives the final result 1–2 s after the voice stops). The name acts at once; a command alone acts once it has stayed the
     same for 0.3 s (a lesson sentence that starts with 다시… grows past it and is dropped); "말랑아 다음" runs 다음 as soon as it is heard. */
  const hs={};rec.onresult=e=>{if(my!==sess)return;resT=Date.now();for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i],h=hs[i]||(hs[i]={});if(h.end)continue;let t=r[0].transcript.trim();for(let a=1;a<r.length;a++){const x=(r[a].transcript||"").trim();if(wk(t)<0&&wk(x)>=0)t=x}
    if(r.isFinal&&t){HEARD.unshift(t);HEARD.length=Math.min(HEARD.length,5)}
    const we=wk(t);
    if(we>=0){const rest=t.slice(we),k=find(rest,true);if(!h.w){h.w=1;if(k){h.end=1;wake(k)}else wake(null)}else if(k&&waitT){h.end=1;heard(rest)}if(r.isFinal)h.end=1;continue}
    if(waitT){const k=find(t,true);if(k){h.end=1;heard(t)}else if(r.isFinal)h.end=1;continue}
    /* v1.117.1 RYU: a command counts only after "말랑아" (the lesson's own Korean voice can no longer set one off) */if(r.isFinal)h.end=1}};
  rec.onerror=e=>{if(e.error==="phrases-not-supported"){noPhr=true;return}if(e.error==="not-allowed"||e.error==="service-not-allowed"){setOn(false);put(OK,null);alert0("마이크를 쓸 수 없어요. 브라우저 설정에서 이 사이트의 마이크를 허용해 주세요.")}};
  const me=rec;rec.onend=()=>{if(rec!==me)return;live=false;pill.classList.remove("live");rec=null;if(!on)return;const n=Date.now();ends=ends.filter(x=>n-x<10000);ends.push(n);setTimeout(start,ends.length>6?3000:80)};
  recS=Date.now();try{rec.start()}catch(e){rec=null}}
 /* v1.117.5 RYU ("처음엔 잘 알아듣더니 시간이 갈수록 못 알아듣는다"): PC Chrome keeps one listening session going for minutes and writes down
    the lesson's own sound all the while, so it gets slower and less sure. A fresh session every ~25 s (only at a quiet moment: nothing heard
    for 1.2 s, not while 말랑이 waits for a command) keeps it like the first minute. */
 /* v1.117.9 RYU 2026-12-09 ("5-07-05 끝부분까지 반복하다 보니 못 알아듣고, 껐다 켜니 다시 잘 알아들어"): while the lesson plays without a break the
    recogniser hears speech all the time, so a "quiet moment" never came and the session was never renewed; it could also hang (no end, no
    results) or fail to start again, and only off/on brought it back. Now a watchdog every second: renew at a quiet moment after 25 s, and in
    any case after 40 s (not while 말랑이 waits for a command); a session that did not start in 6 s, or did not end 3 s after being asked, is
    dropped and a new one started; nothing running while on = start one. iPhone / iPad are left alone (iOS ends each phrase itself, and every
    restart shows the "마이크 허용됨" banner). */
 const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);let recS=0,stopAsk=0;
 const renew=hard=>{const r=rec;if(!r)return;if(hard){sess++;try{r.onend=null;r.abort()}catch(e){}rec=null;live=false;pill.classList.remove("live");stopAsk=0;setTimeout(start,120);return}stopAsk=Date.now();try{r.stop()}catch(e){renew(true)}};
 setInterval(()=>{if(!on||document.hidden)return;const n=Date.now();
  if(!rec){if(!ends.length||n-ends[ends.length-1]>3500)start();return}
  if(!live){if(n-recS>6000)renew(true);return}
  if(stopAsk){if(n-stopAsk>3000)renew(true);return}
  if(IOS||waitT||mas)return;
  if((n-recT>12000&&n-resT>900)||n-recT>25000)renew(false)},1000);
 /* v1.118.2 RYU 2026-12-09 ("긴문장을 여러번 반복한 후에는 몇차례 불러야 듣는 경우", "40초 … 더 줄여보는 것", "긴문장은 반복시 약간 더 시간을"):
    renew at a quiet moment after 12 s (was 25) or anyway after 25 s (was 40); while voice is on, a line longer than 2.5 s gets 0.4–1.2 s
    more before it is said again (xGap in nextPlay) — room to call 말랑아 and a quiet moment for the renew */
 window.SW_XGAP=ms=>on&&ms>2500?Math.min(1200,400+(ms-2500)*.3):0;
 function stop(){sess++;if(rec){try{rec.abort()}catch(e){}rec=null}live=false}
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else start()});
 function alert0(t){const d=document.createElement("div");d.className="vcask";d.innerHTML='<div class="bg"></div><div class="bx"><div class="ic">'+MIC+'</div><p class="ld">'+t+'</p><div class="bt"><button type="button" class="yes">확인</button></div></div>';d.addEventListener("click",e=>{if(e.target.closest(".yes,.bg"))d.remove()});document.body.appendChild(d)}
 /* v1.118.4 RYU 2026-12-09 (iPad: no reaction while a sentence played at full volume, heard only after the volume halved): the sound session is
    "play-and-record" while voice is on (AVOL session() keeps it so), "playback" when off */
 function asess(){window.VC_REC=on;try{const a=navigator.audioSession;if(a)a.type=on?"play-and-record":"playback"}catch(e){}}
 function setOn(v){on=!!v&&!!SR;asess();if(on)prime();sput(KEY,on?"1":null);H.classList.toggle("vcon",on);clearTimeout(waitT);waitT=0;masOff();const h=document.getElementById("vchelp");if(h)h.remove();
  if(on){idle();start()}else stop();
  document.querySelectorAll("#swsets [data-vc],#intro [data-vc]").forEach(b=>{b.classList.toggle("on",on);b.setAttribute("aria-checked",on)})}
 function ask(){const d=document.createElement("div");d.className="vcask";d.innerHTML='<div class="bg"></div><div class="bx" role="dialog" aria-modal="true"><div class="ic">'+MIC+'</div><h3>음성 명령을 켤까요? <span class="vctag">시험판</span></h3>'+
   '<p class="ld">재생 중에 “말!랑!아!” 하고 부르면 멈추고 대답해요. 이어서 “다음”, “이전”, “다시”, “멈춰”라고 말하면 손을 쓰지 않고 넘길 수 있어요.</p><ul>'+
   '<li>마이크는 <b>이 앱이 열려 있는 동안만</b> 들어요. 끄면 바로 멈춰요.</li><li>말소리는 글자로 바꾸려고 <b>브라우저 회사(크롬은 구글)</b>로 보내져요. 앱은 녹음을 저장하지 않아요.</li>'+
   '<li>앱 소리를 명령으로 잘못 들을 수 있어요. <b>이어폰</b>을 쓰면 정확해요.</li><li>아이폰·아이패드(사파리)에서는 아직 잘 안 될 수 있어요.</li></ul>'+
   '<p class="nx">다음 화면에서 브라우저가 마이크 허용을 물어요.</p><div class="bt"><button type="button" class="no">나중에</button><button type="button" class="yes">켜기</button></div></div>';
  d.addEventListener("click",e=>{if(e.target.closest(".no,.bg")){d.remove();return}if(e.target.closest(".yes")){d.remove();put(OK,"1");setOn(true)}});
  d.addEventListener("keydown",e=>e.stopPropagation(),true);document.body.appendChild(d);const y=d.querySelector(".yes");if(y)y.focus()}
 /* the ⚙ sheet row (the sheet redraws its card on each change, so it is put back each time) */
 const ROW=()=>'<div class="row vc vcrow"><div class="lab">음성 명령<span class="vctag">시험판</span>'+(SR?'<small>“말!랑!아!” 부르고 다음 · 이전 · 다시 · 멈춰</small>':'<small class="vcno">이 브라우저에서는 쓸 수 없어요 (크롬·엣지·삼성 인터넷)</small>')+'</div><button type="button" class="sw'+(on?" on":"")+'" data-vc role="switch" aria-checked="'+on+'" aria-label="음성 명령"'+(SR?"":" disabled")+'></button></div>';
 /* RYU 2026-12-09: on the intro's 나의 학습 설정 card too */new MutationObserver(()=>{document.querySelectorAll("#swsets .passbody,#intro .pass .passbody").forEach(b=>{if(b.querySelector(".vcrow"))return;const vc=[...b.querySelectorAll(":scope>.row.vc")].pop();if(vc)vc.insertAdjacentHTML("afterend",ROW());else{const sm=b.querySelector(":scope>.sample");if(sm)sm.insertAdjacentHTML("beforebegin",ROW());else b.insertAdjacentHTML("beforeend",ROW())}})}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#swsets [data-vc],#intro [data-vc]");if(!b)return;e.preventDefault();e.stopPropagation();if(!SR)return;if(on)setOn(false);else if(get(OK))setOn(true);else ask()},true);
 window.SW_VC={on:()=>on,set:setOn,heard,first:md=>{fMd=md;qf=1;try{run("first")}finally{qf=0}}};
 if(sget(KEY)&&get(OK)&&SR){on=true;asess();H.classList.add("vcon");idle();/* the browser may want a tap first: start at once, and again on the first tap */start();document.addEventListener("pointerdown",()=>{if(on&&!rec)start()},{once:true})}else idle()})();

/* ---------- v1.120.0 (RYU 2026-12-09, 시안 A + 본문 폭 줄임 + 아래 막대와 같은 색): wide mouse PC — left = this language's numbers and mine, right = clock + today's study.
   Study time (for the 1,000-hour goal; RYU 2026-12-09 v1.120.1: 10,000 looked too far) counts a second only when the page is on screen (no intro over it) AND
   either a click / key / scroll / wheel / touch came in the last 60 s, or a sentence is playing (not paused) with the last touch under 30 min ago.
   Kept per language: LK+"time" {t: total seconds, d: {day: seconds} (last 60 days), s: first day}. Visits: LK+"visit" {n, at}: +1 when the app opens
   or comes back after 30 min away. Nothing here is sent anywhere. Panels only when there is room (≥ ~1360 px wide); the body then gets narrower. */
(()=>{const H=document.documentElement,TK=LK+"time",VK=LK+"visit",IDLE=60e3,PLAYMAX=10*60e3/* v1.204.2 (RYU 2026-12-17 "손대지 않으면 10분만 인정하자"): sound playing with no touch counts 10 min, not 30 */,AWAY=30*60e3;
 const day=()=>MINE.day(new Date());
 let T=store.get(TK,null);if(!T||typeof T.t!=="number")T={t:0,d:{},s:day(),since:Date.now()};
 /* v1.121.0 (RYU 2026-12-09 "기존에 공부한 시간은 합산되지 않니?"): the time before this device timed itself comes once from the stats sheet
    (Code.gs ?mytime: this device's own events, sittings = events under 10 min apart + 2 min). T.since = when local timing began
    (v1.120.x had no since: it went live 2026-12-09 ~13:00 UTC, so a record started that day began no earlier). T.past = seconds added, T.pd = done. */
 if(!T.since)T.since=T.s==="2026-12-09"?Date.parse("2026-12-09T12:59:00Z"):Date.parse(T.s+"T00:00:00");
 function past(){if(T.pd||!STATS_URL||!navigator.onLine||/^(localhost|127\.)/.test(location.hostname))return;const id=ST.meta().id;if(!id)return;
  fetch(STATS_URL+"?mytime=1&id="+encodeURIComponent(id)+"&tl="+LANG.code+"&before="+T.since,{cache:"no-store"}).then(r=>r.json()).then(o=>{if(!o||!o.ok||T.pd)return;
   const sec=Math.max(0,Math.round(+o.sec||0));T.past=sec;T.t+=sec;T.pd=1;Object.keys(o.d||{}).forEach(k=>{if(/^\d{4}-\d\d-\d\d$/.test(k)){T.d[k]=(T.d[k]||0)+(+o.d[k]||0);if(k<T.s)T.s=k}});dirty++;save();key="";draw()}).catch(()=>{})}
 setTimeout(past,6000);
 /* v1.125.0 (RYU 2026-12-10, 시안 A + "등수는 매일 셀 수 없니"): 나의 순위 — today / this week / all time, per study language (Code.gs rank_).
    Sends this learner's seconds (linked devices = one learner by the record code, the same merged numbers as the panels) and gets back
    the two neighbours: rank 1 → 1·2·3, last → the two above. Others are animal nicknames; no code or id comes back. Every 5 min while the panels show. */
 const RKK=LK+"rank",RMK=LK+"rkm",RKMS={d:"오늘",w:"최근 7일",a:"전체"};let RK=store.get(RKK,null),RM=store.get(RMK,"w"),rkAt=0,rkBusy=0;const rk0=Date.now();if(!RKMS[RM])RM="w";
 /* v1.126.0 (RYU 2026-12-10, 둘 다 최근 7일): the week = the last 7 days up to today, the same days as the right panel bars */
 const last7=()=>{const o=[];for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);o.push(MINE.day(x))}return o};
 /* v1.216.0 (RYU 2026-12-18 "일주일 통계가 위쪽과 아래쪽이 다르거든 … 금요일은 공부 안 한 거로"): a day's seconds = this device + linked devices,
    and never less than the ranking sheet's copy of that day (RK.my, Code.gs keeps the bigger number per day from every linked device).
    So when another device's sync row is late, the 최근 7일 bars, today ring and the ranking still show the same time. */
 const sv=k=>{const m=RK&&RK.my;return m&&+m[k]>0?+m[k]:0},daySec=k=>Math.max((T.d[k]||0)+(O.d[k]||0),sv(k)),dayMap=()=>{const DD=Object.assign({},T.d);for(const k in O.d)DD[k]=(DD[k]||0)+O.d[k];if(RK&&RK.my)for(const k in RK.my)if(/^\d{4}-\d\d-\d\d$/.test(k))DD[k]=Math.max(DD[k]||0,+RK.my[k]||0);return DD};
 const mySec=()=>{const td=day(),DD=dayMap();const dd={};let w=0;last7().forEach(k=>{if(DD[k]){dd[k]=Math.round(DD[k]);w+=DD[k]}});return {d:DD[td]||0,w,a:T.t+O.t,dd}};
 function rank(f){if(rkBusy||!STATS_URL||!navigator.onLine||/^(localhost|127\.)/.test(location.hostname)||(!f&&(!L||L.hidden)))return;
  const id=ST.meta().id;let g={};try{g=JSON.parse(localStorage.getItem("speakworld-sync")||"null")||{}}catch(e){}
  const k=/^[가-힣]{1,4}-[가-힣]{1,4}-\d{3}$/.test(g.code||"")?g.code:id;if(!k)return;const m=mySec();rkBusy=1;rkAt=Date.now();
  fetch(STATS_URL+"?rank=1&tl="+LANG.code+"&k="+encodeURIComponent(k)+"&id="+encodeURIComponent(id||"")+"&dk="+day()+"&ds="+Math.round(m.d)+"&dd="+encodeURIComponent(JSON.stringify(m.dd))+"&t="+Math.round(m.a),{cache:"no-store"})
   .then(r=>r.json()).then(o=>{rkBusy=0;if(!o||!o.ok)return;RK={at:Date.now(),dk:day(),v:2,d:o.d,w:o.w,a:o.a,my:o.my&&typeof o.my==="object"?o.my:null};store.set(RKK,RK);key="";draw();document.dispatchEvent(new Event("swrank"))}).catch(()=>{rkBusy=0})}
 const fmt=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?(m?`${h}시간 ${m}분`:`${h}시간`):`${Math.max(m,s>0?1:0)}분`};
 /* the list for a mode, with my own number taken live from this device (the sheet's copy is up to 5 min old) */
 function rkList(md){if(!RK||!RK[md])return null;if(md==="d"&&RK.dk!==day())return null;if(md==="w"&&(RK.dk!==day()||RK.v!==2))return null;
  const me=mySec()[md],o=RK[md];return {n:o.n,me:o.me,rows:(o.rows||[]).map(r=>({no:r[0],nm:r[3]?"나":r[1],t:r[3]?Math.max(me,r[2]):r[2],me:!!r[3]}))}}
 /* v1.166.0 (RYU 2026-12-12 시안 A "링": 통계 패널을 그래픽으로): podium with animal faces, my spot between neighbours on a track,
    rings for study time (1·10·100·1천 on a log ring), days / streak (7 parts) / bundles, and today's ring toward a 1-hour day goal.
    Data marks only use the language colour; nothing filled means "selected" except the rank buttons. */
 /* v1.166.1 (RYU 2026-12-12 시안 OK "목표를 1시간으로 확정하지 말고"): today's goal grows — 30분, then 1시간, then +1시간 each time it is reached; reached goals = dots on the ring + chips */
 const goalOf=ts=>ts<1800?1800:ts<3600?3600:(Math.floor(ts/3600)+1)*3600,goalsDone=ts=>{const o=[];if(ts>=1800)o.push(1800);for(let h=3600;h<=ts;h+=3600)o.push(h);return o},gName=g=>g<3600?(g/60)+"분":(g/3600)+"시간";const gChips=ts=>{const d=goalsDone(ts).slice(-1);return d.map(x=>`<i>${gName(x)} ✓</i>`).join("")+`<i class="nx">${gName(goalOf(ts))}</i>`};
 const AN={고래:"🐳",토끼:"🐰",사슴:"🦌",여우:"🦊",참새:"🐦",수달:"🦦",펭귄:"🐧",판다:"🐼",거북:"🐢",오리:"🦆",나비:"🦋",하마:"🦛",기린:"🦒",사자:"🦁",곰:"🐻",다람쥐:"🐿️",돌고래:"🐬",부엉이:"🦉",코끼리:"🐘",고양이:"🐱",강아지:"🐶",햄스터:"🐹",앵무새:"🦜",두루미:"🕊️",반딧불:"✨",개구리:"🐸",문어:"🐙",해마:"🐠",너구리:"🦝",오소리:"🦡",고슴도치:"🦔",알파카:"🦙"};
 const anm=n=>String(n||"").split(" ")[0],av=(nm,me,c)=>me?`<span class="sk-av me ${c||""}">나</span>`:`<span class="sk-av ${c||""}" title="${esc(nm)}">${AN[anm(nm)]||esc(anm(nm).slice(0,1))}</span>`;
 /* v1.229.3 (RYU 2026-12-22 "같은 이름이 오면 A,B로 임시로"): two different learners with the same animal get A, B … on the screen only.
    Letters come from all three lists (오늘 · 최근 7일 · 전체) in the order of the hidden number, so one learner keeps one letter on every button. */
 function abOf(nm){const a=anm(nm),s=new Set();["d","w","a"].forEach(m=>{const o=RK&&RK[m];if(o)[...(o.top||[]),...(o.rows||[])].forEach(r=>{if(!r[3]&&anm(r[1])===a)s.add(r[1])})});
  return s.size>1?a+" "+String.fromCharCode(65+[...s].sort().indexOf(nm)):a}
 const SKI={book:'<path d="M3 5.5h6a2.5 2.5 0 0 1 2.5 2.5v11a2 2 0 0 0-2-2H3z"/><path d="M21 5.5h-6a2.5 2.5 0 0 0-2.5 2.5v11a2 2 0 0 1 2-2H21z"/>',quiz:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',
  flame:'<path d="M12 3c.6 3.6 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4 2.3-5.4.7 1.3 1.3 2.2 2.4 2.7.3-2.6.2-5.3.8-7.8z"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'};
 const ski=(k,c)=>`<svg class="sk-ic ${c||""}" viewBox="0 0 24 24" aria-hidden="true">${SKI[k]}</svg>`;
 /* ring: p 0..1, o.segs = parts (o.on[i]), o.ticks = [{a,ok}] marks on the ring, o.id = gradient id, o.live = data attribute on the arc */
 function ring(p,sz,sw,inner,o){o=o||{};const h=sz/2,r=h-sw/2,c=2*Math.PI*r,id="skg"+(o.id||"x");p=Math.max(0,Math.min(1,p||0));
  const arc=o.segs?Array.from({length:o.segs},(_,i)=>{const a=c/o.segs;return o.on[i]?`<circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke-width="${sw}" stroke="url(#${id})" stroke-dasharray="${(a-3).toFixed(2)} ${(c-a+3).toFixed(2)}" stroke-dashoffset="${(-i*a).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>`:""}).join("")
   :`<circle${o.live?` ${o.live} data-c="${c.toFixed(2)}"`:""} cx="${h}" cy="${h}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c*p).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 ${h} ${h})"${p?"":' opacity="0"'}/>`;
  const tk=(o.ticks||[]).map(t=>{const a=t.a*2*Math.PI-Math.PI/2;return `<circle class="tk${t.ok?" ok":""}" cx="${(h+r*Math.cos(a)).toFixed(1)}" cy="${(h+r*Math.sin(a)).toFixed(1)}" r="${sw/2+1.5}"/>`}).join("");
  return `<span class="sk-ring" style="width:${sz}px;height:${sz}px"><svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="s0"/><stop offset="1" class="s1"/></linearGradient></defs><circle class="trk" cx="${h}" cy="${h}" r="${r}" stroke-width="${sw}" fill="none"/>${arc}${tk}</svg><span class="in">${inner||""}</span></span>`}
 const fmS=s=>{const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?`${h}:${p2(m)}`:`${Math.max(m,s>0?1:0)}분`};
 function rkCard(){const md=RM,x=rkList(md),lang=(window.SWL&&SWL.get(LANG.code)||{}).ko||LANG.name;
  const seg=`<span class="rkseg">${Object.keys(RKMS).map(m=>`<button type="button" data-rkm="${m}" class="${m===md?"on":""}" aria-pressed="${m===md}">${RKMS[m]}</button>`).join("")}</span>`;
  let body;
  if(!x)body=`<div class="s">${navigator.onLine?"순위를 불러오는 중이에요.":"인터넷에 연결되면 순위가 보여요."}</div>`;
  else{/* v1.125.3 (RYU 2026-12-10): 전체 = the intro's learner count for this language (same stats copy), never fewer than the ranked */
   const st=stats(),ln=Math.max(x.n,st&&st.totals&&+st.totals.devices||0);
   const of=md==="a"?`${esc(lang)} 학습자 ${ln.toLocaleString()}명 중`:`${md==="w"?"최근 7일 동안":"오늘"} 공부한 ${x.n.toLocaleString()}명 중`;
   const head=x.me?`<div class="rkh"><span class="big">${x.me}<em>위</em></span><span class="of">${of}</span></div>`:`<div class="rkh"><span class="of">아직 순위에 없어요 · 묶음 하나를 1분 넘게 공부하면 들어가요</span></div>`;
   /* v1.166.0: podium 2·1·3 (Code.gs top; before its redeploy only the neighbour rows) + my place on a track between the one below and the one above */
   const tp=((RK[md]&&RK[md].top)||[]).map(r=>({no:r[0],nm:r[3]?"나":r[1],t:r[3]?Math.max(mySec()[md],r[2]):r[2],me:!!r[3]})),src=tp.length?tp:x.rows.filter(r=>r.no<=3),by=n=>src.find(r=>r.no===n);
   const pod=src.length?`<div class="sk-pod">${[2,1,3].map(n=>{const r=by(n);return r?`<div class="pd p${n}${r.me?" me":""}">${av(r.nm,r.me,"m"+n)}<span class="pn">${r.me?"나":esc(abOf(r.nm))}</span><span class="pt">${fmS(r.t)}</span><div class="pl"><b>${n}</b></div></div>`:`<div class="pd p${n} empty"><div class="pl"><b>${n}</b></div></div>`}).join("")}</div>`:"";
   const mi=x.rows.findIndex(r=>r.me),me=x.rows[mi],up=mi>0?x.rows[mi-1]:null,dn=me?x.rows[mi+1]:null;
   let trk="";if(me){const lo=dn?dn.t:0,hi=up?up.t:me.t,mp=hi>lo?Math.max(0,Math.min(100,(me.t-lo)/(hi-lo)*100)):100;
    trk=`<div class="sk-trk"><div class="ln"><i style="width:${mp.toFixed(1)}%"></i></div>${dn?`<span class="pt" style="left:0">${av(dn.nm,0,"s")}<small>${dn.no}위</small></span>`:""}<span class="pt me" style="left:${mp.toFixed(1)}%">${av("",1,"s")}</span>${up?`<span class="pt" style="left:100%">${av(up.nm,0,"s")}<small>${up.no}위</small></span>`:""}</div>`+
     `<div class="s c">${up?`<b>${fmt(up.t-me.t+60)}</b> 더 하면 ${up.no}위`:dn?`1위예요 · 2위와 <b>${fmt(me.t-dn.t)}</b> 차이`:"1위예요"}</div>`}
   body=pod+`<div class="sk-me">${head}${trk}</div><div class="note">이름 대신 동물 별명만 보여요.${md==="d"?" 매일 0시에 새로 세요.":md==="w"?" 오른쪽 최근 7일과 같은 기간이에요.":""}</div>`}
  return `<div class="sc rkc"><div class="hd">나의 순위${seg}</div>${body}</div>`}
 /* right panel: time left to pass the learner just above today (or the lead over 2nd when 1st) */
 function rkNext(){const x=rkList("d");if(!x||!x.me)return "";const i=x.rows.findIndex(r=>r.me);if(i<0)return "";const me=mySec().d,up=x.rows[i-1],dn=x.rows[i+1];
  if(up){const left=Math.max(0,up.t-me+60);return left>0?`<div class="nxt">오늘 ${up.no}위까지 <b>${Math.floor(left/3600)}:${p2(Math.floor(left/60)%60)}:${p2(Math.floor(left%60))}</b> 남았어요</div><div class="pbar"><i style="width:${Math.min(100,me/(up.t+60)*100).toFixed(1)}%"></i></div>`:""}
  return `<div class="nxt">오늘 <b>1위</b>예요${dn?` · 2위와 ${fmt(me-dn.t)} 차이`:""}</div>`}
 let VS=store.get(VK,null);if(!VS||typeof VS.n!=="number")VS={n:0,at:0};
 let lastIn=Date.now(),dirty=0,on=false,O={t:0,n:0,d:{}};/* v1.122.0 기기 연결: other devices' own time / visits / days (sync IIFE below) */
 const visit=()=>{const n=Date.now();if(n-(VS.at||0)>AWAY)VS.n++;VS.at=n;store.set(VK,VS)};visit();
 const save=()=>{if(!dirty)return;dirty=0;const ks=Object.keys(T.d).sort();while(ks.length>60)delete T.d[ks.shift()];if(T.r){const lo=Math.floor(Date.now()/60e3)-60*1440;T.r=T.r.filter(x=>x[1]>=lo).slice(-3000)}store.set(TK,T);store.set(VK,VS)};
 ["pointerdown","keydown","wheel","scroll","touchstart"].forEach(t=>addEventListener(t,()=>{lastIn=Date.now()},{passive:true,capture:true}));
 document.addEventListener("visibilitychange",()=>{if(document.hidden)save();else{visit();lastIn=Date.now()}});addEventListener("pagehide",save);
 const active=()=>{if(document.hidden||H.classList.contains("introon"))return false;const n=Date.now();return n-lastIn<IDLE||(P.active&&!P.paused&&n-lastIn<PLAYMAX)};
 const p2=n=>String(n).padStart(2,"0"),hm=s=>{const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?`${h}<em>시간</em> ${m}<em>분</em>`:`${m}<em>분</em>`};
 /* v1.193.0 (RYU 2026-12-16 "100시간 단위로"): total-time goals 10 → 50 → 100 → 200 → … → 1천, then +500 (1,500 → 2천 …) */
 const hGoal=h=>h<10?10:h<50?50:h<1000?(Math.floor(h/100)+1)*100:(Math.floor(h/500)+1)*500,hPrev=h=>{const n=hGoal(h);return n<=10?0:n===50?10:n===100?50:n<=1000?n-100:n-500},hDone=h=>{const o=[];for(let g=10;g<=h;g=hGoal(g))o.push(g);return o},hName=g=>g%1000?g.toLocaleString():(g/1000)+"천";
 const hChips=h=>{const pv=hPrev(h);return (pv?`<i>${hName(pv)}시간 ✓</i>`:"")+`<i class="nx">${hName(hGoal(h))}시간</i>`};
 const DN="일월화수목금토";
 const mq=matchMedia("(hover:hover) and (pointer:fine) and (min-width:900px)");
 /* v1.123.0 (RYU 2026-12-09 "아이패드 가로 화면에도"): touch tablets held sideways (≥1100 px wide) get the panels too, a little narrower (body ≥680) */
 const mqT=matchMedia("(hover:none) and (pointer:coarse) and (orientation:landscape) and (min-width:1100px)");
 let L=null,R=null,key="";
 function build(){if(L)return;L=document.createElement("aside");R=document.createElement("aside");L.className="sidep sidel";R.className="sidep sider";L.setAttribute("aria-label","나의 학습 통계");R.setAttribute("aria-label","지금 시각과 오늘 공부");document.body.append(L,R);
  /* v1.166.4 (RYU "오늘·7일 버튼 클릭이 안 돼"): since layout B (v1.166.2) the ranking card sits in the RIGHT panel, so both panels listen */const sclk=e=>{const rb=e.target.closest("[data-rkm]");if(rb){RM=rb.dataset.rkm;store.set(RMK,RM);key="";draw();if(Date.now()-rkAt>60e3)rank();return}const li=e.target.closest("[data-sgo]");if(!li)return;if(P.active)stopPlay();goto(li.dataset.sgo);window.scrollTo({top:0})};L.addEventListener("click",sclk);R.addEventListener("click",sclk)}
 function stats(){let d=null;try{d=JSON.parse(localStorage.getItem(LK+"statspage")||"null")}catch(e){}return d&&d.tl===LANG.code&&d.totals?d:null}
 /* v1.166.2 (RYU 2026-12-12 배치 B): 오늘 공부 card leads the LEFT panel (my record: today → study time → small rings); right = clock → ranking → 최근 7일.
    Reached-goal chips show only the last two so the card keeps its height. */
 function todayCard(){const ts0=daySec(day()),t=today();return `<div class="sc sk-today"><div class="hd">오늘 공부<span class="live" data-slive></span></div><div class="sk-tw">${ring(ts0/goalOf(ts0),120,12,`<b class="tmr" data-stmr></b><span data-sgoal>목표 ${gName(goalOf(ts0))}</span>`,{id:"t",live:"data-sring",ticks:goalsDone(ts0).filter(x=>x<goalOf(ts0)).map(x=>({a:x/goalOf(ts0),ok:1}))})}`+
   `<div class="sk-tl sk-ul"><div>${ski("book")}<span>묶음</span><b>${Object.keys(t.s).length}</b></div><div>${ski("quiz")}<span>퀴즈</span><b>${t.q||0}</b></div><div>${ski("clock")}<span>목표까지</span><b data-sleft></b></div><div class="sk-gd" data-sgd>${gChips(ts0)}</div></div></div><div data-snxt>${rkNext()}</div></div>`}
 function left(){const d=stats(),Lo=LORDER(),pr=MINE.prog(Lo,isSeen),TT=T.t+O.t,hrs=TT/3600;
  const td=d&&d.daily&&d.daily.length?d.daily[d.daily.length-1]:null,tdn=td&&String(td[0]).slice(-5)===day().slice(-5)?td[1]:null;
  const nx=hGoal(hrs),pv=hPrev(hrs),gp=hrs/nx,gd=hDone(hrs).slice(-4),rs=Math.max(60,Math.ceil((nx*3600-TT)/60)*60);
  const DD=dayMap();const ds=Object.keys(DD).sort().slice(-14),avg=ds.length?ds.reduce((a,k)=>a+DD[k],0)/ds.length:0,eta=avg>60?Math.ceil((nx-hrs)*3600/avg):0;
  /* v1.166.0 (시안 A): study time on a log ring (ticks 1·10·100·1천), then three small rings: days since the record began, the last 7 days (7 parts), bundles */
  const d0=[T.s,DAYS[0]].filter(Boolean).sort()[0]||day(),span=Math.max(1,Math.round((Date.parse(day())-Date.parse(d0))/864e5)+1),nd=Math.min(DAYS.length,span);
  const w7=[6,5,4,3,2,1,0].map(i=>{const x=new Date();x.setDate(x.getDate()-i);return DAYS.includes(MINE.day(x))}),w7n=w7.filter(Boolean).length,st=streak();
  return todayCard()+`<div class="sc"><div class="hd">나의 공부 시간<small>다음 목표 ${hName(nx)}시간</small></div><div class="sk-tw">${ring(gp,116,11,`<b>${Math.floor(hrs).toLocaleString()}</b><span>시간 ${Math.floor(TT/60)%60}분</span>`,{id:"h",ticks:gd.map(g=>({a:g/nx,ok:1}))})}`+
   `<div class="sk-tl"><div class="sk-gd sk-hc">${hChips(hrs)}</div><div class="s sk-hl"><b>${rs>=36000?Math.ceil(rs/3600).toLocaleString()+"시간":hm(rs).replace(/<\/?em>/g,"")}</b> 남았어요</div><div class="s">${Math.floor(gp*100)}%${eta?` · 약 ${eta.toLocaleString()}일`:""}</div></div></div></div>`+
   `<div class="sc"><div class="sk-r3"><div>${ring(nd/span,64,6,`<b>${DAYS.length}</b>`,{id:"d"})}<div class="k">공부한 날</div><small>${span.toLocaleString()}일 중</small></div>`+
   `<div>${ring(1,64,6,`${ski("flame","fl")}<b>${st}</b>`,{id:"s",segs:7,on:w7})}<div class="k">연속</div><small>최근 7일 ${w7n}/7</small></div>`+
   `<div>${ring(pr.all?pr.n/pr.all:0,64,6,`<b>${pr.n.toLocaleString()}</b>`,{id:"b"})}<div class="k">공부한 묶음</div><small>/ ${pr.all.toLocaleString()}</small></div></div>`+
   `<div class="s w">${tdn?`오늘 ${Number(tdn).toLocaleString()}명이 함께 공부했어요 · `:""}${+T.s.slice(5,7)}월 ${+T.s.slice(8,10)}일부터 센 기록${T.past>=60?` (예전 ${Math.round(T.past/60).toLocaleString()}분은 사용 기록으로 계산)`:""}</div></div>`}
 /* v1.125.4 (RYU 2026-12-10): the last 7 days up to today (a Monday would show nothing for Mon–Sun), minutes written over each bar, total in the title */
 function right(){const ts0=daySec(day());const t=today(),td=day(),wk=[];for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);const k=MINE.day(x);wk.push([DN[x.getDay()],daySec(k)/60,k===td,false])}const mx=Math.max(10,...wk.map(w=>w[1])),wsum=wk.reduce((a,w)=>a+w[1],0)*60;
  return `<div class="sc"><div class="hd">지금 시각<span class="sdt" data-sdate></span></div>${CK2.html()}</div>`+
   rkCard()+   `<div class="sc"><div class="hd">최근 7일<small>${wsum>=60?"합계 "+fmt(wsum):"분"}</small></div><div class="wk">${wk.map(w=>`<span class="${w[2]?"td":""}${w[3]?" fu":""}" title="${Math.round(w[1])}분"><b>${w[3]||w[1]<1?"":Math.round(w[1])}</b><i style="height:${w[3]?0:Math.max(3,w[1]/mx*30).toFixed(1)}px"></i>${w[0]}</span>`).join("")}</div></div>`}
 const cls=v=>{if(H.classList.contains("hasside")!==v)H.classList.toggle("hasside",v)};
 /* v1.123.2 (RYU 2026-12-10 "가운데가 너무 많이 줄어들지 않도록 … 아이패드에서는 글씨가 조금 커 보인다"): on the sideways iPad the whole page
    is drawn at 92% (html.tabz, like the PC's zoom) so the body keeps more width and its text is a little smaller; the panels are narrower (≥190 px a side) and at 90% */
 let PZ=1;const tz=v=>{if(H.classList.contains("tabz")!==v)H.classList.toggle("tabz",v)},off=()=>{cls(false);tz(false);if(L){L.hidden=R.hidden=true}};
 function place(){const tab=!mq.matches&&mqT.matches;if((!mq.matches&&!tab)||H.classList.contains("introon")){off();return}
  tz(tab);const z=parseFloat(getComputedStyle(H).zoom)||1,vw=(window.visualViewport&&visualViewport.width)||innerWidth,side=tab?Math.max(190,vw*.145):Math.max(226,vw*.16),appW=Math.min(880*z,vw-2*side);
  if(appW<(tab?640:700)*z){off();return}
  build();H.style.setProperty("--sidepw",(appW/z)+"px");cls(true);
  PZ=tab?.9:1;const pz=PZ,sd=(vw-appW)/2,w=Math.min(290,sd-(tab?22:36));[L,R].forEach(e=>{const was=e.hidden;e.hidden=false;if(was)key="";e.style.zoom=pz/z;e.style.width=(w/pz)+"px";e.classList.toggle("nar",w/pz<240);e.classList.toggle("tb",tab)});L.style.left=Math.max(8,sd-w-(tab?11:18))/pz+"px";R.style.left=(vw-sd+(tab?11:18))/pz+"px";pos()}
 function draw(){if(!L||L.hidden)return;const k=["",T.t>>6,O.t,VS.n,DAYS.length,Object.keys(today().s).length,today().q,LANG.code,(localStorage.getItem(LK+"statspage")||"").length,RK&&RK.at,RM,day(),goalOf(daySec(day()))].join();if(k===key)return;key=k;L.innerHTML=left();R.innerHTML=right();tick(1);fit();setTimeout(fit,400)}
 /* RYU 2026-12-09: from the top down to half, at most 2/3 of the screen height — the popular list gives way first */
 function fit(){const lim=innerHeight*2/3-92,over=()=>L.getBoundingClientRect().height>lim;[".sc>.s.w",".sk-mil",".sk-r3 small"].forEach(q=>{const e=L.querySelector(q);if(e&&over())e.remove()});const e=R.querySelector(".rkc .note");if(e&&R.getBoundingClientRect().height>lim)e.remove();
  /* v1.166.2 (RYU "좌우 높이를 같게"): the taller panel drops its small notes first, then the shorter panel's last card grows to the same bottom */
  const h=x=>x.getBoundingClientRect().height,cut={L:[".sc>.s.w",".sk-mil"],R:[".rkc .note"]};[L,R].forEach(x=>{const c=x.lastElementChild;if(c)c.style.minHeight=""});
  for(let i=0;i<3;i++){const d=h(L)-h(R);if(Math.abs(d)<=24)break;const big=d>0?L:R,q=cut[d>0?"L":"R"].find(q=>big.querySelector(q));if(!q)break;big.querySelector(q).remove()}
  const d=h(L)-h(R),sm=d>0?R:L,c=sm.lastElementChild;if(c&&Math.abs(d)>.5&&Math.abs(d)<90){const ch=c.getBoundingClientRect().height,z=c.offsetHeight?ch/c.offsetHeight:1;c.style.minHeight=(ch+Math.abs(d))/z+"px"}}
 /* v1.135.0 (RYU 2026-12-10 시안 A "진짜 디지털 시계처럼"): the clock is drawn as 7-segment LCD digits (unlit segments faint) */
 const SEGS={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"},SEGP={a:"M3 1h12l-2 3H5z",b:"M16 2v13l-2.5-2V5z",c:"M16 17v13l-2.5-2v-8z",d:"M3 31h12l-2-3H5z",e:"M2 17v13l2.5-2v-8z",f:"M2 2v13l2.5-2V5z",g:"M3.5 16l2-1.8h7l2 1.8-2 1.8h-7z"};
 const SEG=n=>`<svg class="sg" viewBox="0 0 18 32">${Object.keys(SEGP).map(k=>`<path d="${SEGP[k]}"${SEGS[n].includes(k)?' class="on"':""}/>`).join("")}</svg>`;
 /* v1.163.0 (RYU 2026-12-12 시안 B "도시명, 두 시계 나란히"): where I am + the studied language's city, side by side (HH:MM + weekday).
    Languages spoken in several countries go round them every 8 s (dots). My place = the device time zone (Intl) → Korean city name; unknown zone → "내 위치". Flags = img/flag/c/<cc>.svg (flag-icons, MIT). */
 const CK2=(()=>{const TG={lo:[["루앙프라방","la","Asia/Vientiane","라오스"]],th:[["방콕","th","Asia/Bangkok","태국"]],km:[["프놈펜","kh","Asia/Phnom_Penh","캄보디아"]],vi:[["하노이","vn","Asia/Ho_Chi_Minh","베트남"]],
   id:[["자카르타","id","Asia/Jakarta","인도네시아"],["발리","id","Asia/Makassar","인도네시아"]],ne:[["카트만두","np","Asia/Kathmandu","네팔"]],bn:[["다카","bd","Asia/Dhaka","방글라데시"]],mn:[["울란바토르","mn","Asia/Ulaanbaatar","몽골"]],
   sw:[["다르에스살람","tz","Africa/Dar_es_Salaam","탄자니아"],["나이로비","ke","Africa/Nairobi","케냐"]],rw:[["키갈리","rw","Africa/Kigali","르완다"]],
   en:[["마닐라","ph","Asia/Manila","필리핀"],["나이로비","ke","Africa/Nairobi","케냐"],["뉴델리","in","Asia/Kolkata","인도"],["수바","fj","Pacific/Fiji","피지"]],
   es:[["과테말라시티","gt","America/Guatemala","과테말라"],["산살바도르","sv","America/El_Salvador","엘살바도르"],["마나과","ni","America/Managua","니카라과"]],el:[["아테네","gr","Europe/Athens","그리스"]],zh:[["베이징","cn","Asia/Shanghai","중국"]],ja:[["도쿄","jp","Asia/Tokyo","일본"]]};
  const HM={"Asia/Seoul":["서울","kr"],"Asia/Tokyo":["도쿄","jp"],"Asia/Shanghai":["베이징","cn"],"Asia/Hong_Kong":["홍콩","hk"],"Asia/Taipei":["타이베이","tw"],"Asia/Vientiane":["비엔티안","la"],"Asia/Bangkok":["방콕","th"],"Asia/Phnom_Penh":["프놈펜","kh"],"Asia/Ho_Chi_Minh":["호찌민","vn"],"Asia/Saigon":["호찌민","vn"],"Asia/Jakarta":["자카르타","id"],"Asia/Makassar":["발리","id"],"Asia/Manila":["마닐라","ph"],"Asia/Singapore":["싱가포르","sg"],"Asia/Kuala_Lumpur":["쿠알라룸푸르","my"],"Asia/Yangon":["양곤","mm"],"Asia/Rangoon":["양곤","mm"],"Asia/Dhaka":["다카","bd"],"Asia/Kathmandu":["카트만두","np"],"Asia/Katmandu":["카트만두","np"],"Asia/Kolkata":["뉴델리","in"],"Asia/Calcutta":["뉴델리","in"],"Asia/Ulaanbaatar":["울란바토르","mn"],"Asia/Dubai":["두바이","ae"],
   "Africa/Nairobi":["나이로비","ke"],"Africa/Dar_es_Salaam":["다르에스살람","tz"],"Africa/Kigali":["키갈리","rw"],"Africa/Kampala":["캄팔라","ug"],"Africa/Addis_Ababa":["아디스아바바","et"],"Europe/Athens":["아테네","gr"],"Europe/London":["런던","gb"],"Europe/Paris":["파리","fr"],"Europe/Berlin":["베를린","de"],
   "America/New_York":["뉴욕","us"],"America/Chicago":["시카고","us"],"America/Denver":["덴버","us"],"America/Los_Angeles":["로스앤젤레스","us"],"America/Toronto":["토론토","ca"],"America/Vancouver":["밴쿠버","ca"],"America/Guatemala":["과테말라시티","gt"],"America/El_Salvador":["산살바도르","sv"],"America/Managua":["마나과","ni"],"America/Mexico_City":["멕시코시티","mx"],"Pacific/Honolulu":["호놀룰루","us"],"Pacific/Fiji":["수바","fj"],"Australia/Sydney":["시드니","au"],"Pacific/Auckland":["오클랜드","nz"]};
  let tz0="";try{tz0=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
  const me=HM[tz0]||["내 위치",""];let ri=0,rAt=Date.now();
  const P=(tz,d)=>{const o={};try{new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",weekday:"short"}).formatToParts(d).forEach(x=>o[x.type]=x.value)}catch(e){return null}if(o.hour==="24")o.hour="00";return o},
   U=o=>Date.UTC(+o.year,o.month-1,+o.day,+o.hour,+o.minute);
  const fl=c=>c?`<img class="cfl" src="img/flag/c/${c}.svg" alt="" width="16" height="16">`:"",
   lcd=(v,dw)=>`<span class="lcd ck2l" aria-hidden="true"><span class="hm">${SEG(v[0])}${SEG(v[1])}<svg class="sgc" viewBox="0 0 6 32"><circle cx="3" cy="10" r="1.8" class="on"/><circle cx="3" cy="22" r="1.8" class="on"/></svg>${SEG(v[2])}${SEG(v[3])}</span><i class="dw">${dw}</i></span>`;
  const list=()=>TG[LANG.code]||[];
  function gap(t,d){const a=P(t,d),b=P(tz0||"UTC",d);if(!a||!b)return"";const m=Math.round((U(a)-U(b))/60e3);if(!m)return"같은 시각";const x=Math.abs(m),h=Math.floor(x/60),mm=x%60;
   return `${h?h+"시간":""}${mm?(h?" ":"")+mm+"분":""} ${m<0?"느림":"빠름"}${a.day!==b.day?` <em class="xd">${m>0?"내일":"어제"}</em>`:""}`}
  return {html:()=>`<div class="ck2" data-sclk></div>`,
   draw(c,d){const L=list();if(L.length>1&&Date.now()-rAt>=8e3){ri=(ri+1)%L.length;rAt=Date.now()}if(ri>=L.length)ri=0;const t=L[ri];
    const col=(nm,cc,tz,sub,tip,dots)=>{const o=tz?P(tz,d):{hour:p2(d.getHours()),minute:p2(d.getMinutes()),weekday:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]};if(!o)return"";
     return `<div class="ck2c"${tip?` title="${tip}"`:""}><div class="ck2n">${fl(cc)}<b>${nm}</b></div>${lcd(o.hour+o.minute,o.weekday.toUpperCase())}<small>${sub}</small>${dots||""}</div>`};
    const dots=L.length>1?`<span class="rdots">${L.map((_,i)=>`<i class="${i===ri?"on":""}"></i>`).join("")}</span>`:"";
    const h=col(me[0],me[1],"",  "내가 있는 곳","")+(t?col(t[0],t[1],t[2],gap(t[2],d),`${t[3]} · ${t[0]}`,dots):"");
    if(c.dataset.v!==h){c.dataset.v=h;c.innerHTML=h;const o=t&&P(t[2],d);c.setAttribute("aria-label",`${me[0]} ${p2(d.getHours())}:${p2(d.getMinutes())}`+(o?`, ${t[0]} ${o.hour}:${o.minute}`:""))}}}})();
 /* v1.240.0 (RYU 2026-12-26 "묶음 설명 부분에 그 묶음을 총 몇 분 동안 공부했는지"): T.b = {bundle: seconds}, counted by the same rule as 오늘 공부 while that
    bundle's page is on screen (not on 찾기·번역, 학습안내, 나라, 도움말). Shown at the end of the bundle intro; O.b = linked devices' seconds. */
 const btEl=()=>{const e=document.querySelector("#band .btm");return e&&e.getClientRects().length?e:null},
  btDraw=()=>{const e=document.querySelector("#band .btm b");if(!e)return;const id=e.parentNode.dataset.b,s=((T.b||{})[id]||0)+((O.b||{})[id]||0),v=s<60?"0분":fmt(s);if(e.textContent!==v)e.textContent=v};
 const btAdd=()=>{const b=curBun();if(!B[b]||B[b].info&&!B[b].rv)return;let it=document.querySelector("#band .bintro");if(it&&!it.querySelector(".btm")){it.insertAdjacentHTML("beforeend",`&emsp;<span class="btm" data-b="${esc(b)}">${ski("clock")}총 공부 시간 <b></b></span>`);btDraw()}};
 afterBand(btAdd);btAdd();
 /* v1.241.0 (RYU 2026-12-26 "기존에 공부한 시간을 모두 누적해줘"): the time before v1.240.0 is shared out over the bundles, once per device (T.bp).
    Which bundle was open when = this device's "lesson" events in the stats sheet (Code.gs ?mytime=2); a bundle lasts until the next one opens.
    How long = the active minutes kept here since v1.122 (T.r, scaled to the day's real seconds T.d); before them, sittings of events as in past().
    T.bs = when T.b began on this device (0 = it already ran v1.240.0: the server's first event from that version). Old Code.gs gives no ev → tried again at the next open. */
 if(T.bs==null){T.bs=Object.keys(T.b||{}).length?0:Date.now();if(T.t<60&&!(T.r||[]).length&&!DAYS.length)T.bp={at:Date.now(),sec:0};dirty++}
 function btShare(o){const EV=o.ev.map(x=>[x[0]*1e3,x[1],x[2]*1e3]),LS=EV.filter(x=>x[1]),add={};if(!LS.length)return add;
  const cut=T.bs||Math.max((o.b0||0)*1e3,Date.parse("2026-12-26T02:08:00Z")),rr=T.r||[],mid=Math.min(cut,rr.length?Math.max(T.since,rr[0][0]*60e3):cut);
  const give=(a,z,f)=>{for(let i=LS.length-1;i>=0&&z>a;i--){const s=i?Math.max(a,LS[i][0]):a;if(s<z){const b=LS[i][1];if(B[b]&&BCOUNT(b))add[b]=(add[b]||0)+(z-s)/1e3*f;z=s}}};
  {const ts=EV.map(x=>x[2]).filter(t=>t<mid).sort((a,b)=>a-b);let s0=null,p=0;const end=()=>{if(s0!==null)give(s0,Math.min(p+120e3,mid),1)};ts.forEach(t=>{if(s0===null||t-p>600e3){end();s0=t}p=t});end()}
  {const per={};rr.forEach(([a,z])=>{for(let m=a;m<=z;m++){const k=MINE.day(new Date(m*60e3));per[k]=(per[k]||0)+60}});const pd=T.pd&&o.d||{};
   rr.forEach(([a,z])=>{for(let m=a;m<=z;m++){const t=m*60e3;if(t<mid||t+60e3>cut)continue;const k=MINE.day(new Date(t)),sec=T.d[k]==null?per[k]:Math.max(0,T.d[k]-(pd[k]||0));give(t,t+60e3,Math.min(1,sec/per[k]))}})}
  return add}
 function btPast(){if(T.bp||!STATS_URL||!navigator.onLine||/^(localhost|127\.)/.test(location.hostname))return;const id=ST.meta().id;if(!id)return;
  fetch(STATS_URL+"?mytime=2&id="+encodeURIComponent(id)+"&tl="+LANG.code+"&before="+T.since,{cache:"no-store"}).then(r=>r.json()).then(o=>{if(!o||!o.ok||!Array.isArray(o.ev)||T.bp)return;
   const add=btShare(o),b=T.b||(T.b={});let n=0;for(const k in add){const s=Math.round(add[k]);if(s>0){b[k]=(b[k]||0)+s;n+=s}}T.bp={at:Date.now(),sec:n};dirty++;save();btDraw()}).catch(()=>{})}
 setTimeout(btPast,15000);
 function tick(only){const d=new Date(),h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
  if(!only){const a=active();if(a){const k=day();T.d[k]=(T.d[k]||0)+1;T.t++;dirty++;{const e=btEl();if(e){const o=T.b||(T.b={}),b=e.dataset.b;o[b]=(o[b]||0)+1;btDraw()}}/* v1.122.0: active minutes as ranges T.r [[from,to]] (minute numbers), so linked devices open at the same time count once */const mi=Math.floor(Date.now()/60e3),rr=T.r||(T.r=[]),l=rr[rr.length-1];if(l&&mi-l[1]<=1&&mi>=l[0])l[1]=mi;else rr.push([mi,mi]);if(dirty>=15)save()}if(a!==on){on=a;if(R){R.classList.toggle("on",a);L.classList.toggle("on",a)}}}
  if(!R||R.hidden)return;const q=x=>R.querySelector(x)||L.querySelector(x);
  const c=q("[data-sclk]");if(c)CK2.draw(c,d);
  const dt=q("[data-sdate]");if(dt)dt.textContent=`${d.getMonth()+1}월 ${d.getDate()}일`;
  const tm=q("[data-stmr]"),ts=Math.round(daySec(day()));/* v1.174.0 (RYU 2026-12-13 "1시간 넘으면 글자가 넘쳐"): hours:minutes big, seconds small so it still ticks; 2-digit hours one step smaller */if(tm){const hh=Math.floor(ts/3600),v=`${hh}:${p2(Math.floor(ts/60)%60)}<small>:${p2(ts%60)}</small>`;if(tm.innerHTML!==v){tm.innerHTML=v;tm.classList.toggle("h2",hh>=10)}}
  {const rg=q("[data-sring]");if(rg){const c=+rg.dataset.c,p=Math.min(1,ts/goalOf(ts));rg.setAttribute("stroke-dasharray",`${(c*p).toFixed(2)} ${c}`);rg.setAttribute("opacity",p>0?"1":"0")}
   const lf=q("[data-sleft]");if(lf){const m=Math.ceil((goalOf(ts)-ts)/60);lf.textContent=m+"분"}const gl=q("[data-sgoal]");if(gl)gl.textContent="목표 "+gName(goalOf(ts));const gd=q("[data-sgd]");if(gd){const h=gChips(ts);if(gd.innerHTML!==h)gd.innerHTML=h}}
  const lv=q("[data-slive]");if(lv)lv.innerHTML=on?"<i></i>공부 중":"쉬는 중";
  const nx=q("[data-snxt]");if(nx&&on){const h=rkNext();if(nx.innerHTML!==h)nx.innerHTML=h}
  if(Date.now()-rkAt>(RK?5*60e3:30e3)&&Date.now()-rk0>8e3)rank()}
 /* RYU 2026-12-09: on the page top the panels start under the wide title band, then move up with the page and stay at the sticky-bar place */
 let pq=0;const pos=()=>{pq=0;if(!L||L.hidden)return;const h=document.querySelector("#app>header"),hb=h&&h.offsetParent?h.getBoundingClientRect().bottom:0,t=Math.round(Math.max(PZ<1?84:92,hb+16)/PZ)+"px";if(L.style.top!==t){L.style.top=R.style.top=t}};
 addEventListener("scroll",()=>{if(!pq){pq=1;requestAnimationFrame(pos)}},{passive:true});
 /* v1.183.2 (RYU 2026-12-15 "패드 가로→세로→가로로 오면 화면이 흐트러짐"): right after the iPad turns back to landscape, Safari still reports the
    upright width (1024) for a moment, so the panels and the middle column were laid out for 1024 and never redone. Every turn/resize now lays out
    again once the width has settled (and once more later), and only when the width really differs from the last layout. */
 let pw=-1,rT=[];const re=()=>{place();key="";draw();pos();pw=(window.visualViewport&&visualViewport.width)||innerWidth},
  later=()=>{re();rT.forEach(clearTimeout);rT=[120,400,900].map(t=>setTimeout(()=>{const w=(window.visualViewport&&visualViewport.width)||innerWidth;if(w!==pw)re()},t))};
 place();pos();addEventListener("resize",later);addEventListener("orientationchange",later);if(window.visualViewport)visualViewport.addEventListener("resize",later);mq.addEventListener&&mq.addEventListener("change",place);mqT.addEventListener&&mqT.addEventListener("change",later);new MutationObserver(place).observe(H,{attributes:true,attributeFilter:["class"]});
 setInterval(()=>{tick();if(s5++%5===0)draw()},1000);let s5=0;draw();
 window.SIDEP={time:()=>T,visits:()=>VS,redraw:()=>{key="";draw()},others:o=>{O=o||{t:0,n:0,d:{}};key="";draw();btDraw()},rec:()=>({t:T.t,d:T.d,n:VS.n,r:T.r||[],b:T.b||{}}),/* v1.156.0: 사용 통계 page asks for the ranking itself (phones have no side panel) */rank:()=>{if(Date.now()-rkAt>60e3)rank(1)},my:()=>({t:mySec().a,n:VS.n}),day};
})();
/* ---------- v1.122.0 (RYU 2026-12-09, 시안 B: QR + 코드): 기기 연결 — one learner's PC, pad and phone share one record.
   A device makes a record code (예: 사과-고래-482) on ⚙ 학습 설정 › 기기 연결; the other device scans its QR (the app opens with ?sync=<code>
   and asks "이 기기를 연결할까요?") or types the code. Each device keeps ONE row per study language in the stats sheet's "sync" tab
   (Code.gs syncGet_ / syncPut_): bundles seen (+ first day), study days, ★ words (with add / remove times), its own study time, days and visits.
   On open (after ~7 s), every 3 min while on screen, and when hidden: send this device's row and take the others'. Seen / days / ★ are joined
   into this device (틀린 단어 stay per device); study time and visits stay per device and are added up for the side panels (no double count).
   "speakworld-sync" {code, id (this device, all languages), devs, at} is shared by every language. No names or e-mails. */
(()=>{if(!STATS_URL)return;const GK="speakworld-sync",SK=LK+"systar",OK=LK+"syo",EVERY=3*60e3;
 const WA="사과 바다 하늘 구름 나무 노을 바람 호수 들꽃 연필 우산 기차 풍선 모자 시계 등대 강물 달빛 별빛 숲길 파도 눈꽃 단풍 보리 감자 딸기 수박 귤 밤 솔방울".split(" "),
  WB="고래 토끼 사슴 여우 참새 수달 펭귄 판다 거북 오리 나비 하마 기린 사자 곰 다람쥐 돌고래 부엉이 코끼리 고양이 강아지 햄스터 앵무새 두루미 반딧불 개구리 다슬기 문어 해마 너구리".split(" ");
 const gget=()=>{try{return JSON.parse(localStorage.getItem(GK)||"null")||{}}catch(e){return {}}},gput=g=>{try{localStorage.setItem(GK,JSON.stringify(g))}catch(e){}};
 let G=gget();if(!G.id){G.id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,"").slice(0,16);gput(G)}
 const M=ST.meta(),rnd=n=>Math.floor(Math.random()*n);
 const mkCode=()=>WA[rnd(WA.length)]+"-"+WB[rnd(WB.length)]+"-"+(100+rnd(900));
 /* typed codes: "사과 고래 482", "사과고래482", "사과-고래-482" → "사과-고래-482" */
 function norm(s){s=String(s||"").replace(/\s+/g," ").trim();const d=(s.match(/\d{3}/)||[])[0],h=s.match(/[가-힣]+/g)||[];if(!d)return "";
  if(h.length===2)return h[0]+"-"+h[1]+"-"+d;if(h.length===1){const w=h[0];for(let i=1;i<w.length;i++){if(WA.includes(w.slice(0,i))&&WB.includes(w.slice(i)))return w.slice(0,i)+"-"+w.slice(i)+"-"+d}}return ""}
 const okCode=c=>/^[가-힣]{1,4}-[가-힣]{1,4}-\d{3}$/.test(c||"");
 /* ★ words with times: SS[k] = +t (starred at t) / −t (removed at t); the newer time wins between devices */
 let SS=store.get(SK,{});
 function stamp(){const n=Date.now();let ch=0;for(const k in STAR)if(!(SS[k]>0)){SS[k]=n;ch=1}for(const k in SS)if(SS[k]>0&&!STAR[k]){SS[k]=-n;ch=1}
  const ks=Object.keys(SS).filter(k=>SS[k]<0);if(ks.length>1500){ks.sort((a,b)=>SS[b]-SS[a]).slice(1500).forEach(k=>delete SS[k]);ch=1}if(ch)store.set(SK,SS)}
 /* v1.124.0 (RYU 2026-12-10 "진도나 설정 상황을 같이 맞출 수 있니?", 시안 A): the bundle being studied and the shared settings
    (반복 · 배속 · 한국어 음성 · 단어 띄우기; screen, text size and volume stay per device) go with the record; the newest wins.
    PS = {b: bundle, at: when this device moved to it}; SET = {rep, rate, ko, ws, at}. Another device's newer bundle is opened by itself,
    but only on the first sync after the app opens or comes back on screen, and never while a sentence plays. */
 const setNow=()=>({rep:REP,rate:RATE,ko:!!SAYKO,ws:!!store.get(LK+"ws",false)}),sj=o=>JSON.stringify([o.rep,o.rate,o.ko,o.ws]);
 let SET=store.get(LK+"syset",null);if(!SET||!SET.at)SET=Object.assign(setNow(),{at:0});let setK=sj(setNow());
 let PS=store.get(LK+"sypos",null);if(!PS||!PS.b)PS={b:curBun(),at:0};let lastB=curBun(),fresh=1;
 setInterval(()=>{const k=sj(setNow());if(k!==setK){setK=k;SET=Object.assign(setNow(),{at:Date.now()});store.set(LK+"syset",SET)}
  let b;try{b=curBun()}catch(e){return}if(b!==lastB){lastB=b;PS={b,at:Date.now()};store.set(LK+"sypos",PS)}},1500);
 function applySet(x){const sel=(id,v)=>{const e=document.getElementById(id);if(e&&String(e.value)!==String(v)){e.value=String(v);e.dispatchEvent(new Event("change",{bubbles:true}))}};
  if([0,1,2,3,4,5].includes(+x.rep))sel("repSel",+x.rep);if(+x.rate>=.7&&+x.rate<=2)sel("rateSel",+x.rate);if(typeof x.ko==="boolean"&&x.ko!==!!SAYKO)setSayKo(x.ko);
  const w=document.getElementById("wsChk"),wl=document.getElementById("wsLbl");if(typeof x.ws==="boolean"&&w&&wl&&!wl.hidden&&x.ws!==!!store.get(LK+"ws",false))w.click();
  SET=Object.assign(setNow(),{at:x.at});setK=sj(setNow());store.set(LK+"syset",SET)}
 function follow(recs,devs){let best=null;(recs||[]).forEach(x=>{if(!x||x.id===G.id||!x.d)return;const p=x.d.pos,st=x.d.set;
   if(st&&+st.at>SET.at)applySet(st);if(p&&B[p.b]&&+p.at>PS.at&&(!best||+p.at>+best.p.at))best={p,id:x.id}});
  const go=fresh;fresh=0;if(!best||!go||best.p.b===curBun()||(P.active&&!P.paused))return;
  PS={b:best.p.b,at:+best.p.at};lastB=best.p.b;store.set(LK+"sypos",PS);if(P.active)stopPlay();goto(best.p.b);
  const d=(devs||[]).find(v=>v.id===best.id);tip((d?dname(d.dev,d.os):"다른 기기")+"에서 보던 묶음으로 왔어요")}
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)fresh=1});
 const packSeen=()=>{const o={};for(const k in SEEN){const v=SEEN[k];if(!B[k]||!/^\d{4}-\d\d-\d\d$/.test(v))continue;o[v]=o[v]?o[v]+" "+k:k}return o};
 function packStar(m){const g={};for(const k in m){const v=+m[k],i=k.indexOf("::");if(!v||i<0)continue;const t=(v<0?"-":"")+Math.abs(v).toString(36),b=k.slice(0,i),w=k.slice(i+2);
   if(/[,;]/.test(w)||w[0]==="#")continue;const x=g[t]||(g[t]={}),j=B[b]&&B[b].w?B[b].w.findIndex(e=>e[0]===w):-1;(x[b]||(x[b]=[])).push(j<0?w:"#"+j.toString(36))}
  const o={};for(const t in g)o[t]=Object.keys(g[t]).map(b=>b+","+g[t][b].join(",")).join(";");return o}
 function unStar(d){if(d.star)return d.star;const o={};for(const t in d.sr||{}){const v=(t[0]==="-"?-1:1)*parseInt(t.replace("-",""),36);if(!v)continue;
   String(d.sr[t]).split(";").forEach(l=>{const a=l.split(",");for(let i=1;i<a.length;i++){let w=a[i];if(/^#[0-9a-z]+$/.test(w)){const e=B[a[0]]&&B[a[0]].w&&B[a[0]].w[parseInt(w.slice(1),36)];if(!e)continue;w=e[0]}o[a[0]+"::"+w]=v}})}return o}
 function unSeen(d){if(d.seen)return d.seen;const o={};for(const v in d.sn||{})String(d.sn[v]).split(" ").forEach(k=>{if(k)o[k]=v});return o}
 function unDone(d){if(d.done)return d.done;const o={};String(d.dn||"").split(" ").forEach(k=>{if(k)o[k]=1});return o}
 function mine(){stamp();const r=window.SIDEP?SIDEP.rec():{t:0,d:{},n:0};
  /* v1.216.0 (RYU 2026-12-18 "금요일 공부한 게 아래쪽 최근 7일에 없어"): Code.gs refuses a row over 45,000 characters, and the post is no-cors,
     so a heavy record (all 749 Lao bundles seen + 1,200 minute ranges ≈ 46 KB) silently stopped reaching the other devices.
     Now: minute ranges only for the last 8 days (older overlap is kept in LK+"syov"), removed ★ only for 60 days, and if still too big,
     fewer ranges, then no removed ★ — study time (t, td) always goes. */
  const lo=Math.floor(Date.now()/60e3)-8*1440,rs=(r.r||[]).filter(x=>x[1]>=lo),old=Date.now()-60*864e5,st={};for(const k in SS)if(SS[k]>0||-SS[k]>old)st[k]=SS[k];
  /* v1.219.0 (RYU 2026-12-21 "폰으로 1-07-99 종합정리에서 아는 단어 체크했는데 PC에 안 넘어와", phone shown as last used yesterday 16:31):
     the record still went over Code.gs's 45,000 characters (seen / done / ★ were never trimmed) and the no-cors post never knew.
     Now seen, done and ★ travel packed (v:2, sn / dn / sr): seen = {day: "id id …"}, done = "id id …", ★ = {time36: "bundle,#n,#n;bundle,word"} (#n = the word's place in the bundle, base 36; no \t \n: JSON doubles them)
     — about a third of the size; join() reads both the old and the packed form. */
  const o={v:2,sn:packSeen(),days:DAYS,dn:Object.keys(DONE).join(" "),sr:packStar(st),t:Math.round(r.t||0),td:r.d||{},n:r.n||0,b:r.b||{},r:rs.slice(-1200),pos:PS,set:SET,gd:store.get(LK+"guide",null),gk:store.get(LK+"guideck",{}),gt:store.get(LK+"guidet",{})};
  const big=()=>JSON.stringify(o).length>42000;
  if(big())o.r=rs.slice(-400);if(big())o.r=rs.slice(-100);if(big()){const p={};for(const k in st)if(st[k]>0)p[k]=st[k];o.sr=packStar(p)}if(big())o.gt={};if(big())o.r=[];if(big())o.b={};return o}/* v1.157.13 (RYU "여기 설정과 수강 정보도 연결기기간 연동"): 학습안내 choices + path ticks travel too */
 /* join other devices' rows (same language) into this one; O = their own time / days / visits */
 function join(recs){let ch=0,sc=0;const O={t:0,n:0,d:{},b:{}},dd=new Set(DAYS);
  (recs||[]).forEach(x=>{if(!x||x.id===G.id||!x.d)return;const d=x.d;
   const sn=unSeen(d),dn=unDone(d),sr=unStar(d);
   for(const k in sn){const v=String(sn[k]);if(!B[k]||!/^\d{4}-\d\d-\d\d$/.test(v))continue;if(!SEEN[k]||v<SEEN[k]){SEEN[k]=v;ch=1}}
   (d.days||[]).forEach(v=>{if(/^\d{4}-\d\d-\d\d$/.test(v)&&!dd.has(v)){dd.add(v);ch=1}});
   for(const k in dn)if(!DONE[k]){DONE[k]=dn[k];ch=1}
   for(const k in sr){const v=+sr[k];if(v&&Math.abs(v)>Math.abs(SS[k]||0)){SS[k]=v;sc=1;if(v>0)STAR[k]=1;else delete STAR[k]}}
   O.t+=Math.max(0,+d.t||0);O.n+=Math.max(0,+d.n||0);for(const k in d.b||{})if(B[k])O.b[k]=(O.b[k]||0)+Math.max(0,+d.b[k]||0);for(const k in d.td||{})if(/^\d{4}-\d\d-\d\d$/.test(k))O.d[k]=(O.d[k]||0)+Math.max(0,+d.td[k]||0)});
  /* RYU 2026-12-09 "연결된 기기가 동시에 접속되어 있으면 중복시간은 제외하니?": yes. Each device sends its active minutes (ranges, last 60 days);
     a minute that 2+ devices were studying in counts once. Overlap per day is kept in LK+"syov" (so it stays taken off after the ranges age out). */
  {const OV=Object.assign(store.get(LK+"syov",{}),overlap(recs,O.d));store.set(LK+"syov",OV);let tot=0;for(const k in OV){tot+=OV[k];if(O.d[k])O.d[k]=Math.max(0,O.d[k]-OV[k])}O.t=Math.max(0,O.t-tot)}
  if(ch){store.set(LK+"seen",SEEN);store.set(LK+"done",DONE);DAYS=[...dd].sort().slice(-400);store.set(LK+"days",DAYS)}
  if(sc){store.set(SK,SS);store.set(LK+"star",STAR)}
  /* 학습안내 (v1.157.13): the newer choices win; each tick / untick carries its time (LK+"guidet"), the newer one wins per bundle */
  {let gc=0;const GD=store.get(LK+"guide",null),GK=store.get(LK+"guideck",{}),GT=store.get(LK+"guidet",{});
   (recs||[]).forEach(x=>{if(!x||x.id===G.id||!x.d)return;const d=x.d;
    if(d.gd&&d.gd.o&&(!GD||+d.gd.at>+GD.at)){store.set(LK+"guide",d.gd);gc=1}
    const rk=d.gk||{},rt=d.gt||{};new Set(Object.keys(rk).concat(Object.keys(rt))).forEach(b=>{if(!B[b])return;const r=+rt[b]||0,l=+GT[b]||0;
     if(r>l){if(rk[b])GK[b]=rk[b];else delete GK[b];GT[b]=r;gc=1}else if(!r&&!l&&rk[b]&&!GK[b]){GK[b]=rk[b];gc=1}})});
   if(gc){store.set(LK+"guideck",GK);store.set(LK+"guidet",GT);try{window.GDSYNC&&GDSYNC()}catch(e){}}}
  store.set(OK,O);if(window.SIDEP)SIDEP.others(O);if(ch||sc){try{drawMine()}catch(e){}}
  /* v1.219.0: ★ from another device shows at once on an open 종합정리 / 단어카드 page (not while a sentence plays) */
  if(sc&&!(P.active&&!P.paused)){try{const b=B[curBun()];if(b&&(b.rv||S.mode==="cards")){const y=scrollY;render();scrollTo(0,y)}}catch(e){}}return O}
 /* seconds per day that 2+ devices were studying in the same minute (counted once): {day: seconds}, at most the others' time that day */
 function overlap(recs,od){const per={},self=window.SIDEP?SIDEP.rec().r:[],out={},add=(rs,i)=>(Array.isArray(rs)?rs:[]).slice(-3000).forEach(x=>{const a=Math.floor(+x[0]),b=Math.min(Math.floor(+x[1]),a+1440);if(!(a>0)||!(b>=a))return;for(let m=a;m<=b;m++){const k=MINE.day(new Date(m*60e3)),o=per[k]||(per[k]=new Map());o.set(m,(o.get(m)||0)|(1<<i))}});
  add(self,0);(recs||[]).filter(x=>x&&x.id!==G.id&&x.d).slice(0,20).forEach((x,i)=>add(x.d.r,i+1));
  for(const k in per){let ov=0;per[k].forEach(v=>{let c=0;while(v){c+=v&1;v>>>=1}if(c>1)ov+=(c-1)*60});out[k]=Math.min(ov,od[k]||0)}return out}
 const body=d=>JSON.stringify({sync:d});
 function push(beacon){if(!okCode(G.code)||!navigator.onLine)return;const b=body({code:G.code,id:G.id,tl:LANG.code,dev:M.dev,os:M.os,d:mine()});
  if(beacon&&navigator.sendBeacon){navigator.sendBeacon(STATS_URL,new Blob([b],{type:"text/plain"}));return}
  return fetch(STATS_URL,{method:"POST",mode:"no-cors",body:b,keepalive:b.length<60000,signal:tmo(30e3)}).then(()=>1,()=>0)}
 /* v1.219.0: a request that never answers (phone asleep, network change) used to hold every later sync (they wait in line) until the app reopened */
 const tmo=ms=>{try{return AbortSignal.timeout(ms)}catch(e){const a=new AbortController();setTimeout(()=>a.abort(),ms);return a.signal}};
 const get=c=>fetch(STATS_URL+"?sync=1&code="+encodeURIComponent(c)+"&tl="+LANG.code,{cache:"no-store",signal:tmo(30e3)}).then(r=>r.json()).then(o=>{if(!o||!o.ok)throw 0;return o});
 /* one at a time; a call while one runs waits for it and then runs again (v1.122.2: 연결하기 during the open-time sync did nothing for 3 min) */
 let cur=null;
 function sync(){if(cur)return cur.then(()=>sync());if(!okCode(G.code)||!navigator.onLine)return Promise.resolve();
  return cur=get(G.code).then(o=>{/* v1.123.3: this device was taken off the list on another device (빼기) → stop syncing here (its record stays) */
   if(G.ok&&!(o.devs||[]).some(d=>d.id===G.id)){G=Object.assign(gget(),{code:"",devs:[],at:0,ok:0});gput(G);store.set(OK,null);store.set(LK+"syov",{});if(window.SIDEP)SIDEP.others(null);if(box)draw();return}
   join(o.recs);try{follow(o.recs,o.devs)}catch(e){}const dv=(o.devs||[]).filter(d=>d.id!==G.id).concat([{id:G.id,dev:M.dev,os:M.os,at:Date.now()}]);G=Object.assign(gget(),{devs:dv,at:Date.now()});gput(G);return push()}).then(r=>{if(r&&!G.ok){G=Object.assign(gget(),{ok:1});gput(G)}}).catch(()=>{}).then(()=>{cur=null;redraw()})}
 if(okCode(G.code)){const o=store.get(OK,null);if(o&&window.SIDEP)SIDEP.others(o);setTimeout(sync,7000)}
 setInterval(()=>{if(!document.hidden)sync()},EVERY);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)push(true);else if(okCode(G.code)&&Date.now()-(G.at||0)>60e3)sync()});
 addEventListener("online",()=>sync());
 /* ---- the sheet ---- */
 const QRJ="lib/qrcode.js?v=2.0.4";let qrP=null;
 const loadQR=()=>qrP||(qrP=new Promise((ok,no)=>{if(window.qrcode)return ok();const s=document.createElement("script");s.src=QRJ;s.onload=ok;s.onerror=()=>{qrP=null;no()};document.head.appendChild(s)}));
 const link=c=>location.origin+location.pathname+"?sync="+encodeURIComponent(c)+"#"+LANG.code+"/";
 function qrSvg(t){const q=qrcode(0,"M");q.addData(t);q.make();const n=q.getModuleCount();let p="";for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))p+=`M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n+4} ${n+4}" shape-rendering="crispEdges" aria-label="QR"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${p}" fill="#111"/></svg>`}
 const IC={computer:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',tablet:'<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>'};
 const svg=(p,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
 const LINK='<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>';
 const dname=(dev,os)=>os==="iOS"?(dev==="tablet"?"iPad":"iPhone"):dev==="phone"?(os==="Android"?"Android 폰":"휴대폰"):dev==="tablet"?(os==="Android"?"Android 태블릿":"태블릿"):(os==="Mac"?"Mac":os==="Windows"?"Windows 컴퓨터":"컴퓨터");
 const ago=t=>{if(!t)return "";const s=(Date.now()-t)/1000;if(s<90)return "지금";if(s<3600)return Math.round(s/60)+"분 전";const a=new Date(t),n=new Date(),p=x=>String(x).padStart(2,"0");
  if(a.toDateString()===n.toDateString())return Math.round(s/3600)+"시간 전";const y=new Date(n);y.setDate(n.getDate()-1);if(a.toDateString()===y.toDateString())return `어제 ${p(a.getHours())}:${p(a.getMinutes())}`;return `${a.getMonth()+1}월 ${a.getDate()}일`};
 const hrs=s=>{s=Math.round(s/60);return s<60?s+"분":Math.floor(s/60)+"시간"+(s%60&&s<600?" "+s%60+"분":"")};
 function sums(extra){/* v1.219.1: the packed record (sn) counts too. bundles, time, days after joining (extra = rows not joined yet, for the 연결할까요? preview) */
  const seen=new Set(Object.keys(SEEN).concat(Object.keys(DONE))),dd=new Set(DAYS);let t=(window.SIDEP?SIDEP.rec().t:0)+(extra?0:(store.get(OK,{}).t||0));
  (extra||[]).forEach(x=>{if(!x||x.id===G.id||!x.d)return;Object.keys(unSeen(x.d)).forEach(k=>{if(B[k])seen.add(k)});(x.d.days||[]).forEach(v=>dd.add(v));t+=Math.max(0,+x.d.t||0)});if(extra){const od={};extra.forEach(x=>{if(x&&x.id!==G.id&&x.d)for(const k in x.d.td||{})od[k]=(od[k]||0)+Math.max(0,+x.d.td[k]||0)});const ov=overlap(extra,od);for(const k in ov)t-=ov[k]}
  const L=new Set(LORDER());return {b:[...seen].filter(k=>L.has(k)).length,t,d:dd.size}}
 const sumH=s=>`<div class="sy-sum"><div><b>${s.b.toLocaleString()}</b><span>공부한 묶음</span></div><div><b>${hrs(s.t)}</b><span>공부 시간</span></div><div><b>${s.d.toLocaleString()}일</b><span>공부한 날</span></div></div>`;
 /* RYU 2026-12-09 "PC에서는 폰이 나오는데, 폰에서는 연결안됨": an iPhone camera opens the QR link in Safari, and a home-screen app on iPhone/iPad keeps its own storage apart from Safari → say so there */
 const IOSWEB=M.os==="iOS"&&!M.pwa;
 let box=null,view="";
 /* RYU 2026-12-09 "PC는 자동으로 연결되어서 폰의 학습정보를 가져오니": yes. While this sheet shows the QR / code (no other device yet),
    look every 5 s; as soon as the other device has joined, take its record and show the connected list (otherwise within 3 min anyway) */
 let wT=0;const wait=()=>{clearInterval(wT);wT=setInterval(()=>{if(!box||!okCode(G.code)||(G.devs||[]).some(d=>d.id!==G.id)||document.hidden){if(!box)clearInterval(wT);return}
   get(G.code).then(o=>{if((o.devs||[]).some(d=>d.id!==G.id)){clearInterval(wT);sync()}},()=>{})},5000)};
 function close(){clearInterval(wT);if(box){box.remove();box=null}document.documentElement.classList.remove("syon")}
 function open(v,arg){if(window.SW_SETS)SW_SETS.close();if(!box){box=document.createElement("div");box.id="sysh";box.innerHTML='<div class="sybg" data-syx></div><div class="syp" role="dialog" aria-modal="true" aria-label="기기 연결"></div>';document.body.appendChild(box);
   box.addEventListener("click",click);box.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")close();if(e.key==="Enter"&&e.target.matches(".sy-in input"))enter()});box.addEventListener("keyup",e=>e.stopPropagation())}
  document.documentElement.classList.add("syon");view=v;draw(arg);if(v!=="ask")wait()}
 const head=(t,s)=>`<div class="syh"><span class="syi">${svg(LINK,26)}</span><div><b>${t}</b>${s?`<small>${s}</small>`:""}</div></div>`;
 const codeH=(c,cp)=>`<div class="sy-code"><b>${esc(c)}</b>${cp?'<button type="button" class="sy-btn" data-sycp>복사</button>':""}</div>`;
 const inH='<div class="sy-or">다른 기기에서 받은 코드가 있으면</div><div class="sy-in"><input type="text" inputmode="text" autocomplete="off" placeholder="예: 사과-고래-482" aria-label="기록 코드"><button type="button" class="sy-btn" data-syin>연결</button></div><p class="sy-err" hidden></p>';
 const NOTE='<p class="sy-note">이름·이메일은 받지 않아요. 코드를 아는 기기만 이 기록을 볼 수 있으니 다른 사람에게 알려 주지 마세요.</p>';
 const foot=(x)=>`<div class="syf">${x||""}<button type="button" class="sy-x" data-syx>닫기</button></div>`;
 function draw(arg){if(!box)return;const p=box.querySelector(".syp");box.classList.toggle("dk",!!document.querySelector("#swsets.dk")||matchMedia("(prefers-color-scheme:dark)").matches&&document.documentElement.dataset.theme!=="light"||document.documentElement.dataset.theme==="dark");
  const devs=(G.devs||[]).slice().sort((a,b)=>(b.id===G.id)-(a.id===G.id)||b.at-a.at),on=okCode(G.code)&&devs.filter(d=>d.id!==G.id).length>0;
  if(view==="ask"){const c=arg.code,o=arg.o;p.innerHTML=head("이 기기를 연결할까요?","기록 코드로 기기를 하나로 맞춰요")+codeH(c,false)+
    `<p class="sy-note sy-n0">${o?`다른 기기 ${Math.max(1,(o.devs||[]).filter(d=>d.id!==G.id).length)}대의 기록과 합쳐져요. 이 기기의 기록도 그대로 남아요.`:"연결하면 두 기기의 기록이 합쳐져요."}</p>`+
    (o?`<div class="sy-h">합친 뒤 내 기록 · ${esc((window.SWL&&SWL.get(LANG.code)||{}).ko||LANG.name)}</div>`+sumH(sums(o.recs)):"")+
    (G.code&&G.code!==c&&on?`<p class="sy-note">지금 연결된 코드 ${esc(G.code)}에서는 빠져요.</p>`:"")+
    (IOSWEB?`<p class="sy-note sy-ios">홈 화면에 설치한 앱으로 공부한다면, 아이폰·아이패드는 설치한 앱과 사파리의 기록이 따로 있어요. 설치한 앱을 열고 ⚙ 학습 설정 › 기기 연결 칸에 이 코드를 넣어 주세요.</p>`:"")+`<button type="button" class="sy-main" data-syok="${esc(c)}">연결하기</button><div class="sy-c"><button type="button" class="sy-link" data-syx>나중에</button></div>`;return}
  if(!okCode(G.code)){G.code=mkCode();G.devs=[];G.ok=0;gput(G);push()}
  const qr=window.qrcode?qrSvg(link(G.code)):'<i class="sy-qw"></i>';if(!window.qrcode)loadQR().then(()=>{if(box&&view===v0)draw()},()=>{});const v0=view;
  const qrH=`<div class="sy-qr"><div class="sy-qi">${qr}</div><div><div class="big">다른 기기의 카메라로 찍으세요</div><div class="sm">앱이 열리고 “이 기기를 연결할까요?”라고 물어요. 한 번만 하면 그 뒤로는 저절로 맞춰져요.</div></div></div>`;
  if(on&&view!=="add"){p.innerHTML=head("기기 연결","PC·패드·폰 기록을 하나로")+
    `<div class="sy-h">연결된 기기 ${devs.length}대${G.at?` <span class="sy-ok">· ${ago(G.at)} 맞춤</span>`:""}</div><ul class="sy-dev">`+
    devs.map(d=>`<li><div class="ic">${svg(IC[d.dev]||IC.computer)}</div><span>${d.id===G.id?"이 "+(M.dev==="computer"?"컴퓨터":M.dev==="tablet"?"태블릿":"휴대폰"):esc(dname(d.dev,d.os))}<small>${d.id===G.id?esc(dname(M.dev,M.os))+" · 지금":esc(ago(d.at))}</small></span>${d.id===G.id?"<em>이 기기</em>":`<button type="button" class="sy-rm" data-syrm="${esc(d.id)}" aria-label="목록에서 빼기">빼기</button>`}</li>`).join("")+"</ul>"+
    `<div class="sy-h">모두 합친 기록 · ${esc((window.SWL&&SWL.get(LANG.code)||{}).ko||LANG.name)}</div>`+sumH(sums())+
    `<div class="sy-h">기록 코드</div>`+codeH(G.code,true)+
    `<div class="sy-row2"><button type="button" class="sy-btn" data-syadd>다른 기기 더 연결</button><button type="button" class="sy-link" data-syoff>이 기기 연결 끊기</button></div>`+foot();return}
  /* v1.123.2 (RYU 2026-12-10 "다른 기기에서는 이 폰이 연결돼 있는데 이 폰에서는 연결 안 됨"): on iPhone / iPad the camera opens the QR link in
     Safari, and a home-screen app keeps its own record apart from Safari — so the installed app shows the code box FIRST with that reason */
  if(M.os==="iOS"&&M.pwa&&view!=="add"){p.innerHTML=head("기기 연결","PC·패드·폰 기록을 하나로")+
    `<div class="sy-h">다른 기기의 코드 넣기</div><div class="sy-in"><input type="text" inputmode="text" autocomplete="off" placeholder="예: 사과-고래-482" aria-label="기록 코드"><button type="button" class="sy-btn" data-syin>연결</button></div><p class="sy-err" hidden></p>`+
    `<p class="sy-note sy-ios">홈 화면 앱은 카메라로 QR을 찍으면 사파리로 열려서 이 앱에는 연결되지 않아요. PC에서 ⚙ 학습 설정 › 기기 연결에 보이는 코드를 여기에 넣어 주세요.</p>`+
    `<div class="sy-or">이 기기를 먼저 연결하려면</div>`+qrH+codeH(G.code,true)+NOTE+foot();return}
  p.innerHTML=head("기기 연결","PC·패드·폰 기록을 하나로")+qrH+`<div class="sy-h">또는 이 코드를 넣으세요</div>`+codeH(G.code,true)+
   `<p class="sy-note sy-n0">다른 기기에서 앱을 열고 ⚙ 학습 설정 › 기기 연결 아래 칸에 넣어요.</p>`+(view==="add"?"":inH)+NOTE+foot()}
 function err(t){const e=box&&box.querySelector(".sy-err");if(e){e.hidden=!t;e.textContent=t||""}}
 function enter(){const i=box.querySelector(".sy-in input"),c=norm(i&&i.value);if(!c){err("코드를 확인해 주세요. 예: 사과-고래-482");return}if(c===G.code){err("이 기기의 코드예요. 다른 기기에서 넣어 주세요.");return}ask(c)}
 function ask(c){const b=box&&box.querySelector("[data-syin]");if(b){b.disabled=true;b.textContent="확인 중…"}
  get(c).then(o=>{if(!(o.devs||[]).some(d=>d.id!==G.id)){if(box&&view!=="ask"){err("이 코드로 연결된 기기가 없어요. 코드를 다시 확인해 주세요.");if(b){b.disabled=false;b.textContent="연결"}return}open("ask",{code:c,o:null});return}open("ask",{code:c,o})},
   ()=>{if(b){b.disabled=false;b.textContent="연결"}if(box&&view!=="ask")err("인터넷에 연결된 뒤 다시 해 주세요.");else open("ask",{code:c,o:null})})}
 function connect(c){const old=G.code;if(old&&old!==c)fetch(STATS_URL,{method:"POST",mode:"no-cors",body:body({code:old,id:G.id,del:1})}).catch(()=>{});
  G=Object.assign(gget(),{code:c,devs:[],at:0,ok:0});gput(G);view="";if(box)box.querySelector(".syp").innerHTML=head("연결하는 중…","잠시만 기다려 주세요");
  sync().then(()=>{if(!box)open("");else draw()})}
 function off(){if(!okCode(G.code))return;fetch(STATS_URL,{method:"POST",mode:"no-cors",body:body({code:G.code,id:G.id,del:1})}).catch(()=>{});
  G=Object.assign(gget(),{code:"",devs:[],at:0,ok:0});gput(G);store.set(OK,null);store.set(LK+"syov",{});if(window.SIDEP)SIDEP.others(null);close();tip("이 기기의 연결을 끊었어요. 지금까지 합친 기록은 이 기기에 남아요.")}
 function click(e){const t=e.target.closest("button,[data-syx]");if(!t)return;
  if(t.hasAttribute("data-syx")){close();return}
  if(t.hasAttribute("data-sycp")){const c=G.code;(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>{t.textContent="복사됨"},()=>{const r=document.createRange(),b=box.querySelector(".sy-code b");r.selectNodeContents(b);const s=getSelection();s.removeAllRanges();s.addRange(r)});return}
  if(t.hasAttribute("data-syin")){enter();return}
  if(t.hasAttribute("data-syok")){connect(t.dataset.syok);return}
  if(t.hasAttribute("data-syadd")){view="add";draw();return}
  /* v1.123.3 (RYU 2026-12-10 "기기 목록에 같이 뜬다 … 하나씩 어떻게 지울 수 있니?"): take another device off the code (e.g. the Safari copy on an iPhone) */
  if(t.hasAttribute("data-syrm")){if(!t.dataset.sure){t.dataset.sure=1;t.textContent="한 번 더 누르면 빼요";return}const id=t.dataset.syrm;
   fetch(STATS_URL,{method:"POST",mode:"no-cors",body:body({code:G.code,id,del:1})}).catch(()=>{}).then(()=>setTimeout(sync,1500));
   G=Object.assign(gget(),{devs:(G.devs||[]).filter(d=>d.id!==id)});gput(G);draw();redraw();return}
  if(t.hasAttribute("data-syoff")){if(t.dataset.sure){off();return}t.dataset.sure=1;t.textContent="한 번 더 누르면 끊어요";return}}
 function tip(t){const d=document.createElement("div");d.className="sytip";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.classList.add("out"),2600);setTimeout(()=>d.remove(),3000)}
 function redraw(){document.querySelectorAll("[data-syst]").forEach(b=>b.innerHTML=stTxt());if(box&&view==="")draw()}
 const stTxt=()=>{const n=okCode(G.code)?(G.devs||[]).length:0;return n>=2?`<span class="ok">연결됨 · ${n}대</span> <i>›</i>`:"연결 안 됨 <i>›</i>"};
 /* the ⚙ sheet (and the intro's 학습 설정 card) gets the last row 기기 연결; the sheet redraws its card on each change, so it is put back each time */
 const ROW=()=>`<div class="row vc syrow"><div class="lab">기기 연결<small>PC·패드·폰 기록을 하나로</small></div><button type="button" class="sy-st" data-syst>${stTxt()}</button></div>`;
 new MutationObserver(()=>{document.querySelectorAll("#swsets .passbody,#intro .pass .passbody").forEach(b=>{if(b.querySelector(".syrow"))return;const sm=b.querySelector(":scope>.sample");if(sm)sm.insertAdjacentHTML("beforebegin",ROW());else b.insertAdjacentHTML("beforeend",ROW())})}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-syst]");if(!b)return;e.preventDefault();e.stopPropagation();open("")},true);
 /* opened from a QR / link: ?sync=<code> */
 {const m=/[?&]sync=([^&#]*)/.exec(location.search);if(m){let c="";try{c=norm(decodeURIComponent(m[1]))}catch(e){}
  try{history.replaceState(null,"",location.pathname+location.search.replace(/[?&]sync=[^&#]*/,"").replace(/^&/,"?")+location.hash)}catch(e){}
  if(okCode(c)){const go=()=>{if(c===G.code){open("");return}open("ask",{code:c,o:null});get(c).then(o=>{if(box&&view==="ask")draw({code:c,o})},()=>{})};
   const w=()=>document.documentElement.classList.contains("introwait")||document.getElementById("boot");const t0=Date.now(),iv=setInterval(()=>{if(!w()||Date.now()-t0>8000){clearInterval(iv);go()}},200)}}}
 const st=document.createElement("style");st.textContent=
  '#sysh{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;--ya:var(--tbc,var(--accent));font-size:16px}'+
  '#sysh .sybg{position:absolute;inset:0;background:rgba(10,20,40,.42)}#sysh.dk .sybg{background:rgba(0,0,0,.66)}'+
  '#sysh .syp{position:relative;width:min(420px,calc(100vw - 24px));max-height:calc(100% - 40px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;background:var(--sheet,#fff);color:var(--ink);border-radius:22px;padding:18px 20px 0;box-shadow:0 20px 60px rgba(10,20,40,.35)}'+
  '#sysh.dk .syp{background:color-mix(in srgb,var(--accent) 9%,#24262b);border:1.5px solid color-mix(in srgb,var(--accent) 55%,#24262b)}'+
  '@media (max-width:600px){#sysh{align-items:flex-end}#sysh .syp{margin-bottom:calc(8px + env(safe-area-inset-bottom,0px));max-height:calc(100% - 60px)}}'+
  '#sysh .syh{display:flex;align-items:center;gap:12px;margin-bottom:12px}#sysh .syh b{display:block;font-size:20px;line-height:1.3}#sysh .syh small{display:block;font-size:14px;color:var(--muted);margin-top:1px}'+
  '#sysh .syi{flex:none;width:50px;height:50px;border-radius:15px;display:grid;place-items:center;color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,transparent)}'+
  '#sysh .sy-h{font-size:15.5px;font-weight:700;margin:14px 0 6px}#sysh .sy-ok{font-weight:500;color:#1E7F4F;font-size:13.5px}#sysh.dk .sy-ok{color:#6FD3A0}'+
  '#sysh .sy-code{display:flex;align-items:center;justify-content:space-between;gap:12px;background:color-mix(in srgb,var(--accent) 7%,transparent);border:1.5px dashed color-mix(in srgb,var(--accent) 40%,transparent);border-radius:14px;padding:10px 12px 10px 16px}'+
  '#sysh .sy-code b{font-size:24px;letter-spacing:.03em;color:var(--accent);font-weight:800;white-space:nowrap}#sysh.dk .sy-code b,#sysh.dk .syi,#sysh.dk .sy-btn{color:color-mix(in srgb,var(--accent) 55%,#fff)}'+
  '#sysh .sy-btn{font:inherit;font-size:15px;font-weight:600;color:var(--accent);background:var(--sheet,#fff);border:1.5px solid color-mix(in srgb,var(--accent) 40%,transparent);border-radius:999px;padding:8px 16px;cursor:pointer;white-space:nowrap}#sysh.dk .sy-btn{background:transparent}#sysh .sy-btn:disabled{opacity:.6}'+
  '#sysh .sy-main{display:block;width:100%;font:inherit;font-size:17px;font-weight:700;color:#3A2A00;background:#F2B200;border:0;border-radius:999px;padding:13px;margin-top:14px;cursor:pointer}'+
  '#sysh .sy-c{text-align:center;padding:4px 0 12px}#sysh .sy-link{font:inherit;font-size:14.5px;color:var(--muted);background:none;border:0;text-decoration:underline;cursor:pointer;padding:8px 4px}'+
  '#sysh .sy-or{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:14px;margin:18px 0 8px}#sysh .sy-or::before,#sysh .sy-or::after{content:"";flex:1;border-top:1px solid var(--line)}'+
  '#sysh .sy-in{display:flex;gap:8px}#sysh .sy-in input{flex:1;min-width:0;font:inherit;font-size:17px;padding:9px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--sheet,#fff);color:var(--ink)}#sysh.dk .sy-in input{background:rgba(255,255,255,.06)}'+
  '#sysh .sy-err{color:#C0392B;font-size:14px;margin:6px 2px 0}#sysh.dk .sy-err{color:#FF8A7A}'+
  '#sysh .sy-qr{display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:center}#sysh .sy-qi{width:150px;height:150px;border:1px solid var(--line);border-radius:12px;padding:6px;box-sizing:border-box;background:#fff}#sysh .sy-qi svg{display:block;width:100%;height:100%}'+
  '#sysh .sy-qw{display:block;width:100%;height:100%;border-radius:6px;background:repeating-linear-gradient(45deg,#eee 0 6px,#f6f6f6 6px 12px)}'+
  '#sysh .sy-qr .big{font-size:16.5px;font-weight:700}#sysh .sy-qr .sm{font-size:14px;color:var(--muted);margin-top:4px;line-height:1.5}'+
  '@media (max-width:600px){#sysh .sy-qr{grid-template-columns:120px 1fr;gap:12px}#sysh .sy-qi{width:120px;height:120px}}'+
  '#sysh .sy-dev{list-style:none;margin:0;padding:0}#sysh .sy-dev li{display:flex;align-items:center;gap:12px;padding:9px 2px;border-top:1px dashed var(--line);font-size:16px}#sysh .sy-dev li:first-child{border-top:0}'+
  '#sysh .sy-dev .ic{flex:none;color:var(--accent);width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 9%,transparent)}#sysh.dk .sy-dev .ic{color:color-mix(in srgb,var(--accent) 55%,#fff)}'+
  '#sysh .sy-rm{font:inherit;font-size:13px;font-weight:600;color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:999px;padding:4px 11px;cursor:pointer;white-space:nowrap}#sysh .sy-rm[data-sure]{color:#C0392B;border-color:#C0392B}#sysh.dk .sy-rm[data-sure]{color:#FF8A7A;border-color:#FF8A7A}'+
  '#sysh .sy-dev span{flex:1}#sysh .sy-dev small{display:block;color:var(--muted);font-size:13px}#sysh .sy-dev em{font-style:normal;font-size:12.5px;font-weight:600;color:#1E7F4F;border:1px solid color-mix(in srgb,#1E7F4F 35%,transparent);border-radius:9px;padding:1px 8px}#sysh.dk .sy-dev em{color:#6FD3A0}'+
  '#sysh .sy-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;background:color-mix(in srgb,var(--accent) 6%,transparent);border-radius:14px;padding:12px 6px}#sysh .sy-sum b{display:block;font-size:21px;white-space:nowrap}#sysh .sy-sum span{font-size:13px;color:var(--muted)}'+
  '#sysh .sy-note.sy-ios{background:color-mix(in srgb,#F2B200 14%,transparent);border-radius:12px;padding:10px 12px;color:var(--ink)}#sysh .sy-note{font-size:13.5px;color:var(--muted);line-height:1.55;margin:12px 0 0}#sysh .sy-n0{margin-top:8px}'+
  '#sysh .sy-row2{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;flex-wrap:wrap}'+
  '#sysh .syf{position:sticky;bottom:0;margin:16px -20px 0;padding:10px 20px 14px;background:inherit;border-top:1px solid var(--line)}#sysh.dk .syf{background:color-mix(in srgb,var(--accent) 9%,#24262b)}'+
  '#sysh .sy-x{display:block;width:100%;height:46px;border-radius:999px;border:1.5px solid var(--accent);background:transparent;color:var(--accent);font:inherit;font-weight:700;font-size:16px;cursor:pointer}#sysh.dk .sy-x{color:color-mix(in srgb,var(--accent) 55%,#fff)}'+
  '.syrow .sy-st{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:.92em;font-weight:600;color:var(--tbc,var(--accent));background:transparent;border:1.5px solid color-mix(in srgb,var(--tbc,var(--accent)) 35%,transparent);border-radius:999px;padding:6px 13px;cursor:pointer;white-space:nowrap}'+
  '#swsets.dk .syrow .sy-st,#intro.dk .syrow .sy-st{color:color-mix(in srgb,var(--tbc,var(--accent)) 50%,#fff);border-color:color-mix(in srgb,var(--tbc,var(--accent)) 50%,#fff)}.syrow .sy-st i{font-style:normal;opacity:.6}.syrow .sy-st .ok{color:#1E7F4F}#swsets.dk .syrow .sy-st .ok{color:#6FD3A0}'+
  '.sytip{position:fixed;left:50%;top:calc(16px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:99995;background:#1E2A33;color:#fff;font-size:15px;padding:11px 18px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:calc(100vw - 32px);transition:opacity .4s}.sytip.out{opacity:0}';
 document.head.appendChild(st);
 window.SW_SYNC={open:()=>open(""),sync,state:()=>G,join,mine};
})();

/* v1.135.1 (RYU 2026-12-10 "상단 고정띠가 나타날 때 원래의 위치와 맞지 않게 커지니까"): with the PC side panels the page menu box is narrower than the
   sticky bar's inner box, so the sticky tabs came out wider than the page tabs. The sticky tab row now takes the page tab row's left and right edges. */
(()=>{const H=document.documentElement;let raf=0;
 const fit=()=>{raf=0;const si=document.querySelector("#stick .stin"),g=document.querySelector("#stickG"),mb=document.querySelector("#app .menubox #groups");if(!si||!g||!mb)return;
  if(!H.classList.contains("hasside")){if(si.style.paddingLeft){si.style.removeProperty("padding-left");si.style.removeProperty("padding-right")}return}
  for(let i=0;i<3;i++){const a=mb.getBoundingClientRect(),b=g.getBoundingClientRect();if(!a.width||!b.width)return;const dl=a.left-b.left,dr=b.right-a.right;if(Math.abs(dl)<.6&&Math.abs(dr)<.6)return;
   const cs=getComputedStyle(si),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight),z=(si.getBoundingClientRect().width/(parseFloat(cs.width)||1))||1;
   si.style.setProperty("padding-left",Math.max(0,pl+dl/z)+"px","important");si.style.setProperty("padding-right",Math.max(0,pr+dr/z)+"px","important")}};
 const go=()=>{if(!raf)raf=requestAnimationFrame(fit)};
 addEventListener("scroll",go,{passive:true});addEventListener("resize",()=>{const si=document.querySelector("#stick .stin");if(si){si.style.removeProperty("padding-left");si.style.removeProperty("padding-right")}go()});
 new MutationObserver(go).observe(H,{attributes:true,attributeFilter:["class"]})})();

/* v1.135.2 (RYU 2026-12-10): the first showSel ran before the menu box got its final width (side panels, zoom, fonts), so the chosen chip
   ended off-screen; when the tab row or chip row changes size, the chosen one is brought into view again */
(()=>{if(!window.ResizeObserver)return;let t=0;const again=()=>{clearTimeout(t);t=setTimeout(()=>{try{const n=showSelN;showSelN=0;showSel(document.querySelector("#groups"),'[aria-pressed="true"]');showSel(document.querySelector("#subs"),'[aria-selected="true"]');showSelN=Math.max(n,2)}catch(e){}},60)};
 const ro=new ResizeObserver(again);["#groups","#subs"].forEach(s=>{const e=document.querySelector(s);if(e)ro.observe(e)});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again)})();
/* v1.139.0 RYU 2026-12-10: PC example notes panel top = sentence top. v1.181.3 RYU 2026-12-15 ("설명 종이띠 세로 가운데 정렬"): off, the box is centred on the block by CSS (align-self:center), so this only clears old marks */
(function(){let q=0;function run(){q=0;const on=false;document.querySelectorAll("#view :is(.entry,.dlg) .line.cl>.nt.chips").forEach(n=>{n.style.removeProperty("margin-top");if(!on)return;const t=n.parentElement.querySelector(".t1");if(!t)return;const nr=n.getBoundingClientRect(),z=(nr.height/(n.offsetHeight||1))||1,d=(t.getBoundingClientRect().top-nr.top)/z;if(Math.abs(d)>.5)n.style.setProperty("margin-top",(parseFloat(getComputedStyle(n).marginTop)+d).toFixed(1)+"px","important")})}
function sched(){if(!q)q=requestAnimationFrame(()=>setTimeout(run,60))}
const v=document.getElementById("view");if(v)new MutationObserver(sched).observe(v,{childList:true,subtree:true});addEventListener("resize",sched);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sched);sched()})();
/* v1.139.3 RYU 2026-12-10: sticky band end | lines sit the same distance from the first and last tab TEXT (buttons are equal width, so 4-letter 기초회화 vs 3-letter 도움말 looked uneven) */
(function(){let q=0;function txt(b){for(const n of b.childNodes){if(n.nodeType===3&&n.textContent.trim()){const r=document.createRange();r.selectNodeContents(n);const R=r.getBoundingClientRect();if(R.width)return R}}return b.getBoundingClientRect()}
function run(){q=0;const hs=document.querySelector("#stick .hs"),g=[...document.querySelectorAll("#stickG .group")];if(!hs||g.length<2)return;const R=hs.getBoundingClientRect();if(!R.width||!hs.offsetWidth)return;const z=R.width/hs.offsetWidth,a=txt(g[0]),b=txt(g[g.length-1]),d=g[1].getBoundingClientRect().left-a.right;if(!(d>0))return;hs.style.setProperty("--hsl",((a.left-d-R.left)/z).toFixed(1)+"px");hs.style.setProperty("--hsr",((R.right-b.right-d)/z).toFixed(1)+"px")}
function sched(){if(!q)q=requestAnimationFrame(()=>{run();setTimeout(run,400)})}addEventListener("scroll",sched,{passive:true});addEventListener("resize",sched);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sched)})();
/* v1.151.4 RYU 2026-12-11: page-bottom room fits the bottom dock — at the end of the scroll the privacy note sits 14 px above the dock
   (PC scrolled several lines too far; phone/pad note went under the dock). Measured, so safe-area, zoom and dock size all count. */
(function(){const GAP=14;let t=0;
function fit(){t=0;const d=document.querySelector(".dkbar"),n=[...document.querySelectorAll(".fbox")].filter(x=>x.offsetParent).pop(),b=document.body;
 if(!d||!n||!d.getClientRects().length||getComputedStyle(d).visibility==="hidden"){b.style.removeProperty("padding-bottom");return}
 const ratio=(n.getBoundingClientRect().height/n.offsetHeight)||1,dr=d.getBoundingClientRect(),vb=window.innerHeight;
 if(dr.top<vb*.5)return;/* dock not at the bottom (hidden/moved) */
 const want=(vb-dr.top)+GAP,now=b.getBoundingClientRect().bottom-n.getBoundingClientRect().bottom,cur=parseFloat(getComputedStyle(b).paddingBottom)||0;
 const np=Math.max(0,Math.round(cur+(want-now)/ratio));if(Math.abs(np-cur)>1)b.style.setProperty("padding-bottom",np+"px","important")}
const go=()=>{if(!t)t=setTimeout(fit,120)};
addEventListener("resize",go);addEventListener("load",go);if(window.visualViewport)visualViewport.addEventListener("resize",go);
try{new MutationObserver(go).observe(document.body,{childList:true,subtree:true})}catch(e){}go()})();

/* v1.154.0 RYU 2026-12-11 (chose A, "좌측의 가족선은 없음"): 찾기 · 번역 page = two lit cards like the lesson section heads.
   찾기 card = #sqhost search box, 번역 card = the core xlate page (#view .xl). Head: learned-language title big (lc) + Korean small + faint watermark.
   Language pair moves into the 번역 head; translation count into the 번역 card lead. The core page re-renders on swap → re-wrapped by the observer. */
(function(){if(!window.XLATE)return;
 const ST={lo:["ຊອກຫາ","ແປພາສາ"],th:["ค้นหา","แปลภาษา"],km:["ស្វែងរក","បកប្រែ"],en:["Search","Translate"],es:["Buscar","Traducir"],sw:["Tafuta","Tafsiri"],rw:["Shakisha","Hindura"],
  id:["Cari","Terjemahkan"],vi:["Tìm kiếm","Dịch"],bn:["খুঁজুন","অনুবাদ"],ne:["खोज्नुहोस्","अनुवाद"],mn:["Хайх","Орчуулах"],el:["Αναζήτηση","Μετάφραση"],zh:["搜索","翻译"],ja:["検索","翻訳"]};
 const t=(ST[LANG.code]||[])[0]?ST[LANG.code]:["",""],N=LANG.short||LANG.name||"현지어";
 const hd=(lt,ko)=>'<div class="sxh">'+(lt?'<span class="mgl" lang="'+LANG.code+'">'+lt+'</span>':'')+'<span class="mgk">'+ko+'</span>'+(lt?'<span class="mgw" aria-hidden="true">'+lt+'</span>':'')+'</div>';
 function wrapS(){const h=document.getElementById("sqhost");if(!h||h.querySelector(".sxc"))return;const box=h.querySelector(".sqbox");if(!box)return;
  const c=document.createElement("div");c.className="sxc sxs";let nm=N;try{const g=window.SWL&&SWL.get(LANG.code);if(g&&g.ko)nm=g.ko}catch(e){}
  c.innerHTML=hd(t[0],"찾기")+'<div class="sxb"><p class="sxp">배운 단어와 문장을 찾아요. '+esc(nm)+', 독음, 뜻 무엇으로나 찾을 수 있어요.</p></div>';
  box.parentNode.insertBefore(c,box);c.querySelector(".sxb").appendChild(box)}
 function wrapT(){const x=document.querySelector("#view .xl");if(!x)return;let c=x.querySelector(".sxt");
  if(!c){const pair=x.querySelector(".xl-head .xl-pair");if(!pair)return;c=document.createElement("div");c.className="sxc sxt";
   c.innerHTML=hd(t[1],"번역")+'<div class="sxb"><p class="sxp">앱에 없는 말은 기계 번역으로 바꿔 드려요.<span class="sxn"></span></p></div>';
   c.querySelector(".sxh").appendChild(pair);const b=c.querySelector(".sxb");[...x.children].forEach(e=>{if(!e.classList.contains("xl-head"))b.appendChild(e)});x.appendChild(c)}
  const n=x.querySelector(".xl-head .xl-cnt");if(n){const s=c.querySelector(".sxn");s.innerHTML=" "+n.innerHTML;n.remove()}}
 const go=()=>{wrapS();wrapT()};
 try{new MutationObserver(go).observe(document.getElementById("view"),{childList:true,subtree:true})}catch(e){}
 try{new MutationObserver(go).observe(document.getElementById("sheet")||document.body,{childList:true})}catch(e){}go()})();

/* v1.155.1 RYU 2026-12-11: 기타 search card shows 10 rows, "N개 더 보기 ▾" opens the rest */
/* v1.155.2 RYU 2026-12-11 ("66개 더 보기를 누르면 1-12-06으로 가버린다" — the search was cancelled right after the tap and the page went back to the
   묶음 open before the search): a tap in the search results never also counts as a 찾기 cancel. The "N개 더 보기" tap is handled first of all
   (window, capture) and no other click code sees it; for a short while after any tap in the results, the 찾기 cancel (SW_LEAVE) is ignored, and a
   result that opens a 묶음 leaves the 찾기 box (no focus, no 찾기 highlight on the dock). */
/* v1.193.5 RYU 2026-12-16 ("더 보기를 누르면 펼쳐질 때도 있고 번역이 취소되거나 알 수 없는 묶음으로 이동"): pressing a button in the search results took the focus
   from 찾기 → the Korean IME committed the last syllable and the page jumped back to the box between mouse down and up, so the click landed on another row
   (or nowhere). Buttons in the results now never take the focus: 찾기 keeps it, nothing moves, the click goes where it was pressed. */
addEventListener("mousedown",e=>{if(e.button===0&&e.target.closest&&e.target.closest("#view .srw0 button"))e.preventDefault()},true);
addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".srall");if(!b)return;window.SR_TAP=Date.now();e.preventDefault();e.stopImmediatePropagation();const x=b.previousElementSibling;if(x)x.hidden=false;b.remove()},true);
["pointerdown","touchstart","click"].forEach(n=>addEventListener(n,e=>{if(e.target.closest&&e.target.closest("#view .srw0"))window.SR_TAP=Date.now()},{capture:true,passive:true}));
document.addEventListener("click",e=>{if(!(e.target.closest&&e.target.closest("#view .srw0 [data-goto]")))return;setTimeout(()=>{const q=document.getElementById("q");if(q&&document.activeElement===q&&!q.value)try{q.blur()}catch(_){}document.documentElement.classList.remove("sqon")},0)});
(function(){const L=window.SW_LEAVE;if(!L)return;window.SW_LEAVE=function(){if(Date.now()-(window.SR_TAP||0)<900)return;return L.apply(this,arguments)}})();

/* ---------- v1.235.0 (RYU 2026-12-24 "묶음·소분류별 교재 PDF 내려받기, 내용이 바뀌면 자동 갱신", chose A+D as in JeyCampus): 교재 PDF.
   One book per sub (cover, contents, every bundle with a QR back to the app), made by tools/book/book.js in GitHub Actions and served at book/<lang>/<sub>.pdf;
   book/<lang>.json is the index {subs:{<sub>:{p pages, kb, h hash, s [first page of each bundle]}}}. A bundle's own PDF is not stored: the pages are cut
   out of the sub's book on the device (lib/pdf-lib.min.js, loaded on the first use), so both always say the same.
   A: a PDF button in the bundle head (PC·iPad: before the keyboard button; phone: a tab under the tips tab) opens a small menu (이 묶음 / 소분류 교재 / 교재 모두 보기).
   D: 학습안내 05 교재 PDF = the shelf of every book of this language. Without the index (offline, books not made yet) neither the button nor the shelf tab shows. */
window.SW_BOOK=(function(){
 const IC='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11.5v6M9.5 15l2.5 2.5 2.5-2.5"/></svg>',
  DL='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>';
 let IX=null,LIB=null,MENU=null;const BUF={};
 const subOf=id=>Object.values(SUBS).find(x=>x.b.includes(id)),study=s=>s&&!/^(P8|PH)$/.test(s.part),mb=kb=>(kb/1024<0.1?0.1:kb/1024).toFixed(1)+" MB";
 const url=s=>"book/"+LANG.code+"/"+s.id+".pdf?v="+IX[s.id].h,fn=t=>("SpeakWorld-"+LANG.name+"-"+t).replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim()+".pdf";
 /* the bundles of a sub as the book has them (tools/book/book.js: no info pages), so s[i] is the first page of the i-th */
 const inBook=s=>s.b.filter(c=>B[c]&&!B[c].info),pages=(s,id)=>{const x=IX[s.id],L=inBook(s),i=L.indexOf(id);if(!x||i<0||x.s.length!==L.length)return null;return [x.s[i],(i+1<x.s.length?x.s[i+1]:x.p+1)-1]};
 const have=id=>{const s=subOf(id);return !!(IX&&study(s)&&IX[s.id]&&B[id]&&!B[id].info)};
 function save(blob,name){const a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},4000)}
 const lib=()=>LIB||(LIB=new Promise((ok,no)=>{const e=document.createElement("script");e.src="lib/pdf-lib.min.js?v=1.17.1";e.onload=()=>ok(window.PDFLib);e.onerror=()=>{LIB=null;no(new Error("lib"))};document.head.append(e)}));
 const book=s=>BUF[s.id]||(BUF[s.id]=fetch(url(s)).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).catch(e=>{delete BUF[s.id];throw e}));
 async function one(id){const s=subOf(id),pg=pages(s,id);if(!pg)throw new Error("pages");const [L,buf]=await Promise.all([lib(),book(s)]);
  const src=await L.PDFDocument.load(buf),out=await L.PDFDocument.create(),n=src.getPageCount(),idx=[];for(let i=pg[0];i<=Math.min(pg[1],n);i++)idx.push(i-1);
  (await out.copyPages(src,idx)).forEach(p=>out.addPage(p));out.setTitle("SpeakWorld "+LANG.name+" "+bNo(id,true)+" "+B[id].t);
  save(new Blob([await out.save()],{type:"application/pdf"}),fn(bNo(id,true)+" "+B[id].t))}
 function close(){if(MENU){MENU.remove();MENU=null;document.querySelectorAll(".pdfb[aria-expanded]").forEach(b=>b.setAttribute("aria-expanded","false"))}}
 function menu(btn){if(MENU){close();return}const id=curBun(),s=subOf(id);if(!have(id))return;const x=IX[s.id],pg=pages(s,id),n=inBook(s).length;
  const m=MENU=document.createElement("div");m.className="pdfm";m.setAttribute("role","menu");
  m.innerHTML=(pg?`<button type="button" class="r" data-pdf1="${esc(id)}" role="menuitem"><span><b>${esc(B[id].t)}</b><small>이 묶음 · ${pg[1]-pg[0]+1}쪽</small></span><i>${DL}</i></button>`:"")+
   `<a class="r" href="${url(s)}" download="${esc(fn(s.code+" "+s.name))}" role="menuitem"><span><b>${esc(s.name)} 교재</b><small>소분류 전체 · 묶음 ${n}개 · ${x.p}쪽 · ${mb(x.kb)}</small></span><i>${DL}</i></a>`+
   `<button type="button" class="all" data-pdfall="1" role="menuitem">교재 모두 보기 ›</button>`;
  document.body.append(m);btn.setAttribute("aria-expanded","true");
  const z=+getComputedStyle(document.documentElement).zoom||1,r=btn.getBoundingClientRect(),w=m.offsetWidth,vw=document.documentElement.clientWidth/z;
  m.style.left=Math.round(Math.max(8,Math.min(r.right/z,vw-8)-w))+"px";m.style.top=Math.round((r.bottom+scrollY)/z+8)+"px"}
 /* the button: one in #kbinfo (PC·iPad), one floating tab in the intro text (phone); CSS shows the one that fits */
 function place(){const ok=have(curBun())&&!document.documentElement.classList.contains("gdon");
  const kb=document.getElementById("kbinfo");if(kb){let b=kb.querySelector(".pdfb");if(!b){b=document.createElement("button");b.type="button";b.className="kbbtn pdfb";b.setAttribute("aria-haspopup","menu");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","교재 PDF 내려받기");b.innerHTML=IC+"<span>PDF</span>";kb.insertBefore(b,kb.querySelector(".kbbtn"))}b.hidden=!ok}
  const it=document.querySelector("#band .bintro");if(it&&!it.querySelector(".pdff")&&ok){const b=document.createElement("button");b.type="button";b.className="pdfb pdff";b.setAttribute("aria-haspopup","menu");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","교재 PDF 내려받기");b.innerHTML="<i>"+IC+"</i>";const t=it.querySelector(".tiptog");if(t)t.after(b);else it.prepend(b)}
  if(!ok)document.querySelectorAll("#band .pdff").forEach(b=>b.remove())}
 /* D: the shelf (학습안내 05) */
 function shelf(){if(!IX)return `<div class="gcard bkc"><p class="bkp">교재를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.</p></div>`;
  let nb=0,np=0;const cards=PARTS.filter(p=>!/^(P8|PH)$/.test(p.id)).map(p=>{const L=p.subs.filter(s=>IX[s.id]);if(!L.length)return "";nb+=L.length;
   return `<div class="gcard bkc"><div class="ghd"><span class="tt row"><span class="mgl gct">${esc(p.ko)}</span><span class="mgk">${L.length}권</span></span></div><div class="bkg">${L.map(s=>{const x=IX[s.id];np+=x.p;
    return `<a class="bk" href="${url(s)}" download="${esc(fn(s.code+" "+s.name))}"><i>${esc(s.code)}</i><span><b>${esc(s.name)}</b><small>묶음 ${inBook(s).length}개 · ${x.p}쪽 · ${mb(x.kb)}</small></span>${DL}</a>`}).join("")}</div></div>`}).join("");
  return `<div class="gcard bkc bkt"><p class="bkp"><b>${esc(LANG.name)} 교재 ${nb}권 · ${np.toLocaleString()}쪽</b><br>소분류마다 인쇄해서 볼 수 있는 교재가 한 권씩 있어요. 묶음마다 QR이 있어서 찍으면 앱의 그 묶음이 열려요. 앱의 내용이 바뀌면 교재도 새로 만들어져요.</p></div>${cards}`}
 document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".pdfb,[data-pdf1],[data-pdfall],.pdfm a");
  if(!t){if(MENU&&!(e.target.closest&&e.target.closest(".pdfm")))close();return}
  if(t.classList.contains("pdfb")){e.preventDefault();e.stopPropagation();menu(t);return}
  if(t.dataset.pdfall){e.preventDefault();e.stopPropagation();close();if(window.SW_GUIDE_OPEN)window.SW_GUIDE_OPEN(4);return}
  if(t.dataset.pdf1){e.preventDefault();e.stopPropagation();if(t.disabled)return;t.disabled=true;const sm=t.querySelector("small"),old=sm.textContent;sm.textContent="만드는 중…";
   one(t.dataset.pdf1).then(close).catch(()=>{t.disabled=false;sm.textContent="내려받지 못했어요. 다시 눌러 주세요.";setTimeout(()=>{if(sm.isConnected)sm.textContent=old},3500)});return}
  setTimeout(close,300)},true);
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&MENU)close()});addEventListener("resize",close);addEventListener("hashchange",close);
 afterRender(()=>{close();place()});
 const ready=fetch("book/"+LANG.code+".json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.subs&&Object.keys(j.subs).length){IX=j.subs;place();document.documentElement.classList.add("bkon");if(window.SW_BOOK_READY)window.SW_BOOK_READY()}}).catch(()=>{});
 return {shelf,ready,has:()=>!!IX,_t:{pages,one,inBook}}})();

/* ---------- v1.157.0 (RYU 2026-12-11, 시안 D + C): 학습안내 — the first main tab. A new learner of this language lands here after the intro.
   D: a ready 기본 길 (default path) is shown at once with a big start button; one sentence "저는 [여행]으로 [한 달 뒤]에 가요 …" has tappable blanks
   that open small choice pills. C: "말랑이와 하나씩 맞추기" asks the same 4 questions one per screen (big tiles, skip any time).
   The path is made on the device from this pack's own menus (no server): GE below picks bundles by Korean sub names and titles, stage by stage,
   each stage closing with its 종합정리 99 where the pack has one. Saved per language in LK+"guide" {o:{who,lv,time,daily,how}, cust, at}.
   NEXT on the top row follows the path once a path is saved. Sub tabs: 내 공부 길 · 추천 코스 · 공부 요령. */
(()=>{const H=document.documentElement,GK=LK+"guide",DEF={who:"trip",lv:0,time:"m1",daily:20,how:"listen"};
 const GE=(function(){
  const P=DATA.P,BB=DATA.B,G=id=>P.find(p=>p.id===id);
  const ok=(b,inf)=>BB[b]&&!BB[b].rv&&(inf||!BB[b].info);
  function scene(sc,used){const[sre,wre,n,strict,gid]=sc,g=G(gid||"P5");if(!g)return[];
   const subs=g.subs.filter(s=>sre.test(s.name));if(!subs.length)return[];
   const all=subs.flatMap(s=>s.b).filter(b=>ok(b,gid==="P8")&&!used.has(b));
   const want=wre?all.filter(b=>wre.test(BB[b].t)):[];
   const out=strict&&wre?want:want.concat(all.filter(b=>!want.includes(b)));
   return out.slice(0,n)}
  /* v1.211.1 (RYU 2026-12-18 "네가 생각하는 대로"): basics = 3 + 부탁·양해 1, sick = 여행 중 아플 때·응급 first, tripx 공항 also inside 교통 (Lao), gram2 = 때·말끝·확장 (not 기본), sign stage no longer empty (strict with no word rule = the whole sub) */
  const K={
   basics:[[/인사(?!말 원고)/,/첫인사|대답|네·아니요|모를 때|되묻|다시 말/,3],[/인사(?!말 원고)/,/부탁|양해|감사/,1,1],[/숫자/,/숫자 ?[01]|1[–~-]10|11|큰 수|큰 숫자/,2]],
   intro:[[/인사(?!말 원고)/,/자기소개/,1,1]],
   eat:[[/음식|식당/,/주문|맵기|알레르기|맛|계산|식사 중/,2],[/시장|쇼핑/,/흥정|가격|계산|결제/,2]],
   move:[[/교통|길/,/길 묻기|요금|택시|탈것|교통수단|그랩|빌리기|타기/,3]],
   stay:[[/숙소|숙박/,/체크인|예약|방 문제|객실|체크아웃|이용/,2]],
   sick:[[/건강|병원|의료/,/여행 중|응급|다쳤/,2,1],[/건강|병원|의료/,/아플|증상|약국|진료/,2],[/안전|도움/,/잃|도난|경찰|도움|위험/,2,1],[/금융|통신|관공서/,/분실|소지품/,1,1]],
   tripx:[[/숫자/,/시간 말하기|시각/,1,1],[/금융|통신|돈/,/환전|휴대|유심|전화/,2,1],[/날씨/,/^날씨/,1,1],[/공항|여행|교통/,/입국|출국|공항|여행/,2,1]],
   vol:[[/봉사/,null,4],[/인사말 원고/,/학교 첫날|마을|작별/,2,1],[/학교/,/칭찬|격려|교실/,2,1],[/예체능|수업|여가/,/체육|놀이|운동/,1,1]],
   live:[[/음식|식당/,/주문|맵기|식사/,2],[/숙소|숙박|생활/,/홈스테이|생활|하루/,1,1],[/축제|경조사|예절|명절|약속/,/축제|바시|결혼식|축하|위로|초대|손님|식사/,2,1]],
   home:[[/숙소|숙박|집|생활/,/집 구하기|임대|청소|빨래|집안일|요리|부엌|생활|집 안/,4]],
   bank:[[/금융|통신|관공서|돈/,/은행|환전|휴대|인터넷|비자|서류|경찰|우체국|송금/,5]],
   work:[[/직장|직업|일터/,null,5]],
   klass:[[/학교/,/교실|칭찬|격려|관리|학용품|수업/,3],[/봉사/,/학교|아이/,2,1],[/수업/,/지시|수업 중|말하기 연습|한글/,3,1]],
   lesson:[[/문화|수업|예체능|여가/,/한국 소개|문화|체육|음악|미술|노래/,4,1],[/학교|봉사/,/수료|작별/,1,1],[/인사말 원고/,/첫 수업|수료식/,2,1]],
   gram:[[/./,null,3,0,"P7"]],gram2:[[/시제|때|말끝|호칭|확장|넓히/,null,3,0,"P7"]],
   abc:[[/./,null,4,0,"P6"]],sign:[[/간판|표지|읽기/,null,3,1,"P6"]],polite:[[/공손|높임|예절/,null,3,0,"P4"]],
   L1:[[/일상 대화/,null,4,0,"P9"]],L2:[[/안내 방송|학교·교실 듣기/,null,3,0,"P9"]],L3:[[/라디오|뉴스/,null,4,0,"P9"]],L0:[[/동화|노래·말놀이/,null,3,0,"P9"]],
   prep:[[/준비|생활과 예절|예절|생활/,/떠나기 전|입국|비자|돈|환전|건강|안전|하면 안|금기|예의|인사|봉사|학교·마을|준비/,5,1,"P8"]]};
  const ST=(t,keys,note)=>({t,keys,note});
  function recipe(o){const S=[],lat=LANG.wrap===false||/^(sw|rw|en|es|id|vi)$/.test(LANG.code),has9=!!G("P9"),base=o.lv>=3?null:["basics"];
   if(o.lv>=3)S.push(ST("아는 말 빠르게 확인",["@인사","@숫자"],"종합정리에서 아는 낱말은 ★, 모르는 것만 다시 봐요"));
   const W={
    trip:()=>{if(base)S.push(ST("도착 첫날 꼭 쓰는 말",base));S.push(ST("먹고·사고·타기",["eat","move"]));S.push(ST("숙소와 아플 때",["stay","sick"]));if(has9)S.push(ST("귀 열기",["L1"],"짧은 대화를 끝까지 듣고, 막힌 문장만 다시 들어요"));S.push(ST("추가 학습",["intro","tripx"]))},
    vol:()=>{if(base)S.push(ST("첫 만남·인사",["intro"].concat(base)));S.push(ST("봉사 현장에서",["vol"]));S.push(ST("함께 먹고 지내기",["live"]));S.push(ST("아플 때·안전",["sick"]));if(has9)S.push(ST("귀 열기",["L1"]))},
    long:()=>{if(base)S.push(ST("기본 인사·숫자",base.concat(["intro"])));S.push(ST("집 구하고 살기",["home","stay"]));S.push(ST("은행·통신·관공서",["bank"]));S.push(ST("일터에서",["work"]));S.push(ST("문장의 뼈대",["gram"],"낱말을 늘리기 전에 어순과 말끝을 한 번 정리해요"));if(has9)S.push(ST("귀 열기",["L1","L3"]))},
    teach:()=>{if(base)S.push(ST("첫 만남·인사",["intro"].concat(base)));S.push(ST("교실에서",["klass"]));S.push(ST("수업 꾸리기",["lesson"]));if(has9)S.push(ST("귀 열기",["L2"]))},
    free:()=>{if(base)S.push(ST("기본 인사",base));if(!lat&&o.lv!==2&&o.lv!==4)S.push(ST("글자 첫걸음",["abc"]));S.push(ST("생활 장면",["eat","move","stay"]));S.push(ST("문장의 뼈대",["gram"]));if(has9)S.push(ST("이야기 듣기",["L0","L1"]))}};
   (W[o.who]||W.trip)();
   if((o.lv===2||o.lv===4)&&!lat)S.splice(Math.min(2,S.length),0,ST("간판·메뉴판 읽기",["sign"],"글자를 읽으니 독음을 끄고 글자로 읽어 봐요"));
   if(o.lv>=3&&o.who!=="long")S.push(ST("문장 넓히기",["gram2","polite"]));
   if(o.lv===4&&has9)S.push(ST("뉴스·라디오",["L3"]));
   if(o.lv<=1&&!lat&&o.who!=="free"&&o.time!=="w1")S.push(ST("글자 맛보기 (선택)",["abc"],"소리에 익숙해진 뒤에 해도 돼요"));
   return S}
  const DAYS={w1:7,m1:30,m3:90,here:30};
  function plan(o){const used=new Set(),S=[];
   recipe(o).forEach(s=>{let b=[];
    s.keys.forEach(k=>{if(k[0]==="@"){const g=G("P5"),sb=g&&g.subs.find(x=>new RegExp(k.slice(1)).test(x.name)),r=sb&&sb.b.find(x=>BB[x]&&BB[x].rv);if(r&&!used.has(r)){used.add(r);b.push(r)}return}
     (K[k]||[]).forEach(sc=>scene(sc,used).forEach(x=>{used.add(x);b.push(x)}))});
    if(!b.length&&s.keys[0][0]==="@")K.basics.forEach(sc=>scene([sc[0],sc[1],2,sc[3]],used).forEach(x=>{used.add(x);b.push(x)}));
    if(!b.length)return;
    S.push({t:s.t,note:s.note||"",b,rv:null})});
   const budget=Math.round(DAYS[o.time]*o.daily/10);
   /* v1.157.13 (RYU "하루 20분과 40분이 38묶음으로 동일하게 나오는데 묶음수 잘 계산해줘"): when the time (days × minutes a day ÷ 10 min a bundle) holds more than the purpose's stages,
      the path goes on, one stage per sub-group not used yet (기초회화 first, then 듣기·문장규칙·짝말·비슷한말·단어가족·글자·발음), until it fills the time */
   {let n=S.reduce((a,s)=>a+s.b.length+(s.rv?1:0),0);
    for(const gid of ["P5","P9","P7","P4","P3","P2","P6","P1"]){const g=G(gid);if(!g||n>=budget)continue;
     for(const sb of g.subs){if(n>=budget)break;const b=sb.b.filter(x=>ok(x)&&!used.has(x));if(!b.length)continue;b.forEach(x=>used.add(x));
      const r=sb.b.find(x=>BB[x]&&BB[x].rv&&!used.has(x));S.push({t:sb.name.replace(/\s*[ㄱ-ㅎㅏ-ㅣ][ㄱ-ㅎㅏ-ㅣ·\s]*$/,"")||sb.name,note:"",b,rv:null,more:1});n+=b.length+(r?1:0)}}}
   /* v1.211.2 (RYU 2026-12-18 "소분류의 모든 항목과 종합정리를 끝내야 해당 소분류가 끝나는 것"): a sub's 종합정리 comes only once every bundle of that sub is in the path,
      at the end of the stage that holds its last bundle (a stage can end with more than one); a sub the path covers only in part gets no 종합정리 (replaces v1.211.1 "half") */
   {const inP=new Map();S.forEach((s,i)=>s.b.forEach(x=>inP.set(x,i)));
    P.forEach(g=>g.subs.forEach(sb=>{const r=sb.b.find(x=>BB[x]&&BB[x].rv);if(!r||inP.has(r))return;const all=sb.b.filter(x=>ok(x));
     if(!all.length||!all.every(x=>inP.has(x)))return;const at=Math.max(...all.map(x=>inP.get(x)));S[at].b.push(r);inP.set(r,at)}))}
   let c=0;S.forEach(s=>{s.in=c<budget;c+=s.b.length+(s.rv?1:0)});
   let prep=scene(K.prep[0],new Set());
   /* v1.211.1: 봉사·가르치기 → the 학교·마을 page first in 떠나기 전에 (only the first 3 are shown) */
   if(o.who==="vol"||o.who==="teach"){const v=[/학교/,/봉사/,/마을/].map(w=>scene([K.prep[0][0],w,1,1,"P8"],new Set())[0]).find(Boolean);if(v)prep=[v].concat(prep.filter(x=>x!==v)).slice(0,5)}
   return {S,prep,n:c,budget}}
  return {plan}})();
 /* ---- choices ---- */
 const CTRY=((DATA.P.find(x=>x.id==="P8")||{}).ko)||"현지",LN=LANG.name||"현지어";
 const josa=(w,a,b)=>{const c=String(w).charCodeAt(String(w).length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b};
 const WHO=[["trip","✈️","여행","며칠~몇 주 둘러봐요"],["vol","🤝","단기 봉사","몇 주 현장 봉사"],["long","🏠","장기 파견·체류","몇 달 이상 지내요"],["teach","🧑‍🏫","수업·가르치기","학생·아이들을 만나요"],["free","🌱","그냥 배워 볼래요","갈 계획은 아직이에요"]];
 const LVL=[[0,"🐣","처음이에요","글자도 몰라요"],[1,"👋","몇 마디 알아요","인사 정도"],[2,"📖","글자를 읽어요","천천히라도"],[3,"💬","간단한 대화는 돼요","물건 사기·길 묻기"],[4,"🎧","중급 이상","뉴스도 조금"]];
 const HOWS=[["listen","🔁","듣고 따라 하기","귀로 먼저 익혀요"],["words","🃏","단어부터","낱말을 먼저 봐요"],["quiz","✅","문제 풀면서","풀면서 외워요"],["read","📝","글로 읽으며","보고 읽어요"],["story","📻","이야기 듣기","대화를 통째로 들어요"],["auto","✨","잘 모르겠어요","말랑이가 정할게요"]];
 const TIME=[["w1","1주 안"],["m1","한 달쯤"],["m3","석 달 이상"],["here","이미 현지예요"]],DAILY=[[10,"10분"],[20,"20분"],[30,"30분"],[60,"60분"],[90,"90분 이상"]];/* v1.157.10 (RYU "하루 30분, 60분, 그 이상으로 늘리자") */
 const lab=(A,k)=>{const r=A.find(x=>x[0]===k);return r?r[2]||r[1]:""};
 const WHOS={trip:"여행",vol:"단기 봉사",long:"장기 파견·체류",teach:"수업·가르치기",free:"재미"};
 const TIMES={w1:"1주 안",m1:"한 달 뒤",m3:"석 달 뒤",here:"이미 현지"};
 let GD=store.get(GK,null);if(GD&&GD.o&&GD.o.daily===40)GD.o.daily=60;/* v1.157.10: old 40분 이상 → 60분 *//* v1.213.0 (RYU 2026-12-18, = JeyCampus v1.184.0 "학습안내를 고르지 않았으면 공부한 묶음을 보고 내 길을 자동으로, 본인이 고르면 그것이 우선"):
   until the learner picks anything (GD.cust): purpose = the purpose whose own stages (built by GE.plan, basics left out) hold most of the studied bundles
   (at least 2 and 20%, else the default 여행), level from how many bundles were studied, minutes a day from the last 7 days' study time (LK+"time"). */
 function auto(){const seen=Object.keys(SEEN||{}).filter(c=>DATA.B[c]&&!DATA.B[c].info),n=seen.length;if(!n)return null;const sn=new Set(seen);let who=DEF.who,best=0;
  try{["trip","vol","long","teach"].forEach(w=>{const R=GE.plan(Object.assign({},DEF,{who:w,lv:3,daily:10,time:"w1"}));const own=new Set();R.S.forEach(st=>{if(!st.more)st.b.forEach(b=>own.add(b))});let k=0;own.forEach(b=>{if(sn.has(b))k++});if(k>best){best=k;who=w}});
   if(best<2||best<n*.2)who=DEF.who}catch(e){}
  const lv=n<=5?0:n<20?1:n<50?2:n<120?3:4;
  let daily=DEF.daily;try{const T=(store.get(LK+"time",{})||{}).d||{},ds=Object.keys(T).sort().slice(-7).map(k=>T[k]/60).filter(m=>m>=1);if(ds.length){const m=ds.reduce((a,b)=>a+b,0)/ds.length;daily=m<=15?10:m<=25?20:m<=45?30:m<=75?60:90}}catch(e){}
  return {who,lv,daily}}
 let AUTO=null,AUTOK="";const autoC=()=>{const k=Object.keys(SEEN||{}).length+"|"+(GD&&GD.cust?1:0);if(k!==AUTOK){AUTOK=k;AUTO=GD&&GD.cust?null:auto()}return AUTO};
 const isAuto=()=>!(GD&&GD.cust)&&!!autoC();
 const O=()=>Object.assign({},DEF,GD&&GD.cust?GD.o:(autoC()||GD&&GD.o||{}));
 const saveGD=(o,cust)=>{GD={o:Object.assign({},DEF,o),cust:cust!=null?cust:!!(GD&&GD.cust),at:Date.now()};store.set(GK,GD);try{drawMine()}catch(e){}try{window.SIDEP&&SIDEP.redraw()}catch(e){}};
 let GO=false,GSUB=Math.min(3,Math.max(0,+store.get(LK+"gsub",0)||0)),WZ=0,WA={},POP="",OPEN=new Set(innerWidth>760?[0]:[]);
 /* v1.157.1 (RYU: "들어갔다가만 나와도 봤어요가 뜨는데, 본인이 체크 박스로 체크하는 방식이 더 좋을 듯"): a path bundle is done only when the learner ticks it
    (also fixes NEXT stuck on 종합정리, which 내 진도 never counts). Saved per language in LK+"guideck" {bundle: date}. */
 let GCK=store.get(LK+"guideck",{});
 /* v1.206.0 (RYU 2026-12-17 "수강한 묶음을 자동으로 체크"): a bundle studied over 1 minute (내 진도, SEEN/DONE) gets a pale ✓ by itself; the learner's own tick stays the dark ✓.
    ck(b): 2 = own tick (GCK = day), 1 = auto (studied, no own mark), 0 = none; GCK "x" = the learner turned an auto ✓ off. Tap: pale → dark → off → dark … */
 const ck=b=>{const v=GCK[b];return v==="x"?0:v?2:isSeen(b)?1:0},pSeen=b=>ck(b)>0,tday=b=>{const k=ck(b);return k===2?GCK[b]:k===1?(SEEN[b]||""):""};
 const MODE={listen:"dlg",words:"cards",quiz:"quiz",read:"dlg",story:"dlg",auto:"dlg"};
 function seqOf(R){const q=[];R.S.forEach(s=>{s.b.forEach(b=>q.push(b));if(s.rv)q.push(s.rv)});return q}
 function wordsOf(o,R){const inn=R.S.filter(s=>s.in).reduce((a,s)=>a+s.b.length+(s.rv?1:0),0);
  const d={w1:"출발까지 1주",m1:"출발까지 한 달",m3:"출발까지 석 달",here:"현지에서 한 달 동안"}[o.time];
  const lv=["처음이니 글자는 미루고 소리부터 익혀요","아는 말은 빨리 넘기고 모르는 말에 시간을 써요","글자를 읽으니 독음을 끄고 글자로 보는 연습을 섞어요","인사·숫자는 확인만 하고, 생활 장면과 문장 넓히기에 시간을 써요","생활 장면은 확인만 하고 듣기로 귀를 넓혀요"][o.lv];
  const how={listen:"한 문장을 3번씩 듣고 따라 말해요",words:"단어카드로 먼저 보고, 아는 낱말은 ★로 지워 가요",quiz:"확인퀴즈를 먼저 풀고, 틀린 문장만 다시 봐요",read:"짝 문장과 대화를 소리 내어 읽어요",story:"대화를 끝까지 듣고, 막힌 문장만 다시 들어요",auto:"한 문장을 3번씩 듣고 따라 말해요"}[o.how];
  return {lead:`${d}, 하루 ${o.daily}분이면 약 ${Math.min(inn,R.budget)}묶음을 볼 수 있어요.`,body:`${lv}. ${how}.`}}
 const TIPS=o=>[o.lv<=1?["소리가 먼저","독음과 함께 듣고 바로 따라 말해 보세요. 발음구별 메뉴는 나중에 해도 돼요."]:["글자로 확인","독음을 가끔 끄고 글자만 보고 읽어 보세요."],
  o.time==="w1"?["꼭 쓰는 말만","1주면 인사·숫자·주문·길 묻기면 충분해요. 나머지는 현지에서 배워요."]:["종합정리로 점검","종합정리가 나오면 ★ 안 된 낱말만 다시 보면 돼요."],
  ({trip:["하루 한 번은 소리 내어","식당·시장에서 쓸 문장 하나를 정해 실제로 말해 보세요."],vol:["이름 부르기부터","아이들·동료 이름과 칭찬 한마디가 가장 큰 힘이에요."],long:["생활 문제부터","집·은행·휴대폰처럼 바로 부딪히는 일부터 익혀요."],teach:["교실 말 10개","수업 지시·칭찬 표현 10개를 먼저 외워 두세요."],free:["매일 조금씩","하루 10분이라도 같은 시간에 하는 게 좋아요."]})[o.who]];
 const SETS={listen:[3,0.8],words:[2,1],quiz:[2,1],read:[1,1],story:[1,1],auto:[3,0.9]};
 /* ---- drawing ---- */
 const no=b=>{try{return bNo(b,matchMedia("(min-width:761px)").matches)}catch(e){return b}};
 const hd=(lo,ko,side)=>`<div class="ghd"><div class="tt row"><span class="mgl" lang="${LANG.code}">${esc(lo)}</span><span class="mgk">${ko}</span></div><span class="mgw" lang="${LANG.code}" aria-hidden="true">${esc(lo)}</span>${side?`<span class="side">${side}</span>`:""}</div>`;
 const GDT={lo:["ເສັ້ນທາງຮຽນ","ມື້ນີ້","ຈຸດສຳຄັນ","ການຕັ້ງຄ່າ"],th:["เส้นทางการเรียน","วันนี้","จุดสำคัญ","การตั้งค่า"],km:["ផ្លូវសិក្សា","ថ្ងៃនេះ","ចំណុចសំខាន់","ការកំណត់"],en:["Study path","Today","Key points","Settings"],es:["Ruta de estudio","Hoy","Puntos clave","Ajustes"],sw:["Njia ya kujifunza","Leo","Mambo muhimu","Mipangilio"],rw:["Inzira yo kwiga","Uyu munsi","Ibyingenzi","Igenamiterere"],id:["Jalur belajar","Hari ini","Poin penting","Pengaturan"],vi:["Lộ trình học","Hôm nay","Điểm chính","Cài đặt"],bn:["শেখার পথ","আজ","মূল কথা","সেটিংস"],ne:["सिकाइको बाटो","आज","मुख्य कुरा","सेटिङ"],mn:["Сурах зам","Өнөөдөр","Гол санаа","Тохиргоо"],el:["Πορεία μελέτης","Σήμερα","Βασικά σημεία","Ρυθμίσεις"],zh:["学习路线","今天","重点","设置"],ja:["学習ルート","今日","ポイント","設定"]};
 const lt=k=>(GDT[LANG.code]||GDT.en)[{path:0,today:1,tips:2,set:3}[k]];
 const brow=(b,i)=>{const k=ck(b),sn=k>0,rv=B[b]&&B[b].rv;return `<div class="gbr${sn?" done":""}${rv?" rv":""}"><button type="button" class="gck${k===1?" auto":""}" data-gck="${esc(b)}" aria-pressed="${sn}" aria-label="${k===1?"1분 넘게 공부했어요 (누르면 진하게 체크)":sn?"다 했어요 (누르면 취소)":"다 했으면 체크"}" title="${k===1?"1분 넘게 공부한 묶음 · 누르면 진하게":sn?"체크 풀기":"다 했으면 체크"}"><i aria-hidden="true">✓</i></button><button type="button" class="gbgo" data-gst="${esc(b)}"><span class="no">${esc(no(b))}</span><span class="tx"><b>${esc(bname(b))}</b></span><span class="st">${k===2?"완료":k===1?"공부함":rv?"단계 점검":"10분"}</span></button></div>`};
 function pathCard(o,R,q){const L=R.S;let n0=0;
  return `<div class="gcard gpath">${hd(lt("path"),`내 공부 길 · ${L.length}단계 ${q.length}묶음`)}<ol class="stl">${L.map((s,i)=>{const all=s.b.concat(s.rv?[s.rv]:[]),d=all.filter(pSeen).length,op=OPEN.has(i);n0+=all.length;
   return `<li class="${op?"op":""}${d===all.length?" fin":""}"><button type="button" class="sth" data-gstg="${i}" aria-expanded="${op}"><i>${d===all.length?"✓":i+1}</i><span class="stt"><b>${esc(s.t)}</b><small> · ${all.length}묶음${s.in||s.t==="추가 학습"?"":" · 추가"}</small></span><span class="gpb"><i style="width:${Math.round(d/all.length*100)}%"></i></span><em aria-hidden="true">▾</em></button>${op?`<div class="gstb">${all.map(brow).join("")}${s.note?`<p class="snote"><span class="se" aria-hidden="true">💡</span><span>${esc(s.note)}</span></p>`:""}</div>`:""}</li>`}).join("")}</ol>
   ${R.prep.length?`<p class="snote prep"><span class="se" aria-hidden="true">🧳</span><span>떠나기 전에 <b>${esc(CTRY)}</b> 메뉴의 ${R.prep.slice(0,3).map(b=>`<button type="button" class="glink" data-gst="${esc(b)}">${esc(bname(b))}</button>`).join(" · ")}도 읽어 두세요.</span></p>`:""}</div>`}
 /* v1.157.7 (RYU "오늘 할일은 체크하자마자 사라지는데 무엇을 체크했는지는 오늘 동안은 남아 있어야"): bundles ticked today stay on the list (ticked) for the rest of the day */
 /* v1.211.0 (RYU 2026-12-18 "체크했는데 자동으로 앞으로 이동하지 않음"): the list always shows the next <per> unticked bundles, so each tick brings the next one up;
    today's ticks fold into one "오늘 한 것 n ▾" line under the list (still kept for the day, tap opens them) */
 let TDO=false;
 function todayCard(o,q){const per=o.daily/10,td=MINE.day(new Date()),done=q.filter(b=>tday(b)===td),todo=q.filter(b=>!pSeen(b)).slice(0,per),nx=todo,started=q.some(pSeen);
  if(!nx.length&&!done.length)return `<div class="gcard gtoday">${hd(lt("today"),"다 했어요!")}<p class="gdone">🎉 이 길의 묶음을 모두 체크했어요. 다른 목적이나 수준으로 새 길을 만들어 보세요.</p></div>`;
  const how={listen:"한 문장을 3번씩 듣고 따라 말해요",words:"단어카드로 보고 아는 낱말은 ★",quiz:"확인퀴즈 먼저, 틀린 문장만 다시",read:"짝 문장과 대화를 소리 내어 읽어요",story:"대화를 끝까지 듣고 막힌 문장만 다시",auto:"한 문장을 3번씩 듣고 따라 말해요"}[o.how];
  return `<div class="gcard gtoday">${hd(lt("today"),done.length>=per?"오늘 할 일 끝! 🎉":started?"오늘 할 일":"오늘은 이것부터",`${done.length?`${Math.min(done.length,per)}/${per} · `:""}약 ${o.daily}분`)}<div class="tlist">${nx.map(brow).join("")}${nx.length?"":`<p class="gdone">🎉 이 길의 묶음을 모두 체크했어요.</p>`}</div>${done.length?`<button type="button" class="gdol" data-gdol="1" aria-expanded="${TDO}"><span>✓ 오늘 한 것 <b>${done.length}</b></span><em aria-hidden="true">▾</em></button>${TDO?`<div class="tlist tdone">${done.map(brow).join("")}</div>`:""}`:""}<p class="gckh">☑ 1분 넘게 공부한 묶음은 옅은 ✓가 저절로 붙어요. 다 했으면 왼쪽 칸을 눌러 진하게 체크하세요. 체크하면 '오늘 한 것'으로 내려가고 다음 묶음이 올라와요.</p>
   <div class="startbar"><span>💡 ${how}</span>${todo.length?`<button type="button" class="gstart" data-gst="${esc(todo[0])}" data-gfirst="1">▶ ${started?(done.length>=per?"한 묶음 더 하기":"이어서 공부하기"):"첫 묶음 시작하기"}</button>`:""}</div></div>`}
 /* v1.157.5 (RYU "추천설정도 우측 하단에 … 직접 설정하기 … 거기서 바뀌면 화면에도 바뀌도록"): the card shows the learner's own repeat/speed now,
    the recommended value beside it when different, and "직접 설정하기" opens ⚙ 학습 설정; a change there redraws this card */
 const curSet=()=>{const r=$("#repSel"),a=$("#rateSel");return [r?+r.value:REP,a?+a.value:RATE]};
 const repT=v=>v===0?"∞":v+"회";
 function tipsCard(o){const st=SETS[o.how],[cr,ca]=curSet(),same=cr===st[0]&&Math.abs(ca-st[1])<.01;
  const row=(k,cur,rec,eq)=>`<dt>${k}</dt><dd>${cur}${eq?"":`<small class="rec">추천 ${rec}</small>`}</dd>`;
  return `<div class="g2c"><div class="gcard">${hd(lt("tips"),"핵심 3가지")}<ul class="tips">${TIPS(o).map((x,i)=>`<li><i>${i+1}</i><b>${x[0]}</b><span>${x[1]}</span></li>`).join("")}</ul></div>
   <div class="gcard gsetc">${hd(lt("set"),"추천 설정")}<div class="gbody"><dl class="sets">${row("반복",repT(cr),repT(st[0]),cr===st[0])}${row("속도","x "+ca.toFixed(1),"x "+st[1].toFixed(1),Math.abs(ca-st[1])<.01)}<dt>시작 화면</dt><dd>${{dlg:"문장연습",cards:"단어카드",quiz:"확인퀴즈"}[MODE[o.how]]}</dd></dl>
   ${same?`<p class="gsame">✓ 추천 설정대로예요</p>`:`<button type="button" class="gbtn" data-gset="1">⚙ 추천 설정으로 바꾸기</button>`}${o.lv<=1?`<p class="later"><b>지금은 미뤄도 돼요:</b> ${["P1","P2","P3"].map(id=>(DATA.P.find(p=>p.id===id)||{}).ko).filter(Boolean).join(" · ")}. 길을 다 돈 뒤에 해도 늦지 않아요.</p>`:""}
   <div class="gsetf"><button type="button" class="glink" data-gsets="1">⚙ 직접 설정하기 →</button></div></div></div></div>`}
 const blank=(k,txt)=>`<button type="button" class="gbl${POP===k?" open":""}" data-gbl="${k}" aria-expanded="${POP===k}">${esc(txt)}<i aria-hidden="true">▾</i></button>`;
 function popHTML(o){const ch=(A,k,v)=>`<div class="gchs">${A.map(r=>`<button type="button" class="gch${r[0]===v?" on":""}" data-gpick="${k}:${r[0]}" aria-pressed="${r[0]===v}">${r.length>3?r[1]+" "+r[2]:r[1]}</button>`).join("")}</div>`;
  return {who:ch(WHO,"who",o.who),time:ch(TIME,"time",o.time),lv:ch(LVL,"lv",o.lv),d:ch(DAILY,"daily",o.daily),how:ch(HOWS.filter(h=>h[0]!=="auto"),"how",o.how)}[POP]||""}
 function welcome(o,R,q){const W=wordsOf(o,R),st=q.some(pSeen),wl=WHOS[o.who],tl=TIMES[o.time];
  const msg=!GD||!GD.cust?(isAuto()?`<b>다시 왔네요!</b><br>지금까지 공부한 묶음을 보고 내 길을 골라 두었어요. 밑줄을 눌러 바꿀 수 있어요.`:st?`<b>다시 왔네요!</b><br>${esc(W.lead)}`:`<b>처음 오셨군요, 반가워요!</b><br>가장 많이 쓰는 <b>기본 길</b>을 골라 두었어요. 그대로 시작하거나, 밑줄을 눌러 나에게 맞게 바꿔 보세요.`)
   :`<b>${esc(lab(WHO,o.who))} 길이에요!</b><br>${esc(W.lead)} ${esc(W.body)}`;
  return `<div class="gcard wz welcome"><div class="wzh"><img src="img/ele/${GD&&GD.cust?"happy":"main"}.webp" alt=""><div class="bub2">${msg}</div></div>
   <div class="gsent"><div class="gqn">✎ 나에게 맞추기 <small>밑줄을 눌러 바꿔요</small></div>
   <div class="sp">저는 ${blank("who",wl)}${josa(wl,"으로","로")} ${blank("time",tl)}${o.time==="here"?"에 있어요":"에 가요"}.<br>${esc(LN)}${josa(LN,"는","는")} ${blank("lv",lab(LVL,o.lv))}, 하루 ${blank("d",o.daily+"분")}씩 ${blank("how",{listen:"듣고 따라 하며",words:"단어부터 보며",quiz:"문제 풀면서",read:"글로 읽으며",story:"이야기 들으며",auto:"듣고 따라 하며"}[o.how])} 공부할래요.</div>
   ${POP?`<div class="gpop" role="dialog">${popHTML(o)}</div>`:""}
   <div class="wzgo"><button type="button" class="glink" data-gwz="1">말랑이와 하나씩 맞추기 →</button></div></div></div>`}
 function wizard(){const o=Object.assign({},O(),WA),tiles=(A,k)=>`<div class="tiles">${A.map(r=>`<button type="button" class="tile${WA[k]===r[0]?" on":""}" data-gw="${k}:${r[0]}" aria-pressed="${WA[k]===r[0]}"><span class="em" aria-hidden="true">${r[1]}</span><b>${r[2]}</b><small>${r[3]}</small></button>`).join("")}</div>`,
   chips=(A,k)=>`<div class="gchs">${A.map(r=>`<button type="button" class="gch${WA[k]===r[0]?" on":""}" data-gw="${k}:${r[0]}" aria-pressed="${WA[k]===r[0]}">${r[1]}</button>`).join("")}</div>`;
  const Q={1:[`어떤 일로 ${CTRY}에 가세요?`,tiles(WHO,"who")],2:[`${LN}${josa(LN,"는","는")} 어느 정도 아세요?`,tiles(LVL,"lv")],3:["언제 가세요? 하루에 얼마나 할까요?",`<div class="gsub2">출발까지</div>${chips(TIME,"time")}<div class="gsub2">하루에</div>${chips(DAILY,"daily")}`],4:["어떻게 공부하는 게 좋아요?",tiles(HOWS,"how")]}[WZ];
  const bub={1:`안녕하세요! 저는 말랑이예요.<br>네 가지만 물어보고 <b>나에게 맞는 공부 길</b>을 만들어 드릴게요. 30초면 돼요.`,2:`${esc(lab(WHO,WA.who))}! 좋아요.`,3:WA.lv<=1?"처음이어도 괜찮아요. 소리부터 천천히 가요.":"좋아요, 아는 말은 빨리 넘어갈게요.",4:"마지막 질문이에요!"}[WZ];
  const done=[["who",WHO],["lv",LVL],["time",TIME],["daily",DAILY]].filter(([k])=>WA[k]!=null).map(([k,A])=>`<span class="gtag">✓ ${esc(lab(A,WA[k]))}</span>`).join("");
  return `<div class="gcard wz"><div class="wzh"><img src="img/ele/${WZ===1?"main":"happy"}.webp" alt=""><div class="bub2">${bub}</div></div>${done?`<div class="gdn">${done}</div>`:""}
   <div class="wzq"><div class="gqn">질문 ${WZ} / 4</div><h3>${Q[0]}</h3>${Q[1]}</div>
   <div class="wzf"><span class="gdots" aria-hidden="true">${[1,2,3,4].map(i=>`<i class="${i<WZ?"d":i===WZ?"n":""}"></i>`).join("")}</span>${WZ>1?`<button type="button" class="gbtn ghost" data-gwn="prev">← 이전</button>`:""}${WZ===3&&WA.time!=null&&WA.daily!=null?`<button type="button" class="gbtn" data-gwn="next">다음 →</button>`:""}<button type="button" class="glink" data-gwn="skip">${WZ===1?"건너뛰고 기본 길로":"여기까지로 길 만들기"} →</button></div></div>`}
 function courses(){const C=[["✈️ 여행 첫 주","출발이 코앞일 때 꼭 쓰는 말만",{who:"trip",lv:0,time:"w1",daily:20,how:"listen"}],["🤝 봉사 한 달 준비","현장 인사·아이들·식사·아플 때",{who:"vol",lv:0,time:"m1",daily:20,how:"listen"}],["🧑‍🏫 수업 준비","교실 말·칭찬·수업 꾸리기",{who:"teach",lv:1,time:"m1",daily:20,how:"words"}],["🏠 현지에서 살기","집·은행·휴대폰·일터",{who:"long",lv:1,time:"here",daily:60,how:"listen"}],["💬 한 단계 더","인사는 되는 분: 문장 넓히기와 듣기",{who:"trip",lv:3,time:"m3",daily:20,how:"story"}],["🌱 천천히 처음부터","글자와 생활 장면을 고르게",{who:"free",lv:0,time:"m3",daily:10,how:"read"}]];
  return `<div class="gcard wz"><div class="wzh"><img src="img/ele/think.webp" alt=""><div class="bub2"><b>추천 코스</b><br>많이 고르는 길을 모아 두었어요. 마음에 드는 코스를 누르면 내 공부 길이 그 코스로 바뀌어요.</div></div></div>
   <div class="gcs">${C.map(([t,d,o],i)=>{const R=GE.plan(o),q=seqOf(R);return `<div class="gcard gc"><div class="ghd"><div class="tt"><b class="gct">${esc(t)}</b><span class="mgk">${esc(d)}</span></div></div><ol class="gcl">${R.S.slice(0,4).map(s=>`<li><b>${esc(s.t)}</b><small>${s.b.length+(s.rv?1:0)}묶음</small></li>`).join("")}</ol><div class="gcf"><span>${R.S.length}단계 · ${q.length}묶음</span><button type="button" class="gbtn" data-gcourse="${i}">이 코스로 바꾸기</button></div></div>`}).join("")}</div>`}
 const COURSE=[{who:"trip",lv:0,time:"w1",daily:20,how:"listen"},{who:"vol",lv:0,time:"m1",daily:20,how:"listen"},{who:"teach",lv:1,time:"m1",daily:20,how:"words"},{who:"long",lv:1,time:"here",daily:60,how:"listen"},{who:"trip",lv:3,time:"m3",daily:20,how:"story"},{who:"free",lv:0,time:"m3",daily:10,how:"read"}];
 function howto(){const T=[["🔁","문장연습","문장을 눌러 듣고 따라 말해요. 반복 횟수(1~5회, ∞)와 속도는 아래 막대 ⚙에서 바꿔요."],["🃏","단어카드","낱말을 넘겨 보며 외워요. 아는 낱말은 ★를 눌러 두면 종합정리와 복습에서 빠져요."],["✅","확인퀴즈","묶음을 본 뒤 풀어 봐요. 틀린 낱말은 복습 목록에 모여요."],["🧾","종합정리 99","소분류 끝 묶음이에요. 배운 낱말을 쉬움·보통·어려움으로 다시 보고, ★ 안 된 것만 골라 봐요."],["▶▶","연속 재생","묶음 하나를 다 들으면 다음 묶음으로 이어 가요. 이동할 때 귀로만 들어도 좋아요."],["🔍","찾기 · 번역","궁금한 낱말·문장을 찾고, 앱에 없는 말은 번역해서 들어 봐요."]];
  return `<div class="gcard wz"><div class="wzh"><img src="img/ele/happy.webp" alt=""><div class="bub2"><b>공부 요령</b><br>${esc(LN)}를 빨리 익히는 데 도움이 되는 앱 기능이에요.</div></div></div><div class="gcs">${T.map(t=>`<div class="gcard gtip"><span class="em" aria-hidden="true">${t[0]}</span><b>${t[1]}</b><p>${t[2]}</p></div>`).join("")}</div>`}
 /* v1.223.0 (RYU 2026-12-21 "학습안내 04에 모든 학습메뉴·소분류·묶음의 수강현황을 한 페이지로, 누르면 곧바로 그 묶음으로", chose B): 04 수강 현황 =
    every study menu (not 나라 정보 / 도움말) → its subs → one small numbered square per bundle in one row per sub. Studied = the path's own rule (pSeen: over 1 minute or ticked) → ✓.
    Top card: total + per-menu bars (tap = scroll to that menu's card) + 이어서 공부하기. A square tap goes straight to that bundle (data-sgo); its title shows on hover. */
 function status(){const cur=curBun(),pct=(a,b)=>b?Math.round(a*100/b):0;
  const ps=PARTS.filter(p=>p.id!=="P8"&&p.id!=="PH"&&p.subs&&p.subs.length).map(p=>{const ss=p.subs.map(s=>{const sb=SUBS[s.id]||s,all=(sb.b||[]).filter(b=>B[b]&&(B[b].rv||!B[b].info)),bs=all.filter(b=>!B[b].rv);return {s:sb,all,n:bs.filter(pSeen).length,t:bs.length}}).filter(x=>x.all.length);
   return {p,ss,n:ss.reduce((a,x)=>a+x.n,0),t:ss.reduce((a,x)=>a+x.t,0)}}).filter(x=>x.t);
  const N=ps.reduce((a,x)=>a+x.n,0),T=ps.reduce((a,x)=>a+x.t,0),bar=(n,t)=>`<span class="gpb" aria-hidden="true"><i style="width:${pct(n,t)}%"></i></span>`,no=p=>String(partNo(p)).padStart(2,"0");
  const tip=b=>`${bNo(b,true)} ${bname(b)}${!B[b].rv&&pSeen(b)?" · 공부함":""}${B[b].rv?(c=>` · 아는 낱말 ${c[0]} / ${c[1]}`)(rvCount(B[b].rv)):""}${b===cur?" · 지금 보던 묶음":""}`;
  /* v1.236.0 (RYU 2026-12-24 "별표만 넣고 체크는 빼자"): 종합정리 = ★ known / all words only (no ✓), box colour r2 / r1 / r0; still not in the n/N of this page */
  const sq=b=>`<button type="button" class="gpq${B[b].rv?" rv "+rvCount(B[b].rv)[2]:""}${!B[b].rv&&pSeen(b)?" dn":""}${b===cur?" cur":""}" data-sgo="${b}" title="${esc(tip(b))}" aria-label="${esc(tip(b))}">${B[b].rv?(c=>`<small>★ ${c[0]}/${c[1]}</small>`)(rvCount(B[b].rv)):pSeen(b)?"✓":esc(bNo(b))}</button>`;
  const subRow=x=>`<div class="gps${x.t&&x.n===x.t?" fin":""}"><div class="gpsh"><span class="code">${esc(x.s.code?x.s.code.split("-")[1]:"")}</span><b>${esc(x.s.name)}</b><small>${x.n}/${x.t}</small></div><div class="gpqs">${x.all.map(sq).join("")}</div></div>`;
  const head=`<div class="gcard gpsum"><div class="gpsl"><div class="gpbig"><b>${N}</b><span>/ ${T}묶음 공부함</span><em>${pct(N,T)}%</em></div>${bar(N,T)}
    <div class="gplg"><span><i class="lg dn">✓</i>공부함 (1분 넘게 봤거나 ✓한 묶음)</span><span><i class="lg cur"></i>지금 보던 묶음</span><span><i class="lg rv">★</i>종합정리 · 아는 낱말 / 전체 낱말</span><span class="rvk"><i class="lg r2"></i>모두 ★<i class="lg r1"></i>일부 ★<i class="lg r0"></i>★ 없음</span></div></div>
    <div class="gpmn">${ps.map(x=>`<button type="button" class="gpmb" data-gpjump="${x.p.id}"><span class="no">${no(x.p)}</span><b>${esc(x.p.ko||x.p.name)}</b>${bar(x.n,x.t)}<small>${pct(x.n,x.t)}%</small></button>`).join("")}</div>
    ${B[cur]?`<button type="button" class="gbtn gpgo" data-sgo="${cur}">이어서 공부하기 · ${esc(bname(cur))} →</button>`:""}</div>`;
  return head+ps.map(x=>`<div class="gcard gpm" id="gpm-${x.p.id}"><div class="ghd"><div class="tt row"><b class="gct">${no(x.p)} ${esc(x.p.ko||x.p.name)}</b><span class="mgk">${x.n} / ${x.t}묶음</span></div><span class="side">${pct(x.n,x.t)}%</span></div><div class="gbody">${x.ss.map(subRow).join("")}</div></div>`).join("")}
 /* v1.225.0 (RYU 2026-12-22 "이 화면의 위치도 그쪽으로 옮겨줘"): 수강 현황 opened by a tap (the 학습안내 tab or its 04 chip) scrolls to the square of the current bundle, about 2/5 down the screen, and the square blinks twice */
 function toCur(){if(GSUB!==3)return;requestAnimationFrame(()=>{const c=document.querySelector("#guide .gpq.cur");if(!GO||!c)return;const r=c.getBoundingClientRect(),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  scrollTo({top:Math.max(0,r.top+r.height/2+scrollY-innerHeight*.4),behavior:still?"auto":"smooth"});c.classList.add("here")})}
 function view(){const v=$("#view");if(!v)return;const o=O();let h;
  if(GSUB===4&&!(window.SW_BOOK&&SW_BOOK.has()))GSUB=0;/* v1.235.0: 05 교재 PDF without the index = 01 */
  if(GSUB===1)h=courses();else if(GSUB===2)h=howto();else if(GSUB===3)h=status();else if(GSUB===4)h=SW_BOOK.shelf();
  else if(WZ)h=wizard();
  else{const R=GE.plan(o),q=seqOf(R);h=welcome(o,R,q)+`<div class="gcols">${todayCard(o,q)}${pathCard(o,R,q)}</div>`+tipsCard(o)}
  v.innerHTML=`<div id="guide" class="g2v">${h}</div>`;if(POP)placePop()}
 /* v1.157.2 (RYU "옵션은 바로 아래 뜨도록"): the choice pills open right under the tapped blank, kept inside the sentence box */
 function placePop(){const g=$("#guide"),bl=g&&g.querySelector(`[data-gbl="${POP}"]`),pp=g&&g.querySelector(".gpop"),bx=g&&g.querySelector(".gsent");if(!bl||!pp||!bx)return;
  const B0=bx.getBoundingClientRect(),r=bl.getBoundingClientRect(),z=B0.width/(bx.offsetWidth||1)||1;/* the page may be drawn with CSS zoom: rects are zoomed, top/left are not */
  pp.style.top=Math.round((r.bottom-B0.top)/z+4)+"px";const w=pp.offsetWidth,room=bx.clientWidth-8;pp.style.left=Math.round(Math.max(8,Math.min((r.left-B0.left)/z,room-w)))+"px"}
 /* ---- menu tab + sub tabs ---- */
 /* v1.157.3 (RYU "두번째 들어가면 메뉴가 안나오네"): the first screen is drawn before this block runs, so the tab is also put in here at the end and after every render */
 /* v1.206.0 (RYU 2026-12-17 "호기심에 접속한 사람은 학습안내가 처음에 뜨면 부담"): the tab sits after the study tabs, between 듣기연습 and the country tab (before 도움말 where a pack has no country tab) */
 const addTab=()=>{const g=$("#groups");if(!g||g.querySelector(".gdtab"))return;const h=`<button class="group gdtab" type="button" data-gd="1" aria-pressed="${GO}"><i></i><span class="gno" aria-hidden="true">${GDNO}</span>학습안내</button>`,at=g.querySelector('[data-part="P8"]')||g.querySelector('[data-part="PH"]');if(at)at.insertAdjacentHTML("beforebegin",h);else g.insertAdjacentHTML("beforeend",h)};
 afterTop(function(){const g=$("#groups");if(!g)return;addTab();
  if(GO){g.querySelectorAll(".group").forEach(b=>b.setAttribute("aria-pressed",b.classList.contains("gdtab")?"true":"false"));
   $("#subs").innerHTML=[["01","내 공부 길"],["02","추천 코스"],["03","공부 요령"],["04","수강 현황"]].concat(window.SW_BOOK&&SW_BOOK.has()?[["05","교재 PDF"]]:[]/* v1.235.0 교재 PDF: only with the index */).map((x,i)=>`<button class="sub" role="tab" type="button" data-gsub="${i}" aria-selected="${i===GSUB}"><span class="code">${x[0]}</span><span class="name">${x[1]}</span></button>`).join("");
   const si=$("#sinfo");if(si)si.innerHTML="";$("#app").dataset.g=S.part}});
 const _sl=snapLater;snapLater=function(){if(!GO)_sl()};
 const _r=render;render=function(){if(!GO){_r();addTab();try{drawMine()}catch(e){}return}try{rvOff()}catch(e){}H.classList.remove("sron");renderTop();showSel($("#groups"),'[aria-pressed="true"]');showSel($("#subs"),'[aria-selected="true"]');$("#controls").hidden=true;view()};
 function open(push,sub){if(P.active)stopPlay();if(H.classList.contains("xlon")&&window.SW_LEAVE)window.SW_LEAVE();S.q="";const q=$("#q");if(q)q.value="";
  GO=true;if(sub!=null){GSUB=sub;store.set(LK+"gsub",GSUB)}POP="";try{clearTimeout(snapT)}catch(e){}H.classList.add("gdon");render();
  if(push)try{history.pushState(null,"","#"+LANG.code+"/guide")}catch(e){}
  const mb=$("#app .menubox");if(mb&&push){const y=mb.getBoundingClientRect().top+scrollY-8;if(scrollY>y+40)scrollTo({top:Math.max(0,y)})}if(push)toCur()}
 window.SW_GUIDE_OPEN=function(sub){WZ=0;open(!GO,sub);if(GO)toCur()};window.SW_BOOK_READY=function(){if(GO)render()};/* v1.235.0 교재 PDF: "교재 모두 보기", and the 05 tab once the index is in */
 function close(){if(!GO)return;GO=false;WZ=0;POP="";H.classList.remove("gdon");try{history.replaceState(null,"","#"+LANG.code+"/"+curBun())}catch(e){}}
 function start(id){const o=O();if(!GD)saveGD(o,false);close();goto(id);const m=MODE[o.how];if(m&&m!=="dlg"&&!(B[id]&&(B[id].rv||B[id].info))){S.mode=m;S.quiz=null;save();render()}}
 function setTo(o,cust){saveGD(o,cust);OPEN=new Set(innerWidth>760?[0]:[]);render()}
 document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-gd],[data-gsub],[data-gst],[data-gstg],[data-gbl],[data-gpick],[data-gw],[data-gwn],[data-gwz],[data-gset],[data-gcourse],[data-sgo],[data-gck],[data-gsets],[data-gdol],[data-gpjump]");
  if(!t){if(GO){const c=e.target.closest&&e.target.closest("[data-part],[data-sub],[data-goto],[data-mode],[data-mine],.dkhome,#dock .dkgo,#dock .dkgo1,#dock .dkch,#dock .dkmp,#dock .dksrch");/* v1.193.5: dock 🔍 on 학습안내 opened 찾기·번역 under the guide (nothing changed) */if(c){close();if(c.closest("#dock"))render()}else if(POP&&!e.target.closest(".gpop")){POP="";view()}}return}
  e.preventDefault();e.stopPropagation();const d=t.dataset;
  /* v1.223.1 (RYU 2026-12-21 "학습안내 메뉴를 선택하면 … 기존에 선택했던 소분류로"): the tab opens the sub last chosen (kept per language, LK+"gsub"); on the page itself it does nothing */
  if(d.gd){if(GO&&!WZ)return;WZ=0;open(!GO);try{drawMine()}catch(e){}return}
  if(d.gsub!=null){GSUB=+d.gsub;store.set(LK+"gsub",GSUB);WZ=0;POP="";render();toCur();return}
  if(d.gck){const b=d.gck;if(ck(b)===2){if(isSeen(b))GCK[b]="x";else delete GCK[b]}else GCK[b]=MINE.day(new Date());store.set(LK+"guideck",GCK);{const t=store.get(LK+"guidet",{});t[b]=Date.now();store.set(LK+"guidet",t)}if(!GD)saveGD(O(),false);view();try{drawMine()}catch(e){}try{SIDEP.redraw()}catch(e){}return}
  if(d.gdol){TDO=!TDO;view();return}
  if(d.gpjump){const c=document.getElementById("gpm-"+d.gpjump);if(c){const st=$("#stick"),hh=st&&st.offsetHeight||0;scrollTo({top:Math.max(0,c.getBoundingClientRect().top+scrollY-hh-12),behavior:"smooth"})}return}
  if(d.gst){start(d.gst);return}
  if(d.sgo){if(GO)close();goto(d.sgo);scrollTo({top:0});return}
  if(d.gstg!=null){const i=+d.gstg,y0=t.getBoundingClientRect().top;OPEN=new Set(OPEN.has(i)?[]:[i]);view();const h=document.querySelector(`#guide [data-gstg="${i}"]`);if(h){const dy=h.getBoundingClientRect().top-y0;if(Math.abs(dy)>1)scrollBy(0,dy)}return}/* v1.157.9 (RYU "한개 열리면 다른 것은 닫히도록"): one stage open at a time, the tapped header stays where it was */
  if(d.gbl){POP=POP===d.gbl?"":d.gbl;view();return}
  if(d.gpick){const[k,v]=d.gpick.split(":"),o=O();o[k]=k==="lv"||k==="daily"?+v:v;POP="";setTo(o,true);return}
  if(d.gwz){WZ=1;WA={};view();const g=$("#guide");if(g){const y=g.getBoundingClientRect().top+scrollY-90;if(scrollY>y)scrollTo({top:Math.max(0,y)})}return}
  if(d.gw){const[k,v]=d.gw.split(":");WA[k]=k==="lv"||k==="daily"?+v:v;if(WZ===3){if(WA.time==null||WA.daily==null){view();return}}WZ++;if(WZ>4)finish();else view();return}
  if(d.gwn==="prev"){WZ=Math.max(1,WZ-1);view();return}
  if(d.gwn==="next"){WZ=4;view();return}
  if(d.gwn==="skip"){finish();return}
  if(d.gset){const s=SETS[O().how],rs=$("#repSel"),ra=$("#rateSel");if(rs){rs.value=String(s[0]);rs.dispatchEvent(new Event("change",{bubbles:true}))}if(ra){ra.value=String(s[1]);ra.dispatchEvent(new Event("change",{bubbles:true}))}
   view();return}
  if(d.gsets){if(window.SW_SETS)SW_SETS.open();return}
  if(d.gcourse!=null){GSUB=0;store.set(LK+"gsub",0);setTo(Object.assign({},COURSE[+d.gcourse]),true);scrollTo({top:Math.max(0,($("#app .menubox")||document.body).getBoundingClientRect().top+scrollY-8)});return}
 },true);
 function finish(){const o=Object.assign({},O(),WA);if(o.how==="auto")o.how="listen";const any=Object.keys(WA).length;WZ=0;WA={};if(any)setTo(o,true);else render()}
 document.addEventListener("keydown",e=>{if(GO&&e.key==="Escape"&&POP){POP="";view()}});
 document.addEventListener("change",e=>{if(GO&&!GSUB&&!WZ&&e.target&&/^(repSel|rateSel)$/.test(e.target.id))setTimeout(view,0)});
 addEventListener("hashchange",()=>{const g=/\/guide$/.test(location.hash);if(g&&!GO)open(false);else if(!g&&GO){GO=false;WZ=0;H.classList.remove("gdon");render()}});
 /* NEXT on the top row follows the saved path */
 /* NEXT on the top row follows the path only while the open bundle is one of the path's (v1.157.1, RYU: elsewhere it kept pointing back to the path):
    then it names the next unseen bundle after this one in path order, with "내 길 3/38"; on any other bundle it is the usual NEXT */
 const _dm=drawMine;drawMine=function(){_dm();if(!GD)return;const b=document.querySelector("#mine .mn-nx");if(!b)return;let q;try{q=seqOf(GE.plan(O()))}catch(e){return}
  /* v1.157.8 (RYU): on the 학습안내 page NEXT = the first unticked bundle of the path (the top of 오늘 할 일) */
  let nx;if(GO)nx=q.find(x=>!pSeen(x));else{const i=q.indexOf(curBun());if(i<0)return;nx=q.slice(i+1).find(x=>!pSeen(x))}if(!nx)return;
  b.dataset.id=nx;const s=b.querySelector("span");if(s)s.textContent=bname(nx);const sm=b.querySelector("small");if(sm){sm.classList.add("gdnx");sm.innerHTML=`NEXT<span>내 길 ${q.indexOf(nx)+1}/${q.length}</span>`}};/* v1.157.14 (RYU "두줄로 내리는 것 검토"): "NEXT" on top, "내 길 3/38" small under it, so the pill keeps its size */
 /* v1.206.0 (RYU 2026-12-17 "값이 0이더라도 그대로"): the side panels always show the learner's own record, 0 too (v1.157.0 showed everyone's numbers + the chosen path until the first bundle).
    Not opened by itself for a new learner any more: a first visit lands on 기초회화, a returning one where they left off; only #xx/guide opens it */
 if(/\/guide$/.test(location.hash))open(false);
 window.GDSYNC=()=>{GCK=store.get(LK+"guideck",{});GD=store.get(GK,null);if(GO)view();try{drawMine()}catch(e){}try{SIDEP.redraw()}catch(e){}};/* v1.157.13: another linked device changed the choices or ticks */
 window.SW_GUIDE={open:()=>open(true,0),plan:o=>GE.plan(Object.assign({},DEF,o))};
 addTab();try{drawMine()}catch(e){}try{SIDEP.redraw()}catch(e){}
})();
/* v1.165.0 (RYU 2026-12-12 "윗쪽 흐림", iPhone test OK): iPhone top edge bar, see html.iph in index.html head + tools/jeydark/rules.css.
   iph-up while the title band is under the bar (bar shows the band); after that the bar takes the sticky band's colour (solid). */
(function(){const H=document.documentElement;if(!H.classList.contains("iph"))return;const e=document.createElement("div");e.id="ipedge";document.body.insertBefore(e,document.body.firstChild);
 const hd=document.querySelector("#app>header");let up=null;
 const f=()=>{const r=hd&&hd.offsetParent!==null?hd.getBoundingClientRect():null,u=!!r&&r.bottom>12;if(r){e.style.setProperty("--iphh",Math.round(r.height)+"px");e.style.backgroundPosition="0 "+Math.round(r.top)+"px"}
  if(u!==up){up=u;H.classList.toggle("iph-up",u)}
  if(!u){const st=document.getElementById("stick"),c=st?getComputedStyle(st).backgroundColor:"";e.style.setProperty("--iped",c&&c!=="rgba(0, 0, 0, 0)"?c:getComputedStyle(document.body).backgroundColor)}};
 addEventListener("scroll",f,{passive:true});addEventListener("resize",f);new MutationObserver(f).observe(H,{attributes:true,attributeFilter:["class","data-theme","style"]});f();setTimeout(f,800)})();
/* v1.168.0 (RYU 2026-12-13 "영어는 필요시 - 을 넣어서 줄바꿈"): hyphens:auto needs the text's own language. Target-language text (class lo, word heads, sentence lines, quiz/flash faces) gets lang=<pack code> when it holds no Hangul; Korean text keeps lang=ko from <html>. */
(function(){const S=".lo,.t1,.w,.big,.mgl,.mgw,.xl-o .t,.xl-row .t1,.xl-big .t";let q=0;
 const run=()=>{q=0;try{const c=typeof LANG!=="undefined"&&LANG&&LANG.code;if(!c||c==="ko")return;document.querySelectorAll(S).forEach(e=>{if(e.hasAttribute("lang")||e.closest("[lang]:not(html)"))return;if(!/[ㄱ-ㆎ가-힣]/.test(e.textContent))e.setAttribute("lang",c)})}catch(e){}};
 new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true});run()})();

/* v1.170.0 RYU 2026-12-13: menu row edge fade — mark which side of the main tabs / sub chips / sticky tabs still has more to scroll (.fl left, .fr right); CSS index.html "v1.170.0". Rows are re-rendered, so listen on the document (scroll doesn't bubble: capture) and re-check after DOM / size changes. */
(function(){const S=["#groups","#subs","#stickG"];let q=0;
 const f=e=>{if(!e)return;const m=e.scrollWidth-e.clientWidth;const l=e.scrollLeft>2,r=m>2&&e.scrollLeft<m-2;if(e.classList.contains("fl")!==l)e.classList.toggle("fl",l);if(e.classList.contains("fr")!==r)e.classList.toggle("fr",r)};
 const all=()=>{q=0;S.forEach(s=>f(document.querySelector(s)))};const later=()=>{if(!q)q=requestAnimationFrame(all)};
 document.addEventListener("scroll",e=>{const t=e.target;if(t&&t.id&&S.indexOf("#"+t.id)>=0)f(t);else if(t===document)later()},{capture:true,passive:true});
 addEventListener("resize",later);new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","aria-pressed"]});all()})();

/* v1.174.3 (RYU 2026-12-14, iPad Safari text size): diagnostic panel, only with ?zt in the address (speakworld.pages.dev/?zt). Shows what the text-size zoom really is on that device */
(function(){try{if(!/[?&]zt\b/.test(location.search)&&!sessionStorage.getItem("sw-zt"))return;sessionStorage.setItem("sw-zt","1")}catch(e){return}
 const R=document.documentElement,box=document.createElement("div");
 box.style.cssText="position:fixed;left:8px;top:8px;z-index:99999;background:#fff;color:#000;border:2px solid #c00;padding:8px 10px;font:13px/1.35 monospace;max-width:92vw;white-space:pre-wrap;zoom:1";
 const pr=e=>{if(!e)return "-";const p=document.createElement("span");p.style.cssText="display:inline-block;width:1em;height:0;padding:0;margin:0;border:0";e.appendChild(p);const w=p.getBoundingClientRect().width;p.remove();return w.toFixed(1)};
 const ch=e=>{const a=[];for(let x=e;x&&x.nodeType===1;x=x.parentElement){const z=getComputedStyle(x).zoom;if(z&&z!=="1"&&z!=="normal")a.push((x.id||x.className.toString().split(" ")[0]||x.tagName).slice(0,10)+":"+z)}return a.join(" ")};
 const draw=()=>{const v=document.getElementById("view"),b=document.getElementById("band"),t=document.querySelector("#view .line .t1, #view .rvw .rr:not(.rh) .w, #view .entry-head>.w");
  box.textContent="ZT "+(document.querySelector(".ver")||{}).textContent+"\nUA "+navigator.userAgent.slice(0,90)+"\nw "+innerWidth+" dpr "+devicePixelRatio+" vv "+(window.visualViewport?visualViewport.scale:"-")+" hover "+matchMedia("(hover:hover)").matches+" fine "+matchMedia("(pointer:fine)").matches+" standalone "+(navigator.standalone||matchMedia("(display-mode: standalone)").matches)
  +"\nhtml "+R.className+"\n--fz '"+R.style.getPropertyValue("--fz")+"' data-fz "+R.dataset.fz+" pref "+JSON.stringify(typeof PREF!=="undefined"?PREF:null)
  +"\n#view inline '"+(v&&v.style.zoom)+"' comp "+(v&&getComputedStyle(v).zoom)+" | #band inline '"+(b&&b.style.zoom)+"' comp "+(b&&getComputedStyle(b).zoom)
  +"\ntext "+(t?t.className:"none")+" 1em="+pr(t)+"px chain "+(t?ch(t):"")+"\nview 1em="+pr(v)+" band 1em="+pr(b)+" sheets "+document.styleSheets.length+" tsa "+getComputedStyle(R).webkitTextSizeAdjust
  +"\nglyph 한글 "+tw(document.querySelector("#band p.bintro")||document.querySelector("#band p"),"가나다라마바사아자차")+" | lao "+tw(document.querySelector("#view .line .t1"),"ສະບາຍດີສະບາຍດີ")+" | abc "+tw(document.querySelector("#band p.bintro")||document.querySelector("#band p"),"abcdefghij")
  +"\nfonts "+[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family.replace(/"/g,"")).filter((x,i,a)=>a.indexOf(x)===i).join(",")+(ZTF?" | 글꼴 끔":"")+(document.getElementById("zttsa")?" | 시험1":"")+" | hy "+getComputedStyle(document.querySelector("#band p.bintro")||R).webkitHyphens;box.appendChild(row)};
 const tw=(e,t)=>{if(!e)return "-";const s=document.createElement("span");s.textContent=t;s.style.whiteSpace="nowrap";e.appendChild(s);const w=s.getBoundingClientRect().width;s.remove();return w.toFixed(0)+"/"+pr(e)};
 let ZTF=false;
 const row=document.createElement("div");row.style.cssText="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px";
 [["A-",0.9],["A",1],["A+",1.15],["A++",1.3]].forEach(([n,f])=>{const k=document.createElement("button");k.textContent=n;k.style.cssText="font:14px monospace;padding:4px 10px";k.onclick=e=>{e.stopPropagation();try{PREF.fz=f;store.set(LK+"pref",PREF);applyPrefs()}catch(err){box.dataset.err=err.message}setTimeout(draw,300)};row.appendChild(k)});
 {const g=document.createElement("button");g.textContent="글꼴 끄기";g.style.cssText="font:14px monospace;padding:4px 10px";g.onclick=e=>{e.stopPropagation();ZTF=!ZTF;let st=document.getElementById("ztfont");if(ZTF&&!st){st=document.createElement("style");st.id="ztfont";st.textContent="#view,#view *,#band,#band *{font-family:'Lao Local',-apple-system,system-ui,sans-serif!important}";document.head.appendChild(st)}else if(!ZTF&&st)st.remove();g.textContent=ZTF?"글꼴 켜기":"글꼴 끄기";setTimeout(draw,300)};row.appendChild(g)}
 {let T=false;const b=document.createElement("button");b.textContent="시험1 tsa";b.style.cssText="font:14px monospace;padding:4px 10px";b.onclick=e=>{e.stopPropagation();T=!T;let st=document.getElementById("zttsa");if(T&&!st){st=document.createElement("style");st.id="zttsa";st.textContent="html,html *{-webkit-text-size-adjust:none!important;text-size-adjust:none!important}";document.head.appendChild(st)}else if(!T&&st)st.remove();b.textContent=T?"시험1 끄기":"시험1 tsa";setTimeout(draw,300)};row.appendChild(b)}
{let F=0;const b=document.createElement("button");b.textContent="시험2 글자";b.style.cssText="font:14px monospace;padding:4px 10px";b.onclick=e=>{e.stopPropagation();const els=[...document.querySelectorAll("#view *,#band *")];if(!F){F=parseFloat(PREF.fz)||1;["view","band"].forEach(id=>{const v=document.getElementById(id);if(v)v.style.zoom="1"});const fs=els.map(x=>parseFloat(getComputedStyle(x).fontSize));els.forEach((x,i)=>{x.dataset.ztfs=x.style.fontSize||"-";x.style.fontSize=(fs[i]*F)+"px"});b.textContent="시험2 끄기"}else{els.forEach(x=>{if(x.dataset.ztfs){x.style.fontSize=x.dataset.ztfs==="-"?"":x.dataset.ztfs;delete x.dataset.ztfs}});F=0;applyPrefs();b.textContent="시험2 글자"}setTimeout(draw,300)};row.appendChild(b)}
 const x=document.createElement("button");x.textContent="닫기";x.style.cssText="font:14px monospace;padding:4px 10px";x.onclick=e=>{e.stopPropagation();box.remove();try{sessionStorage.removeItem("sw-zt")}catch(_){}};row.appendChild(x);
 const wrap=document.createElement("div");wrap.appendChild(box);document.body.appendChild(box);
 const holder=document.createElement("div");box.after(holder);
 setInterval(()=>{const r=row.parentNode;draw();box.appendChild(row)},1500);draw();box.appendChild(row)})();

/* v1.181.0 RYU 2026-12-15 ("구글, 코파일럿 등 무료 AI에 질문해서 답을 얻도록", chose A + C): AI에게 묻기.
   A = third card on the 찾기 · 번역 page (after 번역). C = "AI에게 묻기" on every word card head → a sheet with that word as context.
   Answer from /api/ask (Cloudflare Workers AI, free about 200 questions a day for everyone, so 20 a day per device here).
   Lines "» <sentence> | <뜻>" in the answer become sentence rows with 한글 독음 + 🔊 (app clips first) and a link to the app bundle that has it.
   "다른 AI로 더 묻기" opens Google AI 모드 / ChatGPT / Copilot in a new tab with the question. No internet = "인터넷 연결이 필요해요", box off. */
(function(){const X=window.SW_AIX;if(!X)return;const R=document.documentElement,API=location.protocol==="https:"||window.XL_API?"/api/ask":"";
 const CAP=20,CK=LK+"aiq",code=LANG.code;let nm=LANG.short||LANG.name||"현지어";try{const g=window.SWL&&SWL.get(code);if(g&&g.ko)nm=g.ko}catch(e){}
 const HT={lo:"ຖາມ AI",th:"ถาม AI",km:"សួរ AI",en:"Ask AI",es:"Pregunta a la IA",sw:"Uliza AI",rw:"Baza AI",id:"Tanya AI",vi:"Hỏi AI",bn:"AI-কে জিজ্ঞাসা",ne:"AI लाई सोध्नुहोस्",mn:"AI-аас асуух",el:"Ρώτα την ΤΝ",zh:"问 AI",ja:"AIに聞く"};
 const I={spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  go:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  ai:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/><path d="M3 3l18 18"/></svg>'};
 const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
 const used=()=>{try{const o=JSON.parse(localStorage.getItem(CK)||"null");return o&&o.d===today()?o.n:0}catch(e){return 0}};
 const use=()=>{try{localStorage.setItem(CK,JSON.stringify({d:today(),n:used()+1}))}catch(e){}};
 const left=()=>Math.max(0,CAP-used());
 const online=()=>navigator.onLine!==false;
 /* one state per box: page box (A) and sheet box (C, per word) */
 const ST={page:{q:"",a:null,err:"",busy:false}};
 const chipsA=[["식당에서 직원 부르기",`${nm}로 식당에서 직원을 부를 때 뭐라고 해요?`],["더 공손하게",`${nm}로 처음 만난 어른께 공손하게 인사하려면 어떻게 말해요?`],["현지 예절",`${nm}를 쓰는 나라에서 여행자가 조심해야 할 예절은 뭐예요?`],["발음 요령",`한국 사람이 ${nm} 발음에서 자주 틀리는 점은 뭐예요?`]];
 const chipsC=w=>[["언제 써요?",`${w}는 언제 써요? 예문도 알려 주세요.`],["더 공손하게",`${w}를 더 공손하게 말하려면 어떻게 해요?`],["비슷한 말",`${w}와 비슷한 말, 반대말을 알려 주세요.`],["몸짓·예절",`${w}를 말할 때 함께 하는 몸짓이나 예절이 있어요?`]];
 const fold=s=>String(s||"").toLowerCase().replace(/[\s.,!?¿¡;:…"“”'’()\[\]—–-]/g,"");
 const dice=(a,b)=>{a=fold(a);b=fold(b);if(!a||!b)return 0;if(a===b)return 1;const g=s=>{const m=new Map();for(let i=0;i<s.length-1;i++){const k=s.slice(i,i+2);m.set(k,(m.get(k)||0)+1)}return m};const A=g(a),B=g(b);let n=0;A.forEach((v,k)=>{n+=Math.min(v,B.get(k)||0)});return 2*n/Math.max(1,a.length+b.length-2)};
 const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,(m,x)=>`<b class="ail" lang="${code}">${x}</b>`).replace(/\*/g,"");
 function rows(a){const out=[];let par=[];const flush=()=>{if(par.length){out.push(`<p>${par.map(inl).join(" ")}</p>`);par=[]}};
  String(a).replace(/\r/g,"").split("\n").forEach(l=>{const t=l.trim();if(!t){flush();return}
   const m=t.match(/^(?:»|>>|›)\s*(.+?)\s*(?:\||｜)\s*(.+)$/);if(!m){par.push(t.replace(/^[-*•]\s+/,"").replace(/^#+\s*/,""));return}
   flush();const s=m[1].replace(/\*\*/g,"").trim(),ko=m[2].replace(/\*\*/g,"").trim();let app=null;try{const f=X.find(s,code)[0];if(f&&dice(f.t,s)>=.72)app=f}catch(e){}
   const rd=app?app.rd:(()=>{try{return X.read(s,code)}catch(e){return ""}})();
   const spk=app?X.spk(app.t,app.rd,"문장 듣기"):`<button type="button" class="aispk" data-t="${esc(s)}" aria-label="문장 듣기">${I.spk}</button>`;
   out.push(`<div class="aisay">${spk}<span class="aitx"><span class="t1" lang="${code}">${esc(app?app.t:s)}</span>${rd?`<span class="t2"><span class="rz">${gmk(esc(rd))}</span></span>`:""}<span class="ko">${esc(app?app.ko:ko)}</span>${app?`<button type="button" class="aiapp" data-goto="${esc(app.id)}"><span class="pill">${esc(app.id)}</span>앱에 있는 문장 · 이 묶음으로 ›</button>`:""}</span></div>`)});
  flush();return out.join("")}
 const ext=q=>{const t=q.includes(nm)?q:`(${nm}) ${q}`,e=encodeURIComponent(t);return `<div class="aimore"><small>다른 AI로 더 묻기 ↗</small><a href="https://www.google.com/search?udm=50&q=${e}" target="_blank" rel="noopener"><i class="gg">G</i>구글 AI 모드</a><a href="https://chatgpt.com/?q=${e}" target="_blank" rel="noopener"><i class="cg">◎</i>ChatGPT</a><a href="https://copilot.microsoft.com/?q=${e}" target="_blank" rel="noopener" data-cp="${esc(t)}"><i class="cp">✦</i>Copilot</a></div>`};
 function body(s,ctx){const off=!online(),n=left();const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let h="";if(off)h+=`<div class="aioff" role="status"><span class="ic">${I.off}</span><span><b>인터넷 연결이 필요해요</b><span>AI 질문은 인터넷이 연결되어야 쓸 수 있어요. 와이파이나 데이터를 켜면 바로 물어볼 수 있어요.${ctx?"":" 그동안 위의 찾기로 배운 단어와 문장을 찾아보세요."}</span></span></div>`;
  else if(!API)h+=`<div class="aioff" role="status"><span class="ic">${I.off}</span><span><b>이 주소에서는 AI 질문을 쓸 수 없어요</b><span>앱 주소(speakworld.pages.dev)로 열면 쓸 수 있어요.</span></span></div>`;
  h+=`<div class="aiq${off||!API?" dis":""}"><textarea class="aiin" rows="2" maxlength="300" ${off||!API?"disabled":""} placeholder="${off?"인터넷이 연결되면 물어볼 수 있어요":"한국어로 물어보세요"}" aria-label="AI에게 물을 말">${esc(s.q)}</textarea>
   <div class="aiqf"><span class="aicnt">${off||!API?"":n?`오늘 ${n}번 더 물을 수 있어요`:"오늘 질문을 다 썼어요"}</span>${SR&&!ctx?`<button type="button" class="aibtn mic" aria-label="말하기" ${off||!API?"disabled":""}>${I.mic}<span>말하기</span></button>`:""}<button type="button" class="aibtn aigo" ${off||!API||!n||s.busy?"disabled":""}>${I.go}<span>${s.busy?"묻는 중…":"묻기"}</span></button></div></div>
   <div class="aichips"><small>${ctx?"빠른 질문":"이렇게 물어보세요"}</small>${(ctx?chipsC(ctx.w):chipsA).map(c=>`<button type="button" class="aichip" data-q="${esc(c[1])}" ${off||!API?"disabled":""}>${esc(c[0])}</button>`).join("")}</div>`;
  if(s.busy)h+=`<div class="aians aiwait"><div class="aiwho"><img src="img/ele/think.webp" alt="">말랑이 AI <small>· 생각하는 중…</small></div><div class="aidots"><i></i><i></i><i></i></div></div>`;
  else if(s.err)h+=`<div class="aians aierr"><p>${s.err==="full"?"오늘은 모두가 쓸 수 있는 무료 AI 질문이 다 찼어요. 오전 9시가 지나면 다시 물어볼 수 있어요. 아래 다른 AI로 물어보세요.":s.err==="cap"?"이 기기에서 오늘 물을 수 있는 20번을 다 썼어요. 내일 다시 물어 주세요. 아래 다른 AI로 물어볼 수도 있어요.":s.err==="off"?"인터넷 연결이 끊겨서 답을 받지 못했어요. 연결되면 다시 눌러 주세요.":s.err==="nokey"?"AI 서버가 아직 연결되지 않았어요. 아래 다른 AI로 물어봐 주세요.":"답을 받지 못했어요. 잠시 뒤 다시 물어 주세요."}</p>${s.why&&s.err!=="cap"&&s.err!=="off"?`<p class="aiwhy">${esc(s.why)}</p>`:""}</div>${s.lq?ext(s.lq):""}`;
  else if(s.a)h+=`<div class="aians"><div class="aiwho"><img src="img/ele/think.webp" alt="">말랑이 AI <small>· ${esc(s.lq)}</small></div>${rows(s.a)}<p class="ainote">AI 답은 틀릴 수 있어요. 병원·안전처럼 중요한 일은 앱 문장을 쓰거나 현지 분께 한 번 더 확인하세요.</p></div>${ext(s.lq)}`;
  return h}
 function draw(el){const s=el.__ai,b=el.querySelector(".aibody");if(!b||!s)return;const f=document.activeElement,keep=f&&f.classList&&f.classList.contains("aiin")&&el.contains(f),pos=keep?f.selectionStart:0;
  b.innerHTML=body(s,el.__ctx);if(keep){const t=b.querySelector(".aiin");if(t){t.focus({preventScroll:true});try{t.setSelectionRange(pos,pos)}catch(e){}}}}
 function ask(el){const s=el.__ai,q=(s.q||"").trim();if(!q||s.busy)return;if(!online()){draw(el);return}if(!left()){s.err="cap";s.lq=q;draw(el);return}
  s.busy=true;s.err="";s.why="";s.a=null;s.lq=q;draw(el);const ctx=el.__ctx;
  fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({q,lang:code,name:nm,ctx:ctx?{w:ctx.w,rd:ctx.rd,m:ctx.m}:undefined})})
   .then(r=>r.json().then(j=>({r,j})).catch(()=>({r,j:{}}))).then(({r,j})=>{s.busy=false;if(j.a){s.a=j.a;if(j.via!=="cache")use()}else{s.err=r.status===429||j.err==="full"?"full":j.err==="nokey"?"nokey":"fail";s.why=(j.why||j.err||("HTTP "+r.status)).toString().slice(0,200)}draw(el);
    try{ST.log("ai",code,q.length,j.via||j.err||"")}catch(e){}})
   .catch(()=>{s.busy=false;s.err=online()?"fail":"off";draw(el)})}
 function say(t){try{if(X.say(t,code))return}catch(e){}
  const dev=()=>{try{const S=window.speechSynthesis;S.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=LANG.tts||code;S.speak(u)}catch(e){}};
  if(location.protocol!=="https:"&&!window.XL_API){dev();return}try{const a=new Audio("/api/tts?l="+encodeURIComponent(code)+"&t="+encodeURIComponent(t));a.setAttribute("playsinline","");let done=0;const fb=()=>{if(!done){done=1;dev()}};a.onerror=fb;const p=a.play();if(p&&p.catch)p.catch(fb)}catch(e){dev()}}
 let REC=null;function mic(el,btn){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;if(REC){try{REC.stop()}catch(e){}return}
  const r=new SR();REC=r;r.lang="ko-KR";r.interimResults=true;r.maxAlternatives=1;btn.classList.add("on");const t=el.querySelector(".aiin"),base=t.value?t.value.trim()+" ":"";
  r.onresult=e=>{let x="";for(const k of e.results)x+=k[0].transcript;t.value=base+x;el.__ai.q=t.value};const end=()=>{REC=null;btn.classList.remove("on")};r.onend=end;r.onerror=end;const w=setTimeout(()=>{try{r.stop()}catch(e){}},12000);r.addEventListener("end",()=>clearTimeout(w));try{r.start()}catch(e){end()}}
 function wire(el){el.addEventListener("input",e=>{if(e.target.classList.contains("aiin"))el.__ai.q=e.target.value});
  el.addEventListener("keydown",e=>{if(e.target.classList.contains("aiin")&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(el)}e.stopPropagation()});
  el.addEventListener("click",e=>{const t=e.target.closest("button,a");if(!t||!el.contains(t))return;
   if(t.classList.contains("aigo")){ask(el);return}
   if(t.classList.contains("aichip")){el.__ai.q=t.dataset.q;const i=el.querySelector(".aiin");if(i)i.value=t.dataset.q;ask(el);return}
   if(t.classList.contains("mic")){mic(el,t);return}
   if(t.classList.contains("aispk")){t.classList.add("on");setTimeout(()=>t.classList.remove("on"),900);say(t.dataset.t);return}
   if(t.dataset.cp){try{navigator.clipboard.writeText(t.dataset.cp)}catch(x){}}
   if(t.classList.contains("aiapp")&&el.closest(".aish"))closeSheet()})}
 const head=()=>{const lt=HT[code]||"";return `<div class="sxh">${lt?`<span class="mgl" lang="${code}">${lt}</span>`:""}<span class="mgk">AI에게 묻기</span>${lt?`<span class="mgw" aria-hidden="true">${lt}</span>`:""}<span class="aib">무료</span></div>`};
 /* A: the card on the 찾기 · 번역 page */
 function wrapA(){const x=document.querySelector("#view .xl");if(!x||x.querySelector(".aic"))return;const c=document.createElement("div");c.className="sxc aic";c.__ai=ST.page;
  c.innerHTML=head()+`<div class="sxb"><p class="sxp">앱에 없는 궁금한 점은 한국어로 AI에게 물어보세요. 표현, 문법, 현지 문화 무엇이든 돼요.</p><div class="aibody"></div></div>`;x.appendChild(c);wire(c);draw(c)}
 try{new MutationObserver(wrapA).observe(document.getElementById("view"),{childList:true,subtree:true})}catch(e){}wrapA();
 /* C: "AI에게 묻기" on each word card head → sheet */
 function addC(){document.querySelectorAll("#view article.entry>.entry-head").forEach(h=>{if(h.querySelector(".aiask"))return;const sp=h.querySelector(".speak.all");if(!sp)return;
  const b=document.createElement("button");b.type="button";b.className="aiask";b.setAttribute("aria-label","이 단어 AI에게 묻기");b.innerHTML=I.ai+'<span class="l">AI에게 묻기</span><span class="s">AI</span>';h.appendChild(b);place(h);[400,1200].forEach(t=>setTimeout(()=>place(h),t));
  try{RO.observe(h)}catch(e){}})}
 /* PC/pad: beside 단어 반복 on its row, unless that covers the word; else (and on phones) under 단어 반복, the head growing if there is no room */
 const ov=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 const tr=e=>{try{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()}catch(x){return e.getBoundingClientRect()}};
 /* v1.181.8 (RYU "위 2개와 아래 2개 버튼을 같은 모양, 벽에 붙은 알약, 같은 크기로"): on phone the 4 right-wall buttons (다른 묶음 ≡, 💡 tips, 단어 반복, AI) get one rendered size. Parents carry different CSS zoom (.bintro 1.036, .dlg-list 1.05, A+ text size), so the css size = target / that element's zoom. */
 const WW=56,WH=32;function wall1(e){if(!e||!e.isConnected)return;if(e.__aiW){["width","min-width","max-width","height","min-height"].forEach(k=>e.style.removeProperty(k));e.__aiW=0}if(innerWidth>600)return;e.__aiW=1;const w=parseFloat(getComputedStyle(e).width),f=(e.getBoundingClientRect().width/w)||1;if(!w)return;
  e.style.setProperty("width",(WW/f)+"px","important");e.style.setProperty("min-width",(WW/f)+"px","important");e.style.setProperty("max-width",(WW/f)+"px","important");e.style.setProperty("height",(WH/f)+"px","important");e.style.setProperty("min-height",(WH/f)+"px","important")}
 function wallTop(){document.querySelectorAll("#band .brow.bh .bh-pick,#band .bintro>.tiptog.tipfl>i").forEach(wall1)}
 let WT=0;const wallSoon=()=>{cancelAnimationFrame(WT);WT=requestAnimationFrame(wallTop)};try{new MutationObserver(wallSoon).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}catch(e){}addEventListener("resize",wallSoon);wallSoon();
 /* v1.182.3 (RYU iPad "글자 크기를 다른묶음에 맞춰줘"): the lesson band sits under a smaller zoom on a sideways pad (.92), so 단어 반복 / AI letters and icons
    are set to 다른 묶음's on-screen size (only when they differ by more than 2%) */
 const zc=e=>{let z=1;for(let x=e;x;x=x.parentElement)z*=parseFloat(getComputedStyle(x).zoom)||1;return z};
 function padText(h){const sp=h.querySelector(".speak.all"),l=sp&&sp.querySelector("span"),i=sp&&sp.querySelector("svg");if(!l)return;[l,i].forEach(e=>{if(e&&e.__aiF){e.style.removeProperty("font-size");e.style.removeProperty("width");e.style.removeProperty("height");e.__aiF=0}});
  if(innerWidth<=600)return;const pk=document.querySelector("#band .bh-pick");if(!pk)return;const pt=[...pk.querySelectorAll("span")].find(e=>!e.children.length&&e.textContent.trim().length>1&&e.offsetWidth),ps=pk.querySelector("svg");if(!pt)return;
  const T=parseFloat(getComputedStyle(pt).fontSize)*zc(pt),zl=zc(l),cur=parseFloat(getComputedStyle(l).fontSize)*zl;if(Math.abs(cur/T-1)<.02)return;
  l.style.setProperty("font-size",(T/zl)+"px","important");l.__aiF=1;if(i&&ps){const w=ps.getBoundingClientRect().width/zc(i);i.style.setProperty("width",w+"px","important");i.style.setProperty("height",w+"px","important");i.__aiF=1}}
 function place(h){padText(h);place0(h);paint(h)}function place0(h){const a=h.querySelector(".aiask"),sp=h.querySelector(".speak.all");if(!a||!sp||!h.isConnected)return;wall1(sp);wall1(a);h.style.removeProperty("padding-bottom");if(sp.__aiM){sp.style.removeProperty("translate");sp.__aiM=0}/* v1.182.0 (RYU "PC와 태블릿에서 우측 버튼을 상단으로 보냈니?"): only undo the phone pair offset; PC/pad margin-top belongs to alignRep (letter-top line-up) */a.classList.remove("below");a.style.cssText="";
  const hr=h.getBoundingClientRect(),s=sp.getBoundingClientRect();if(!hr.width||!s.width)return;const z=hr.height/(h.offsetHeight||hr.height)||1;/* #view may be zoomed (text size): screen px → css px */
  if(innerWidth>600){const ic=sp.querySelector("svg"),c=ic?ic.getBoundingClientRect():s,cy=(c.top+c.bottom)/2,ah=s.height/z;a.style.top=((cy-hr.top)/z-ah/2)+"px";a.style.height=ah+"px";a.style.right=((hr.right-s.left)/z+8)+"px";try{const l=sp.querySelector("span");if(l)a.style.fontSize=getComputedStyle(l).fontSize;const i1=sp.querySelector("svg"),i2=a.querySelector("svg");if(i1&&i2){const w=getComputedStyle(i1).width;i2.style.width=w;i2.style.height=w}}catch(e){}/* v1.182.0 RYU: same letters and icon as 다른 묶음 / 단어 반복 */const r=a.getBoundingClientRect();
   if(![...h.querySelectorAll(".w,.ehs>*")].some(e=>ov(r,tr(e))))return;a.style.cssText=""}
  a.classList.add("below");a.style.top=((s.bottom-hr.top)/z+6)+"px";if(innerWidth>600){/* v1.182.3 (RYU "두줄로 내려오는 경우에는 AI글자를 조금 줄여서 단추의 폭과 높이는 맞추어야"): under 단어 반복 = same width and height, letters shrink to fit */
    a.style.width=(s.width/z)+"px";a.style.height=(s.height/z)+"px";a.style.justifyContent="center";a.style.padding="0 6px 0 8px";a.style.gap="4px";try{const l=sp.querySelector("span");if(l)a.style.fontSize=getComputedStyle(l).fontSize;const i1=sp.querySelector("svg"),i2=a.querySelector("svg");if(i1&&i2){const w=getComputedStyle(i1).width;i2.style.width=w;i2.style.height=w}}catch(e){}
    let f=parseFloat(getComputedStyle(a).fontSize)||14;for(let k=0;k<16&&a.scrollWidth>a.clientWidth&&f>9;k++){f-=.5;a.style.fontSize=f+"px"}}
   if(innerWidth<=600){/* v1.181.7 (RYU "두 버튼 세로 가운데 정렬"): 단어 반복 + AI as one pair centred in the head */
    const bh=s.height/z,H=hr.height/z,g=6,top=Math.max(8,(H-(2*bh+g))/2);a.style.width=(s.width/z)+"px";a.style.height=bh+"px";
    sp.__aiM=1;sp.style.setProperty("translate","0 "+(top-(s.top-hr.top)/z)+"px","important");/* translate, not margin-top: alignRep() clears margin-top whenever it runs */
    const s2=sp.getBoundingClientRect();a.style.top=((s2.bottom-hr.top)/z+g)+"px"}const r=a.getBoundingClientRect(),need=(r.bottom-hr.bottom)/z+6;if(need>0){const pb=parseFloat(getComputedStyle(h).paddingBottom)||0;h.style.setProperty("padding-bottom",(pb+need)+"px","important")}}
 const RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>{const h=e.target;clearTimeout(h.__aiT);h.__aiT=setTimeout(()=>place(h),60)})):{observe(){}};
 /* v1.182.2 (RYU "AI 버튼의 초기 배경 색을 단어 반복 버튼과 같은 색으로"): rest look copied from 단어 반복; again when the theme changes */
 function paint(h){const a=h.querySelector(".aiask"),sp=h.querySelector(".speak.all");if(!a||!sp||sp.classList.contains("act"))return;const c=getComputedStyle(sp);a.style.setProperty("--aibg",c.backgroundColor);a.style.setProperty("--aibi",c.backgroundImage);a.style.setProperty("--aibd",c.borderTopColor)}
 const paintAll=()=>document.querySelectorAll("#view .entry>.entry-head").forEach(paint);try{new MutationObserver(()=>setTimeout(paintAll,80)).observe(R,{attributes:true,attributeFilter:["data-theme","class"]})}catch(e){}
 try{new MutationObserver(()=>{if(!R.classList.contains("xlon"))addC()}).observe(document.getElementById("view"),{childList:true,subtree:true})}catch(e){}addC();
 let SH=null;function closeSheet(){if(!SH)return;SH.remove();SH=null;R.classList.remove("aishon")}
 function openSheet(h){closeSheet();const w=h.dataset.w||((h.querySelector(".w")||{}).textContent||"").trim(),rd=((h.querySelector(".ehs .r")||{}).textContent||"").trim(),m=((h.querySelector(".ehs .m")||{}).textContent||"").trim();
  const k="w:"+w;if(!ST[k])ST[k]={q:"",a:null,err:"",busy:false};
  const d=document.createElement("div");d.className="aish";d.innerHTML=`<div class="aishade"></div><div class="aisheet aic" role="dialog" aria-label="이 단어 AI에게 묻기"><div class="aisht">${I.ai}<span>이 단어 AI에게 묻기</span><button type="button" class="aix" aria-label="닫기">✕</button></div><div class="aictx"><b lang="${code}">${esc(w)}</b>${esc([rd,m].filter(Boolean).join(" · "))}</div><div class="aibody"></div></div>`;
  document.body.appendChild(d);SH=d;R.classList.add("aishon");const c=d.querySelector(".aisheet");c.__ai=ST[k];c.__ctx={w,rd,m};wire(c);draw(c);
  d.querySelector(".aishade").onclick=closeSheet;d.querySelector(".aix").onclick=closeSheet;if(matchMedia("(hover:hover) and (pointer:fine)").matches)setTimeout(()=>{const t=c.querySelector(".aiin");if(t)t.focus({preventScroll:true})},60)}
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".aiask");if(!b)return;e.preventDefault();e.stopImmediatePropagation();openSheet(b.closest(".entry-head"))},true);
 document.addEventListener("keydown",e=>{if(SH&&e.key==="Escape"){e.stopImmediatePropagation();closeSheet()}},true);
 /* the 🔊 inside the sheet / card uses the app's own play handler (.speak) — keep the lesson from scrolling to it */
 const redraw=()=>{document.querySelectorAll(".aic").forEach(c=>{if(c.__ai)draw(c)})};addEventListener("online",redraw);addEventListener("offline",redraw)})();
/* ---------- v1.213.0 녹음하고 비교하기 (RYU 2026-12-18, = JeyCampus v1.184.0–v1.184.2; recorder texts Korean, RYU "여기도 녹음기는 한국말로 그대로").
   Under the 🔊 of every example / dialogue sentence: 🎙 → record → model clip vs my voice (wave bars, rough score speed/rhythm/intonation, 번갈아 듣기, 다시 녹음, ✕).
   The recording stays in memory (MediaRecorder); since v1.233.0 the word check sends the voice to the browser maker (asked first). Model = the line's own clip (keyOf(sayItem(line)) → blobUrl). */
(() => {
/* RYU 2026-12-18 "한국어를 공부하는 거니까, 녹음기에 한국어만 표시": every word of the recorder is Korean, whatever the explanation language */
const KO = {"Record my voice": "내 목소리 녹음", "Stop recording": "녹음 멈추기", "Allow the microphone…": "마이크를 허용해 주세요…", "The microphone is not allowed.": "마이크가 허용되지 않았어요.",
  "Allow the microphone for this site, then press 🎙 again.": "이 사이트에 마이크를 허용한 뒤 🎙을 다시 눌러 주세요.", "Recording": "녹음 중", "When you finish, press 🎙 again (it stops by itself after {n} s)": "다 말하면 🎙을 다시 눌러요 ({n}초 뒤 저절로 끝나요)",
  "Only on this device, never uploaded": "폰에만 잠깐 남고 서버로 가지 않아요", "Nothing was recorded. Try again.": "녹음된 소리가 없어요. 다시 해 보세요.", "Close": "닫기", "Play the model": "원음 듣기", "Play my voice": "내 목소리 듣기", "s": "초",
  "Model, then me": "번갈아 듣기", "Record again": "다시 녹음", "About {n} points": "약 {n}점", "speed": "속도", "rhythm": "리듬", "intonation": "억양",
  "Raise your voice at the end, like the model.": "원음처럼 끝을 올려 보세요.", "A little slow. Try a bit faster.": "조금 느려요. 조금 더 빠르게 말해 보세요.", "A little fast. Slow down a bit.": "조금 빨라요. 조금 천천히 말해 보세요.",
  "Copy where the model pauses and stresses.": "원음이 쉬고 힘주는 곳을 따라 해 보세요.", "Follow the model's rise and fall.": "원음의 높낮이를 따라 해 보세요.", "Very close to the model!": "원음과 아주 비슷해요!", "You pause too long. Pause briefly, like the model.": "쉬는 시간이 길어요. 원음처럼 잠깐만 쉬어 보세요.", "Pause briefly where the model pauses.": "원음이 쉬는 곳에서 잠깐 쉬어 보세요.", "pause": "쉼", "Good. Listen once more and try again.": "좋아요. 한 번 더 듣고 다시 해 보세요."};
const H = document.documentElement;
const U = (s, o) => { let v = KO[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const OK = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
const SEL = "#view :is(.entry,.dlg)>.line.cl";
const $ = id => document.getElementById(id);
const SP = ln => ln.querySelector(":scope>.speak[data-say]:not(.all)");
let MA = null, TK = 0;   // MA = <audio> for the model clip, TK = play token
let REC = null, BOX = null, ME = null;   // REC = recording now; BOX = {line, url, dur, peaks, mp}; ME = <audio> for my voice
const bars = (pk, n) => { const out = []; for (let i = 0; i < n; i++){ const v = pk ? pk[Math.floor(i * pk.length / n)] || 0 : 0; out.push(`<i style="height:${Math.max(8, Math.round(v * 100))}%"></i>`); } return `<span class="rwv">${out.join("")}</span>`; };
/* loudness per slice (0–1) of an audio file, for the wave bars */
/* RYU 2026-12-18 "녹음을 1,2초 늦게 시작하면 앞쪽을 잘라 시작 포인트를 맞추기": cut = trim the silence before and after the voice
   (10 ms frames, voice = 3 frames in a row above 10% of the loudest), keep .12 s before / .25 s after; my voice is then replayed from the trimmed copy (WAV) */
/* RYU 2026-12-22 "클릭음을 잘라내고 실제 음부터 나와서 원음과 비교되도록": the click that starts / stops the recording was taken for the voice, so the silence next to it stayed.
   Loudness = the loudest level held for 80 ms. Sounds less than .15 s apart make one group; the main group = the one with the most sound. From the outside in, a group before / after the main one is cut when it is
   a short tick (no sound of .1 s), or up to .5 s long, .3 s or more away from the next group, and either at the very edge of the recording (the click and the noise of the opening microphone) or much weaker than the voice.
   Noise at the very start goes first and the rest is measured again, so a noise louder than the voice does not set the level. */
/* RYU 2026-12-22 "맨 앞쪽이 클릭인데 이런 패턴은 잘라주면 안되니?": the click and the soft noise after it (~.4 s at a tenth of the voice) ran into the first word without a gap, so it counted as part of the voice.
   Speech has vowels, a click / rustle has none: voiced() = the frames where the vocal cords sound (a pitch of 75–400 Hz repeats). What comes more than .2 s before the first vowel goes, back to the last quiet moment;
   the same after the last vowel (.35 s, room for a final s / ch / breath). Whispering (no vowel found) is left as it was. */
function voiced(d, sr, r, mx, i0, i1){ const f = Math.max(1, Math.round(sr / 8000)), q = sr / f, hop = sr * .01, n = Math.round(q * .03), l0 = Math.floor(q / 400), l1 = Math.ceil(q / 75), V = [];
  const at = i => { let s = 0; for (let k = 0; k < f; k++) s += d[i * f + k] || 0; return s / f; };
  return i => { if (V[i] != null) return V[i]; if (r[i] < mx * .1) return V[i] = false; const o = Math.round(i * hop / f), x = new Float32Array(n + l1 + 1); let av = 0; for (let j = 0; j < x.length; j++){ x[j] = at(o + j); av += x[j]; } av /= x.length; for (let j = 0; j < x.length; j++) x[j] -= av;
    let best = 0; for (let l = l0; l <= l1; l++){ let c = 0, a = 1e-9, b = 1e-9; for (let j = 0; j < n; j++){ c += x[j] * x[j + l]; a += x[j] * x[j]; b += x[j + l] * x[j + l]; } best = Math.max(best, c / Math.sqrt(a * b)); } return V[i] = best > .6; }; }
function vowels(d, sr, r, mx, a, b){ const v = voiced(d, sr, r, mx), run = (i, st) => { let k = 0; while (k < 5 && i + k * st >= a && i + k * st <= b && v(i + k * st)) k++; return k >= 5; }; let s = -1, e = -1;
  for (let i = a; i <= b; i++) if (run(i, 1)){ s = i; break; } if (s < 0) return null; for (let i = b; i >= s; i--) if (run(i, -1)){ e = i; break; } return [s, e]; }
function edges(d, sr, at = 0){ const h = Math.max(1, Math.round(sr * .01)), r = [];
  for (let i = 0; i + h <= d.length; i += h){ let e = 0; for (let j = i; j < i + h; j += 2) e += d[j] * d[j]; r.push(Math.sqrt(e / (h / 2))); }
  const held = (a, b) => { let m = 0; for (let i = a; i + 8 <= b; i++) m = Math.max(m, Math.min(...r.slice(i, i + 8))); return m; }, mx = held(0, r.length); if (!mx) return [0, d.length];
  const th = mx * .12, G = []; let run = null;   // G = groups {a, b, n: sound frames, l: longest sound}
  for (let i = 0; i < r.length; i++) if (r[i] > th){ const g = G[G.length - 1]; if (g && i - g.b < 15){ run = i - g.b <= 4 ? run + i - g.b : 1; g.b = i; g.n++; g.l = Math.max(g.l, run); } else { run = 1; G.push({a: i, b: i, n: 1, l: 1}); } }
  if (!G.length) return [0, d.length];
  if (!at && G.length > 1 && G[0].a < 12 && G[0].b - G[0].a < 50 && G[1].a - G[0].b >= 30 && G.slice(1).some(g => g.l >= 10)){ const o = (G[0].b + 3) * h, x = edges(d.subarray(o), sr, 1); return [x[0] + o, x[1] + o]; }
  const m = G.reduce((k, g, i) => g.n > G[k].n ? i : k, 0); let a = 0, b = G.length - 1;
  const cut = (g, gap, edge) => g.l < 10 || (g.b - g.a < 50 && gap >= 30 && (edge || held(g.a, g.b + 1) < mx * .4));
  while (a < m && cut(G[a], G[a + 1].a - G[a].b, G[a].a < 12)) a++; while (b > m && cut(G[b], G[b].a - G[b - 1].b, r.length - G[b].b < 12)) b--;
  const vw = vowels(d, sr, r, mx, G[a].a, Math.min(r.length - 1, G[b].b)), low = i => r[i] < th * .8 && r[i + 1] < th * .8 && r[i + 2] < th * .8;
  if (vw){ const [v0, v1] = vw; let s = G[a].a, e = G[b].b; if (v0 - s > 20){ s = v0 - 18; for (let i = v0 - 3; i > s; i--) if (low(i)){ s = i + 3; break; } } if (e - v1 > 35){ e = v1 + 35; for (let i = v1 + 1; i < e; i++) if (low(i)){ e = i; break; } }
    if (s > G[a].a || e < G[b].b) return [Math.max(0, s > G[a].a ? s - 3 : s - 12) * h, Math.min(d.length, (e < G[b].b ? e + 8 : e + 26) * h)]; }
  const s = Math.max(0, G[a].a - 12, a ? G[a - 1].b + 3 : 0), e = Math.min(G[b].b + 26, b < G.length - 1 ? G[b + 1].a - 2 : 1e9);
  return [s * h, Math.min(d.length, e * h)]; }
function wav(d, sr){ const n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++){ const x = Math.max(-1, Math.min(1, d[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7FFF, true); } return new Blob([v], {type: "audio/wav"}); }
async function peaksOf(buf, n, cut){ try { const C = window.AudioContext || window.webkitAudioContext, c = new C(), ab = await new Promise((res, rej) => { const p = c.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
  let d = ab.getChannelData(0); const sr0 = ab.sampleRate; let wv = null;
  if (cut){ const [a, b] = edges(d, sr0); if (b - a > sr0 * .3 && (a > 0 || b < d.length)){ d = d.slice(a, b); wv = wav(d, sr0); } }
  const step = Math.max(1, Math.floor(d.length / n)), pk = []; let mx = 0;
  for (let i = 0; i < n; i++){ let m = 0; for (let j = i * step, e = Math.min(d.length, j + step); j < e; j += 4) m = Math.max(m, Math.abs(d[j])); pk.push(m); mx = Math.max(mx, m); }
  const f = Math.max(1, Math.round(sr0 / 12000)), x = new Float32Array(Math.floor(d.length / f)); for (let i = 0; i < x.length; i++) x[i] = d[i * f];
  try { c.close(); } catch (e) {} return {pk: pk.map(v => mx ? Math.pow(v / mx, .7) : 0), dur: d.length / sr0, x, sr: sr0 / f, wv}; } catch (e) { return null; } }
/* RYU 2026-12-18 "원음과 내 음성의 유사성을 점수로, 대략적으로": no speech recognition, so it compares the SOUND only —
   speed (spoken length), rhythm (loud/soft flow incl. pauses) and intonation (pitch rise and fall, e.g. a question's end). Rough on purpose: stars + ~score + one tip. */
function feat(a){ const sr = a.sr, x = a.x, hop = Math.round(sr * .02), win = hop * 2, rms = [];
  for (let i = 0; i + win <= x.length; i += hop){ let e = 0; for (let j = i; j < i + win; j++) e += x[j] * x[j]; rms.push(Math.sqrt(e / win)); }
  const mx = Math.max(...rms, 1e-9), on = rms.map(v => v > mx * .12); let s0 = on.indexOf(true), s1 = on.lastIndexOf(true); if (s0 < 0) return null;
  const env0 = rms.slice(s0, s1 + 1).map(v => v / mx), f00 = [];
  for (let k = s0; k <= s1; k++){ const i = k * hop, n = Math.round(sr * .04); if (i + n + 200 > x.length || rms[k] < mx * .25){ f00.push(null); continue; }
    let best = 0, bl = 0; for (let l = Math.floor(sr / 400); l <= Math.ceil(sr / 75); l++){ let c = 0, e1 = 0, e2 = 0; for (let j = 0; j < n; j++){ const p = x[i + j], q = x[i + j + l]; c += p * q; e1 += p * p; e2 += q * q; } const r = c / Math.sqrt(e1 * e2 + 1e-12); if (r > best){ best = r; bl = l; } }
    f00.push(best > .55 && bl ? 12 * Math.log2(sr / bl) : null); }
  /* RYU 2026-12-18 "두 문장이나 쉼표에서 쉬는 시간이 길고 짧음이 평가에 영향": a pause inside the sentence (≥ .16 s under 8% of the loudest) is shortened to .06 s
     before speed / rhythm / intonation are compared, so the parts are matched with each other; the pause difference only takes a few points (score() pz) */
  const env = [], f0 = []; let pause = 0, np = 0;
  for (let k = 0; k < env0.length;){ if (env0[k] < .08){ let e = k; while (e < env0.length && env0[e] < .08) e++; if (e - k >= 8 && k > 0 && e < env0.length){ pause += (e - k) * .02; np++; for (let j = k; j < k + 3; j++){ env.push(env0[j]); f0.push(null); } k = e; continue; } }
    env.push(env0[k]); f0.push(f00[k]); k++; }
  return {env, len: env.length * .02, f0, pause, np}; }
const rs = (a, n) => Array.from({length: n}, (_, i) => a[Math.min(a.length - 1, Math.floor(i * a.length / n))]);
function corr(a, b){ const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++){ c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return va && vb ? c / Math.sqrt(va * vb) : 0; }
const fill = a => { const v = a.filter(x => x != null); if (v.length < 4) return null; const med = v.slice().sort((p, q) => p - q)[v.length >> 1]; let last = med; return a.map(x => x == null ? last : (last = x)).map(x => x - med); };
const end = c => { const n = c.length, t = c.slice(Math.floor(n * .7)); return t[t.length - 1] - Math.min(...t); };   // rise at the end (semitones)
/* RYU 2026-12-18 "한국 사람이 말해도 80점을 넘기 어렵다, 사기를 꺾지 않도록, 하지만 발전은 보이게": the model is a machine voice, so a person never matches it exactly.
   Gentler: speed counts only beyond ±11% (band .15 in log2), rhythm / pitch lines are smoothed and may slide a little (best of ±2 steps), the 0–100 maps start lower,
   and the total is lifted by a curve (raw^.8: 50 → 57, 70 → 75) that keeps the order, so getting better still shows. Calibrated on the Lao female vs male clips of the
   same sentence (avg 96, was 82) against different sentences (avg 59, was 38). Pauses: at most −10. */
const sm = a => a.map((v, i) => (a[i - 1] ?? v) * .25 + v * .5 + (a[i + 1] ?? v) * .25);
const bestc = (a, b, sh) => { let m = -1; for (let s = -sh; s <= sh; s++){ const x = [], y = []; for (let i = 0; i < a.length; i++){ const j = i + s; if (j >= 0 && j < b.length){ x.push(a[i]); y.push(b[j]); } } m = Math.max(m, corr(x, y)); } return m; };
function score(M, Me){ const A = feat(M), B = feat(Me); if (!A || !B) return null;
  const ratio = B.len / A.len, sp = Math.max(0, 100 - Math.max(0, Math.abs(Math.log2(ratio)) - .15) * 110);
  const rh = Math.max(0, Math.min(100, (bestc(sm(rs(A.env, 60)), sm(rs(B.env, 60)), 2) - .05) / .6 * 100));
  const ca = fill(A.f0), cb = fill(B.f0); let it = null, tip = "";
  if (ca && cb){ const a = rs(ca, 40), b = rs(cb, 40); it = Math.max(0, Math.min(100, bestc(sm(a), sm(b), 1) / .65 * 100)); if (end(a) > 2.5 && end(b) < 1.2) tip = "Raise your voice at the end, like the model."; }
  const pd = B.pause - A.pause, pz = Math.round(Math.min(10, Math.max(0, Math.abs(pd) - .2) * 15 + (A.np !== B.np ? 3 : 0)));
  if (pz >= 6 && !tip && ratio <= 1.25 && ratio >= .8) tip = pd > 0 ? "You pause too long. Pause briefly, like the model." : "Pause briefly where the model pauses.";
  const raw = it == null ? sp * .45 + rh * .55 : sp * .3 + rh * .4 + it * .3, tot = Math.max(0, Math.round(100 * Math.pow(raw / 100, .8) - pz));
  if (!tip) tip = ratio > 1.25 ? "A little slow. Try a bit faster." : ratio < .8 ? "A little fast. Slow down a bit." : rh < 45 ? "Copy where the model pauses and stresses." : it != null && it < 40 ? "Follow the model's rise and fall." : tot >= 85 ? "Very close to the model!" : "Good. Listen once more and try again.";
  return {tot, stars: Math.max(1, Math.min(5, Math.round(tot / 20))), sp: Math.round(sp), rh: Math.round(rh), it: it == null ? null : Math.round(it), pz, tip}; }
/* v1.233.0 단어 확인 (RYU 2026-12-22 "단어장의 문장에 대해서도 이 방법으로 … SW와 Jey 모두"; = JeyCampus v1.212.0, src/rec.js): the sound comparison alone gives high marks to wrong sentences too,
   so the browser's speech recognition in the language being learned (LANG.tts) listens as well. Total = words 60 % + sound 40 %.
   Not on iPhone / iPad (recognition mutes the recording there); not for Kinyarwanda (no browser recognises it); Android may give the microphone to only one of the two → whichever is missing is left out. */
const code = LANG.code;
const RSR = code === "rw" || /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? null : window.SpeechRecognition || window.webkitSpeechRecognition;
/* number words: the recogniser often writes 7 for the word, so when it wrote digits a number word counts as heard (the value itself is not checked) */
const RNUM = {lo: "ສູນ|ໜຶ່ງ|ນຶ່ງ|ສອງ|ສາມ|ສີ່|ຫ້າ|ຫົກ|ເຈັດ|ແປດ|ເກົ້າ|ສິບ|ເອັດ|ຊາວ|ຮ້ອຍ|ພັນ|ໝື່ນ|ແສນ|ລ້ານ", th: "ศูนย์|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ|เอ็ด|ยี่|ร้อย|พัน|หมื่น|แสน|ล้าน", km: "សូន្យ|មួយ|ពីរ|បី|បួន|ប្រាំ|ដប់|ម្ភៃ|សាមសិប|សែសិប|ហាសិប|ហុកសិប|ចិតសិប|ប៉ែតសិប|កៅសិប|រយ|ពាន់|ម៉ឺន|លាន",
  zh: "[零〇一二三四五六七八九十百千万亿两]", ja: "[零〇一二三四五六七八九十百千万億]", vi: "không|một|mốt|hai|ba|bốn|tư|năm|lăm|sáu|bảy|tám|chín|mười|mươi|trăm|nghìn|ngàn|triệu|rưỡi", id: "nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus|seribu|ribu|juta",
  en: "zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|oclock",
  es: "cero|un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci[a-z]+|veinte|veinti[a-z]+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|ciento|[a-z]*cientos|[a-z]*cientas|mil|millon|millones",
  el: "ενα|ενας|μια|δυο|τρεις|τρια|τεσσερις|τεσσερα|πεντε|εξι|επτα|εφτα|οκτω|οχτω|εννεα|εννια|δεκα|εντεκα|δωδεκα|εικοσι|τριαντα|σαραντα|πενηντα|εξηντα|εβδομηντα|ογδοντα|ενενηντα|εκατο|εκατον|διακοσια|τριακοσια|πεντακοσια|χιλια|χιλιαδες",
  sw: "sifuri|moja|mbili|wawili|mawili|tatu|watatu|matatu|nne|wanne|manne|tano|watano|matano|sita|saba|nane|tisa|kumi|ishirini|thelathini|arobaini|hamsini|sitini|sabini|themanini|tisini|mia|elfu|laki|milioni",
  mn: "тэг|нэг|нэгэн|хоёр|гурав|гурван|дөрөв|дөрвөн|тав|таван|зургаа|зургаан|долоо|долоон|найм|найман|ес|есөн|арав|арван|хорь|хорин|гуч|гучин|дөч|дөчин|тавь|тавин|жар|жаран|дал|далан|ная|наян|ер|ерэн|зуу|зуун|мянга|мянган|сая",
  ne: "शून्य|एक|दुई|तीन|चार|पाँच|पांच|छ|सात|आठ|नौ|दश|दस|एघार|बाह्र|पन्ध्र|बीस|पच्चीस|तीस|चालीस|पचास|साठी|सत्तरी|असी|नब्बे|सय|हजार|लाख", bn: "শূন্য|এক|একটা|একটি|দুই|দু|দুটো|দুটি|তিন|তিনটা|তিনটি|চার|চারটা|পাঁচ|পাঁচটা|ছয়|ছয়টা|সাত|সাতটা|আট|আটটা|নয়|নয়টা|দশ|দশটা|এগারো|বারো|পনেরো|বিশ|কুড়ি|পঁচিশ|ত্রিশ|চল্লিশ|পঞ্চাশ|ষাট|সত্তর|আশি|নব্বই|শ|শো|হাজার|লাখ"};
/* one spelling for what sounds the same; digits stay */
const rpNorm = t => { t = String(t).normalize("NFKC").toLowerCase().replace(/[০-৯०-९๐-๙໐-໙០-៩]/g, d => String("০०๐໐០".split("").map(z => d.charCodeAt(0) - z.charCodeAt(0)).find(n => n >= 0 && n <= 9)));
  if (code === "en") t = t.replace(/[’‘]/g, "'").replace(/\bwon't\b/g, "will not").replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have").replace(/\b(it|that|he|she|what|where|there|how|who)'s\b/g, "$1 is");
  if (code === "es" || code === "el") t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ");
  if (code === "lo") t = t.replace(/ຫນ/g, "ໜ").replace(/ຫມ/g, "ໝ").replace(/[\u0EC8-\u0ECB]/g, "");
  if (code === "zh") t = t.replace(/[她它]/g, "他").replace(/妳/g, "你");
  return t.replace(/[ๆໆៗ]/g, "").replace(/(\d)[.,:](?=\d)/g, "$1").replace(/[^\p{L}\p{M}\d]/gu, ""); };
const RCUT = /^(lo|th|km|zh|ja)$/.test(code);
function rpSplit(t){ t = t.replace(/[(（][^)）]*[)）]/g, " "); let W = [];
  if (RCUT && window.Intl && Intl.Segmenter){ for (const x of new Intl.Segmenter(LANG.seg || code, {granularity: "word"}).segment(t)) if (rpNorm(x.segment) || /[ๆໆៗ]/.test(x.segment)){ if (W.length && /^[\p{M}ๆໆៗะ-ฺๅ็-๎ະ-ຼ່-ໍ]/u.test(x.segment)) W[W.length - 1] += x.segment; else W.push(x.segment); } }
  else W = t.split(/\s+/).filter(w => rpNorm(w)); return W; }
/* which words of the sentence were heard: sentence and heard text side by side letter by letter (edit distance), then counted word by word; a word may miss one letter in seven.
   null = nothing to compare (the text came back in another script: the browser does not know this language) */
function rpWords(text, alts){ const W = rpSplit(text), num = new RegExp("^(?:" + (/^(en|es|zh|ja)$/.test(code) ? RNUM[code] : (RNUM[code] || "0").split("|").map(rpNorm).join("|")) + ")+$"); if (!W.length) return null; let best = null;
  const own0 = LANG.chars && !/a-z/i.test(LANG.chars) ? new RegExp("[" + LANG.chars + "]", "g") : null;
  for (const h of alts){ let hn = rpNorm(h); if (!hn) continue; if (own0 && !/^\d+$/.test(hn) && (hn.match(own0) || []).length < hn.replace(/\d/g, "").length / 2) continue;
    const dig = /\d/.test(hn), own = [], T = []; let last = 0; W.forEach((w, i) => { let x = rpNorm(w); if (dig && code === "bn"){ const s = x.match(/^(.+?)(ট[ািে].*)$/); if (s && num.test(s[1])){ T.push("#"); own.push(i); for (const ch of s[2]){ T.push(ch); own.push(i); } last = 0; return; } }   /* সাতটায় = ৭টায় */
      const isN = /^\d+$/.test(x) || num.test(x); if (/^\d+$/.test(x) && !dig) return; if (isN && dig && !(/^\D+$/.test(x) && hn.includes(x))){ if (!last){ T.push("#"); own.push(i); } last = 1; return; } last = 0; for (const ch of x.replace(/\d+/g, dig ? "#" : "")){ T.push(ch); own.push(i); } });
    const Hd = [...hn.replace(/\d+/g, "#")], n = T.length, m = Hd.length; if (!n) continue; const d = Array.from({length: n + 1}, (_, i) => { const x = new Array(m + 1).fill(0); x[0] = i; return x; });
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (T[i - 1] === Hd[j - 1] ? 0 : 1));
    const err = W.map(() => 0), len = W.map(() => 0); own.forEach(i => len[i]++); let i = n, j = d[n].indexOf(Math.min(...d[n])); const z = j;
    while (i > 0){ if (j && d[i][j] === d[i - 1][j - 1] + (T[i - 1] === Hd[j - 1] ? 0 : 1)){ if (T[i - 1] !== Hd[j - 1]) err[own[i - 1]]++; i--; j--; } else if (d[i][j] === d[i - 1][j] + 1){ err[own[i - 1]]++; i--; } else { if (i < n && own[i - 1] === own[i]) err[own[i - 1]]++; j--; } }
    const ok = err.map((e, k) => e <= Math.floor(len[k] / 7)), pts = ok.reduce((a, o, k) => a + len[k] * (o ? 1 : .5 * Math.max(0, 1 - 2 * err[k] / len[k])), 0), extra = Math.min(.4, (m - z + j) / n * .2), pc = Math.max(0, Math.round(100 * (pts / n - extra)));
    if (!best || pc > best.pc) best = {W, ok, pc, h}; }
  return best; }
/* words + sound → what the card shows */
function rpTotal(sc, wd){ if (!sc && !wd) return null; const t = !wd ? sc.tot : !sc ? wd.pc : Math.round(wd.pc * .6 + sc.tot * .4), bad = wd ? wd.W.filter((_, i) => !wd.ok[i]) : [];
  return {...(sc || {}), tot: t, stars: Math.max(1, Math.min(5, Math.round(t / 20))), wd, snd: !!sc, tip: bad.length ? (bad.length > 2 || bad.length === wd.W.length ? "원음을 다시 듣고 천천히 또박또박 말해 보세요." : bad.map(w => "‘" + w.replace(/[.,?!;·¿¡။។।。！？，]/g, "") + "’").join(", ") + " — 한 번 더 듣고 말해 보세요.") : !sc ? "모든 단어가 잘 들렸어요!" : sc.tot >= 95 ? "원음과 아주 비슷해요!" : U(sc.tip)}; }
/* listen beside the recorder; done() = up to 3 readings of what was said, [] when nothing came */
function rpListen(track){ if (!RSR) return null; let sr; const fin = {}; let over = 0, wake = null; const vc = window.SW_VC && SW_VC.on(); if (vc) SW_VC.set(false);
  const end = () => { if (over) return; over = 1; if (vc) SW_VC.set(true); if (wake) wake(); };
  try { sr = new RSR(); sr.lang = LANG.tts || code; sr.continuous = true; sr.interimResults = true; sr.maxAlternatives = 3; sr.onresult = e => { for (let i = 0; i < e.results.length; i++) fin[i] = [...e.results[i]].map(a => a.transcript); }; sr.onerror = e => { if (!/no-speech/.test(e.error)) end(); }; sr.onend = end;
    try { sr.start(track); } catch (e) { sr.start(); } } catch (e) { end(); return null; }
  return {stop: () => { try { sr.stop(); } catch (e) { end(); } }, kill: () => { try { sr.abort(); } catch (e) {} end(); },
    done: async () => { if (!over) await new Promise(r => { wake = r; setTimeout(r, 2500); }); try { sr.abort(); } catch (e) {} end(); const L = Object.values(fin); return L.length ? [0, 1, 2].map(k => L.map(a => a[k] || a[0]).join(" ")).filter((x, i, a) => x.trim() && a.indexOf(x) === i) : []; }}; }
/* what the learner sees of it: the sentence word by word, green = heard, red = not heard */
const rpHTML = wd => `<small>단어 확인</small>${wd.W.map((w, i) => `<${wd.ok[i] ? "u" : "s"} lang="${code}">${esc(w)}</${wd.ok[i] ? "u" : "s"}>`).join(" ")}<small>${wd.ok.filter(Boolean).length}/${wd.W.length}</small>${wd.ok.every(Boolean) ? "" : `<small class="rphr">이렇게 들렸어요: <span lang="${code}">${esc(wd.h)}</span></small>`}`;
/* first 🎙 on a browser that can check words: say where the voice goes, then record */
const RCK = "sw-recweb", rcOk = () => { try { return localStorage.getItem(RCK) === "1"; } catch (e) { return true; } };
const priv = () => RSR ? "단어 확인을 위해 목소리가 브라우저 회사(크롬은 구글)로 가요. 앱은 저장하지 않아요" : U("Only on this device, never uploaded");
/* RYU 2026-12-18 "발전되는 모습은 평가가 되어야": the last score of each sentence stays on this device (number only), the box shows 지난번 n점 → ▲/▼ */
const SCK = LK + "recsc", lastSc = t => { try { return (JSON.parse(localStorage.getItem(SCK) || "{}"))[t]; } catch (e) { return null; } };
const keepSc = (t, n) => { try { const o = JSON.parse(localStorage.getItem(SCK) || "{}"); delete o[t]; o[t] = n; const k = Object.keys(o); k.slice(0, Math.max(0, k.length - 300)).forEach(x => delete o[x]); localStorage.setItem(SCK, JSON.stringify(o)); } catch (e) {} };
const mkey = ln => { try { const it = sayItem(ln); return it ? keyOf(it) : null; } catch (e) { return null; } };
async function model(ln){ try { const k = mkey(ln); if (!k) return null; const u = await blobUrl(k); if (!u) return null; const r = await fetch(u); return await peaksOf(await r.arrayBuffer(), 40, 1); } catch (e) { return null; } }
/* the 🎙 buttons: same box as the line's 🔊, right under it (absolute, so the sentence layout never moves) */
function place(){ document.querySelectorAll(SEL).forEach(ln => { const sp = SP(ln); if (!sp) return;
    let b = ln.querySelector(":scope>.rmic"); if (!OK){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement("button"); b.type = "button"; b.className = "rmic"; b.setAttribute("aria-label", U("Record my voice")); b.title = U("Record my voice"); b.innerHTML = MIC; ln.appendChild(b); ln.classList.add("hasrmic"); }
    const w = sp.offsetWidth, h = sp.offsetHeight; if (!w) return;
    b.style.width = w + "px"; b.style.height = h + "px"; b.style.left = sp.offsetLeft + "px"; b.style.top = (sp.offsetTop + h + 8) + "px";
    const need = sp.offsetTop + 2 * h + 12; if (ln.offsetHeight < need) ln.style.minHeight = need + "px"; }); }
let pt = 0; const placeSoon = () => { clearTimeout(pt); pt = setTimeout(() => { if (BOX && !BOX.line.isConnected) drop(); place(); align(); }, 60); };
function drop(){ stopRec(true); if (BOX){ try { URL.revokeObjectURL(BOX.url); } catch (e) {} } BOX = null; if (ME){ try { ME.pause(); } catch (e) {} } if (MA){ try { MA.pause(); } catch (e) {} } document.querySelectorAll(".rbox").forEach(x => x.remove()); document.querySelectorAll(".rmic.on").forEach(x => x.classList.remove("on")); }
/* RYU 2026-12-18: on phones the box starts where the word-note paper tape starts (less empty room on the left) */
function align(){ document.querySelectorAll("#view .rbox").forEach(b => { b.style.marginLeft = ""; if (innerWidth > 600) return; const ln = b.closest(".line"), g = ln && ln.querySelector(":scope>.nt.chips"); if (!g) return;
  const dx = g.getBoundingClientRect().left - b.getBoundingClientRect().left; if (dx < 0) b.style.marginLeft = Math.round(dx) + "px"; }); }
function boxOf(ln){ let b = ln.querySelector(".rbox"); if (!b){ document.querySelectorAll(".rbox").forEach(x => x.remove()); b = document.createElement("div"); b.className = "rbox"; (innerWidth > 600 ? ln : ln.querySelector(".lm") || ln).appendChild(b); requestAnimationFrame(align); }   /* PC/pad: under the sentence and its notes, full width */ return b; }
/* RYU 2026-12-22 "녹음 버튼을 누르면 화면이 올라가서 원래 문장이 안 보여": opening a box closes the one under an earlier sentence, which pulled the page up by its height.
   keepAt = the sentence stays exactly where it was; fitBox = then move only as much as needed to show the box, never pushing the sentence's first line under the pinned menu bar.
   Once the reader moves the page by hand (RH) it is left alone. */
let RH = 0; ["touchmove", "wheel"].forEach(n => addEventListener(n, () => { RH = Date.now(); }, {passive: true, capture: true}));
function keepAt(ln, y){ window.scrollTo({top: scrollY + ln.getBoundingClientRect().top - y, behavior: "instant"}); }   // always, so a smooth scroll still running stops too
function barH(){ const k = $("stick"); if (!k) return 0; const h = k.hidden; if (h) k.hidden = false; const b = k.getBoundingClientRect().bottom; if (h) k.hidden = true; return Math.max(0, b); }
function fitBox(ln, t0){ requestAnimationFrame(() => { const b = ln.querySelector(".rbox"); if (!b || !ln.isConnected || RH > t0) return; const k = document.querySelector("#dock .dkbar") || $("dock"), kr = k && k.getBoundingClientRect(), H = kr && kr.height && kr.top > innerHeight / 2 ? Math.min(innerHeight, kr.top) : innerHeight;
  const room = ln.getBoundingClientRect().top - barH() - 12, d = Math.min(room, Math.max(0, b.getBoundingClientRect().bottom - H + 12)); if (Math.abs(d) > 2) window.scrollTo({top: scrollY + d, behavior: "smooth"}); }); }   // absolute: scrollBy would add to a smooth scroll still running
/* RYU 2026-12-22 "다음 문장 스피커를 클릭하는 등 녹음 문장을 지나면 녹음기를 닫기 → 닫고 다음 문장 위치 잡기": called by the player before another line plays.
   The box under any other line closes and the new line stays where it is; true = the player then puts it at its height */
function passed(el){ const b = document.querySelector("#view .rbox"); if (!b || !el || !el.isConnected) return false; const ln = b.closest(".line"); if (ln && (ln === el || ln.contains(el) || (el.classList.contains("line") && el.contains(ln)))) return false;
  const y = el.getBoundingClientRect().top; drop(); keepAt(el, y); return true; }
/* record */
async function startRec(ln){ const T0 = Date.now(), y0 = ln.getBoundingClientRect().top; PT0 = 0; drop(); stopPlay(); const mic = ln.querySelector(".rmic"), box = boxOf(ln);
  if (RSR && !rcOk()){ box.className = "rbox rask"; box.innerHTML = `<b>말한 단어까지 확인해 드려요</b><span>${esc(priv())}.</span><div class="rbt"><button type="button" class="ra" data-rec="ok">🎙 알겠어요, 녹음하기</button></div><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; keepAt(ln, y0); fitBox(ln, T0); return; }
  box.className = "rbox rwait"; box.innerHTML = `<span class="rdot"></span><b>${esc(U("Allow the microphone…"))}</b>`; keepAt(ln, y0); fitBox(ln, T0);
  let stream; try { try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) {} stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}); }
  catch (e) { box.className = "rbox rerr"; box.innerHTML = `<b>${esc(U("The microphone is not allowed."))}</b> <span>${esc(U("Allow the microphone for this site, then press 🎙 again."))}</span><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; fitBox(ln, T0); restore(); return; }
  await new Promise(r => setTimeout(r, 200)); if (!box.isConnected || REC){ stream.getTracks().forEach(t => t.stop()); return; }   // the click and the noise of the opening microphone stay out
  const sp0 = SP(ln), ko = sp0 ? sp0.dataset.say : "", mt = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const mr = new MediaRecorder(stream, mt ? {mimeType: mt} : undefined), parts = [], mp = model(ln);
  const C = window.AudioContext || window.webkitAudioContext; let ac = null, an = null, raf = 0; try { ac = new C(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an); } catch (e) {}
  let top = 0; const ls = rpListen(stream.getAudioTracks()[0]); REC = {ln, mr, stream, ac, ls, t0: Date.now()}; mic.classList.add("on"); mic.setAttribute("aria-label", U("Stop recording"));
  const lim = Math.min(12, Math.max(4, Math.ceil(ko.length / 4) + 3));   // about 4 syllables a second, plus room
  box.className = "rbox ron"; box.innerHTML = `<span class="rdot"></span><b>${esc(U("Recording"))} <span class="rt">0:00</span></b><small>${esc(U("When you finish, press 🎙 again (it stops by itself after {n} s)", {n: lim}))} · ${esc(priv())}</small><span class="rwv live">${"<i></i>".repeat(40)}</span>`; fitBox(ln, T0);
  const lv = box.querySelector(".live"), lvl = []; const tickL = () => { if (!REC || REC.mr !== mr) return; let v = 0; if (an){ const a = new Uint8Array(an.fftSize); an.getByteTimeDomainData(a); for (const x of a) v = Math.max(v, Math.abs(x - 128) / 128); }
      top = Math.max(top, v); lvl.push(Math.min(1, v * 1.6)); if (lvl.length > 40) lvl.shift(); /* RYU 2026-12-18 "녹음 중에 패드 화면이 조금씩 아래로": rebuilding the bars 12×/s fired every #view observer (notes re-align etc.) → only heights and the clock's text change now, no new elements */
      const ib = lv.children, o = 40 - lvl.length; for (let i = 0; i < 40; i++) ib[i].style.height = Math.max(8, Math.round((i < o ? 0 : lvl[i - o]) * 100)) + "%"; const s = Math.floor((Date.now() - REC.t0) / 1000), t = box.querySelector(".rt"), ts = "0:" + String(s).padStart(2, "0"); if (t && t.firstChild && t.firstChild.data !== ts) t.firstChild.data = ts;
      if (s >= lim) return stopRec(); raf = setTimeout(tickL, 80); }; tickL();
  mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  mr.onstop = async () => { clearTimeout(raf); const R0 = REC; if (!R0 || R0.mr !== mr || R0.cancel) return; const bl = new Blob(parts, {type: mr.mimeType || mt || "audio/webm"}); if (!bl.size && !ls) return fail(ln);
    if (ls){ box.className = "rbox rwait"; box.innerHTML = `<span class="rdot"></span><b>점수를 매기고 있어요…</b>`; }
    const me = an && top < .01 ? null : await peaksOf(await bl.arrayBuffer(), 40, 1), url = URL.createObjectURL(me && me.wv || bl), md = await mp, hd = ls ? await ls.done() : []; if (R0.cancel){ URL.revokeObjectURL(url); return; } REC = null;   // closed meanwhile (another line plays): no box
    let sc = null; try { if (md && me) sc = score(md, me); } catch (e) {}
    const wd = hd.length ? rpWords(ko, hd) : null; if (!wd && !me && ls) return fail(ln); sc = rpTotal(sc, wd);
    const tx = ko + (wd ? "#w" : ""), prev = lastSc(tx); if (sc) keepSc(tx, sc.tot);
    BOX = {line: ln, url, me, md, sc, prev}; draw(); fitBox(ln, T0); };
  mr.start(); }
function restore(){ try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} }
function stopRec(cancel){ if (!REC) return; const r = REC; if (r.ls) cancel ? r.ls.kill() : r.ls.stop(); if (cancel){ r.cancel = 1; REC = null; } try { if (r.mr.state !== "inactive") r.mr.stop(); } catch (e) {} r.stream.getTracks().forEach(t => t.stop()); try { r.ac && r.ac.state !== "closed" && r.ac.close(); } catch (e) {} restore();
  const m = r.ln.querySelector(".rmic"); if (m){ m.classList.remove("on"); m.setAttribute("aria-label", U("Record my voice")); } }
function fail(ln){ REC = null; const b = boxOf(ln); b.className = "rbox rerr"; b.innerHTML = `<b>${esc(U("Nothing was recorded. Try again."))}</b><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; }
const sec = d => d ? (Math.round(d * 10) / 10).toFixed(1) : "";
function draw(){ if (!BOX || !BOX.line.isConnected) return; const b = boxOf(BOX.line), M = BOX.md, Me = BOX.me;
  const scH = BOX.sc ? `<div class="rsc"><span class="st" aria-label="${BOX.sc.stars} / 5">${"★".repeat(BOX.sc.stars)}<i>${"★".repeat(5 - BOX.sc.stars)}</i></span><b>${esc(U("About {n} points", {n: BOX.sc.tot}))}</b>${BOX.prev != null ? `<em class="rpv${BOX.sc.tot > BOX.prev ? " up" : ""}">지난번 ${BOX.prev}점${BOX.sc.tot !== BOX.prev ? ` ${BOX.sc.tot > BOX.prev ? "▲" : "▼"}${Math.abs(BOX.sc.tot - BOX.prev)}` : ""}</em>` : ""}${BOX.sc.wd ? `<div class="rwd">${rpHTML(BOX.sc.wd)}</div>` : ""}${!BOX.sc.snd ? "" : `<small>${esc(U("speed"))} ${BOX.sc.sp} · ${esc(U("rhythm"))} ${BOX.sc.rh}${BOX.sc.it != null ? ` · ${esc(U("intonation"))} ${BOX.sc.it}` : ""}${BOX.sc.pz ? ` · ${esc(U("pause"))} −${BOX.sc.pz}` : ""}</small>`}<span class="rtip">💡 ${esc(U(BOX.sc.tip))}</span></div>` : `<div class="rsc"><small>${esc(priv())}</small></div>`;
  /* RYU 2026-12-18: PC/pad = one full row, the two voices on the left, score + buttons on the right (phone: one column) */
  b.className = "rbox rcmp"; b.innerHTML = `<button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>
    <div class="rl"><div class="rr ro"><button type="button" class="rpb" data-rec="m" aria-label="${esc(U("Play the model"))}">${PLAY}</button>${bars(M && M.pk, 40)}<span class="rtm"><b class="ko">원음</b> ${sec(M && M.dur)}${M ? esc(U("s")) : ""}</span></div>
    <div class="rr rme"><button type="button" class="rpb" data-rec="me" aria-label="${esc(U("Play my voice"))}">${PLAY}</button>${bars(Me && Me.pk, 40)}<span class="rtm"><b class="ko">나</b> ${sec(Me && Me.dur)}${Me ? esc(U("s")) : ""}</span></div></div>
    <div class="rs">${scH}<div class="rbt"><button type="button" class="ra" data-rec="ab">${esc(U("Model, then me"))}</button><button type="button" data-rec="again">↻ ${esc(U("Record again"))}</button></div></div>`; }
const playM = () => new Promise(async res => { if (MA) try { MA.pause(); } catch (e) {} const k = BOX && mkey(BOX.line); let u = null; try { u = k && await blobUrl(k); } catch (e) {} if (!u) return res();
  MA = new Audio(u); MA.setAttribute("playsinline", ""); MA.onended = MA.onerror = () => res(); const p = MA.play(); if (p && p.catch) p.catch(() => res()); });
const playMe = () => new Promise(res => { if (!BOX) return res(); if (ME) try { ME.pause(); } catch (e) {} ME = new Audio(BOX.url); ME.setAttribute("playsinline", ""); ME.onended = ME.onerror = () => res(); const p = ME.play(); if (p && p.catch) p.catch(() => res()); });
const on = (k, v) => { const b = BOX && BOX.line.querySelector(`.rbox [data-rec="${k}"]`); if (b) b.classList.toggle("now", v); };
async function act(k, ln){
  if (k === "x"){ drop(); return; }
  if (k === "ok"){ try { localStorage.setItem(RCK, "1"); } catch (e) {} startRec(ln); return; }
  if (k === "again"){ startRec(BOX ? BOX.line : ln); return; }
  if (!BOX) return; if (ME) try { ME.pause(); } catch (e) {} if (MA) try { MA.pause(); } catch (e) {} stopPlay();
  const tok = ++TK;
  if (k === "m"){ on("m", 1); await playM(); on("m", 0); }
  else if (k === "me"){ on("me", 1); await playMe(); on("me", 0); }
  else if (k === "ab"){ on("ab", 1); on("m", 1); await playM(); on("m", 0); if (tok !== TK) return on("ab", 0); await new Promise(r => setTimeout(r, 350)); on("me", 1); await playMe(); on("me", 0); on("ab", 0); }
}
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".rmic,[data-rec]"); if (!t) return; e.preventDefault(); e.stopPropagation();
  const ln = t.closest(".line"); if (t.classList.contains("rmic")){ if (REC && REC.ln === ln) stopRec(); else startRec(ln); return; } act(t.dataset.rec, ln); }, true);
const mo = new MutationObserver(placeSoon); const v = $("view"); if (v) mo.observe(v, {childList: true, subtree: true});
addEventListener("resize", placeSoon); document.addEventListener("visibilitychange", () => { if (document.hidden) stopRec(); });
placeSoon();
window.SW_REC = {W: {SR: RSR, words: rpWords}, place, drop, passed, state: () => ({REC, BOX}), _t: {peaksOf, score, model, draw}};
})();
