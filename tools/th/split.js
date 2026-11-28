/* Thai language pack from THAI Lang (insoo-commits/thai-app v1.31): takes the data lines out of its app.js into lang/th/.
   node tools/th/split.js ../thai-app   (writes lang/th/data.js and lang/th/lang.js; the rest of lang/th/ is kept by hand)
   Bundle numbers, texts and clip names stay exactly as in THAI Lang. */
const fs = require("fs"), path = require("path");
const src = process.argv[2] || "../thai-app", root = path.join(__dirname, "../..");
const L = fs.readFileSync(path.join(src, "app.js"), "utf8").split("\n");
const line = p => { const i = L.findIndex(x => x.startsWith(p)); if (i < 0) throw new Error("thai app.js: no line " + p); return L[i]; };
const block = (a, b) => { const i = L.findIndex(x => x.startsWith(a)); const j = L.findIndex((x, k) => k > i && x.startsWith(b)); if (i < 0 || j < 0) throw new Error("thai app.js: no block " + a); return L.slice(i, j + 1).join("\n"); };
const head = "/* Language pack: Thai (태국어), from THAI Lang v1.31 (insoo-commits/thai-app), made by tools/th/split.js. */\n";
/* 도움말: THAI Lang's own pages for what is Thai (메뉴 구성, 소리와 독음), the SpeakWorld (Lao) pages for how the app works, in Thai words.
   9-02-06 내 학습과 화면 설정 is new (THAI Lang had no 내 학습). Bundle numbers of THAI Lang stay. */
function thaiHelp(dataLine){
  const vm = require("vm"), ctx = {}; vm.createContext(ctx);
  const D = vm.runInContext("(" + dataLine.replace(/^const DATA=/, "").replace(/;\s*$/, "") + ")", ctx);
  const lc = {window: {}}; vm.createContext(lc);   /* the whole Lao data file: its help pages are added after the DATA line */
  vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc); const LD = lc.__D;
  const th = s => s.replace(/라오스어/g, "태국어").replace(/라오어/g, "태국어");
  const nb = Object.values(D.B).filter(b => !b.info), nw = nb.reduce((a, b) => a + b.w.length, 0);
  const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
  const P = {};
  P["9-01-01"] = th(LD.B["10-01-01"].info).replace("라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "태국에서 봉사활동, 여행, 선교를 하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요.").replace("태국어는 PhasaLAO를 이어받음", "태국어는 THAI Lang을 이어받음")
    .replace("730여 개", Math.floor(nb.length / 10) * 10 + "여 개").replace("약 4,500개", "약 " + (Math.round(nw / 100) * 100).toLocaleString("en") + "개").replace("약 17,000개", "약 " + (Math.round(ns / 1000) * 1000).toLocaleString("en") + "개");
  P["9-01-03"] = D.B["9-01-03"].info.replace('"한국어 말하기"를', '"한국어 음성"을')
    .replace("대화에서는 두 사람이 서로 다른 목소리로 나와요.", "여자 말투(ค่ะ, ฉัน) 문장은 여자 목소리, 남자 말투(ครับ, ผม) 문장은 남자 목소리예요.")
    .replace("꼭 소리로 들어 보세요.", "꼭 소리로 들어 보세요. 단어공부 카드에는 음절마다 성조 표시 선이 있어요.");
  P["9-02-01"] = th(LD.B["10-02-01"].info).replace("발음구별, 듣기연습, 라오스, 도움말", "발음구별, 태국, 도움말").replace("<b>#2-01-01</b>", "<b>#th/2-01-01</b>")
    .replace("라오스어, 독음(한글), 한국어 뜻", "태국어(예: สวัสดี), 독음(사왓디), 한국어 뜻(안녕하세요)");
  P["9-02-02"] = th(LD.B["10-02-02"].info);
  P["9-02-03"] = th(LD.B["10-02-03"].info);
  P["9-02-04"] = th(LD.B["10-02-04"].info);
  P["9-02-05"] = th(LD.B["10-02-06"].info);
  P["9-02-06"] = th(LD.B["10-02-07"].info);
  const mk = info => ({t: /<h2>([^<]*)<\/h2>/.exec(info)[1], h: "", i: "", w: [], tp: [], nx: [], pr: [], dl: [], sm: null, qz: [], info});
  for (const k in P){ if (/[\u0E80-\u0EFF]|라오/.test(P[k])) throw new Error("Lao left in Thai help " + k); D.B[k] = mk(P[k]); }
  const ph = D.P.find(p => p.id === "PH"), sa = ph.subs.find(s => s.id === "PH-A"); if (!sa.b.includes("9-02-06")) sa.b.push("9-02-06");
  return "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");";
}
const data = [thaiHelp(line("const DATA=")), line("const NDICT="), line("const PARTEN="), line("const BLAB=").replace(/};\s*$/, ',"9-02-06":["내 학습과 화면 설정",""]};'), line("const SUBPIC="), line("const SWATCH=")];
fs.writeFileSync(path.join(root, "lang/th/data.js"), head + "/* DATA (P1-P7 study tabs, P8 태국 48 pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH */\n" + data.join("\n") + "\n");
const mv = line("const MVS=new Set(");
const mvs = mv.slice(0, mv.indexOf(";\n") >= 0 ? mv.indexOf(";\n") : mv.length);
const lang = [
  "/* ๆ: the Thai voice reads it itself, so the text goes to the voice as written */",
  "function rep(t){return t}",
  "/* tone marks (5 tones) above each syllable on word cards: syllables and tones come from the THAI Lang build (tltk g2p), per known word */",
  block("const TN=(()=>", "return {seg:seg,tone:tone,MK:MK}})();"),
  line("const TLEG="),
  "/* words with several meanings show the one that fits the sentence (rules on the Korean translation; first match wins) */",
  line("const NUMW="), line("const NOW="), line("const NSENSE="), line("const nmean0="), line("const nmean="),
  "/* voice by the words: male-only texts (ครับ, ผม) use the male clip, female-only texts (ค่ะ, ฉัน) the female clip, wherever they stand (app.js keyOf) */",
  mvs.replace(/\s*$/, "") + (mvs.trim().endsWith(";") ? "" : ";"),
  "/* THAI Lang v1.9 moved bundles (5-11-02 -> 4-06-08, 5-17-01 -> 3-06-03, word บาท 1-02-08 -> 1-10-05): moves saved progress once (tha-idv), same as THAI Lang did */",
  "function LMIGRATE(store){" + line("let known=store.get(\"tha-known\"").replace(/^let known=/, "let known=") + "\nreturn {known,saved}}"
];
fs.writeFileSync(path.join(root, "lang/th/lang.js"), head + "/* Thai-only rules, loaded before app.js (classic scripts share top-level names). */\n" + lang.join("\n") + "\n");
console.log("lang/th/data.js", fs.statSync(path.join(root, "lang/th/data.js")).size, "· lang/th/lang.js", fs.statSync(path.join(root, "lang/th/lang.js")).size);
