/* SpeakWorld intro (per language; from PhasaLAO): first screen with study settings, install help and downloads (ported from PhasaKAO src/intro.js) */
(() => {
const URL_APP = "speakworld.pages.dev";
/* the language's own words and pictures: lang/<code>/config.js LANG.intro
   menus: [tab id, tile text, Korean name, what is inside]; the first `learn` of them are study menus, the rest country + help */
const I = LANG.intro;
const MENUS = I.menus;
const LEARN = I.learn;
const x = {   /* words the same in every language; the language's own ones (hello, losub, lead, voiceN, learn, live, dlvd, foot) come from LANG.intro.x */
 st:["묶음","단어","문장","학습자"], free:"무료",
 s1:"재생 설정", s1n:"공부하는 중에도 언제든 바꿀 수 있어요. 앱이 기억해요.",
 pass:"나의 학습 설정", rep:"반복", spd:"배속", vol:"음량", voice:"한국어 음성",
 theme:"화면", th:["자동","밝게","어둡게"], fz:"글자 크기", listen:"들어 보기",
 start:"시작하기", how:"설치 방법",
 s2:"공부 방법", s2n:"묶음마다 세 가지로 공부해요.", h3:[["문장연습","듣고 따라 말하기","main"],["단어카드",typeof TN !== "undefined" ? "뜻·독음·성조 표시" : "뜻과 독음 익히기","happy"],["확인퀴즈","4지선다로 확인","think"]], h3k:["S","W","Q"],
 inside:"메뉴",
 it:"SpeakWorld를 홈 화면에 설치", itn:"앱처럼 화면 가득 열리고, 음성을 저장하면 인터넷 없이도 들을 수 있어요. 앱스토어는 필요 없어요.", it2:"홈 화면에 설치", its:"앱스토어 없이, 앱처럼 화면 가득 열려요.", det:"지금 쓰는 기기",
 dlt:"내려받기", dla:"앱 설치", dlad:"홈 화면에서 바로 열어요.", inst:"설치", seehow:"방법 보기",
 dlv:"음성 전체 저장", save:"저장",
 dlp:"사용 안내 포스터", dlpd:"A4 한 장. 주변에 소개해 주세요.", dl:"받기",
 qr:"휴대폰으로 열기", qrd:"휴대폰 카메라로 찍으면 바로 열려요.", copy:"복사", copied:"주소를 복사했어요",
 steps:{ios:["Safari로 이 페이지를 열어요.","아래쪽 공유 단추 {share} 를 눌러요.","아래로 내려 ‘홈 화면에 추가’를 골라요.","‘추가’를 누르면 홈 화면에 생겨요."],
  android:["아래 ‘설치’를 눌러요.","안 보이면 Chrome 메뉴 {dots} 에서 ‘앱 설치’를 골라요.","‘설치’를 누르고 홈 화면에서 SpeakWorld를 열어요."],
  ipad:["Safari로 이 페이지를 열어요.","오른쪽 위 공유 단추 {share} 를 눌러요.","‘홈 화면에 추가’ → ‘추가’를 눌러요."],
  chrome:["Chrome이나 Edge 주소창 끝의 설치 아이콘 {inst} 을 눌러요.","‘설치’를 누르면 SpeakWorld가 자기 창으로 열리고 바탕화면 바로가기가 생겨요."],
  safari:["Mac의 Safari에서 ‘파일’ 메뉴를 열어요.","‘Dock에 추가’ → ‘추가’를 눌러요."]}
};
Object.assign(x, I.x);
const LO = I.nat;   /* small labels in the language */
const PIC = I.pics;
const ICON = {
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
 stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
 inst:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M12 8v6M9 11l3 3 3-3"/></svg>',
 dots:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 audio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18h3"/></svg>',
 pc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/></svg>',
 globe:'<svg class="gl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
 plane:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 13.5 3 11l1.5-1.5 8 1 4-4.5c1-1 2.6-1.3 3.3-.6s.4 2.3-.6 3.3l-4.5 4 1 8L14 22l-2.5-7.5"/></svg>',
 hands:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>'
};


/* the device: install steps for it are shown first */
const ua = navigator.userAgent || "";
const isIPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const REAL = isIPad ? "ipad" : /iPhone|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "android" : "atab") : /Mac/.test(ua) ? "mac" : "pc";
const os = {phone: REAL === "android" ? "android" : "ios", pad: REAL === "atab" ? "atab" : "ipad", pc: REAL === "mac" ? "safari" : "chrome"};
const standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
let bip = null;   // Chrome/Edge/Android install prompt
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); bip = e; });

