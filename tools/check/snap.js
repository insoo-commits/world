// SpeakWorld 화면 기록 (정리 전후 비교용, 2026-12-15 RYU "0단계 검사 도구"): 화면 상태마다
//   - 모든 요소(+ ::before/::after)의 계산된 스타일 전부와 위치·크기
//   - 화면 사진(PNG, 배율 1)
// 를 한 폴더에 남김. 두 폴더를 tools/check/diff.js 로 비교하면 한 점이라도 다른 곳을 알려 줌.
// 사용:
//   node tools/check/snap.js --out /tmp/before --ref main      (git의 main 파일로, 작업 폴더는 건드리지 않음)
//   node tools/check/snap.js --out /tmp/after                  (지금 작업 폴더 파일로)
//   node tools/check/diff.js /tmp/before /tmp/after
// 고르기: --jobs 3 (동시에)  --langs lo,th  --devices pc1440,phone  --themes light,dark  --only lesson,cards  --quick (lo만, 기기 2개)
// 서버가 필요 없음: 앱 파일은 저장소(또는 --ref의 git 내용)에서 바로 읽어 주고, 바깥 주소(구글 글꼴, 통계, AI)는 모두 막음.
// 같은 결과가 나오게: 시각 고정(2026-12-01 10:00 KST), Math.random 고정, 기록 전에 끝나는 애니메이션은 끝내고 반복 애니메이션은 0초에 멈춤.
const {chromium, devices} = require("playwright"), fs = require("fs"), path = require("path"), {execFileSync} = require("child_process"), zlib = require("zlib");
const ROOT = path.join(__dirname, "..", "..");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true); };
const QUICK = arg("quick", false);
const OUT = arg("out", null); if (!OUT) { console.error("--out <폴더> 가 필요해요"); process.exit(1); }
const REF = arg("ref", null);
const LANGS = String(arg("langs", QUICK ? "lo" : "lo,th,km,en")).split(",");
const DEVS = String(arg("devices", QUICK ? "pc1440,phone" : "pc1440,pc1100,padL,padP,phone")).split(",");
const THEMES = String(arg("themes", "light,dark")).split(",");
// 화면 종류: light / dark (앱 설정+기기 모두) / darkapp (앱에서만 어둡게, 기기는 밝게) / darkos (앱은 자동, 기기가 어둡게) / lightos (앱에서 밝게, 기기는 어둡게) / lightauto (앱은 자동, 기기가 밝게)
const OS = {light: "light", dark: "dark", darkapp: "light", darkos: "dark", lightos: "dark", lightauto: "light"}, APP = {light: "light", dark: "dark", darkapp: "dark", darkos: "auto", lightos: "light", lightauto: "auto"};
const ONLY = arg("only", null) ? String(arg("only")).split(",") : null;
const SHOTS = !arg("noshots", false);
/* --probe 파일.js: 화면마다 이 함수(module.exports = function(){…}, 페이지 안에서 실행)를 돌려 결과를 <id>.probe.json.gz 로 저장 (예: probes/cascade.js). --nocapture: 화면 기록은 안 함 */
const PROBE = arg("probe", null) ? require(path.resolve(String(arg("probe")))) : null;
const CAPT = !arg("nocapture", false);
const JOBS = +arg("jobs", 3); /* 동시에 여는 화면 수 (CPU 4개 기준 3) */
const URL0 = "http://sw.check/";
/* 매번 저절로 달라지는 장식: 기록에서 빼고 사진에서는 안 보이게 함.
   말랑이 눈 깜빡임 그림(img.eleb, 그림 풀기가 실제 시간이라 시점이 흔들림), 오늘 공부 고리·초(재생 중에 실제 시간으로 셈). */
