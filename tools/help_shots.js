// 도움말 화면 캡처 (v6 = SpeakWorld v1.218.0 2026-12-19: + guide 학습안내, review 종합정리 (lo), rec 녹음 비교, ai AI에게 묻기, sync 기기 연결; use URL=https://sw.local/ ROUTE=1 so the AI box is on. v5 = SpeakWorld v1.109.0 2026-12-08: 아래 단추 줄, 재생 중, ⚙ 설정, 🔍 찾기·번역, PC 공부 상자 키; was v4.6, KoJey·한국어배우기 tools/help_shots.js 방식): img/help/<name>.jpg + <name>-d.jpg (어두운 화면).
// 사용: 저장소 폴더에서 python3 -m http.server 8811 을 켜 두고 node tools/help_shots.js [lo|th|rw|sw|km|bn|vi|ne|id|mn|en|es|el|zh|ja]  (ROUTE=1: no server, files served from the repo by Playwright)  (언어마다 그 언어 config.js helpimg 폴더로)
// 앱의 HELPSHOTS(app.js v4.6 블록)가 이 그림들을 도움말 쪽에 넣음.
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
const LC = process.argv[2] || "lo";
const LS = {lo: {pre: "lao-", out: "img/help/", wrong: ["ຂໍໂທດ", "ຂອບໃຈ"], star: "ສະບາຍດີ"}, th: {pre: "tha-", out: "img/help/th/", wrong: ["ขอโทษ", "ขอบคุณ"], star: "สวัสดี"}, rw: {pre: "rw-", out: "img/help/rw/", wrong: ["Mwiriwe", "Murakoze"], star: "Muraho"}, sw: {pre: "sw-", out: "img/help/sw/", wrong: ["Shikamoo", "Kwaheri"], star: "Jambo"}, km: {pre: "khm-", out: "img/help/km/", wrong: ["សុំទោស", "អរគុណ"], star: "សួស្តី"}, bn: {pre: "bn-", out: "img/help/bn/", wrong: ["নাম", "দেশ"], star: "আসসালামু আলাইকুম"}, vi: {pre: "vi-", out: "img/help/vi/", wrong: ["tên", "cảm ơn"], star: "xin chào"}, ne: {pre: "ne-", out: "img/help/ne/", wrong: ["पानी", "धन्यवाद"], star: "नमस्ते"}, id: {pre: "id-", out: "img/help/id/", wrong: ["nama", "dari"], star: "halo"}, mn: {pre: "mn-", out: "img/help/mn/", wrong: ["нэр", "хаанаас"], star: "сайн байна уу?"}, en: {pre: "en-", out: "img/help/en/", wrong: ["name", "fine"], star: "hello"}, es: {pre: "es-", out: "img/help/es/", wrong: ["nombre", "de dónde"], star: "hola"}, el: {pre: "el-", out: "img/help/el/", wrong: ["καλησπέρα", "τα λέμε"], star: "γεια σας"}, zh: {pre: "zh-", out: "img/help/zh/", wrong: ["谢谢", "再见"], star: "你好"}, ja: {pre: "ja-", out: "img/help/ja/", wrong: ["すみません", "ありがとうございます"], star: "こんにちは"}}[LC];
const OUT = path.join(__dirname, "..", LS.out); fs.mkdirSync(OUT, {recursive: true});
const URL = process.env.URL || "http://localhost:8811/";
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const badge = (p, list) => p.evaluate(list => { document.querySelectorAll(".hsbx").forEach(e => e.remove());
  list.forEach(([sel, n, dx, dy]) => { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect();
    const d = document.createElement("div"); d.className = "hsbx"; d.textContent = n;
    Object.assign(d.style, {position: "absolute", left: (r.left + scrollX + (dx == null ? -6 : dx)) + "px", top: (r.top + scrollY + (dy == null ? -8 : dy)) + "px", width: "22px", height: "22px", borderRadius: "50%", background: "#E0312B", color: "#fff", font: "700 13px/22px system-ui,sans-serif", textAlign: "center", zIndex: 99999, boxShadow: "0 1px 3px rgba(0,0,0,.35)"});
    document.documentElement.appendChild(d); const o = d.getBoundingClientRect(); d.style.top = (parseFloat(d.style.top) - (o.top - (r.top + (dy == null ? -8 : dy)))) + "px"; d.style.left = (parseFloat(d.style.left) - (o.left - (r.left + (dx == null ? -6 : dx)))) + "px"; }); }, list);