const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let sbox = null, scss = false;   // v1.107.0 lesson settings sheet (see setsOpen)
const kb = s => esc(s).replace(/\{(share|inst|dots)\}/g, (m, k) => '<span class="kbd">' + ICON[k] + '</span>');
/* the app's own settings (app.js globals): REP, RATE, SAYKO, PREF */
/* v1.95.3 RYU: 단어 띄우기 also asked on the intro (Lao/Thai/Khmer), the same switch as 한국어 음성; it drives the lesson checkbox #wsChk */
const wsOK = () => /^(lo|th|km)$/.test(window.LANGCODE || ""), wsOn = () => !!store.get(LK+"ws", false);
const rep = () => String(REP), rate = () => String(RATE), voice = () => !!SAYKO, theme = () => PREF.theme || "auto", fz = () => PREF.fz || 1;
function isDark(){ const th = theme(); if (th === "dark") return true; if (th === "light") return false; return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
function devOf(){ const w = window.innerWidth; return w < 700 ? "phone" : w < 1100 ? "pad" : "pc"; }
/* numbers as the header shows them */
function counts(){ const n = [...document.querySelectorAll("#app header .stats b")].map(b => b.textContent.trim()); return [n[0] || "735", n[1] || "4,506", n[2] || "16,889", String(PARTS.length)]; }
function ver(){ const v = document.querySelector(".ver"), m = v && /v[\d.]+/.exec(v.textContent); return m ? m[0] : ""; }

/* RYU 2026-11-28: before a language is chosen the intro shows the world: Korean title + what the app is for, a world map,
   numbers over all ready languages; the language's own pictures and words come once one is picked */
const W = {title:"바로 쓰는 현지어", sub:"여행·해외봉사 가기 전에, 현지 말 한마디", lead:"인사, 길 묻기, 식당·시장, 도움 주고받기까지. 현지에서 바로 쓰는 말을 원어민 음성, 한글 독음, 한국어 뜻으로 익혀요. 먼저 배울 언어를 골라 주세요.",
  pics:{phone:"img/world/phone.jpg", pad:"img/world/wide.jpg", pc:"img/world/wide.jpg", inst:"img/world/wide.jpg"},
  use:[["여행","인사·길 묻기·식당·시장·숫자"],["해외봉사","만남·소개·도움 주고받기"],["현지 생활","가게·교통·병원·약속"]]};
let WORLD = !!(window.SWL && window.SWL.picked === false);
/* 소개 영상 (RYU 2026-11-29): YouTube 영상 ID 하나만 적으면 첫 화면 아래쪽에 "소개 영상" 칸이 생겨요. 주소 전체를 붙여도 돼요.
   예: "AbCdEfGhIjK" 또는 "https://youtu.be/AbCdEfGhIjK". 비워 두면 칸이 안 보여요. */
const INTRO_VIDEO = "Lbe_MiQBoq8";   /* v1.110.0 RYU 2026-12-08: v2 remake (3:52, no language count, files /mnt/project-files/speakworld/intro-video-v2/) */
const VID = (m => m ? m[1] : "")(/(?:^|v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})(?:[?&#]|$)/.exec(INTRO_VIDEO.trim()));
/* v1.28.0 (RYU 2026-12-02, like JeyCampus): the video is its own section near the page bottom, after the menus and before the
   install box. A picture with a play button until it is tapped; then the YouTube player takes its place right there */
/* v1.86.0 RYU 2026-12-05: on PC (landscape) the video is on the left and the photos stand in a column on its right (side = their html) */
function video(cls, side){ const yt = `<button type="button" class="ytv" data-yt="${VID}" aria-label="소개 영상 재생"><img src="img/intro-video.webp?v=2" alt="SpeakWorld 소개 영상" width="960" height="540" loading="lazy"><span class="ytplay" aria-hidden="true"></span><span class="ytlen">3:52 · 한국어</span></button>`;
  return VID ? `<div class="${cls || "sec"} vsec"><div class="sh"><div><h2>소개 영상 <span class="kosub">SpeakWorld 둘러보기 · 3:52</span></h2></div></div>${side ? `<div class="vrow">${yt}${side}</div>` : yt}</div>` : (side || ""); }
/* 제안·신청하기 (v1.4.0, RYU 2026-11-30): a public board (board.js, loaded on the first tap; posts in the SpeakWorld sheet, tab 제안) */
const BOARD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
function heroBtns(){ return `<div class="hbtns"><button type="button" class="vbtn sbtn" data-act="board"><span class="vp">${BOARD_ICON}</span>제안·신청하기</button></div>`; }
let boardLoading = false;
function boardOpen(){ stopSample(); const go = () => window.SW_BOARD && window.SW_BOARD.open(box && box.classList.contains("dk"));
  if (window.SW_BOARD){ go(); return; } if (boardLoading) return; boardLoading = true;
  const sc = document.createElement("script"); sc.src = "board.js?v=" + ver().slice(1); sc.onload = () => { boardLoading = false; go(); };
  sc.onerror = () => { boardLoading = false; sc.remove(); toast("인터넷에 연결되면 열 수 있어요"); }; document.body.appendChild(sc); }
function vidPlay(b){ stopSample(); if (navigator.onLine === false){ toast("인터넷에 연결되면 볼 수 있어요"); return; }
  const f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.yt + "?autoplay=1&rel=0&playsinline=1&cc_load_policy=0";
  f.title = "SpeakWorld 소개 영상"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
  const w = document.createElement("div"); w.className = "ytv on"; w.appendChild(f); b.replaceWith(w); }
const num = v => +String(v || 0).replace(/,/g, "");
function worldCopy(){ const R = SWL.list.filter(l => l.ready), sum = k => lfmt(R.reduce((t, l) => t + num(l[k]), 0));
  return `
  <span class="badge">${SWL.list.slice(0, 4).map(l => `<span lang="${l.code}" style="font-family:'SW Names',${esc(l.f)},var(--ko)">${esc(l.greet)}</span>`).join(" · ")}</span>
  <h1 class="wt">${esc(W.title)}</h1>
  <p class="losub">${esc(W.sub)}</p>
  <p class="lead">${esc(W.lead)}</p>
  <div class="stats"><div><b>${R.length}</b><span>언어</span></div><div><b>${sum("b")}</b><span>${x.st[0]}</span></div><div><b>${sum("w")}</b><span>${x.st[1]}</span></div><div${lhide(true)}><b data-learners="a">${learners(true)}</b><span>${x.st[3]}</span></div></div>${heroBtns()}`; }
function uses(){ return `<div class="uses">${W.use.map((u, i) => `<div class="use"><span class="ui">${[ICON.plane, ICON.hands, ICON.home][i]}</span><b>${esc(u[0])}</b><small>${esc(u[1])}</small></div>`).join("")}</div>`; }
/* v1.105.0 (RYU 2026-12-07, chose G3 + 사진·국기): a country icon (the phone hero photo in a rounded square + the round flag) at the right of the title,
   under the language pill. Phone also gets one small line "무료 · 광고 없음 · 오프라인 사용" under the yellow line (PC/iPad don't). CSS end of intro.css */
/* v1.105.2 (RYU 2026-12-07 "영어에 자동차만 한 대는 안 어울림"): a language may have its own icon photo (ICO), else the phone hero photo.
   en = Statue of Liberty, RYU's own photo (2004), brightened. */
const ICO = {en: "img/en/liberty-icon.jpg"};
function hIcon(){ return `<span class="hico" aria-hidden="true"><img src="${ICO[LANG.code] || PIC.phone}" alt=""><i class="hflg"><img src="img/flag/${LANG.code}.svg" alt="" onerror="this.parentNode.remove()"></i></span>`; }
function heroCopy(){ if (WORLD) return worldCopy(); const c = counts(); return `
  <div class="hid"><div class="hidt"><h1 lang="${LANG.code}">${esc(LANG.title)}</h1>
  <p class="losub">${esc(x.losub)}</p>${devOf() === "phone" ? `<p class="htag">무료 · 광고 없음 · 오프라인 사용</p>` : ""}</div>${hIcon()}</div>
  <p class="lead">${esc(x.lead)}</p>
  <div class="stats">${c.slice(0, 3).map((n, i) => `<div><b>${esc(n)}</b><span>${x.st[i]}</span></div>`).join("")}<div${lhide()}><b data-learners="l">${learners()}</b><span>${x.st[3]}</span></div></div>${heroBtns()}`; }

/* RYU 2026-11-28: "메뉴" out, "학습자" last = devices counted by the anonymous stats (same number as 도움말 > 통계), from the saved copy at once, then refreshed once per visit */
/* v1.2.6 RYU 2026-11-29: a language's page counts only that language's learners (same as its 도움말 > 사용 통계); the world page counts all languages */
const LRN = {}, LRNF = {};
const lfmt = n => Number(n).toLocaleString("en-US");
const lkey = all => all ? "speakworld-statsall" : LK+"statspage";
/* v1.3.1 RYU 2026-11-30: a saved copy counts only if it is this language's (d.tl); copies saved before v1.2.6 hold all languages (113) -> "–" until the answer comes */
const mine = (d, all) => !!(d && d.totals && (all ? !d.tl : d.tl === LANG.code));
function learners(all){ const k = all ? "a" : "l"; if (LRN[k] == null){ try { const d = JSON.parse(localStorage.getItem(lkey(all)) || "null"); if (mine(d, all) && d.totals.devices) LRN[k] = +d.totals.devices; } catch (e) {} getLearners(all); } return LRN[k] ? lfmt(LRN[k]) : ""; }
/* v1.28.0 (RYU 2026-12-02, = JeyCampus v1.55.0): while the number is not known (first visit, offline) the learners box is hidden, not "–"; it shows when the number comes */
function lhide(all){ return learners(all) ? "" : " hidden"; }
function getLearners(all){ const k = all ? "a" : "l"; if (LRNF[k]) return; LRNF[k] = true; try { if (typeof STATS_URL === "undefined" || !STATS_URL || !navigator.onLine) return;
  fetch(STATS_URL + "?stats=1" + (all ? "" : "&tl=" + LANG.code), {cache: "no-store"}).then(r => r.json()).then(d => { if (!mine(d, all)) return; try { localStorage.setItem(lkey(all), JSON.stringify(d)); } catch (e) {}
    if (d.totals.devices){ LRN[k] = +d.totals.devices; document.querySelectorAll("#intro [data-learners" + (all ? "=a" : "=l") + "]").forEach(b => { b.textContent = lfmt(LRN[k]); if (b.parentElement) b.parentElement.hidden = false; }); } }).catch(() => {}); } catch (e) {} }
function brand(){ return `<div class="brand"><img src="icon-192.png" alt=""><div><b>SpeakWorld</b><span>바로 쓰는 현지어</span></div></div>`; }
/* SpeakWorld (RYU 2026-11-28, option C like JeyCampus): choose the language on this page. A ready language other than the
   current one starts the app again with its pack (langs.js switchTo); the others show "준비 중". From 9 languages: a search box. */
const SWL = window.SWL || {list: [], cur: LANG.code, switchTo(){}};
function langPill(){ return `<button type="button" class="lpill" data-act="langs" aria-label="${WORLD ? "배울 언어 고르기" : `배울 언어: ${esc(LANG.name)}. 바꾸기`}">${ICON.globe}${WORLD ? "언어 고르기" : esc(LANG.name)}<svg class="cv" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 7 6-7z" fill="currentColor"/></svg></button>`; }
/* v1.43.0 RYU 2026-12-03: online, the language list goes by learners (most first) from the anonymous stats (all languages, d.langs = [[code, learners, lessons]]);
   offline or before any numbers: the fixed order of langs.js. Ties keep the langs.js order. The order comes from the saved copy at once (no waiting); the fresh numbers are only saved for the next time, so rows never move on screen. */
function lrank(){ if (typeof navigator !== "undefined" && navigator.onLine === false) return null; let d = null; try { d = JSON.parse(localStorage.getItem(lkey(true)) || "null"); } catch (e) {}
  if (!mine(d, true) || !Array.isArray(d.langs) || !d.langs.length) return null; const m = {}; d.langs.forEach(r => { if (r && r[0]) m[r[0]] = +r[1] || 0; }); return m; }
function lorder(){ const L = SWL.list.slice(), m = lrank(); if (!m) return L; const ix = new Map(L.map((l, i) => [l.code, i]));
  return L.sort((a, b) => (m[b.code] || 0) - (m[a.code] || 0) || ix.get(a.code) - ix.get(b.code)); }
/* v1.48.0 RYU 2026-12-03: on PC the Korean name is followed by " · 120명" (learners, small); only when the numbers are known (online), CSS hides it on phone/pad */
function lcnt(c){ const m = lrank(); return m && m[c] ? `<span class="lcnt"> · ${lfmt(m[c])}명</span>` : ""; }
function langCard(n){ const L = lorder(); getLearners(true);   // fixed order = langs.js (RYU 2026-11-28); online = most learners first (RYU 2026-12-03)
  return `<div class="lcard langs" id="ilangs"><div class="sh">${n ? `<span class="n">${n}</span>` : ""}<span class="ph lph" aria-hidden="true">${ICON.globe}</span><div><h2>배울 언어 고르기</h2><p>진도·설정은 언어마다 따로 저장</p></div></div>
  ${L.length >= 15 ? `<input class="lq" type="search" placeholder="언어 찾기 (예: 태국어)" aria-label="언어 찾기">` : ""}
  <div class="llist${L.length > 14 ? " dense" : ""}" role="radiogroup" aria-label="배울 언어">${L.map(l => { const on = !WORLD && l.code === SWL.cur;
    return `<button type="button" class="lrow${on ? " on" : ""}" role="radio" aria-checked="${on}" data-lang="${l.code}" data-q="${esc((l.ko + " " + l.native + " " + l.code).toLowerCase())}" style="--c:${l.c};--s:${l.s}"${l.ready ? "" : " disabled"}>
     <span class="lcc">${l.code.toUpperCase()}</span><span class="lnm"><span class="lnat" lang="${l.code}" style="font-family:'SW Names',${esc(l.f)},var(--ko)">${esc(l.native)}</span><small>${esc(l.ko)}${lcnt(l.code)}</small></span>
     ${l.ready ? `<span class="ldot" aria-hidden="true">${ICON.check}</span>` : `<span class="lsoon">준비 중</span>`}</button>`; }).join("")}</div></div>`; }
function free(long){ return `<span class="freepill"><i></i>${x.free}${long ? ` · <span class="lo">${esc((SWL.get(LANG.code) || {}).greet || "")}</span>` : ""}</span>`; }
function step(n, k, note){ return `<div class="sh">${n ? `<span class="n">${n}</span>` : ""}<div><h2>${esc(x[k])}${LO[k] && !WORLD ? ` <span class="kosub lo">${LO[k]}</span>` : ""}</h2>${note ? `<p>${esc(x[note])}</p>` : ""}</div></div>`; }
function seg(name, opts, cur, cls){ return `<div class="seg${cls ? " " + cls : ""}" role="group">${opts.map(([v, l]) => `<button type="button" data-${name}="${v}" class="${String(v) === String(cur) ? "on" : ""}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join("")}</div>`; }
function pass(withCta){
  return `<div class="pass">
  <div class="passhead"><span class="ph pgear" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span><div><div class="pn">${esc(x.pass)}<small class="lo">${LO.pass}</small></div></div></div>
  <div class="scarf"></div>
  <div class="passbody">
   <div class="row"><div class="lab">${esc(x.rep)}<small>몇 번 들을지</small></div>${seg("rep", [1,2,3,4,5,0].map(n => [n, n ? n + "회" : "∞"]), rep())}</div>
   <div class="row full"><div class="rate"><div class="lab">${esc(x.spd)}<small>느리게 · 빠르게</small></div><div class="rtrack"><input type="range" min="0.7" max="2" step="0.1" value="${rate()}" data-rate aria-label="${esc(x.spd)}"><div class="ticks" aria-hidden="true">${[0.7, 1, 1.5, 2].map(v => `<span style="left:${((v - 0.7) / 1.3 * 100).toFixed(2)}%">${v.toFixed(1)}</span>`).join("")}</div></div><output>×${(+rate()).toFixed(1)}</output></div></div>
   <div class="row full">${window.AVOL && AVOL.row ? AVOL.row(x.vol) : ""}</div>
   ${wsOK() ? `<div class="row vc"><div class="lab">단어 띄우기<small>붙어 쓰는 문장을 단어마다 띄어서 보기</small></div><button type="button" class="sw${wsOn() ? " on" : ""}" data-ws role="switch" aria-checked="${wsOn()}" aria-label="단어 띄우기"></button></div>` : ""}
   <div class="row vc"><div class="lab">${esc(x.voice)}<small>${esc(x.voiceN)}</small></div><button type="button" class="sw${voice() ? " on" : ""}" data-voice role="switch" aria-checked="${voice()}" aria-label="${esc(x.voice)}"></button></div>
   <div class="sample"><button type="button" class="play" data-act="sample" aria-label="${esc(x.listen)}">${playing ? ICON.stop : ICON.play}</button><div><div class="s1 lo">${esc(SAMPLE_LO)}</div><div class="s2 sfit"><span>${esc(SAMPLE_RD)}</span> <span class="sm"><i class="sep">· </i>${esc(SAMPLE_KO)}</span></div></div></div>
   <div class="row"><div class="lab">${esc(x.theme)}<small>밝기</small></div>${seg("theme", [["auto", x.th[0]], ["light", x.th[1]], ["dark", x.th[2]]], theme(), "txt")}</div>
   <div class="row"><div class="lab">${esc(x.fz)}<small>읽기 편하게</small></div>${seg("fz", [[0.9, "A−"], [1, "A"], [1.15, "A+"], [1.3, "A++"]], fz())}</div>
  </div>
  ${withCta ? `<div class="passcta">${cta()}</div>` : ""}
 </div>`; }
function how3(){ return `<div class="how3">${x.h3.map((h, i) => `<div class="hstep"><span class="k">${x.h3k[i]}</span><img src="img/ele/${h[2]}.webp" alt=""><b>${esc(h[0])}</b><small>${h[1].indexOf("·") < 0 ? esc(h[1]) : esc(h[1]).split("·").map((t, j, a) => `<span class="hnw">${t}${j < a.length - 1 ? "·" : ""}</span>`).join("<wbr>")}</small></div>`).join("")}</div>`; }
function menus(){ const tile = (m, i) => `<button type="button" class="mt${i >= LEARN ? " live" : ""}" data-area="${m[0]}"><span class="g${new RegExp("[" + LANG.chars + "]").test(m[1]) ? " lo" : ""}">${esc(m[1])}</span><span class="t"><b>${esc(m[2])}</b><small>${esc(m[3])}</small></span></button>`;
  const odd = (h, n) => n % 2 ? h.replace(/class="mt([^"]*)"(?![\s\S]*class="mt)/, 'class="mt$1 oe"') : h;   /* v1.13.0: an odd group's last tile takes the full row on the phone */
  return `<div class="menus" data-r="${MENUS.length % 3}"><div class="mgl">${esc(x.learn)}</div>${odd(MENUS.slice(0, LEARN).map(tile).join(""), LEARN)}<div class="mgl ml2">${esc(x.live)}</div>${odd(MENUS.slice(LEARN).map((m, i) => tile(m, i + LEARN)).join(""), MENUS.length - LEARN)}</div>`; }
function osTabs(dev){ const o = dev === "phone" ? [["ios","iPhone"],["android","Android"]] : dev === "pad" ? [["ipad","iPad"],["atab","Android"]] : [["chrome","Chrome · Edge"],["safari","Mac Safari"]];
  return `<div class="otabs" role="group">${o.map(([k, l]) => `<button type="button" data-os="${dev}:${k}" class="${os[dev] === k ? "on" : ""}">${l}</button>`).join("")}</div>`; }
function steps(dev){ const k = os[dev] === "atab" ? "android" : os[dev]; return `<ol class="steps">${x.steps[k].map(s => `<li><span>${kb(s)}</span></li>`).join("")}</ol>` + (k === "ipad" || isIPad ? IPTIP : ""); }
/* v1.71.5 (RYU 2026-12-04): on iPad the top edge of the lesson page looks blurred (iPadOS 26 draws it; a web app cannot turn it off).
   The iPad setting 투명도 줄이기 removes it completely (RYU checked), so the iPad steps end with this tip (also on a real iPad wide enough for the PC layout). */
/* v1.99.2 RYU 2026-12-07: the tip starts with an ⓘ 참고 icon */
const IPTIP = `<p class="iptip"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg></i><span>iPad에서 화면 위쪽이 흐리게 보이면: 설정 → 손쉬운 사용 → 디스플레이 및 텍스트 크기 → ‘투명도 줄이기’를 켜요.</span></p>`;
function detectChip(dev){ const name = {phone:{ios:"iPhone · Safari",android:"Android · Chrome"},pad:{ipad:"iPad · Safari",atab:"Android 태블릿"},pc:{chrome:"PC · Chrome/Edge",safari:"Mac · Safari"}}[dev][os[dev]];
  return `<span class="detect"><i>${dev === "pc" ? ICON.pc : ICON.phone}</i>${esc(x.det)}: <b>${name}</b></span>`; }
function downloads(dev){ const ios = (dev === "phone" && os.phone === "ios") || (dev === "pad" && os.pad === "ipad") || (dev === "pc" && os.pc === "safari");
  const hasAudio = !WORLD && !!document.querySelector(".dlp a.dla");
  return `<div class="dls">
   <div class="dl"><span class="ic"><img src="icon-192.png" alt=""></span><span class="tx"><b>${esc(x.dla)}</b><small>${esc(x.dlad)}</small></span>${standalone ? '<span class="go ok">✓ 설치됨</span>' : `<button type="button" class="go y" data-act="${ios ? "how" : "install"}">${esc(x.inst)}</button>`}</div>
   ${hasAudio ? `<div class="dl"><span class="ic">${ICON.audio}</span><span class="tx"><b>${esc(x.dlv)}</b><small>${esc(x.dlvd)}</small><small class="dlmsg" data-dlmsg></small></span><button type="button" class="go" data-act="audio">${esc(x.save)}</button></div>` : ""}
   ${LANG.poster && !WORLD ? `<div class="dl"><span class="ic"><img class="pst" loading="lazy" src="${LANG.poster.replace("poster.webp", "poster-ic.webp")}" alt=""></span><span class="tx"><b>${esc(x.dlp)}</b><small>${esc(x.dlpd)}</small></span><a class="go" href="${LANG.poster}" download="SpeakWorld-poster.webp">${esc(x.dl)}</a></div>` : ""}
  </div>`; }
/* v1.85.0 RYU 2026-12-05: every page section starts with the same left "| title" (설치 방법 had none; 소개 영상 was centred);
   the two cards (배울 언어 고르기, 나의 학습 설정) carry their own coloured top instead, so the phone's "재생 설정" title above the settings card is gone */
/* v1.87.0 RYU 2026-12-05 "설치 방법 글씨들이 산만하게 흩어진 느낌, 그룹핑": the install area = cards with the same pale top band + icon box
   as the language/settings cards: 홈 화면에 설치 (device, OS tabs, steps) · 휴대폰으로 열기 (PC only: QR + address) · 내려받기 (one card,
   rows split by hairlines; the address is its last row on phone/iPad). CSS end of intro.css. */
function igrp(cls, ico, t, sub, body){ return `<section class="ig ${cls}"><div class="igh"><span class="igi">${ico}</span><div><h3>${t}</h3>${sub ? `<p>${sub}</p>` : ""}</div></div><div class="igb">${body}</div></section>`; }
/* v1.99.2 (RYU 2026-12-07 "PC인데 세로 화면에서는 iPad 잡힌다"): the install steps follow the real device (REAL, from the browser's own
   name + touch points), not the window width; the width only picks the page layout. A PC in a tall/narrow window keeps PC steps,
   a real iPad (also iPadOS's Mac name + touch) keeps iPad steps even in the PC layout. */
const RDEV = REAL === "ios" || REAL === "android" ? "phone" : REAL === "ipad" || REAL === "atab" ? "pad" : "pc";
function instBox(dev){ const pc = dev === "pc", d = RDEV;
  return `<div class="inst igrid">${igrp("igs", ICON.inst, esc(x.it2), esc(x.its), detectChip(d) + osTabs(d) + steps(d))}${pc ? igrp("igq", ICON.phone, esc(x.qr), esc(x.qrd), `<div class="qrbox"><img src="img/qr.svg" alt="QR ${URL_APP}"></div>${addr()}`) : ""}${igrp("igd", ICON.audio, esc(x.dlt), (WORLD ? [] : ["앱", !WORLD && document.querySelector(".dlp a.dla") && "음성", LANG.poster && !WORLD && "포스터", !pc && "주소"]).filter(Boolean).join(" · "), downloads(d) + (pc ? "" : addr()))}</div>`; }
function ihead(){ return `<div class="sec ihd"><div class="sh"><div><h2>설치 방법 <span class="kosub">앱 설치 · 음성 저장 · 포스터</span></h2></div></div></div>`; }
function addr(){ return `<div class="addr"><span class="au">${URL_APP}</span><button type="button" data-act="copy">${esc(x.copy)}</button></div>`; }
function foot(pic){ return `<div class="foot">${pic ? `<img src="img/ele/try.webp" alt="">` : ""}<div><b>SpeakWorld</b> · ${WORLD ? esc(W.title) : `<span class="lo">${esc(LANG.title)}</span>`}<div>${esc(WORLD ? "여러 나라 말을 배우는 모든 분께 무료로." : x.foot)}</div><div>${URL_APP} · ${esc(ver())} · Copyleft</div></div></div>`; }
function cta(){ const dot = `<span class="bp">${ICON.play}</span>`; /* v1.49.1 RYU: PC/iPad start button = the phone's pill (play dot + label) */ if (WORLD) return `<button type="button" class="btn pri pill" data-act="langs">${dot}배울 언어 고르기</button>`; return `<button type="button" class="btn pri pill" data-act="start">${dot}${esc(LANG.name)} 공부 ${esc(x.start)}</button>`; }
/* v1.83.0 RYU 2026-12-05 (chose mockup B): 설치 방법 + start pinned to the bottom of the screen in one small floating glass capsule
   (phone, iPad, PC); the copies inside the page (PC hero, iPad under the cards, world PC hero) are gone, the top band keeps its start button.
   Already installed (standalone): the start button only. CSS end of intro.css. */
function dock(dev){ const dot = `<span class="bp">${ICON.play}</span>`;
  const go = WORLD ? `<button type="button" class="btn pri dgo" data-act="langs">${dot}배울 언어 고르기</button>`
    : `<button type="button" class="btn pri dgo" data-act="start">${dot}${esc(LANG.name)} 공부 ${dev === "P" ? "시작" : esc(x.start)}</button>`;
  const how = standalone ? "" : `<button type="button" class="btn dhow" data-act="how"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>${esc(x.how)}</button>`;
  return `<div class="dock"><div class="dk-in">${how}${go}</div></div>`; }

/* ===== v1.120.0 (RYU 2026-12-09, mockup A+ "한 화면"): a chosen language's intro = ONE screen on PC/iPad (the phone scrolls a little):
   left = the language title, 4 numbers, the most-opened lessons (anonymous stats; first lessons when there are none yet);
   right = "나의 <language>" card: streak, progress ring + this week's days, the main settings drawn as pictures (tap = change),
   the next lesson and the yellow start button. Everything else opens from the bottom band (like the lesson's dock) in a sheet above it:
   언어 · 학습 설정 · 메뉴 · 공부 방법 · 통계 · 소개 영상 · 설치 방법 · 제안. The world screen (no language yet) keeps the old page. CSS end of intro.css. */
let SH = "";   // the open sheet: lang set menu how video inst, "" = none
const OI = {
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
 video:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>',
 dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l6-6 4 4 6-7"/></svg>',
 ar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'};
const og = (f, d) => { try { return f(); } catch (e) { return d; } };   // app.js globals may be missing in a broken pack: the card still draws
const subOfB = id => og(() => Object.values(SUBS).find(s => s.b.includes(id)), null);
const bko = id => og(() => bname(id), id), blo = id => og(() => (BLAB[id] || [])[1] || "", "");
const bpic = id => { const s = subOfB(id); return og(() => s && SUBPIC[s.id] || "", ""); };
/* the most-opened lessons of this language (the saved anonymous stats, d.top); none yet -> the first lessons of the first menu */
function oPop(){ let d = null; try { d = JSON.parse(localStorage.getItem(lkey(false)) || "null"); } catch (e) {}
  const fix = c => { c = String(c || ""); const m = /^([a-z]{2,3}):(.*)$/.exec(c); if (m){ if (m[1] !== LANG.code) return ""; c = m[2]; } return c; };
  const o = {}; if (mine(d, false) && Array.isArray(d.top)) d.top.forEach(r => { const k = fix(r && r[0]); if (og(() => B[k] && !B[k].info, false)) o[k] = (o[k] || 0) + (+r[1] || 0); });
  const top = Object.keys(o).map(k => [k, o[k]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (top.length >= 3) return {t: "많이 연 묶음", s: "함께 배우는 사람들 기준", L: top};
  return {t: "여기부터 시작해요", s: "첫 메뉴의 첫 묶음들", L: og(() => PARTS[0].subs.slice(0, 3).map(s => [s.b[0], 0]), [])}; }
function oPopHtml(){ const p = oPop(); if (!p.L.length) return "";
  return `<div class="opop"><h4>${esc(p.t)}<small>${esc(p.s)}</small></h4><div class="opcs">${p.L.map((r, i) => `<button type="button" class="opc" data-act="go:${esc(r[0])}"><span class="oart" aria-hidden="true">${bpic(r[0])}</span><span class="ork">${i + 1}</span>${r[1] ? `<span class="oct">${OI.up}${lfmt(r[1])}</span>` : ""}<span class="obt"><u>${esc(r[0])}</u><b>${esc(bko(r[0]))}</b>${blo(r[0]) ? `<small class="lo">${esc(blo(r[0]))}</small>` : ""}</span></button>`).join("")}</div></div>`; }
/* my study (app.js: SEEN DAYS TD LORDER isSeen MINE) */
function oMine(){ const L = og(() => LORDER(), []), pr = og(() => MINE.prog(L, isSeen), {n: 0, all: L.length, pct: 0}), stk = og(() => MINE.streak(DAYS), 0), t = og(() => today(), {s: {}, q: 0});
  const at = og(() => L.indexOf(curBun()), -1), nx = pr.n ? og(() => MINE.next(L, at, isSeen), L[0]) : L[0];
  const days = []; const per = {}; og(() => Object.values(SEEN).forEach(d => { per[d] = (per[d] || 0) + 1; }), 0);
  const dset = new Set(og(() => DAYS, [])); const wk = ["일","월","화","수","목","금","토"];
  for (let i = 6; i >= 0; i--){ const dt = new Date(); dt.setDate(dt.getDate() - i); const k = MINE.day(dt); const n = per[k] || 0, on = dset.has(k);
    days.push([i ? wk[dt.getDay()] : "오늘", on ? Math.min(100, 28 + n * 18) : 0, !i]); }
  return {L, pr, stk, t, nx, days, tl: Object.keys(t.s || {}).length, rv: og(() => revKeys().length, 0)}; }
function oRing(p){ const R = 48, C = 2 * Math.PI * R, f = Math.max(p ? .012 : 0, Math.min(1, p / 100));
  return `<span class="oring" aria-hidden="true"><svg viewBox="0 0 112 112"><circle cx="56" cy="56" r="${R}" class="ort"/><circle cx="56" cy="56" r="${R}" class="orf" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}"/></svg></span>`; }
function oGauge(v){ const a = Math.PI * (1 - (v - .7) / 1.3), x = 42 + 28 * Math.cos(a), y = 42 - 28 * Math.sin(a);
  return `<svg class="ogau" viewBox="0 0 84 46" aria-hidden="true"><path d="M8 42a34 34 0 0 1 68 0" class="ogt"/><path d="M8 42a34 34 0 0 1 ${(34 - 34 * Math.cos(a)).toFixed(1)} ${(-34 * Math.sin(a)).toFixed(1)}" class="ogf"/><line x1="42" y1="42" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="ogn"/><circle cx="42" cy="42" r="5" class="ogc"/></svg>`; }
const RATES = [0.7, 0.8, 0.9, 1, 1.2, 1.5, 2], FZS = [0.9, 1, 1.15, 1.3];
function oSets(){ const r = +rep(), v = +rate(), tile = og(() => SWL.get(LANG.code).tile, LANG.code.toUpperCase()), f = +fz();
  const word = v < .95 ? "느리게" : v > 1.05 ? "빠르게" : "보통";
  return `<div class="osets">
  <button type="button" class="ost" data-act="t:rep" aria-label="반복 ${r ? r + "회" : "계속"}, 눌러서 바꾸기"><span class="olb"><b>${esc(x.rep)}</b><span class="otap">눌러서 바꾸기</span></span><span class="odots">${[1,2,3,4,5].map(i => `<i class="${!r || i <= r ? "on" : ""}"></i>`).join("")}<em>${r ? r + "회" : "∞"}</em></span></button>
  <button type="button" class="ost" data-act="t:spd" aria-label="배속 ×${v.toFixed(1)}, 눌러서 바꾸기"><span class="olb"><b>${esc(x.spd)}</b></span><span class="ogw">${oGauge(v)}<em>×${v.toFixed(1)}<small>${word}</small></em></span></button>
  <button type="button" class="ost" data-act="t:voice" role="switch" aria-checked="${voice()}" aria-label="${esc(x.voice)}"><span class="olb"><b>${esc(x.voice)}</b><span class="otg${voice() ? " on" : ""}"></span></span><span class="oflow${voice() ? "" : " off"}"><span class="ol" lang="${LANG.code}">${esc(tile)}</span><i>${OI.ar}</i><span class="ok">뜻</span><i>${OI.ar}</i><span class="ol" lang="${LANG.code}">${esc(tile)}</span></span></button>
  <button type="button" class="ost" data-act="t:fz" aria-label="${esc(x.fz)}, 눌러서 바꾸기"><span class="olb"><b>${esc(x.fz)}</b></span><span class="osz">${FZS.map((z, i) => `<span class="${Math.abs(z - f) < .01 ? "on" : ""}" style="font-size:${15 + i * 5}px">가</span>`).join("")}</span></button>
 </div>`; }
function oCard(){ const m = oMine(), first = !m.pr.n, nx = m.nx;
  const wk = `<div class="owk">${m.days.map(d => `<span class="${d[2] ? "td" : ""}"><i style="--h:${d[1]}%"></i>${d[0]}</span>`).join("")}</div>`;
  return `<div class="ome"><img class="elep" src="img/ele/main.webp" alt="">
  <div class="omh"><div><h3>나의 ${esc(LANG.name)}</h3><p>기록은 이 기기에만 저장돼요</p></div>${m.stk ? `<span class="ofire">🔥 <b>${m.stk}</b>일 <em>연속</em></span>` : ""}<button type="button" class="omore" data-act="sh:set">${OI.gear}모든 설정</button></div>
  <div class="oprog"><span class="orw">${oRing(m.pr.pct)}<span class="opct"><b>${m.pr.pct}%</b><small>내 진도</small></span></span>
   <div class="opi"><div class="obig"><b>${lfmt(m.pr.n)}</b> / ${lfmt(m.pr.all)} 묶음 ${first ? "· 아직 시작 전이에요" : "열어 봤어요"}</div>${wk}
    <div class="omini"><span>오늘 <b>${m.tl}</b>묶음</span>${m.t.q ? `<span>퀴즈 <b>${m.t.q}</b>번</span>` : ""}${m.rv ? `<span>복습할 단어 <b>${m.rv}</b></span>` : ""}</div></div></div>
  ${oSets()}
  ${nx ? `<button type="button" class="onx" data-act="go:${esc(nx)}"><span class="oart" aria-hidden="true">${bpic(nx)}</span><span class="onxt"><small>${first ? "첫 묶음" : "다음 새 묶음"}</small><b><u>${esc(nx)}</u>${esc(bko(nx))}</b>${blo(nx) ? `<span class="lo">${esc(blo(nx))}</span>` : ""}</span></button>` : ""}
  <button type="button" class="ogo" data-act="${nx ? "go:" + esc(nx) : "start"}"><span class="bp">${ICON.play}</span>${first ? esc(LANG.name) + " 공부 시작하기" : "이어서 공부하기"}</button>
 </div>`; }
function oDock(d){ const P = d === "phone", b = (k, ic, t, tp) => `<button type="button" class="odb${SH === k ? " on" : ""}" data-act="${k.indexOf(":") < 0 && k !== "stats" && k !== "board" ? "sh:" + k : k}"${SH === k ? ' aria-pressed="true"' : ""}>${ic}<span>${t}</span></button>`;
  const n = og(() => SWL.list.filter(l => l.ready).length, 0);
  const lang = `<button type="button" class="odb olang${SH === "lang" ? " on" : ""}" data-act="sh:lang" aria-label="배울 언어 바꾸기"><span class="ofl"><img src="img/flag/${LANG.code}.svg" alt="" onerror="this.remove()"></span><span class="olt"><b>${esc(LANG.name)}</b><small>${n ? n + "개 언어 중" : "언어 바꾸기"}</small></span></button>`;
  const it = P ? [b("set", OI.gear, "설정"), b("menu", OI.grid, "메뉴"), b("stats", OI.chart, "통계"), VID ? b("video", OI.video, "영상") : "", b("inst", OI.dl, "설치")]
    : [b("set", OI.gear, "학습 설정"), b("menu", OI.grid, "메뉴"), b("how", OI.book, "공부 방법"), b("stats", OI.chart, "통계"), VID ? b("video", OI.video, "소개 영상") : "", b("inst", OI.dl, "설치 방법"), b("board", BOARD_ICON, "제안·신청")];
  return `<nav class="odock" aria-label="첫 화면 단추"><div class="odk">${lang}<i class="osep"></i>${it.join("")}</div></nav>`; }
function oSheet(d){ if (!SH) return ""; let h = "";
  if (SH === "lang") h = langCard(0);
  else if (SH === "set") h = pass(false);
  else if (SH === "menu") h = `<div class="sec">${step(0, "inside")}${menus()}</div>` + (d === "phone" ? `<div class="sec">${step(0, "s2", "s2n")}${how3()}</div><div class="sec">${heroBtns()}</div>` : "");
  else if (SH === "how") h = `<div class="sec">${step(0, "s2", "s2n")}${how3()}</div>`;
  else if (SH === "video") h = video("sec");
  else if (SH === "inst") h = ihead() + instBox(d) + foot(false);
  return `<div class="oshd" data-act="sh:"></div><div class="osh osh-${SH}" role="dialog" aria-modal="true"><button type="button" class="oshx" data-act="sh:" aria-label="닫기">${OI.x}</button><div class="oshb">${h}</div></div>`; }
function one(d){ const c = counts(), ln = learners(); return `
 <div class="one"><img class="obg" src="${d === "phone" ? PIC.phone : PIC.pc}" alt="">
  <div class="otop">${brand()}<span class="ofree">무료 · 광고 없음 · 오프라인 사용</span></div>
  <div class="omain">
   <div class="ocopy">
    <div class="hid"><div class="hidt"><h1 lang="${LANG.code}">${esc(LANG.title)}</h1><p class="losub">${esc(x.losub)}</p></div>${hIcon()}</div>
    ${d === "pc" ? `<p class="olead">${esc(x.lead)}</p>` : ""}
    <div class="onums">${c.slice(0, 3).map((n, i) => `<div><b>${esc(n)}</b><span>${x.st[i]}</span></div>`).join("")}<div class="olv"${ln ? "" : " hidden"}><b data-learners="l">${ln}</b><span>${x.st[3]}</span></div></div>
    ${d === "phone" ? "" : oPopHtml()}
   </div>
   ${oCard()}
   ${d === "phone" ? oPopHtml() : ""}
  </div>
  ${oDock(d)}
 </div>
 ${oSheet(d)}`; }
function oAct(a){
  if (a.startsWith("sh:")){ const k = a.slice(3); stopSample(); SH = SH === k ? "" : k; render(); return true; }
  if (a.startsWith("go:")){ const id = a.slice(3); SH = ""; close(); setTimeout(() => { try { goto(id); } catch (e) {} top0(); }, 0); return true; }
  if (a === "stats"){ SH = ""; close(); setTimeout(() => { try { goto(HP + "-03-01"); } catch (e) {} top0(); }, 0); return true; }
  if (a === "t:rep"){ const r = +rep(), n = r === 0 ? 1 : r >= 5 ? 0 : r + 1; setRep(n); render(); return true; }
  if (a === "t:spd"){ const v = +rate(), i = RATES.findIndex(z => z > v + .001); setRate(String(i < 0 ? RATES[0] : RATES[i]).replace(/\.0$/, "")); render(); return true; }
  if (a === "t:voice"){ setSayKo(!voice()); render(); return true; }
  if (a === "t:fz"){ const f = +fz(), i = FZS.findIndex(z => z > f + .001); setPref("fz", i < 0 ? FZS[0] : FZS[i]); render(); return true; }
  return false; }

/* v1.49.0 RYU 2026-12-03 (chose mockup C): the intro's top = one full-width band (.tband, white sheet like the main page top bar, 3px line in the
   language colour). PC: three balanced columns — logo | menus in the middle with thin dividers | language + start. Phone/iPad: logo | language. CSS intro.css end. */
/* ---- the three layouts (RYU's own photos in img/intro/) ---- */
function phone(){ return `
 <div class="hero"><img class="bg" loading="lazy" src="${PIC.phone}" alt="">
  <div class="tband"><div class="top">${brand()}${langPill()}</div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="sec">${langCard(0)}</div>
 <div class="sec">${pass(false)}</div>
 <div class="sec">${step(0, "s2")}${how3()}</div>
 <div class="sec"><div class="sh"><div><h2>${esc(x.inside)} <span class="kosub lo">${LO.inside}</span></h2></div></div>${menus()}</div>
 ${video()}
 ${ihead()}${instBox("phone")}
 ${foot(true)}
 ${dock("P")}`; }
function pad(){ return `
 <div class="hero"><img class="bg" loading="lazy" src="${PIC.pad}" alt="">
  <div class="tband"><div class="top">${brand()}<span class="nr">${langPill()}${cta()}</span></div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="wrap">
  <div class="duo"><img class="elep" src="img/ele/main.webp" alt="">
   ${langCard(0)}
   ${pass(false)}
  </div>
  <div class="hblk" style="display:grid;gap:12px"><h2 style="font-size:1.25em">${esc(x.s2)} <span class="kosub lo">${LO.s2}</span></h2>${how3()}</div>
  <div style="display:grid;gap:12px"><h2 style="font-size:1.25em">${esc(x.inside)} <span class="kosub lo">${LO.inside}</span></h2>${menus()}</div>
  ${video("tsec")}
 </div>
 ${ihead()}${instBox("pad")}
 <div class="frow">${foot(false)}<img src="img/ele/happy.webp" alt="" class="frpic"></div>
 ${dock()}`; }
function pc(){ return `
 <div class="hero"><img class="bg" loading="lazy" src="${PIC.pc}" alt=""><span class="glow2"></span>
  <div class="tband"><div class="nav">${brand()}<span class="nm">${[0, 1, LEARN, LEARN + 1].map(i => `<a href="#" data-area="${MENUS[i][0]}">${esc(MENUS[i][2])}</a>`).join("")}</span><span class="nr">${langPill()}${cta()}</span></div></div>
  <div class="hgrid">
   <div class="copy">${heroCopy()}${langCard(0)}</div>
   <div class="passwrap"><img class="elep" src="img/ele/main.webp" alt="">${pass(false)}</div>
  </div></div>
 <div class="band">
  <div class="hblk" style="display:grid;gap:12px;align-content:start"><h2>${esc(x.s2)} <span class="kosub lo">${LO.s2}</span></h2>${how3()}</div>
  <div><h2 style="margin-bottom:12px">${esc(x.inside)} <span class="kosub lo">${LO.inside}</span></h2>${menus()}</div>
  ${video("bsec", `<div class="gal vgal">${PIC.gal.map(g => `<img src="${g[0]}" alt="${esc(g[1])}">`).join("")}</div>`)}
 </div>
 ${ihead()}${instBox("pc")}
 <div class="frow">${foot(false)}<img src="img/ele/happy.webp" alt="" class="frpic"></div>
 ${dock()}`; }

/* the world screen (nothing chosen yet): language card first, how to study, what it is for, install */
function wPhone(){ return `
 <div class="hero"><img class="bg" loading="lazy" src="${W.pics.phone}" alt="">
  <div class="tband"><div class="top">${brand()}${langPill()}</div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="sec">${langCard(0)}</div>
 <div class="sec">${step(0, "s2", "s2n")}${how3()}</div>
 <div class="sec"><div class="sh"><div><h2>이럴 때 써요</h2></div></div>${uses()}</div>
 ${video()}
 ${ihead()}${instBox("phone")}
 ${foot(true)}
 ${dock("P")}`; }
function wPad(){ return `
 <div class="hero"><img class="bg" loading="lazy" src="${W.pics.pad}" alt="">
  <div class="tband"><div class="top">${brand()}<span class="nr">${langPill()}${cta()}</span></div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="wrap">
  <div class="wduo"><img class="elep" src="img/ele/main.webp" alt="">${langCard(0)}<div class="lcard">${step(0, "s2", "s2n")}${how3()}<div class="sh" style="margin-top:6px"><div><h2>이럴 때 써요</h2></div></div>${uses()}</div></div>
  ${video("tsec")}
 </div>
 ${ihead()}${instBox("pad")}
 <div class="frow">${foot(false)}<img src="img/ele/happy.webp" alt="" class="frpic"></div>
 ${dock()}`; }
function wPc(){ return `
 <div class="hero"><img class="bg" loading="lazy" src="${W.pics.pc}" alt=""><span class="glow2"></span>
  <div class="tband"><div class="nav">${brand()}<span class="nm"></span><span class="nr">${langPill()}</span></div></div>
  <div class="hgrid">
   <div class="copy">${heroCopy()}</div>
   <div class="passwrap"><img class="elep" src="img/ele/main.webp" alt="">${langCard(0)}</div>
  </div></div>
 <div class="band">
  <div style="display:grid;gap:14px;align-content:start"><h2>${esc(x.s2)}</h2><p style="margin:0;color:var(--mm);font-size:.92em">${esc(x.s2n)} ${esc(x.s1n)}</p>${how3()}</div>
  <div style="display:grid;gap:14px;align-content:start"><h2>이럴 때 써요</h2><p style="margin:0;color:var(--mm);font-size:.92em">공부보다 현지에서 바로 쓰는 말이 먼저예요.</p>${uses()}</div>
  ${video("bsec")}
 </div>
 ${ihead()}${instBox("pc")}
 <div class="frow">${foot(false)}<img src="img/ele/happy.webp" alt="" class="frpic"></div>
 ${dock()}`; }

/* ---- show, redraw, close ---- */
let box = null, curDev = null;
/* v1.50.3 RYU 2026-12-03: reading · meaning on one line when it fits, otherwise the meaning on its own line (no leading dot) */
/* v1.97.0 (RYU 2026-12-07): the language title stays on one line on phones (shrunk only when needed) and takes at most 2 lines on iPad/PC, no word wider than the column */
function titleFit(){ const f = () => { const h = box && box.querySelector(".hero h1:not(.wt), .ocopy h1"); if (!h) return; h.style.removeProperty("font-size");
  if (!WORLD && h.textContent !== LANG.title) h.textContent = LANG.title;
  const fs = parseFloat(getComputedStyle(h).fontSize);
  if (box.classList.contains("P")){
    if (h.scrollWidth > h.clientWidth + 1){ let n = Math.floor(fs * h.clientWidth / h.scrollWidth * 10) / 10;
      /* v1.105.0 (RYU): beside the icon a long title shrinks only to 24px; still too long -> the language's own name only (Belajar Bahasa Indonesia -> Bahasa Indonesia) */
      if (n < 24 && LANG.title !== SHORT()){ h.textContent = SHORT(); n = h.scrollWidth > h.clientWidth + 1 ? Math.floor(fs * h.clientWidth / h.scrollWidth * 10) / 10 : fs; }
      if (n < fs) h.style.setProperty("font-size", n + "px", "important"); }
    leadFit(); return; }
  /* v1.105.1 (RYU): beside the icon a PC/iPad title first tries ONE line (down to 72%), only then wraps as before */
  h.style.whiteSpace = "nowrap"; let k = fs; while (h.scrollWidth > h.clientWidth + 1 && k > fs * .72){ k -= 1; h.style.setProperty("font-size", k + "px", "important"); }
  if (h.scrollWidth <= h.clientWidth + 1) return;
  if (LANG.title !== SHORT()){ h.textContent = SHORT(); k = fs; h.style.removeProperty("font-size"); while (h.scrollWidth > h.clientWidth + 1 && k > fs * .6){ k -= 1; h.style.setProperty("font-size", k + "px", "important"); } if (h.scrollWidth <= h.clientWidth + 1) return; h.textContent = LANG.title; }   // too long: the language's own name, as on the phone
  h.style.removeProperty("white-space"); h.style.removeProperty("font-size");
  const lh = parseFloat(getComputedStyle(h).lineHeight) || fs * 1.15; let n = fs; while ((h.getBoundingClientRect().height > lh * (n / fs) * 2.5 || h.scrollWidth > h.clientWidth + 1) && n > fs * .5){ n -= 1; h.style.setProperty("font-size", n + "px", "important"); } };
  f(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(f); }
const SHORT = () => { try { return (SWL.get(LANG.code) || {}).native || LANG.title; } catch (e) { return LANG.title; } };
/* v1.105.0 (RYU 2026-12-07 "설명이 4줄이 넘는 것은 조금 줄여서 4줄에"): phone lead at most 4 lines — the font steps down (not under 13px) until it fits */
function leadFit(){ const l = box && box.querySelector(".hero .lead"); if (!l || !box.classList.contains("P")) return; l.style.removeProperty("font-size");
  let fs = parseFloat(getComputedStyle(l).fontSize); const lines = () => Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight));
  while (lines() > 4 && fs > 13){ fs -= .25; l.style.setProperty("font-size", fs + "px", "important"); } }
function sampleFit(){ const f = () => box && box.querySelectorAll(".sfit").forEach(d => { const a = d.firstElementChild, m = d.querySelector(".sm"); if (!a || !m) return; m.classList.remove("wr"); if (m.offsetTop > a.offsetTop + 2) m.classList.add("wr"); }); f(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(f); }
function render(){
  setsDraw();   // v1.107.0: the lesson's settings sheet (phone) shows the same card
  if (!box) return;
  const d = devOf(), y = box.scrollTop;
  box.className = "m " + (d === "phone" ? "P" : d === "pad" ? "T" : "D") + (isDark() ? " dk" : "") + (WORLD ? " w" : " o1") + (!WORLD && SH ? " shon" : "");
  const sy = (box.querySelector(".oshb") || {}).scrollTop || 0;
  box.style.setProperty("--fz", fz());
  { let c = ""; try { c = !WORLD && window.SWL && SWL.get(SWL.cur) && SWL.get(SWL.cur).c || ""; } catch (e) {} if (c) box.style.setProperty("--tbc", c); else box.style.removeProperty("--tbc"); }   // band line colour (v1.49.0)
  box.innerHTML = '<div class="wrapin">' + (WORLD ? (d === "phone" ? wPhone() : d === "pad" ? wPad() : wPc()) : one(d)) + "</div>";
  { const b = box.querySelector(".oshb"); if (b) b.scrollTop = sy; }
  box.scrollTop = d === curDev ? y : 0; curDev = d;
  mirrorDl(); titleFit(); sampleFit(); heroCut(); if (window.elePlace) requestAnimationFrame(() => window.elePlace());   /* v1.116.0 RYU: the mascot back where it was dragged to (app.js) */ if (document.fonts && document.fonts.ready) document.fonts.ready.then(heroCut);
}
/* v1.62.0 (RYU 2026-12-04, = JeyCampus v1.87.0): on PC the top photo stops a little below the top of the language list; the page colour
   runs on below, so the language card and the pass sit on the photo's edge. Offsets are layout px (the html zoom does not change them). */
function heroCut(){ if (!box) return; const h = box.querySelector(".hero"), L = box.querySelector(".copy>.langs .llist");
  if (!h || !L || WORLD || !box.classList.contains("D")){ if (h) h.classList.remove("cut"); return; }
  let y = 0, e = L; while (e && e !== h){ y += e.offsetTop; e = e.offsetParent; }
  if (e !== h){ h.classList.remove("cut"); return; }
  h.style.setProperty("--cut", Math.round(y + 50) + "px"); h.classList.add("cut"); }
function toLangs(){ const c = box && box.querySelector("#ilangs"); if (c) c.scrollIntoView({block: "center"}); }
/* RYU 2026-11-29: Safari 26 blurs the top edge once the page under the intro is scrolled (back from the main page the intro
   had a blurred top, the first one not): the page goes to its top while the intro is open and back to where it was on close */
let pageY = 0;
function mainShow(){ const R = document.documentElement; if (!R.classList.contains("mainwait")) return; R.classList.remove("mainwait");
  try { if (window.PL_RELAYOUT) window.PL_RELAYOUT(); } catch (e) {} }   // what measures the page runs again now that it is laid out (app.js)
function open(where){ if (sbox) setsClose();
  if (box){ if (where === "lang") toLangs(); return; }
  try { if (P.active) stopPlay(); } catch (e) {}
  /* RYU 2026-12-01 (iPad): back from a scrolled lesson the intro still had iPadOS's blurred top edge of the lesson page, even with the
     page sent to its top first. On iPad the intro now comes up like a fresh start: the page reloads with the intro open (pl-intro) and
     at its top; the lesson's place is kept in sw-pagey and given back when the intro closes */
  const R0 = document.documentElement, y0 = window.scrollY || 0;
  if (R0.classList.contains("tab") && !R0.classList.contains("introwait") && document.readyState === "complete" && !(Date.now() - (+sessionStorage.getItem("sw-introre") || 0) < 4000)){   // v1.32.2 (RYU): always on iPad, also right after a lesson opened at its top (the blur stayed then)
    try { sessionStorage.setItem("pl-intro", "open"); sessionStorage.setItem("sw-pagey", String(Math.round(y0))); } catch (e) {}
    /* v1.32.1 (RYU 2026-12-02: the blur stayed): to the top first, as JeyCampus v1.57 / PhasaKAO v3.48; iPadOS Safari brings a reloaded page back to
       its scroll place, so the lesson was scrolled under the intro again. The lesson's place is still kept in sw-pagey */
    try { window.scrollTo(0, 0); sessionStorage.setItem("sw-introre", String(Date.now())); } catch (e) {}   // never two reloads in a row
    location.reload(); return;
  }
  box = document.createElement("div"); box.id = "intro"; box.lang = "ko"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "SpeakWorld");
  pageY = window.scrollY || 0; if (pageY) top0();
  try { const k = +sessionStorage.getItem("sw-pagey"); if (k){ sessionStorage.removeItem("sw-pagey"); pageY = k; } } catch (e) {}
  /* RYU 2026-11-30 (language change was slow): opened at the start, the page under the intro is not laid out yet (index.html mainwait);
     that comes a moment after the intro is on the screen, or when it closes */
  const R = document.documentElement; if (R.classList.contains("introwait")){ R.classList.add("mainwait"); requestAnimationFrame(() => setTimeout(mainShow, 400)); }
  document.body.appendChild(box); document.documentElement.classList.add("introon"); document.documentElement.classList.remove("introwait");
  /* RYU 2026-11-30: after a language change the intro comes up softly out of the language's colour (like a slide fade), not all at once */
  try { if (sessionStorage.getItem("sw-fade")){ sessionStorage.removeItem("sw-fade"); R.classList.add("introfade"); setTimeout(() => R.classList.remove("introfade"), 800); } } catch (e) {}
  /* RYU 2026-12-01: back from the lessons (phone, iPad) the intro opened at the language card, mid-page; it now always opens at its very top
     (the language card is on the first screen); toLangs stays for the intro's own 언어 button and an intro that is already open */
  render(); box.scrollTop = 0;
  try { sessionStorage.setItem("pl-intro", "open"); } catch (e) {}   // a refresh keeps the intro
}
function close(){
  stopSample(); SH = "";
  try { sessionStorage.setItem("pl-intro", "closed"); } catch (e) {}   // a refresh keeps the main screen
  if (box && window.SWL && SWL.waitShow) SWL.waitShow(SWL.cur);   // RYU 2026-12-01: the wait screen also on the way into the lessons
  if (box){ box.remove(); box = null; } document.documentElement.classList.remove("introon");
  mainShow();
  if (pageY){ const y = pageY; try { window.scrollTo(0, y); requestAnimationFrame(() => { if (!box && !window.scrollY) window.scrollTo(0, y); }); } catch (e) {} pageY = 0; }
  /* RYU 2026-11-28: the sticky menu bar decided "show" while the page was hidden behind the intro (its menu row measured at 0);
     no scroll happens on close, so it stayed over the banner. Ask it to measure again now that the page is visible. */
  try { dispatchEvent(new Event("scroll")); requestAnimationFrame(() => dispatchEvent(new Event("scroll"))); } catch (e) {}
}
let rT = 0;
window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { if (box && devOf() !== curDev) render(); else { titleFit(); sampleFit(); heroCut(); if (window.elePlace) window.elePlace(); } }, 150); });
if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", () => { if (box && theme() === "auto") render(); }); }