const VOLATILE = "img.eleb, img:has(+ img.eleb), #mine .mn-nx img, [data-sring], [data-stmr]";
const START_MS = 9000; /* 앱을 연 뒤 기록 전까지 앱 시계가 가는 시간 */
/* localStorage 앞자리 (lang/<code>/config.js storage), tools/help_shots.js와 같음 */
const PRE = {lo: "lao-", th: "tha-", rw: "rw-", sw: "sw-", km: "khm-", bn: "bn-", vi: "vi-", ne: "ne-", id: "id-", mn: "mn-", en: "en-", es: "es-", el: "el-", zh: "zh-", ja: "ja-"};
const DEVICES = {
  pc1440: {viewport: {width: 1440, height: 900}},
  pc1100: {viewport: {width: 1100, height: 820}},
  padL: {...devices["iPad Pro 11 landscape"], deviceScaleFactor: 1},
  padP: {...devices["iPad Pro 11"], deviceScaleFactor: 1},
  phone: {...devices["iPhone 13"], deviceScaleFactor: 1},
};
const MIME = {js: "text/javascript", mjs: "text/javascript", html: "text/html", css: "text/css", svg: "image/svg+xml", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", png: "image/png", gif: "image/gif", ico: "image/x-icon", woff2: "font/woff2", woff: "font/woff", mp3: "audio/mpeg", json: "application/json", webmanifest: "application/manifest+json"};
const blobCache = new Map();
function readFile(rel){
  if (REF){ if (blobCache.has(rel)) return blobCache.get(rel);
    let b = null; try { b = execFileSync("git", ["show", REF + ":" + rel], {cwd: ROOT, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"]}); } catch (e) {}
    if (b && b.length < 8e6) blobCache.set(rel, b); return b; }
  const f = path.join(ROOT, rel); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return null; return fs.readFileSync(f); }

/* 화면 상태 목록: [이름, 기기 조건, 할 일] */
const STATES = [
  ["intro", null, async p => { /* 첫 방문 인트로 */ }],
  ["lesson", null, async p => {}],
  ["lesson-end", null, async p => { await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); }],
  ["cards", null, async p => { await clickSel(p, "#m-cards"); }],
  ["quiz", null, async p => { await clickSel(p, "#m-quiz"); }],
  ["tabs", null, null], /* 메인 탭마다 하나씩: tab-<part> (아래에서 펼침) */
  ["playing", null, async p => { /* 예문 한 줄 재생 중 (소리는 꺼진 브라우저, 재생 표시만 봄) */ const e = await p.$("#view .ex .speak, #view .speak:not(.all)"); if (e){ await e.scrollIntoViewIfNeeded().catch(() => {}); await e.click({timeout: 3000}).catch(() => {}); } await tick(p, 600); }],
  ["settings", null, async p => { await p.keyboard.press("o"); await tick(p, 800); if (!(await p.$("#swsets"))) await clickSel(p, "#dock .dkset"); }],
  ["search", null, async p => { await clickSel(p, "#dock .dksrch"); }],
  /* 3단계(2026-12-16)에 더함: 열리는 창·눌린 상태도 한 번씩 */
  ["cardflip", null, async p => { await clickSel(p, "#m-cards"); await clickSel(p, "#view .face"); }],
  ["quiz-ans", null, async p => { await clickSel(p, "#m-quiz"); await clickSel(p, "#view [data-opt]"); }],
  ["aisheet", null, async p => { await clickSel(p, "#m-cards"); await clickSel(p, "#view .aiask"); }],
  ["search-q", null, async p => { await clickSel(p, "#dock .dksrch"); const i = await p.$("#view input[type=search], #view input[type=text], #view input:not([type])"); if (i){ await i.fill("물").catch(() => {}); await p.keyboard.press("Enter"); await tick(p, 1000); } }],
  ["dockmin", null, async p => { await clickSel(p, "#dock .dkmin"); }],
  ["guide-pop", null, async p => { await clickSel(p, "#groups .gdtab"); await clickSel(p, "#view .gbl"); }],
  ["guide-step", null, async p => { await clickSel(p, "#groups .gdtab"); const e = await p.$$("#view .sth"); if (e[1]){ await e[1].click({timeout: 3000}).catch(() => {}); await tick(p, 800); } }],
  ["langlist", null, async p => { await clickSel(p, "#langbtn"); }],
  ["hover-head", "hover", async p => { await hoverSel(p, "#view .entry-head"); }],
  ["hover-tab", "hover", async p => { await hoverSel(p, "#groups .group:not([aria-pressed=true])"); }],
  ["hover-btn", "hover", async p => { await hoverSel(p, "#controls button, #band button"); }],
  ["hover-ai", "hover", async p => { await clickSel(p, "#m-cards"); await hoverSel(p, "#view .aiask"); }],
];
/* 앱의 시계(타이머·Date)는 가짜 시계: 실제로 기다린 만큼 가짜 시계도 같은 걸음으로 감 → 타이머 숫자도 매번 같음 */
async function tick(p, ms){ for (let t = 0; t < ms; t += 200){ const d = Math.min(200, ms - t); await p.waitForTimeout(d); await p.clock.runFor(d); } }
async function clickSel(p, sel){ const e = await p.$(sel); if (!e) return false; await e.click({timeout: 3000}).catch(() => e.evaluate(x => x.click())); await tick(p, 1000); return true; }
async function clickText(p, re){ const e = p.locator("button, a, summary").filter({hasText: re}).first(); if (!(await e.count())) return false; await e.click({timeout: 3000}).catch(() => {}); await tick(p, 1000); return true; }
async function hoverSel(p, sel){ const e = await p.$(sel); if (!e) return false; await e.scrollIntoViewIfNeeded().catch(() => {}); await tick(p, 300); await e.hover({timeout: 3000}).catch(() => {}); await tick(p, 600); return true; }

function seedFor(lc, theme, intro){
  return {pre: PRE[lc], lc, theme, app: APP[theme] || theme, intro,
    sel: {part: "P5", sub: "P5-K", mode: "dlg", bun: {"P5-K": "1-01-01"}, lastSub: {}},
    seen: {"1-01-01": "2026-11-29", "1-01-02": "2026-11-30", "1-01-03": "2026-12-01"}, days: ["2026-11-29", "2026-11-30", "2026-12-01"],
    td: {d: "2026-12-01", s: {"1-01-03": 1}, q: 1}};
}
const INIT = s => {
  /* 같은 결과: Math.random 고정 */
  /* 소리: 실제로 재생하지 않고 "재생 시작"만 알림 → 재생 위치가 늘 0초라 노래방 표시 등이 매번 같음 */
  HTMLMediaElement.prototype.play = function(){ const el = this; setTimeout(() => { el.dispatchEvent(new Event("play")); el.dispatchEvent(new Event("playing")); }, 0); return Promise.resolve(); };
  let x = 123456789; Math.random = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1e9) / 1e9; };
  try { if (sessionStorage.getItem("swck")) return; sessionStorage.setItem("swck", "1"); const L = localStorage, X = s.pre;
    L.setItem("speakworld-lang", s.lc); if (!s.intro) sessionStorage.setItem("pl-intro", "closed");
    L.setItem(X + "sel", JSON.stringify(s.sel)); L.setItem(X + "seen", JSON.stringify(s.seen)); L.setItem(X + "days", JSON.stringify(s.days)); L.setItem(X + "td", JSON.stringify(s.td));
    L.setItem(X + "pref", JSON.stringify({theme: s.app, fz: 1})); L.setItem(X + "survey", JSON.stringify({later: "2999-01-01"})); L.setItem(X + "survey2", JSON.stringify({later: "2999-01-01"})); L.setItem(X + "snap", "null");
  } catch (e) {}
};
/* 모든 요소의 계산된 스타일 + 위치. 같은 스타일은 한 번만 저장(표), 요소는 그 번호를 가리킴. */
const CAPTURE = (VOL) => {
  const vol = e => e.closest(VOL);
  for (const a of document.getAnimations()) { try { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) a.finish(); else { a.pause(); a.currentTime = 0; } } catch (e) {} }
  const table = [], tix = new Map(), out = [], skip = /^(transition|animation)/;
  const keyOf = e => { const parts = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement){ let k = n.tagName.toLowerCase(); if (n === document.documentElement){ parts.unshift(k); continue; } if (n.id) { k += "#" + n.id; parts.unshift(k); if (n.id !== "app" && document.querySelectorAll("#" + CSS.escape(n.id)).length === 1) break; continue; } const cl = [...n.classList].sort().join("."); if (cl) k += "." + cl; const sib = n.parentElement ? [...n.parentElement.children].filter(c => c.tagName === n.tagName && !c.matches(VOL)) : []; if (sib.length > 1) k += ":" + sib.indexOf(n); parts.unshift(k); } return parts.join(">"); };
  const props = [...getComputedStyle(document.documentElement)].filter(p => !skip.test(p)).sort(), vals = [], vix = new Map();
  const vi = v => { let i = vix.get(v); if (i == null){ i = vals.length; vals.push(v); vix.set(v, i); } return i; };
  /* margin·top/left/right/bottom: getComputedStyle의 "auto" 풀이 값은 그릴 때마다 흔들려서(같은 화면인데 0px / 171px), 계산 단계 값(auto 그대로)을 씀. 실제 위치는 위치·크기로 따로 비교함 */
  const SPEC = /^(margin|top$|left$|right$|bottom$|inset)/;
  const ser = (cs, e, ps) => props.map(p => { if (e && SPEC.test(p)){ try { const v = e.computedStyleMap().get(p); if (v != null) return vi(String(v)); } catch (x) {} } return vi(cs.getPropertyValue(p)); }).join(",");
  const idx = s => { let i = tix.get(s); if (i == null){ i = table.length; table.push(s); tix.set(s, i); } return i; };
  const r1 = v => Math.round(v * 2) / 2, seen = new Map();
  for (const e of document.querySelectorAll("*")){
    if (e.closest("head") && e.tagName !== "HEAD") continue;
    if (vol(e)) continue;
    let k = keyOf(e); const n = (seen.get(k) || 0) + 1; seen.set(k, n); if (n > 1) k += "~" + n;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    const row = [k, idx(ser(cs, e)), [r1(r.left + scrollX), r1(r.top + scrollY), r1(r.width), r1(r.height)]];
    for (const ps of ["::before", "::after"]){ const c2 = getComputedStyle(e, ps); const ct = c2.getPropertyValue("content"); row.push(ct && ct !== "none" && ct !== "normal" ? idx(ser(c2)) : -1); }
    out.push(row);
  }
  return {props, vals, table, els: out, scroll: [scrollX, scrollY], size: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], cls: document.documentElement.className};
};

