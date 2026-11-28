/* Swahili language pack from SWAHILI Lang (insoo-commits/swahili-app v1.32): takes the data lines out of its app.js into lang/sw/.
   node tools/sw/split.js ../swahili-app   (writes lang/sw/data.js and lang/sw/lang.js; the rest of lang/sw/ is kept by hand)
   Bundle numbers, texts and clip names stay exactly as in SWAHILI Lang. Swahili is written in Latin letters, so lang.js
   brings its own word finder for ※ notes (LWORDS) and highlight (LHL) instead of the Lao/Thai letter-run rules. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = process.argv[2] || "../swahili-app", root = path.join(__dirname, "../..");
const L = fs.readFileSync(path.join(src, "app.js"), "utf8").split("\n");
const line = p => { const i = L.findIndex(x => x.startsWith(p)); if (i < 0) throw new Error("swahili app.js: no line " + p); return L[i]; };
const lineHas = p => { const i = L.findIndex(x => x.includes(p)); if (i < 0) throw new Error("swahili app.js: no line with " + p); return L[i]; };
const head = "/* Language pack: Swahili (스와힐리어, Kiswahili), from SWAHILI Lang v1.32 (insoo-commits/swahili-app), made by tools/sw/split.js. */\n";

/* DATA with the 탄자니아 tab (TZINFO, P8) and the help tab (HELPINFO, PH) put in, as SWAHILI Lang did when it started */
const ctx = {}; vm.createContext(ctx);
vm.runInContext(line("const DATA=").replace(/^const DATA=/, "DATA=") + "\n" + lineHas("const TZINFO=").replace(/^.*?const TZINFO=/, "TZINFO=") + "\n" + lineHas("const HELPINFO=").replace(/^.*?const HELPINFO=/, "HELPINFO="), ctx);
const D = ctx.DATA, TZB = ctx.TZINFO.blab, HB = ctx.HELPINFO.blab;

/* 도움말: SWAHILI Lang's own pages for what is Swahili (메뉴 구성, 소리와 독음), the SpeakWorld (Lao) pages for how the app works,
   in Swahili words (= the Thai and Rwandan packs). 10-02-05 음성 저장과 오프라인, 10-02-06 내 학습과 화면 설정 follow the Lao pages; bundle numbers of SWAHILI Lang stay
   (its help tab is 10-, like Lao). */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc); const LD = lc.__D;
const sw = s => s.replace(/라오스어/g, "스와힐리어").replace(/라오어/g, "스와힐리어");
const nb = Object.values(D.B).filter(b => !b.info), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const P = {};
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
let p1 = sw(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "탄자니아·케냐 같은 동아프리카에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요.");
p1 = must(p1, "스와힐리어는 PhasaLAO를 이어받음", "스와힐리어는 SWAHILI Lang을 이어받음");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "여 개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
P["10-01-01"] = p1;
P["10-01-03"] = must(D.B["10-01-03"].info, '"한국어 말하기"를', '"한국어 음성"을');
let p3 = sw(LD.B["10-02-01"].info);
p3 = must(p3, "발음구별, 듣기연습, 라오스, 도움말", "발음구별, 탄자니아, 도움말");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#sw/2-01-01</b>");
p3 = must(p3, "스와힐리어, 독음(한글), 한국어 뜻", "스와힐리어(예: maji), 독음(마지), 한국어 뜻(물)");
p3 = must(p3, "자음·모음·성조를 훑어보고", "모음·자음과 ch·sh·ny·ng' 같은 글자를 훑어보고");
P["10-02-01"] = p3;
P["10-02-02"] = sw(LD.B["10-02-02"].info);
P["10-02-03"] = sw(LD.B["10-02-03"].info);
P["10-02-04"] = sw(LD.B["10-02-04"].info);
P["10-02-05"] = sw(LD.B["10-02-06"].info);
P["10-02-06"] = sw(LD.B["10-02-07"].info);
const mk = info => ({t: /<h2>([^<]*)<\/h2>/.exec(info)[1], h: "", i: "", w: [], tp: [], nx: [], pr: [], dl: [], sm: null, qz: [], info});
for (const k in P){ if (/[\u0E80-\u0EFF]|라오|성조/.test(P[k])) throw new Error("Lao left in Swahili help " + k + ": " + (/.{0,30}([\u0E80-\u0EFF]|라오|성조).{0,30}/.exec(P[k].replace(/<[^>]+>/g, "")) || [""])[0]); D.B[k] = mk(P[k]); }
const ph = D.P.find(p => p.id === "PH"), sa = ph.subs.find(s => s.id === "PH-A"); if (!sa.b.includes("10-02-06")) sa.b.push("10-02-06");
/* sub names as in the other packs (앱 소개, 앱 사용법) */ph.subs.find(s => s.id === "PH-0").name = "앱 소개"; sa.name = "앱 사용법";
const blab = Object.assign({}, TZB, HB);
for (const k in P) blab[k] = [D.B[k].t, ""];

const bl = line("const BLAB=").replace(/^const BLAB=/, "").replace(/;\s*$/, "");
const BL = Object.assign(vm.runInNewContext("(" + bl + ")"), blab);
const data = ["const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");", line("const NDICT="), line("const PARTEN="),
  "const BLAB=" + JSON.stringify(BL) + ";", line("const SUBPIC="), line("const SWATCH=")];
fs.mkdirSync(path.join(root, "lang/sw"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/sw/data.js"), head + "/* DATA (P1-P7 study tabs, P8 탄자니아 42 pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH */\n" + data.join("\n") + "\n");

/* the word finder for ※ notes, from SWAHILI Lang notesOf: lower-case words, up to 4-word phrases */
const nl = L.findIndex(x => x.startsWith("function notesOf(")), body = [];
for (let i = nl + 1; i < L.length && !/^\s*const wd=/.test(L[i]); i++) body.push(L[i]);
const finder = body.join("\n").trim();
if (!/const ws=/.test(finder) || !/out\.push\(hit\)/.test(finder)) throw new Error("swahili notesOf changed");
const hlL = line("const hl=").replace(/^const hl=/, "const LHL=");
const mig = line("let known=store.get(\"sw-known\"");
const lang = [
  "/* Swahili is written in Latin letters: no repeat mark, no tone marks (no tones), no letter-run wrapping */",
  "function rep(t){return t}",
  "const nmean=(t,lo,ko)=>NDICT[t];",
  "/* ※ notes: the known words of a sentence (SWAHILI Lang notesOf); app.js notesOf calls this instead of its Lao/Thai splitter */",
  "function LWORDS(lo,w,seen,out){const hw=(w||\"\").replace(/[…?!]/g,\"\").trim().toLowerCase().replace(/’/g,\"'\");const hws=new Set(hw.split(/\\s+/));",
  "  " + finder + "}",
  "/* the headword in an example: whole words, any case; a ku- verb also finds its conjugated form (SWAHILI Lang hl) */",
  hlL,
  "/* SWAHILI Lang v1.8 moved bundles (IDMAP1, P4-F): moves saved progress once (sw-idv), same as SWAHILI Lang did */",
  "function LMIGRATE(store){" + mig + "\nreturn {known,saved}}"
];
fs.writeFileSync(path.join(root, "lang/sw/lang.js"), head + "/* Swahili-only rules, loaded before app.js (classic scripts share top-level names). */\n" + lang.join("\n") + "\n");
console.log("lang/sw/data.js", fs.statSync(path.join(root, "lang/sw/data.js")).size, "· lang/sw/lang.js", fs.statSync(path.join(root, "lang/sw/lang.js")).size, "· bundles", nb.length, "words", nw, "sentences", ns);