/* v1.107.0: from the lesson's settings sheet the app's own change handlers run too (a new count/speed works at once while playing) */
function setRep(v){ REP = +v; store.set(LK+"rep", REP); const e = document.getElementById("repSel"); if (e){ e.value = String(REP); if (sbox) e.dispatchEvent(new Event("change", {bubbles: true})); } try { showPlayer(); } catch (x) {} }
function setRate(v){ RATE = +v; store.set(LK+"rate", RATE); const e = document.getElementById("rateSel"); if (e){ e.value = String(RATE); if (sbox) e.dispatchEvent(new Event("change", {bubbles: true})); } try { if (AEL) AEL.playbackRate = RATE; } catch (x) {} }
function setPref(k, v){ PREF[k] = v; store.set(LK+"pref", PREF); applyPrefs(); }

/* sample: the first line of 1-01-01 with the app's own recordings: Lao (repeat × at the chosen speed), the Korean meaning once after the first when 한국어 음성 is on */
const [SAMPLE_LO, SAMPLE_RD, SAMPLE_KO] = I.sample;
let RUN = 0;   // each play has its own number: a stopped play never wakes up and talks over a new one (RYU 2026-11-27, as JeyCampus v1.30.6)
let playing = false, IA = null;
function stopSample(){ RUN++; if (playing){ playing = false; try { IA && IA.pause(); } catch (e) {} } }
function playClip(text, ko){ const me = RUN; return new Promise(res => { let k = null; try { k = keyOf({text, ko}); } catch (e) {} if (!k){ res(); return; }
  blobUrl(k).then(u => { if (!playing || RUN !== me){ res(); return; } if (!IA){ IA = new Audio(); IA.preload = "auto"; IA.setAttribute("playsinline", ""); }
    /* same as the app's own player: rate set as default too, pitch left alone (setting preservesPitch with rate ≥1.2 went silent on RYU's device, 2026-11-29) */
    const r = ko ? 1 : RATE; IA.defaultPlaybackRate = r; IA.src = u; IA.defaultPlaybackRate = r; IA.playbackRate = r;
    IA.onended = () => res(); IA.onerror = () => res(false); const p = IA.play(); if (p && p.catch) p.catch(() => res()); }, () => res(false)); }); }
