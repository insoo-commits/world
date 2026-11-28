/* Khmer language pack from KHMER Lang (insoo-commits/khmer-app v2.33): takes the data lines out of its app.js into lang/km/.
   node tools/km/split.js ../khmer-app   (writes lang/km/data.js and lang/km/lang.js; the rest of lang/km/ is kept by hand)
   Bundle numbers, texts and clip names stay exactly as in KHMER Lang. Khmer is written without spaces between words and with
   stacked letters, like Lao: app.js's own letter-run splitter does the ※ notes, with the Khmer letter rules from config.js.
   Cambodia photos move from img/ to img/km/. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = process.argv[2] || "../khmer-app", root = path.join(__dirname, "../..");
const L = fs.readFileSync(path.join(src, "app.js"), "utf8").split("\n");
const line = p => { const i = L.findIndex(x => x.startsWith(p)); if (i < 0) throw new Error("khmer app.js: no line " + p); return L[i]; };
const lineHas = p => { const i = L.findIndex(x => x.includes(p)); if (i < 0) throw new Error("khmer app.js: no line with " + p); return L[i]; };
const head = "/* Language pack: Khmer (크메르어, ភាសាខ្មែរ), from KHMER Lang v2.33 (insoo-commits/khmer-app), made by tools/km/split.js. */\n";

/* DATA with the 캄보디아 tab (KHINFO, P8, 6-) and the help tab (HELPINFO, PH, 7-) put in, as KHMER Lang did when it started (one line) */
const ctx = {}; vm.createContext(ctx);
vm.runInContext(line("const DATA=").replace(/^const DATA=/, "var DATA=") + "\n" + line("const HELPINFO=").replace(/const (HELPINFO|KHINFO)=/g, "var $1="), ctx);
const D = ctx.DATA, KHB = ctx.KHINFO.blab, HB = ctx.HELPINFO.blab;
/* Cambodia photos: img/<name>.jpg in KHMER Lang -> img/km/<name>.jpg here (the root img/ holds the shared pictures) */
const pics = new Set(fs.readdirSync(path.join(src, "img")));
for (const b of Object.values(D.B)) if (b.info) b.info = b.info.replace(/(src=")img\/([^"\/]+)"/g, (m, a, f) => { if (!pics.has(f)) throw new Error("photo missing: " + f); return a + "img/km/" + f + '"'; });

/* 도움말: KHMER Lang's own pages for what is Khmer (메뉴 구성, 소리와 독음), the SpeakWorld (Lao) pages for how the app works,
   in Khmer words (= the Thai, Rwandan and Swahili packs). 7-02-05 음성 저장과 오프라인, 7-02-06 내 학습과 화면 설정 follow the Lao pages; bundle numbers of KHMER Lang stay. */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc); const LD = lc.__D;
