/* SpeakWorld: the languages (RYU 2026-11-28: intro option C, like JeyCampus). Loaded by index.html before anything else.
   The language is chosen on the intro page (card "배울 언어 고르기", intro.js). The app opens the last language at once;
   a link with a language (#th/1-01-01) opens that one. The SpeakWorld pill in the header opens the intro at that card.
   Each language keeps its own progress (its storage prefix), so switching never mixes them.
   Add a language: one line in LANGS (ready:1 once lang/<code>/ exists), plus sw.js LANGS. From 15 languages the card gets a search box (RYU 2026-11-28: not before). */
(function(){
var LANGS = [
  /* code, storage prefix (= lang/<code>/config.js store; the old app's, so moved progress fits), Korean name, own name, tile text,
     greeting, bundles, words, audio MB (shown before saving audio), colour, soft colour, font;
     ready languages also: title (header h1), ph (search hint), hd (folder of header.svg / header-day.svg, "" = the app's own), fl (font of the language's text, CSS --lao).
     index.html puts these on the page before the pack loads, so nothing of another language shows first. */
  /* not ready yet = "준비 중" in the list; set ready:1 and add title/ph/hd/fl and the numbers once lang/<code>/ exists */
  /* order (RYU 2026-11-28): grouped by kinship, no headings: Lao, Thai, Khmer, Vietnamese, Indonesian, Nepali, Bengali, Mongolian, Swahili, Kinyarwanda. Ready or not, each keeps its place.
     Spanish (2026-11-30, RYU let Claude choose): last, after the African languages, as the first language of the Americas (Central America).
     English (2026-12-01, RYU let Claude choose): just before Spanish, after the African languages: the shared language of the Philippines, East Africa and South Asia.
     Greek (2026-12-03, RYU asked for it, Claude chose the place): last, after Spanish, as the first language of Europe.
     Chinese (2026-12-16, RYU asked for it, Claude chose the place): last, after Greek. */
  {code:"lo", store:"lao-", ko:"라오스어", native:"ພາສາລາວ", tile:"ລາວ", greet:"ສະບາຍດີ", b:"831", w:"4,631", mb:"209", c:"#8C5A10", s:"#F6EDE3", f:"'Lao Local','Noto Sans Lao Looped','Noto Sans Lao'", ready:1,
    title:"ຮຽນ ພາສາລາວ", ph:"라오스어, 독음, 뜻으로 검색 (예: ໝາກ, 막, 과일)", hd:"", fl:'"Lao Local","Noto Sans Lao Looped","Phetsarath OT","Saysettha OT","Lao UI",sans-serif'},
  {code:"th", store:"tha-", ko:"태국어", native:"ภาษาไทย", tile:"ไทย", greet:"สวัสดี", b:"434", w:"2,302", mb:"225", c:"#534590", s:"#EEEDF9", f:"'Thai Local','Noto Sans Thai'", ready:1,
    title:"เรียนภาษาไทย", ph:"태국어, 독음, 뜻으로 검색 (예: น้ำ, 남, 물)", hd:"lang/th/", fl:'"Thai Local","Noto Sans Thai Looped","Thonburi","Leelawadee UI","Tahoma",sans-serif'},
  {code:"km", store:"khm-", ko:"크메르어", native:"ភាសាខ្មែរ", tile:"ខ្មែរ", greet:"សួស្តី", b:"111", w:"691", mb:"42", c:"#8B2F32", s:"#FAEAE9", f:"'Khmer Local','Noto Sans Khmer'", ready:1,
    title:"រៀនភាសាខ្មែរ", ph:"크메르어, 독음, 뜻으로 검색 (예: ទឹក, 뜩, 물)", hd:"lang/km/", fl:'"Khmer Local","Noto Sans Khmer","Khmer Sangam MN","Khmer OS","Leelawadee UI",sans-serif'},
  {code:"vi", store:"vi-", ko:"베트남어", native:"Tiếng Việt", tile:"Việt", greet:"Xin chào", b:"116", w:"713", mb:"28", c:"#912B01", s:"#FBEAE5", f:"var(--display,'Space Grotesk')", ready:1,
    title:"Tiếng Việt", ph:"베트남어, 독음, 뜻으로 검색 (예: nước, 느억, 물)", hd:"lang/vi/", fl:'"Viet Local","Be Vietnam Pro","Segoe UI","Helvetica Neue",system-ui,sans-serif'},
  {code:"id", store:"id-", ko:"인도네시아어", native:"Bahasa Indonesia", tile:"Indo", greet:"Halo", b:"113", w:"683", mb:"31", c:"#B71B14", s:"#FFEBE8", f:"var(--display,'Space Grotesk')", ready:1,
    title:"Bahasa Indonesia", ph:"인도네시아어, 독음, 뜻으로 검색 (예: air, 아이르, 물)", hd:"lang/id/", fl:'"Pretendard",system-ui,sans-serif'},
  {code:"ne", store:"ne-", ko:"네팔어", native:"नेपाली", tile:"नेपाली", greet:"नमस्ते", b:"113", w:"729", mb:"29", c:"#8F283B", s:"#FBEAEB", f:"'Devanagari Local','Noto Sans Devanagari'", ready:1,
    title:"नेपाली सिकौँ", ph:"네팔어, 독음, 뜻으로 검색 (예: पानी, 빠니, 물)", hd:"lang/ne/", fl:'"Devanagari Local","Noto Sans Devanagari","Kohinoor Devanagari","Devanagari Sangam MN","Nirmala UI",sans-serif'},
  {code:"bn", store:"bn-", ko:"벵골어", native:"বাংলা", tile:"বাংলা", greet:"আসসালামু আলাইকুম", b:"113", w:"709", mb:"28", c:"#0E6343", s:"#E5F2EB", f:"'Bengali Local','Noto Sans Bengali'", ready:1,
    title:"বাংলা শিখি", ph:"벵골어, 독음, 뜻으로 검색 (예: পানি, 빠니, 물)", hd:"lang/bn/", fl:'"Bengali Local","Noto Sans Bengali","Bangla Sangam MN","Kohinoor Bangla","Vrinda","Nirmala UI",sans-serif'},
  {code:"mn", store:"mn-", ko:"몽골어", native:"Монгол хэл", tile:"Монгол", greet:"Сайн байна уу", b:"112", w:"630", mb:"24", c:"#045A80", s:"#E3F1FA", f:"'Cyrillic Local','IBM Plex Sans',var(--display,'Space Grotesk')", ready:1,
    title:"Монгол хэл", ph:"몽골어, 독음, 뜻으로 검색 (예: ус, 오스, 물)", hd:"lang/mn/", fl:'"Cyrillic Local","Pretendard","Segoe UI",Roboto,system-ui,sans-serif'},
  {code:"sw", store:"sw-", ko:"스와힐리어", native:"Kiswahili", tile:"Sw", greet:"Habari", b:"278", w:"1,737", mb:"84", c:"#0E651D", s:"#E8F2E7", f:"var(--display,'Space Grotesk')", ready:1,
    title:"Kiswahili", ph:"스와힐리어, 독음, 뜻으로 검색 (예: maji, 마지, 물)", hd:"lang/sw/", fl:'"Pretendard",system-ui,sans-serif'},
  {code:"rw", store:"rw-", ko:"르완다어", native:"Ikinyarwanda", tile:"Rw", greet:"Muraho", b:"322", w:"1,630", mb:"64", c:"#077092", s:"#DEF4FF", f:"var(--display,'Space Grotesk')", ready:1,
    title:"Kinyarwanda", ph:"르완다어, 독음, 뜻으로 검색 (예: amazi, 아마지, 물)", hd:"lang/rw/", fl:'"Pretendard",system-ui,sans-serif'},
  {code:"en", store:"en-", ko:"영어", native:"English", tile:"En", greet:"Hello", b:"121", w:"668", mb:"28", c:"#005595", s:"#E6F0FA", f:"var(--display,'Space Grotesk')", ready:1,
    title:"English", ph:"영어, 독음, 뜻으로 검색 (예: water, 워터, 물)", hd:"lang/en/", fl:'"Pretendard",system-ui,sans-serif'},
  {code:"es", store:"es-", ko:"스페인어", native:"Español", tile:"Es", greet:"Hola", b:"113", w:"642", mb:"27", c:"#665009", s:"#F3EEE2", f:"var(--display,'Space Grotesk')", ready:1,
    title:"Español", ph:"스페인어, 독음, 뜻으로 검색 (예: agua, 아구아, 물)", hd:"lang/es/", fl:'"Pretendard",system-ui,sans-serif'},
  {code:"el", store:"el-", ko:"그리스어", native:"Ελληνικά", tile:"Ελ", greet:"Γεια σας", b:"122", w:"686", mb:"31", c:"#0961BB", s:"#E7F1FF", f:"'Greek Local','IBM Plex Sans',var(--display,'Space Grotesk')", ready:1,
    title:"Ελληνικά", ph:"그리스어, 독음, 뜻으로 검색 (예: νερό, 네로, 물)", hd:"lang/el/", fl:'"Greek Local","Pretendard",system-ui,sans-serif'},
  {code:"zh", store:"zh-", ko:"중국어", native:"中文", tile:"中文", greet:"你好", b:"127", w:"688", mb:"29", c:"#D0201A", s:"#FFECEA", f:"'SC Local','PingFang SC','Microsoft YaHei','Noto Sans SC',sans-serif", ready:1,
    title:"中文", ph:"중국어, 병음, 독음, 뜻으로 검색 (예: 水, shuǐ, 수이, 물)", hd:"lang/zh/", fl:'"SC Local","PingFang SC","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC","Source Han Sans SC",sans-serif'},
  {code:"ja", store:"ja-", ko:"일본어", native:"日本語", tile:"日本", greet:"こんにちは", b:"133", w:"706", mb:"33", c:"#B3285F", s:"#FCEAF1", f:"'JP Local','Hiragino Sans','Yu Gothic','Noto Sans JP',sans-serif", ready:1,
    title:"日本語", ph:"일본어, 히라가나, 독음, 뜻으로 검색 (예: 水, みず, 미즈, 물)", hd:"lang/ja/", fl:'"JP Local","Hiragino Sans","Yu Gothic","Noto Sans JP","Noto Sans CJK JP","Source Han Sans JP",sans-serif'}
];
var KEY = "speakworld-lang";
var by = {}; LANGS.forEach(function(l){ by[l.code] = l; });
var get = function(){ try { return localStorage.getItem(KEY); } catch (e) { return null; } };
/* the dark shade of a language's colour: the colour shown while the app (re)starts in that language (RYU 2026-11-28; index.html reads it
   before anything loads). Same mix as the CSS --intro-deep: 45% colour, 55% black. v1.91.0 (RYU 2026-12-06): colours = each country's flag colour (same as JeyCampus); Lao no longer keeps its brown. */
var deepOf = function(c){ var l = by[c]; if (!l) return ""; 
  var h = l.c.replace("#", ""), o = "#"; for (var i = 0; i < 6; i += 2){ var v = Math.round(parseInt(h.substr(i, 2), 16) * .45); o += (v < 16 ? "0" : "") + v.toString(16); } return o; };
var put = function(c){ try { localStorage.setItem(KEY, c); localStorage.setItem(KEY + "-wait", deepOf(c)); } catch (e) {} };
var ready = function(c){ return !!(by[c] && by[c].ready); };
var hashLang = function(){ var m = /^#([a-z]{2,3})\//.exec(location.hash); return m && ready(m[1]) ? m[1] : null; };
/* which language: the address (#th/1-01-01) > the last one used > the first ready one (the intro lets the learner change it) */
/* RYU 2026-11-29 (faster first start): before a language is chosen, the pack loaded behind the world screen is the smallest
   ready one (fewest words), not Lao (4 MB); picking it then needs no restart */
var lightest = function(){ var R = LANGS.filter(function(l){ return l.ready; }), n = function(l){ return +String(l.w || 0).replace(/,/g, "") || 1e9; };
  return R.reduce(function(a, l){ return n(l) < n(a) ? l : a; }, R[0]).code; };
var cur = hashLang() || (ready(get()) ? get() : lightest());
/* RYU 2026-11-28: until a language is chosen, the intro shows the world (SpeakWorld title, world map, all languages); the
   first ready pack still loads behind it. Chosen = a link with a language, or one saved before. */
var picked = !!hashLang() || ready(get());
if (picked) put(cur);
/* another language: save it and start again with its pack, the intro open on it */
/* the restart must not bring back the old page's scroll position (RYU 2026-11-28: main opened cut off under the tab bar) */
try { history.scrollRestoration = "manual"; } catch (e) {}
/* v1.28.0 (RYU 2026-12-02): offline, a language whose pack is not on this phone yet would restart into "불러오지 못했어요";
   say so and stay instead (ok = already checked) */
function offNote(c){ try { document.querySelectorAll("[data-lang].wait").forEach(function(b){ b.classList.remove("wait"); }); } catch (e) {}
  if (window.swNote) window.swNote("off", by[c].ko + "는 아직 이 기기에 없어요. 인터넷에 연결되면 고를 수 있어요.", null, null, 6000); }
function switchTo(c, ok){ if (!ready(c) || c === cur) return;
  if (!ok && navigator.onLine === false && window.caches){
    caches.match(new URL("lang/" + c + "/data.js", location.href).href, {ignoreSearch: true}).then(function(m){ if (m) switchTo(c, 1); else offNote(c); }, function(){ switchTo(c, 1); }); return; }
  put(c);
  /* cover the page at once in the new language's colour while it restarts */
  try { var v = document.createElement("div"); v.className = "sww" + (waitDark(c) ? " dk" : ""); v.style.cssText = "position:fixed;inset:0;z-index:2147483647;opacity:0;transition:opacity .18s;--wc:" + by[c].c + ";--wd:" + deepOf(c); v.innerHTML = waitHTML(c, 1); document.body.appendChild(v); document.documentElement.classList.add("swcover"); requestAnimationFrame(function(){ v.style.opacity = "1"; }); } catch (e) {} try { window.scrollTo(0, 0); } catch (e) {} try { sessionStorage.setItem("pl-intro", "open"); sessionStorage.setItem("sw-fade", "1"); sessionStorage.setItem("sw-t", String(Date.now())); sessionStorage.setItem("sw-wbg", waitDark(c) ? deepOf(c) : "color-mix(in srgb," + by[c].c + " 9%,#F7F4F0)"); } catch (e) {}   // the new intro fades in (intro.js)
  /* RYU 2026-11-30 (language change was slow, JeyCampus is instant): before the restart, tell the service worker (sw.js) to open the
     page from the phone without waiting for the network, and to start downloading the new pack now; go on its answer, or after 150 ms */
  var gone = false, go = function(){ if (gone) return; gone = true; location.replace(location.pathname + location.search); };
  if (!toSW("switch", c, go)) go(); else setTimeout(go, 150); }
/* RYU 2026-12-01: the screen while the app restarts in another language (2–3 s at times): the language's colour, the 말풍선 친구 saying
   hello in that language, and one short tip, the message in the middle. index.html shows the same in #boot after the restart.
   Light or dark as that language's saved 화면 setting (store + "pref"), else the phone's. No new downloads (img/ele/main.webp is in sw.js). */
var TIPS = ["인사말 하나만 알아도 현지 사람들과 훨씬 가까워져요", "단어 카드의 스피커를 누르면 현지 발음을 들을 수 있어요", "반복 횟수를 늘리면 같은 문장을 여러 번 들으며 따라 할 수 있어요",
  "확인퀴즈로 오늘 공부한 단어를 바로 점검해 보세요", "음성 전체 저장을 해 두면 인터넷 없이도 들을 수 있어요", "단어 반복 버튼으로 헷갈리는 단어만 골라 들어 보세요",
  "언어마다 공부 기록은 따로 저장돼요. 바꿔도 걱정 없어요", "짧은 문장을 소리 내어 따라 하면 더 오래 기억나요"];
var tipNo = function(){ var n = 0; try { n = (+localStorage.getItem("speakworld-tip") || 0) % TIPS.length; } catch (e) {} return n; };
function waitDark(c){ try { var p = JSON.parse(localStorage.getItem(by[c].store + "pref") || "{}"), t = p.theme || "auto";
  return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); } catch (e) { return true; } }
/* first = on the old page (the tip is not used up yet; the restarted page shows the same one and moves on) */
function waitHTML(c, first){ var l = by[c], e = function(x){ return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }, n = tipNo();
  if (!first) try { localStorage.setItem("speakworld-tip", n + 1); } catch (x) {}
  var f = l.fl ? ' style="font-family:\'SW Names\',' + e(l.fl).replace(/"/g, "'") + '"' : ""; /* SW Names: the small name font (index.html), no wait for the full font */
  return '<div class="sww-mark" aria-hidden="true"' + f + '>' + e(l.tile) + '</div><div class="sww-c"><div class="sww-hi"><img src="img/ele/main.webp" alt="" width="96" height="104"><span class="sww-bub"' + f + '>' + e(l.greet) + '</span></div>' +
    '<div class="sww-nm"><b' + f + '>' + e(l.native) + '</b> · ' + e(l.ko) + '</div><div class="sww-bar"><i></i></div><div class="sww-msg">' + e(l.ko) + ' 단어 불러오는 중… <span id="bootsec"></span></div></div>' +
    '<div class="sww-tip"><b>알아두면 좋아요</b>' + e(TIPS[n]) + '</div>'; }
/* RYU 2026-12-01: the same screen also on the way from the intro into the lessons (no restart): about 3 s, then it fades */
function waitShow(c){ try { if (!by[c]) return; var v = document.createElement("div"); v.className = "sww" + (waitDark(c) ? " dk" : ""); v.style.cssText = "--wc:" + by[c].c + ";--wd:" + deepOf(c);
  v.innerHTML = waitHTML(c); document.body.appendChild(v); setTimeout(function(){ v.style.transition = "opacity .35s"; v.style.opacity = "0"; setTimeout(function(){ v.remove(); }, 400); }, 2600); } catch (e) {} }
/* the pack files of a language as index.html asks for them (window.SWH: content versions, written by tools/cf-build.js) */
function packOf(c){ var H = window.SWH; if (!H) return []; return ["config.js", "audio/index.js", "data.js", "lang.js"].filter(function(f){ return H[c + "/" + f]; }).map(function(f){ return "lang/" + c + "/" + f + "?v=" + H[c + "/" + f]; }); }
function toSW(t, c, done){ try { var w = navigator.serviceWorker && navigator.serviceWorker.controller; if (!w) return false;
  var ch = done && window.MessageChannel ? new MessageChannel() : null; if (ch) ch.port1.onmessage = function(){ done(); };
  w.postMessage({t: t, pre: packOf(c)}, ch ? [ch.port2] : []); return true; } catch (e) { return false; } }
/* a finger on another language in the list: its pack starts downloading before the tap ends (first time only; then it is on the phone) */
var warmed = {};
document.addEventListener("pointerdown", function(e){ var b = e.target.closest && e.target.closest("[data-lang]"), c = b && b.getAttribute("data-lang");
  if (!c || c === cur || warmed[c] || !ready(c)) return; warmed[c] = 1; toSW("pre", c); }, true);
/* a link to another language (#th/1-01-01) while this one is open: start again in that language */
addEventListener("hashchange", function(){ var h = hashLang(); if (h && h !== cur){ put(h); location.reload(); } });

/* the intro's language card: the loaded language just becomes the chosen one (true = no restart); another one restarts */
/* v1.88.3 (RYU 2026-12-05): tell app.js the language is chosen now, so its stats "open" (held back while the world screen shows) goes out */
function pick(c){ if (!ready(c)) return false; if (c === cur){ put(c); picked = window.SWL.picked = true; try { dispatchEvent(new Event("swl-picked")); } catch (e) {} return true; } switchTo(c); return false; }
window.SWL = {list: LANGS, cur: cur, picked: picked, get: function(c){ return by[c]; }, waitHTML: waitHTML, waitDark: waitDark, waitShow: waitShow, deep: deepOf, switchTo: switchTo, pick: pick};
/* the app name pill in the header: open the intro at the language card (intro.js sets PL_INTRO) */
window.SW_LANG = function(){ if (window.PL_INTRO) window.PL_INTRO("lang"); };
document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest("#langbtn"); if (!b) return; e.preventDefault(); e.stopPropagation(); window.SW_LANG(); }, true);
})();