/* RYU 2026-11-30: play/stop only swaps the button icon; a full render made the phone intro jump */
function sBtn(){ if (box) box.querySelectorAll('[data-act="sample"]').forEach(b => { b.innerHTML = playing ? ICON.stop : ICON.play; }); }
async function sample(){
  if (playing){ stopSample(); sBtn(); return; }
  try { if (P.active) stopPlay(); } catch (e) {}
  const me = ++RUN, on = () => playing && RUN === me;
  playing = true; sBtn(); const n = +rep() || Infinity;   /* v1.3.1 RYU: 0 = ∞, until stopped (v1.3.2) */
  for (let i = 0; i < n && on(); i++){
    /* v1.28.0 (RYU 2026-12-02): the recording could not be downloaded: stop and say so (it looped in silence before) */
    if (await playClip(SAMPLE_LO, false) === false){ if (RUN === me){ playing = false; sBtn(); } toast("음성을 받지 못했어요. 인터넷 연결을 확인해 주세요"); return; }
    if (i === 0 && voice() && on()) await playClip(SAMPLE_KO, true);
    if (on()) await new Promise(r => setTimeout(r, 175));   /* v1.3.0 RYU: pause halved */
  }
  if (RUN === me){ playing = false; sBtn(); }
}
/* RYU 2026-12-01: 방법 보기 seemed to do nothing on phones (the steps sit right above the button, so "scroll to centre" did not move);
   the guide now comes to the top of the screen and its steps light up once */
