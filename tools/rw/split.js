/* Rwandan language pack from RWANDA Lang (insoo-commits/rwanda-app v1.33): takes the data lines out of its app.js into lang/rw/.
   node tools/rw/split.js ../rwanda-app   (writes lang/rw/data.js and lang/rw/lang.js; the rest of lang/rw/ is kept by hand)
   Bundle numbers, texts and clip names stay exactly as in RWANDA Lang. Kinyarwanda is written in Latin letters, so lang.js
   brings its own word finder for ※ notes (LWORDS) and highlight (LHL) instead of the Lao/Thai letter-run rules. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = process.argv[2] || "../rwanda-app", root = path.join(__dirname, "../..");
const L = fs.readFileSync(path.join(src, "app.js"), "utf8").split("\n");
const line = p => { const i = L.findIndex(x => x.startsWith(p)); if (i < 0) throw new Error("rwanda app.js: no line " + p); return L[i]; };
const lineHas = p => { const i = L.findIndex(x => x.includes(p)); if (i < 0) throw new Error("rwanda app.js: no line with " + p); return L[i]; };
const head = "/* Language pack: Rwandan (르완다어, Kinyarwanda), from RWANDA Lang v1.33 (insoo-commits/rwanda-app), made by tools/rw/split.js. */\n";

/* DATA with the 르완다 tab (RWINFO, P8) and the help tab (HELPINFO, PH) put in, as RWANDA Lang did when it started */
const ctx = {}; vm.createContext(ctx);
vm.runInContext(line("const DATA=").replace(/^const DATA=/, "DATA=") + "\n" + lineHas("const RWINFO=").replace(/^.*?const RWINFO=/, "RWINFO=") + "\n" + lineHas("const HELPINFO=").replace(/^.*?const HELPINFO=/, "HELPINFO="), ctx);
const D = ctx.DATA, RWB = ctx.RWINFO.blab, HB = ctx.HELPINFO.blab;

/* 도움말: RWANDA Lang's own pages for what is Rwandan (메뉴 구성, 소리와 독음), the SpeakWorld (Lao) pages for how the app works,
   in Rwandan words (= the Thai pack). 9-02-06 음성 저장과 오프라인, 9-02-07 내 학습과 화면 설정 follow the Lao pages; bundle numbers of RWANDA Lang stay. */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc); const LD = lc.__D;
const rw = s => s.replace(/라오스어/g, "르완다어").replace(/라오어/g, "르완다어");
const nb = Object.values(D.B).filter(b => !b.info), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const P = {};
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
let p1 = rw(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "르완다에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요.");
p1 = must(p1, "르완다어는 PhasaLAO를 이어받음", "르완다어는 RWANDA Lang을 이어받음");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "여 개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "르완다어 원어민 음성(TTS)으로", "르완다어 음성(기계 음성 TTS)으로");
P["9-01-01"] = p1;
P["9-01-03"] = must(D.B["9-01-03"].info, '"한국어 말하기"를', '"한국어 음성"을');
let p3 = rw(LD.B["10-02-01"].info);
p3 = must(p3, "발음구별, 듣기연습, 라오스, 도움말", "발음구별, 르완다, 도움말");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#rw/2-01-01</b>");
p3 = must(p3, "르완다어, 독음(한글), 한국어 뜻", "르완다어(예: amazi), 독음(아마지), 한국어 뜻(물)");
p3 = p3.replace(/자음·모음·성조를 훑어보고/, "모음·자음과 cy·shy·ny 같은 글자를 훑어보고");
P["9-02-01"] = p3;
P["9-02-02"] = rw(LD.B["10-02-02"].info);
P["9-02-03"] = rw(LD.B["10-02-03"].info);
P["9-02-04"] = rw(LD.B["10-02-04"].info);
P["9-02-05"] = rw(LD.B["10-02-06"].info);
P["9-02-06"] = rw(LD.B["10-02-07"].info);
const mk = info => ({t: /<h2>([^<]*)<\/h2>/.exec(info)[1], h: "", i: "", w: [], tp: [], nx: [], pr: [], dl: [], sm: null, qz: [], info});
for (const k in P){ if (/[຀-໿]|라오|성조/.test(P[k])) throw new Error("Lao left in Rwandan help " + k + ": " + (/.{0,30}([຀-໿]|라오|성조).{0,30}/.exec(P[k].replace(/<[^>]+>/g, "")) || [""])[0]); D.B[k] = mk(P[k]); }
const ph = D.P.find(p => p.id === "PH"), sa = ph.subs.find(s => s.id === "PH-A"); if (!sa.b.includes("9-02-06")) sa.b.push("9-02-06");
const blab = Object.assign({}, RWB, HB);
for (const k in P) blab[k] = [D.B[k].t, ""];

const bl = line("const BLAB=").replace(/^const BLAB=/, "").replace(/;\s*$/, "");
const BL = Object.assign(vm.runInNewContext("(" + bl + ")"), blab);
const data = ["const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");", line("const NDICT="), line("const PARTEN="),
  "const BLAB=" + JSON.stringify(BL) + ";", line("const SUBPIC="), line("const SWATCH=")];
fs.mkdirSync(path.join(root, "lang/rw"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/rw/data.js"), head + "/* DATA (P1-P7 study tabs, P8 르완다 38 pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH */\n" + data.join("\n") + "\n");

/* the word finder for ※ notes, from RWANDA Lang notesOf: lower-case words, up to 4-word phrases, n'/y' elision, i-/u-/a- augment */
const nl = L.findIndex(x => x.startsWith("function notesOf(")), body = [];
for (let i = nl + 1; i < L.length && !/^\s*const wd=/.test(L[i]); i++) body.push(L[i]);
const finder = body.join("\n").trim();
if (!/const ws=/.test(finder) || !/out\.push\(hit\)/.test(finder)) throw new Error("rwanda notesOf changed");
const hlL = line("const hl=").replace(/^const hl=/, "const LHL=");
const mig = line("let known=store.get(\"rw-known\"");
const lang = [
  "/* Kinyarwanda is written in Latin letters: no repeat mark, no tone marks (tones are not written), no letter-run wrapping */",
  "function rep(t){return t}",
  "const nmean=(t,lo,ko)=>NDICT[t];",
  "/* ※ notes: the known words of a sentence (RWANDA Lang notesOf); app.js notesOf calls this instead of its Lao/Thai splitter */",
  "function LWORDS(lo,w,seen,out){const hw=(w||\"\").replace(/[…?!]/g,\"\").trim().toLowerCase().replace(/’/g,\"'\");const hws=new Set(hw.split(/\\s+/));",
  "  " + finder + "}",
  "/* the headword in an example: whole words, any case (RWANDA Lang hl) */",
  hlL,
  "/* RWANDA Lang moved bundles (IDMAP1): moves saved progress once (rw-idv), same as RWANDA Lang did */",
  "function LMIGRATE(store){" + mig + "\nreturn {known,saved}}"
];
fs.writeFileSync(path.join(root, "lang/rw/lang.js"), head + "/* Rwandan-only rules, loaded before app.js (classic scripts share top-level names). */\n" + lang.join("\n") + "\n");
console.log("lang/rw/data.js", fs.statSync(path.join(root, "lang/rw/data.js")).size, "· lang/rw/lang.js", fs.statSync(path.join(root, "lang/rw/lang.js")).size, "· bundles", nb.length, "words", nw, "sentences", ns);