const km = s => s.replace(/라오스어/g, "크메르어").replace(/라오어/g, "크메르어");
const nb = Object.values(D.B).filter(b => !b.info), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const P = {};
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
let p1 = km(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "캄보디아에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요.");
p1 = must(p1, "크메르어는 PhasaLAO를 이어받음", "크메르어는 KHMER Lang을 이어받음");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
P["7-01-01"] = p1;
let p2 = D.B["7-01-03"].info;
p2 = must(p2, '"한국어 말하기"를', '"한국어 음성"을');
const own = new Set(["7-01-03"]);   /* KHMER Lang's own page: may say 성조 (Khmer has none) */
P["7-01-03"] = p2;
let p3 = km(LD.B["10-02-01"].info);
p3 = must(p3, "기초회화, 문자학습, 문장규칙, 짝말비교, 비슷한말, 단어가족, 발음구별, 듣기연습, 라오스, 도움말", "기초회화, 문자학습, 문장규칙, 짝말비교, 발음구별, 캄보디아, 도움말");
p3 = must(p3, "비슷한 말 5~10개", "비슷한 말 4~10개");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#km/2-01-01</b>");
p3 = must(p3, "크메르어, 독음(한글), 한국어 뜻", "크메르어(예: ទឹក), 독음(뜩), 한국어 뜻(물)");
p3 = must(p3, "자음·모음·성조를 훑어보고", "어 줄·오 줄 자음과 모음을 훑어보고");
p3 = p3.replace(/인사·기본 표현/g, "인사·기본표현");
P["7-02-01"] = p3;
P["7-02-02"] = km(LD.B["10-02-02"].info);
P["7-02-03"] = km(LD.B["10-02-03"].info);
P["7-02-04"] = km(LD.B["10-02-04"].info);
P["7-02-05"] = km(LD.B["10-02-06"].info);
P["7-02-06"] = km(LD.B["10-02-07"].info);
const mk = info => ({t: /<h2>([^<]*)<\/h2>/.exec(info)[1], h: "", i: "", w: [], tp: [], nx: [], pr: [], dl: [], sm: null, qz: [], info});
for (const k in P){ if (!own.has(k) && /[\u0E80-\u0EFF]|라오|성조/.test(P[k])) throw new Error("Lao left in Khmer help " + k + ": " + (/.{0,30}([\u0E80-\u0EFF]|라오|성조).{0,30}/.exec(P[k].replace(/<[^>]+>/g, "")) || [""])[0]); D.B[k] = mk(P[k]); }
const ph = D.P.find(p => p.id === "PH"), sa = ph.subs.find(s => s.id === "PH-A"); if (!sa.b.includes("7-02-06")) sa.b.push("7-02-06");
/* sub names as in the other packs (앱 소개, 앱 사용법) */ph.subs.find(s => s.id === "PH-0").name = "앱 소개"; sa.name = "앱 사용법";
const blab = Object.assign({}, KHB, HB);
for (const k in P) blab[k] = [D.B[k].t, ""];

const bl = line("const BLAB=").replace(/^const BLAB=/, "").replace(/;\s*$/, "");
const BL = Object.assign(vm.runInNewContext("(" + bl + ")"), blab);
const data = ["const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");", line("const NDICT="), line("const PARTEN="),
  "const BLAB=" + JSON.stringify(BL) + ";", line("const SUBPIC="), line("const SWATCH=")];
fs.mkdirSync(path.join(root, "lang/km"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/km/data.js"), head + "/* DATA (P1-P7 study tabs, P8 캄보디아 27 pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH */\n" + data.join("\n") + "\n");

/* ៗ: KHMER Lang rep() reads the word before it twice; the voice files were made the same way */
const repL = (() => { const i = L.findIndex(x => x.startsWith("function rep(t){")); if (i < 0 || !L[i + 3] || !/^\s*return t\.replace\(/.test(L[i + 3])) throw new Error("khmer rep changed"); return L.slice(i, i + 4).join("\n"); })();
const mig = line("let known=store.get(\"khm-known\"");
const lang = [
  "/* Khmer: words are not spaced, letters stack (like Lao): app.js splits the letter runs itself with config chars/nostart/marks/lead. No tones. */",
  repL,
  "const nmean=(t,lo,ko)=>NDICT[t];",
  "/* KHMER Lang moved bundles (짝말비교 2- -> 4-, 발음구별 3- -> 5-): moves saved progress once (khm-idv), same as KHMER Lang did */",
  "function LMIGRATE(store){" + mig + "\nreturn {known,saved}}"
];
fs.writeFileSync(path.join(root, "lang/km/lang.js"), head + "/* Khmer-only rules, loaded before app.js (classic scripts share top-level names). */\n" + lang.join("\n") + "\n");
console.log("lang/km/data.js", fs.statSync(path.join(root, "lang/km/data.js")).size, "· lang/km/lang.js", fs.statSync(path.join(root, "lang/km/lang.js")).size, "· bundles", nb.length, "words", nw, "sentences", ns);