function showHow(){ const s = box && box.querySelector(".steps"); if (!s) return; const t = s.parentElement.querySelector(".otabs") || s;
  t.scrollIntoView({behavior: "smooth", block: "start"}); s.classList.remove("flash"); void s.offsetWidth; s.classList.add("flash"); }
function toast(msg){ if (!box) return; const el = document.createElement("div"); el.className = "toast"; el.textContent = msg; box.appendChild(el); setTimeout(() => el.remove(), 2200); }
/* the app's own "음성 mp3 내려받기" link does the work; its progress text is copied here */
function mirrorDl(){ const src = document.querySelector(".dlp .dls"), dst = box && box.querySelector("[data-dlmsg]"); if (src && dst) dst.textContent = src.textContent; }
{ const src = document.querySelector(".dlp .dls"); if (src && window.MutationObserver) new MutationObserver(mirrorDl).observe(src, {childList: true, characterData: true, subtree: true}); }
function top0(){ try { window.scrollTo({top: 0, left: 0, behavior: "instant"}); } catch (e) { window.scrollTo(0, 0); } }
function goArea(a){ const b = document.querySelector('#groups [data-g="' + a + '"]'); close(); if (b) b.click(); setTimeout(() => scrollTo(0, 0), 80); }

document.addEventListener("click", ev => {
  const inS = !!sbox && sbox.contains(ev.target);
  if (inS && ev.target.closest("[data-sets-close]")){ setsClose(); return; }
  if (!inS && (!box || !box.contains(ev.target))) return;
  const b = ev.target.closest("button,a"); if (!b || b.disabled) return;
  if (b.dataset.yt){ ev.preventDefault(); vidPlay(b); return; }
  if (b.dataset.lang && WORLD){ b.classList.add("wait"); if (SWL.pick && SWL.pick(b.dataset.lang)){ WORLD = false; render(); box.scrollTop = 0; toast(LANG.name + " 공부를 시작해요"); } return; }
  if (b.dataset.lang){ if (b.dataset.lang === SWL.cur) toast(LANG.name + " 공부 중이에요"); else { b.classList.add("wait"); SWL.switchTo(b.dataset.lang); } return; }
  if (b.dataset.rep){ setRep(b.dataset.rep); render(); return; }
  if (b.dataset.theme){ setPref("theme", b.dataset.theme); render(); return; }
  if (b.dataset.fz){ setPref("fz", +b.dataset.fz); render(); return; }
  if (b.hasAttribute("data-voice")){ setSayKo(!voice()); render(); return; }
  if (b.hasAttribute("data-ws")){ const k = document.getElementById("wsChk"); if (k) k.click(); else store.set(LK+"ws", !wsOn()); render(); return; }
  if (b.dataset.os){ const [d, k] = b.dataset.os.split(":"); os[d] = k; render(); return; }
  if (b.dataset.area){ ev.preventDefault(); goArea(b.dataset.area); return; }
  const a = b.dataset.act; if (!a) return;
  ev.preventDefault();
  if (oAct(a)) return;
  if (a === "start"){ close(); top0(); setTimeout(top0, 80); }   // RYU 2026-11-28: the main page always opens at its top (banner), not where the page was before the language change
  else if (a === "langs") toLangs();
  else if (a === "board") boardOpen();
  else if (a === "sample") sample();
  else if (a === "copy"){ const done = () => toast(x.copied); try { navigator.clipboard.writeText("https://" + URL_APP + "/").then(done, done); } catch (e) { done(); } }
  else if (a === "install"){ if (bip){ bip.prompt(); bip.userChoice.then(() => { bip = null; }, () => {}); } else showHow(); }
  else if (a === "audio"){ const d = document.querySelector(".dlp a.dla"); if (d) d.click(); }
  else if (a === "how") showHow();
});
/* volume (RYU 2026-11-27): the slider row and its handler are the shared part core/vol.js (window.AVOL.row) */
document.addEventListener("input", ev => { if (box && ev.target.matches("#intro .lq")){ const q = ev.target.value.trim().toLowerCase(); box.querySelectorAll("#ilangs .lrow").forEach(r => { r.hidden = !!q && r.dataset.q.indexOf(q) < 0; }); } });
document.addEventListener("input", ev => { if ((box || sbox) && ev.target.matches("#intro [data-rate],#swsets [data-rate]")){ const v = (+ev.target.value).toFixed(1).replace(/\.0$/, ""); setRate(v); const o = ev.target.closest(".rate").querySelector("output"); if (o) o.textContent = "×" + (+v).toFixed(1); } });
document.addEventListener("change", ev => { if ((box || sbox) && ev.target.matches("#intro [data-rate],#swsets [data-rate]")) render(); });
/* while the intro is open, the app's keys stay off; Esc closes it */
document.addEventListener("keydown", ev => { if (!box) return; if (ev.key === "Escape"){ if (SH){ SH = ""; render(); } else close(); } else if (!/^(Tab|Enter| )$/.test(ev.key) && !ev.target.closest("#intro input")) ev.stopImmediatePropagation(); }, true);