const rect = (p, sel, sel2, pad) => p.evaluate(([s, s2, pd]) => { const a = document.querySelector(s).getBoundingClientRect(), b = s2 ? document.querySelector(s2).getBoundingClientRect() : a;
  return {x: 0, y: Math.max(0, a.top + scrollY - pd), width: innerWidth, height: (b.bottom - a.top) + 2 * pd}; }, [sel, sel2, pad == null ? 10 : pad]);
async function shot(p, name, sfx, clip, maxH, vp){ if (!vp) await p.evaluate(() => { document.querySelectorAll("body *").forEach(e => { const c = getComputedStyle(e).position; if (c === "fixed" && (e.id === "stick" || e.classList.contains("dkbar"))) e.style.setProperty("display", "none", "important"); else if (c === "sticky") e.style.setProperty("position", "relative", "important"); }); }); await p.waitForTimeout(500);   /* v1.43.0: the fixed lesson bars (#stick, the phone dock .dkbar) and sticky bars of the newer design would sit over clips further down the page */ if (maxH) clip.height = Math.min(clip.height, maxH);
  await p.screenshot({path: OUT + name + sfx, type: "jpeg", quality: 80, clip, fullPage: !vp}); console.log(name + sfx, Math.round(clip.height)); }
const vrect = (p, sel, pad, x0) => p.evaluate(([s, pd, x0]) => { const r = document.querySelector(s).getBoundingClientRect(); const x = x0 == null ? 0 : Math.max(0, r.left - pd);
  return {x, y: Math.max(0, r.top - pd), width: x0 == null ? innerWidth : Math.min(innerWidth - x, r.width + 2 * pd), height: Math.min(innerHeight - Math.max(0, r.top - pd), r.height + 2 * pd)}; }, [sel, pad == null ? 10 : pad, x0]);
async function ctxFor(b, theme, seed, vw, vh){
  const mob = vw < 700, c = await b.newContext({viewport: {width: vw, height: vh}, deviceScaleFactor: 2, isMobile: mob, hasTouch: mob, colorScheme: theme});
  await c.route(/script\.google/, r => r.abort());
  if (process.env.ROUTE) await c.route(URL + "**", r => { let u = new (require("url").URL)(r.request().url()).pathname; if (u === "/") u = "/index.html"; const f = path.join(__dirname, "..", decodeURIComponent(u));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({status: 404, body: ""}); r.fulfill({status: 200, contentType: {js: "text/javascript", html: "text/html", css: "text/css", svg: "image/svg+xml", jpg: "image/jpeg", webp: "image/webp", png: "image/png", woff2: "font/woff2", mp3: "audio/mpeg"}[f.split(".").pop()] || "application/octet-stream", body: fs.readFileSync(f)}); });
  await c.route(/\/api\/ask/, r => r.fulfill({status: 200, contentType: "application/json", body: JSON.stringify({a: "만날 때와 헤어질 때 두루 쓰는 인사예요.\n» " + LS.star + " | 안녕하세요\n윗사람에게도 쓸 수 있고, 웃으며 말하면 더 좋아요."})}));   /* v6 (after ROUTE, the last route wins): a fixed AI answer for the ai shot */
  await c.addInitScript(s => { try { if (sessionStorage.getItem("hs")) return; sessionStorage.setItem("hs", "1"); const L = localStorage, X = s.pre; L.setItem("speakworld-lang", s.lc); sessionStorage.setItem("pl-intro", "closed");
    L.setItem(X + "sel", JSON.stringify(s.sel)); L.setItem(X + "seen", JSON.stringify(s.seen)); L.setItem(X + "days", JSON.stringify(s.days)); L.setItem(X + "td", JSON.stringify(s.td));
    L.setItem(X + "wrong", JSON.stringify(s.wrong)); L.setItem(X + "star", JSON.stringify(s.star)); L.setItem(X + "pref", JSON.stringify({theme: s.theme, fz: 1})); L.setItem(X + "survey", JSON.stringify({later: "2999-01-01"})); L.setItem(X + "survey2", JSON.stringify({later: "2999-01-01"})); L.setItem(X + "snap", "null"); } catch (e) {} }, seed);
  const p = await c.newPage(); p.on("pageerror", e => console.log("ERR", e.message));
  await p.goto(URL); await p.waitForTimeout(3000);
  await p.addStyleTag({content: "#audwait,#edge{display:none!important}"});
  return [c, p]; }