async function newCtx(b, dev, theme){
  const opt = {...DEVICES[dev], serviceWorkers: "block", colorScheme: OS[theme] || theme, timezoneId: "Asia/Seoul", locale: "ko-KR", reducedMotion: "no-preference"};
  delete opt.defaultBrowserType;
  const c = await b.newContext(opt);
  await c.route("**/*", r => { const u = new URL(r.request().url()); if (u.host !== "sw.check") return r.abort();
    let rel = decodeURIComponent(u.pathname).replace(/^\//, ""); if (!rel) rel = "index.html";
    if (rel.startsWith("api/")) return r.fulfill({status: 503, body: ""});
    const body = readFile(rel); if (!body) return r.fulfill({status: 404, body: ""});
    r.fulfill({status: 200, contentType: MIME[rel.split(".").pop().toLowerCase()] || "application/octet-stream", body}); });
  return c;
}
async function openApp(c, seed){
  const p = await c.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  /* install만 하면 앱 시계가 실제 시간처럼 흘러감 → 바로 멈추고(pauseAt), 그 뒤로는 tick()만큼만 감 */
  await p.clock.install({time: new Date("2026-12-01T09:59:59+09:00")}); await p.clock.pauseAt(new Date("2026-12-01T10:00:00+09:00"));
  await p.addInitScript(INIT, seed);
  if (PROBE && PROBE.init) await p.addInitScript(PROBE.init);
  await p.goto(URL0, {waitUntil: "load"});
  /* 앱이 다 뜰 때까지(실제 시간은 매번 다름) 기다리되, 앱의 시계는 언제나 정확히 START_MS 만큼만 가게 함 → 오늘 공부 타이머 등이 매번 같음 */
  let used = 0;
  for (; used < 60000; used += 200){ await tick(p, 200); if (used >= 1000 && await p.evaluate(() => !/\b(pre|introwait)\b/.test(document.documentElement.className) && document.readyState === "complete")) break; }
  if (used < START_MS) await tick(p, START_MS - used); else errs.push("느린 시작: " + used + "ms (가짜 시계가 START_MS를 넘음 → 타이머 숫자가 다를 수 있음)");
  await p.addStyleTag({content: "#audwait{display:none!important}"}).catch(() => {});
  return [p, errs];
}
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const meta = {ref: REF || "(작업 폴더)", head: execFileSync("git", ["rev-parse", "--short", REF || "HEAD"], {cwd: ROOT}).toString().trim(), when: new Date().toISOString(), langs: LANGS, devices: DEVS, themes: THEMES, states: []};
  const b = await chromium.launch();
  const want = n => !ONLY || ONLY.some(o => n === o || n.startsWith(o + "-"));
  /* 할 일 목록을 먼저 만들고 JOBS개씩 함께 찍음 */
  const jobs = [], partsOf = {};
  for (const lc of LANGS){
    if (!ONLY || ONLY.some(o => o === "tabs" || o.startsWith("tab-"))){ /* 메인 탭 목록은 언어마다 한 번 */
      const c = await newCtx(b, "pc1440", "light"); const [p] = await openApp(c, seedFor(lc, "light", false));
      partsOf[lc] = await p.$$eval("#groups .group[data-part]", g => g.map(x => x.dataset.part)); await c.close(); }
    for (const dev of DEVS) for (const theme of THEMES){
      const hover = !/^(phone|pad)/.test(dev);
      for (const [name, cond, act] of STATES){
        if (cond === "hover" && !hover) continue;
        if (name === "intro" && lc !== LANGS[0]) continue; /* 인트로는 첫 언어에서만 */
        if (name === "tabs"){ for (const part of partsOf[lc] || []){ const nm = "tab-" + part; if (ONLY && !want(nm) && !ONLY.includes("tabs")) continue;
            jobs.push([lc, dev, theme, nm, async p => { await clickSel(p, `#groups .group[data-part="${part}"]`); }]); } continue; }
        if (!want(name)) continue;
        jobs.push([lc, dev, theme, name, act]);
      }
    }
  }
  console.log("화면", jobs.length, "개, 동시에", JOBS);
  let next = 0; const T0 = Date.now();
  await Promise.all(Array.from({length: JOBS}, async () => { while (next < jobs.length){ const j = jobs[next++]; await run(b, ...j).catch(e => console.log("실패", j.slice(0, 4).join("_"), e.message)); } }));
  async function run(b, lc, dev, theme, name, act){
    const id = [lc, dev, theme, name].join("_"); const t0 = Date.now();
    const c = await newCtx(b, dev, theme); const [p, errs] = await openApp(c, seedFor(lc, theme, name === "intro"));
    try { await act(p); } catch (e) { errs.push("step: " + e.message); }
    await tick(p, 500);
    if (PROBE) fs.writeFileSync(path.join(OUT, id + ".probe.json.gz"), zlib.gzipSync(JSON.stringify(await p.evaluate(PROBE))));
    const snap = CAPT ? await p.evaluate(CAPTURE, VOLATILE) : {els: []};
    snap.errors = errs;
    if (CAPT) fs.writeFileSync(path.join(OUT, id + ".json.gz"), zlib.gzipSync(JSON.stringify(snap)));
    if (SHOTS){ /* 기록이 끝난 뒤에만: 흔들리는 장식을 안 보이게(자리는 그대로) 하고 찍음. 사진 찍기가 애니메이션을 멈추면 앱이 깜빡임 그림을 새로 만들기도 해서, 요소 표시 대신 규칙으로 가림 */
      await p.addStyleTag({content: VOLATILE.split(",").map(x => x.trim() + "," + x.trim() + " *").join(",") + "{visibility:hidden!important}"});
      await p.screenshot({path: path.join(OUT, id + ".png"), animations: "disabled", caret: "hide"}); }
    meta.states.push(id); console.log(`[${meta.states.length}/${jobs.length}]`, id, snap.els.length + " 요소", (Date.now() - t0) + "ms", errs.length ? "오류: " + errs.join(" | ").slice(0, 200) : "");
    await c.close();
  }
  meta.states.sort(); meta.seconds = Math.round((Date.now() - T0) / 1000);
  await b.close();
  fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify(meta, null, 1));
  console.log("끝:", meta.states.length, "화면 →", OUT);
})();