/* a way back: a button under the theme row (applyPrefs only refills #prefs, so the line after it stays) */
{ const pf = document.getElementById("prefs"); if (pf && !document.querySelector(".introline")){ const p = document.createElement("p"); p.className = "introline";
  const b = document.createElement("button"); b.type = "button"; b.className = "pb"; b.innerHTML = '<img src="icon-192.png" alt="" style="width:18px;height:18px;border-radius:5px;vertical-align:-4px"> SpeakWorld 첫 화면';
  b.addEventListener("click", open); p.appendChild(b); pf.after(p); } }

/* open: no bundle link in the address and not yet closed in this visit; a refresh keeps whichever screen was showing (v4.48, like PhasaKAO) */
let st = null; try { st = sessionStorage.getItem("pl-intro"); } catch (e) {}
/* v1.28.0 (RYU 2026-12-02): the home-screen icon's "배울 언어 바꾸기" shortcut (manifest) opens ./?langs=1: the intro at the language list */
const LQ = /[?&]langs=1/.test(location.search);
if (LQ){ try { history.replaceState(null, "", location.pathname + location.search.replace(/[?&]langs=1/, "").replace(/^&/, "?") + location.hash); } catch (e) {} }
if (LQ || st === "open" || (location.hash.length <= 1 && st !== "closed")) open();
if (LQ) setTimeout(toLangs, 450);
document.documentElement.classList.remove("introwait");   // index.html hid the page only for the intro
/* RYU 2026-12-01: the language-change wait screen (#boot.sww, index.html) fades away over the intro */
(function(){ const b = document.getElementById("boot"); document.documentElement.classList.remove("swwait"); if (!b || !b.classList.contains("sww")) return;
  /* RYU 2026-12-01: shown about 2.5 s from the tap (2.1 s + .4 s fade; RYU 2026-12-03: 0.5 s shorter than the earlier 2.6 s), even when the language is ready sooner (the greeting and tip get read) */
  let t = 0; try { t = +sessionStorage.getItem("sw-t") || 0; sessionStorage.removeItem("sw-t"); } catch (e) {}
  const left = t ? Math.min(2100, Math.max(0, t + 2100 - Date.now())) : 0;
  setTimeout(() => requestAnimationFrame(() => { b.classList.add("out"); setTimeout(() => b.remove(), 400); }), left); })();