(async () => {
  /* v6: 🎙 녹음 비교 — the fake microphone "says" the first example's own clip, so the shot shows a real-looking comparison */
  let wav = "", wsec = 2.4;
  { const b0 = await chromium.launch(), t = new Date(); const [c0, p0] = await ctxFor(b0, "light", {sel: {part: "P5", sub: "P5-K", mode: "dlg", bun: {"P5-K": "1-01-01"}, lastSub: {}}, seen: {}, days: [], td: {d: ymd(t), s: {}, q: 0}, wrong: {}, star: {}, theme: "light", pre: LS.pre, lc: LC}, 390, 844);
    const b64 = await p0.evaluate(async () => { const m = document.querySelector("#view .rmic"); if (!m) return ""; const k = keyOf(sayItem(m.closest(".line"))); if (!k) return ""; const u = await blobUrl(k); const a = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ""; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }).catch(() => "");
    await c0.close(); await b0.close();
    if (b64){ const mp3 = "/tmp/hs-" + LC + ".mp3"; wav = "/tmp/hs-" + LC + ".wav"; fs.writeFileSync(mp3, Buffer.from(b64, "base64"));
      require("child_process").execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-af", "adelay=300,atempo=0.9,apad=pad_dur=1.5", "-ar", "48000", "-ac", "1", wav]);
      wsec = 1.12 * parseFloat(require("child_process").execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).toString()) || 2.4; } }
  const b = await chromium.launch({args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"].concat(wav ? ["--use-file-for-fake-audio-capture=" + wav + "%noloop"] : [])});
  for (const theme of ["light", "dark"]){
    const sfx = theme === "dark" ? "-d.jpg" : ".jpg", t = new Date(), d = n => { const x = new Date(t); x.setDate(t.getDate() - n); return ymd(x); };
    const seed = {sel: {part: "P5", sub: "P5-K", mode: "dlg", bun: {"P5-K": "1-01-01"}, lastSub: {}},
      seen: {"1-01-01": d(2), "1-01-02": d(2), "1-01-03": d(1), "1-01-04": d(1), "1-01-05": d(0), "2-01-01": d(0), "2-01-02": d(0)}, days: [d(2), d(1), d(0)], td: {d: d(0), s: {"1-01-05": 1, "2-01-01": 1, "2-01-02": 1}, q: 1},
      wrong: {["1-01-01::" + LS.wrong[0]]: 1, ["1-01-01::" + LS.wrong[1]]: 1}, star: {["1-01-01::" + LS.star]: 1}, theme, pre: LS.pre, lc: LC};
    /* phone, things fixed to the screen (dock, ⚙ sheet, 🔍 page): viewport clips */
    let [c, p] = await ctxFor(b, theme, seed, 390, 844);
    await p.evaluate(() => scrollTo(0, 420)); await p.addStyleTag({content: "html.hsdk #app{visibility:hidden!important}"}); await p.evaluate(() => document.documentElement.classList.add("hsdk")); await p.waitForTimeout(500);   /* dock / sheet shots on the plain page colour */
    const d1 = await p.screenshot({type: "png", clip: await vrect(p, "#dock .dkbar", 12)});
    await p.click("#dock .dkgo1"); await p.waitForTimeout(1300);
    const d2 = await p.screenshot({type: "png", clip: await vrect(p, "#dock .dkbar", 12)});
    { const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor), q = await c.newPage();   /* one picture: the bar when stopped, and while playing */
      await q.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:${bg}"><img src="data:image/png;base64,${d1.toString("base64")}" style="display:block;width:390px"><img src="data:image/png;base64,${d2.toString("base64")}" style="display:block;width:390px"></body>`);
      await q.waitForTimeout(300); const h = await q.evaluate(async () => { await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); return Math.ceil(document.images[1].getBoundingClientRect().bottom); }); await q.screenshot({path: OUT + "dock" + sfx, type: "jpeg", quality: 80, clip: {x: 0, y: 0, width: 390, height: h}}); console.log("dock" + sfx, h); await q.close(); }
    await p.click("#dock .dkst").catch(() => {}); await p.waitForTimeout(400);
    await p.click("#dock .dkset"); await p.waitForTimeout(900);
    await shot(p, "sets", sfx, await vrect(p, "#swsets .swsp", 8, 1), 0, 1);
    await p.evaluate(() => { const x = [...document.querySelectorAll("#swsets button")].find(b => /닫기/.test(b.textContent)); if (x) x.click(); }); await p.waitForTimeout(500);
    await p.evaluate(() => { document.documentElement.classList.remove("hsdk"); document.querySelectorAll("body *").forEach(e => { const c = getComputedStyle(e).position; if (c === "sticky") e.style.setProperty("position", "relative", "important"); else if (c === "fixed" && !e.closest("#dock")) e.style.setProperty("display", "none", "important"); }); });
    await p.click("#dock .dksrch"); await p.waitForTimeout(700); await p.fill("#q", LS.star); await p.waitForTimeout(1200);
    await p.evaluate(() => scrollTo(0, document.getElementById("sqhost").getBoundingClientRect().top + scrollY - 12)); await p.waitForTimeout(400);
    { const r = await vrect(p, "#sqhost", 12); r.height = Math.min(560, 844 - r.y - 80); await shot(p, "search", sfx, r, 0, 1); }
    await c.close();
    /* phone, page clips */
    [c, p] = await ctxFor(b, theme, seed, 390, 844);
    await shot(p, "mine", sfx, await rect(p, "header", "#mine", 0));
    await badge(p, [["#groups .group[aria-pressed=true]", "1", -16, -6], ["#subs .sub[aria-selected=true]", "2", -4, -6]]);
    await shot(p, "menu", sfx, await rect(p, ".menubox"));
    await badge(p, [[".bh-pick", "3", -6, -8], [".tiptog", "4", -6, -8]]);
    await shot(p, "band", sfx, await rect(p, "#band", "#controls"));
    await badge(p, []);
    await shot(p, "dlg", sfx, await rect(p, "#view .entry"), 520);
    await p.click("#m-cards"); await p.waitForTimeout(600);
    await shot(p, "cards", sfx, await rect(p, "#view .card"), 420);
    await p.click("#m-quiz"); await p.waitForTimeout(500);
    for (let i = 0; i < 12; i++){ const os = await p.$$("[data-opt]:not([disabled])"); if (!os.length) break;
      const right = await p.evaluate(() => { const q = S.quiz.qs[S.quiz.i]; return q.opts.indexOf(q.answer); }); await os[i % 3 === 2 ? (right + 1) % os.length : right].click(); await p.waitForTimeout(80);
      const n = await p.$("#next"); if (n) await n.click(); await p.waitForTimeout(80); }
    await p.waitForTimeout(900);
    await shot(p, "quizres", sfx, await rect(p, ".qend", ".qbtns"));
    await p.evaluate(() => { S.qkind = "rev"; S.quiz = null; S.wbOpen = true; render(); }); await p.waitForTimeout(500);
    if (await p.$(".wbook")) await shot(p, "wbook", sfx, await rect(p, ".wbook"));
    await c.close();
    /* v6 (v1.218.0): 학습안내, 종합정리 (packs with one), 녹음 비교, AI에게 묻기, 기기 연결 — phone */
    [c, p] = await ctxFor(b, theme, seed, 390, 844);
    await p.evaluate(() => { document.querySelectorAll("body *").forEach(e => { const c = getComputedStyle(e).position; if (c === "sticky") e.style.setProperty("position", "relative", "important"); }); });
    { const bt = await p.$("#view .rmic"); if (bt){ await bt.scrollIntoViewIfNeeded(); await bt.click(); { const ok1 = await p.$('#view .rbox.rask [data-rec="ok"]'); if (ok1) await ok1.click(); }   /* v1.233.0: the first recording asks before the word check */ await p.waitForTimeout(Math.round(wsec * 1000) + 700); await bt.click(); await p.waitForTimeout(3500);
      const ok = await p.$("#view .rbox.rcmp"); if (ok){ await p.evaluate(() => document.querySelectorAll("body *").forEach(e => { const c = getComputedStyle(e).position; if (c === "fixed" && (e.id === "stick" || e.classList.contains("dkbar"))) e.style.setProperty("display", "none", "important"); })); await p.waitForTimeout(500); await p.evaluate(() => { const m = document.querySelector("#view .rmic"); scrollTo(0, m.getBoundingClientRect().top + scrollY - 140); }); await p.waitForTimeout(500);
        await shot(p, "rec", sfx, await p.evaluate(() => { const l = document.querySelector("#view .rbox.rcmp"), m = document.querySelector("#view .rmic"), top = Math.max(0, m.getBoundingClientRect().top - 70); return {x: 0, y: top, width: innerWidth, height: Math.min(innerHeight - top, l.getBoundingClientRect().bottom - top + 16)}; }), 0, 1); } else console.log("no rec box"); } else console.log("no 🎙"); }
    { const rid = await p.evaluate(() => { const id = Object.keys(B).find(k => B[k].rv && /^1-/.test(k)); if (!id) return ""; const s = Object.values(SUBS).find(x => x.b.includes(id)); S.part = s.part; S.sub = s.id; S.bun[s.id] = id; S.mode = "dlg"; S.q = ""; save(); render(); scrollTo(0, 0); return id; });
      if (rid){ await p.waitForTimeout(1200); if (!(await p.$(".rvw"))) console.log("no .rvw"); else await p.evaluate(() => document.querySelectorAll("body *").forEach(e => { if (getComputedStyle(e).position === "sticky") e.style.setProperty("position", "relative", "important"); })); await shot(p, "review", sfx, await rect(p, "#band", ".rvw", 8), 900); } }
    await p.evaluate(() => { const g = document.querySelector("#groups .gdtab"); if (g) g.click(); }); await p.waitForTimeout(1200);
    if (await p.$("#guide")) await shot(p, "guide", sfx, await rect(p, "#guide", "#guide .gcols > :first-child"), 1100);
    await p.evaluate(() => { document.querySelectorAll("body *").forEach(e => { if (getComputedStyle(e).position === "fixed" && !e.closest("#dock")) e.style.setProperty("display", "none", "important"); }); });
    await p.evaluate(() => document.querySelector("#dock .dksrch").click()); await p.waitForTimeout(900);
    { const ai = await p.$(".aic"); if (ai){ await p.evaluate(() => { const i = document.querySelector(".aic .aiin"); if (i) i.value = ""; }); await p.fill(".aic .aiin", LS.star + "는 언제 써요?"); await p.click(".aic .aigo"); await p.waitForTimeout(1800);
      await p.evaluate(() => scrollTo(0, document.querySelector(".aic").getBoundingClientRect().top + scrollY - 12)); await p.waitForTimeout(400); await shot(p, "ai", sfx, await rect(p, ".aic", null, 10), 940); } else console.log("no ai card"); }
    await c.close();
    [c, p] = await ctxFor(b, theme, seed, 390, 844);
    await p.evaluate(() => { if (window.SW_SYNC) SW_SYNC.open(); }); await p.waitForTimeout(1500);
    if (await p.$("#sysh .syp")) await shot(p, "sync", sfx, await vrect(p, "#sysh .syp", 8), 0, 1);
    await c.close();
    /* PC: lesson box with S W Q keys and ⌨ H */
    [c, p] = await ctxFor(b, theme, seed, 1100, 820);
    await shot(p, "keys", sfx, await rect(p, "#band", "#controls", 8));
    await c.close();
  }
  await b.close();
})();