/* v1.74.0 (RYU 2026-12-04): the intro's top band (.tband) stays put while the intro scrolls. It becomes position:fixed (.pin, CSS v1.74.0 at the end of intro.css). It moves out of the hero
   into an empty div.hero.tbhost just before it (the hero is its own stacking layer, which would keep the band under the first section that overlaps the photo;
   the host keeps the .hero rules for the band's text), and a spacer .tbsp of the same height and bottom margin keeps its place in the hero.
   --isb = the intro's scrollbar width so the band does not cover the scrollbar; .sc once scrolled */
(function(){
  const pin = () => { const I = document.getElementById("intro"); if (!I) return; const t = I.querySelector(".hero:not(.tbhost) > .tband"); if (!t) return; const H = t.parentNode;
    const sp = document.createElement("div"); sp.className = "tbsp"; sp.setAttribute("aria-hidden", "true"); sp.style.marginBottom = getComputedStyle(t).marginBottom;
    const host = document.createElement("div"); host.className = "hero tbhost";
    const fit = () => { sp.style.height = t.offsetHeight + "px"; I.style.setProperty("--isb", Math.max(0, I.offsetWidth - I.clientWidth) + "px"); };
    H.insertBefore(sp, t); H.parentNode.insertBefore(host, H); host.appendChild(t); t.classList.add("pin"); fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(t);
    t.classList.toggle("sc", I.scrollTop > 4);
    if (!I.dataset.pinsc){ I.dataset.pinsc = "1"; I.addEventListener("scroll", () => { const b = I.querySelector(".tband.pin"); if (b) b.classList.toggle("sc", I.scrollTop > 4); }, {passive: true}); } };
  new MutationObserver(pin).observe(document.body, {childList: true, subtree: true}); pin();
})();
/* v1.107.0 (RYU 2026-12-08, phone 시안 A): the lesson's 반복·배속·띄우기·한국어 음성 row is gone on the phone; the bottom dock's ⚙ opens this
   same 나의 학습 설정 card (pass()) in a narrower sheet over the lesson, 닫기 goes back. The card's look is intro.css, copied once for #swsets
   (the #intro rules that style the card's parts; root #intro rules give only their colour variables). The 들어 보기 sample row is not shown. */
function setsCss(){ if (scss) return; scss = true;
  const sh = [...document.styleSheets].find(t => /intro\.css/.test(t.href || "")); if (!sh) return;
  const TOK = /\.(pass[\w-]*|row|seg|sw|rate|lab|rtrack|ticks|vol|scarf|ph|pgear|vc|full|txt|on)\b|\boutput\b|input\[type="?range/;
  const ROOT = /^(html[^\s]*\s+)?#intro(\.[\w-]+|:not\([^)]*\))*$/;
  const split = t => { const o = []; let d = 0, c = ""; for (const ch of t){ if (ch === "(") d++; else if (ch === ")") d--; if (ch === "," && !d){ o.push(c.trim()); c = ""; } else c += ch; } if (c.trim()) o.push(c.trim()); return o; };
  const walk = rules => { let out = ""; for (const r of rules){
    if (r.media && r.cssRules){ const inner = walk(r.cssRules); if (inner) out += "@media " + r.conditionText + "{" + inner + "}"; continue; }
    if (!r.selectorText) continue;
    const parts = split(r.selectorText).filter(p => p.indexOf("#intro") >= 0);
    const root = parts.filter(p => ROOT.test(p)), kids = parts.filter(p => !ROOT.test(p) && TOK.test(p));
    if (kids.length) out += kids.map(p => p.replace(/#intro/g, "#swsets")).join(",") + "{" + r.style.cssText + "}";
    if (root.length){ let v = ""; for (let i = 0; i < r.style.length; i++){ const n = r.style[i]; if (n.startsWith("--")) v += n + ":" + r.style.getPropertyValue(n) + ";"; } if (v) out += root.map(p => p.replace(/#intro/g, "#swsets")).join(",") + "{" + v + "}"; } }
    return out; };
  let css = ""; try { css = walk(sh.cssRules); } catch (e) { return; }
  const st = document.createElement("style"); st.id = "swsets-css"; st.textContent = css; document.head.appendChild(st); }
function setsDraw(){ if (!sbox) return; const p = sbox.querySelector(".swsp"), y = p.scrollTop;
  sbox.className = "m P" + (isDark() ? " dk" : ""); sbox.style.setProperty("--fz", fz());
  { let c = ""; try { c = window.SWL && SWL.get(SWL.cur) && SWL.get(SWL.cur).c || ""; } catch (e) {} if (c) sbox.style.setProperty("--tbc", c); }
  p.innerHTML = pass(false) + '<div class="swsfoot"><button type="button" class="swsok" data-sets-close>닫기</button></div>'; p.scrollTop = y; }
function setsOpen(){ setsCss(); if (!sbox){ sbox = document.createElement("div"); sbox.id = "swsets";
    sbox.innerHTML = '<div class="swsbg" data-sets-close></div><div class="swsp" role="dialog" aria-modal="true" aria-label="' + esc(x.pass) + '"></div>'; document.body.appendChild(sbox); }
  setsDraw(); document.documentElement.classList.add("swsetson"); }
function setsClose(){ stopSample(); if (sbox){ sbox.remove(); sbox = null; } document.documentElement.classList.remove("swsetson"); }
/* v1.113.0 RYU 2026-12-08: the O key (app.js) opens this sheet on PC too; while it is open, O or Esc closes it and the lesson's other keys wait
   (Tab, and Enter / Space on the sheet's own controls, still work) */
document.addEventListener("keydown", ev => { if (!sbox) return;
  if (ev.key === "Escape" || (!ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.code === "KeyO" || /^[oOㅐ]$/.test(ev.key)) && !/^(INPUT|TEXTAREA)$/.test(ev.target.tagName))){ ev.preventDefault(); ev.stopImmediatePropagation(); setsClose(); return; }
  if (ev.key === "Tab" || ((ev.key === "Enter" || ev.key === " ") && ev.target.closest && ev.target.closest("#swsets"))) return;
  ev.stopImmediatePropagation(); }, true);
window.SW_SETS = {open: setsOpen, close: setsClose};
window.PL_INTRO = open;
})();
