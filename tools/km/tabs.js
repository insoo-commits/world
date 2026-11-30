/* Khmer 비슷한말 (P3, bundles 8-) and 단어가족 (P2, bundles 9-) tabs, written for SpeakWorld (not in KHMER Lang).
   node tools/km/tabs.js                 puts tools/km/src/p3.txt + p2.txt into lang/km/data.js (DATA, NDICT/NRD/NFREQ, BLAB, SUBPIC)
   node tools/km/tabs.js --texts F       also writes every text of the two tabs that needs a clip to F, one JSON line each: {t, m, ko}
   Safe to run again (also after data.js changed elsewhere): the 8-/9- bundles and the P3/P2 tabs are taken out first, then put back.
   Source lines: P tab | S sub | B bundle | i intro | w word | e example | t tip | d dialog | s summary | q quiz (see p3.txt).
   Voices (= app.js isM): words, examples 1 and 3, summary = woman; example 2 and dialog lines 2, 4 = man (m_ clips).
   Sub pictures: the Swahili pack's drawings with Khmer words (as tools/vi/build.js does). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "../.."), F = path.join(root, "lang/km/data.js");
const L = fs.readFileSync(F, "utf8").split("\n");
const ix = p => { const i = L.findIndex(x => x.startsWith(p)); if (i < 0) throw new Error("data.js: no line " + p); return i; };
const ctx = {}; vm.createContext(ctx);
vm.runInContext(L.map(x => x.replace(/^const /, "var ")).join("\n"), ctx);
const {DATA, NDICT, NRD, NFREQ, NSTOP, BLAB, SUBPIC} = ctx;

/* round trip check: the lines we rewrite must come out the same as they are now when nothing changes */
const ndLine = () => "const NDICT=" + JSON.stringify(NDICT) + ",NRD=" + JSON.stringify(NRD) + ",NFREQ=" + JSON.stringify(NFREQ) + ",NSTOP=new Set(" + JSON.stringify([...NSTOP]) + ");";
const spLine = () => "const SUBPIC={" + Object.entries(SUBPIC).map(([k, v]) => JSON.stringify(k) + ": " + JSON.stringify(v)).join(", ") + "};";
if (ndLine() !== L[ix("const NDICT=")]) throw new Error("NDICT line format changed: update tools/km/tabs.js");
if (spLine() !== L[ix("const SUBPIC=")]) throw new Error("SUBPIC line format changed: update tools/km/tabs.js");

/* take out an earlier run */
DATA.P = DATA.P.filter(p => p.id !== "P3" && p.id !== "P2");
for (const k of Object.keys(DATA.B)) if (/^[89]-/.test(k)) { delete DATA.B[k]; delete BLAB[k]; }

/* read the sources */
const warn = [], tabs = [], texts = [];
const cut = (s, n, where) => { const a = s.split(" | ").map(x => x.trim()); if (a.length !== n) throw new Error(where + ": " + n + " fields wanted, got " + a.length + ": " + s); return a; };
for (const file of ["p3.txt", "p2.txt"]){
  let tab = null, sub = null, b = null, w = null;
  fs.readFileSync(path.join(__dirname, "src", file), "utf8").split("\n").forEach((raw, n) => {
    const s = raw.trim(), where = file + ":" + (n + 1);
    if (!s || s[0] === "#") return;
    const k = s.slice(0, s.indexOf(" ")), v = s.slice(s.indexOf(" ") + 1).trim();
    if (k === "P"){ const [id, ko, desc] = cut(v, 3, where); tab = {id, ko, desc, subs: []}; tabs.push(tab); }
    else if (k === "S"){ const [id, name] = cut(v, 2, where); if (/\s/.test(name)) throw new Error(where + ": sub names carry no spaces"); sub = {id, name, b: []}; tab.subs.push(sub); }
    else if (k === "B"){ const [id, t, lko, lkm] = cut(v, 4, where); if (!/^[89]-\d\d-\d\d$/.test(id)) throw new Error(where + ": bundle id " + id);
      b = {t, h: "", i: "", w: [], tp: [], nx: [], pr: [], dl: [], sm: null, qz: []}; DATA.B[id] = b; BLAB[id] = [lko, lkm]; sub.b.push(id); b._id = id; }
    else if (k === "i") b.i = v;
    else if (k === "w"){ const [km, hint, rd, mean] = cut(v, 4, where); w = [km, hint, rd, mean, []]; b.w.push(w); }
    else if (k === "e") w[4].push(cut(v, 3, where));
    else if (k === "t") b.tp.push(v);
    else if (k === "d") b.dl.push(cut(v, 4, where));
    else if (k === "s") b.sm = cut(v, 3, where);
    else if (k === "q") b.qz.push(cut(v, 2, where));
    else throw new Error(where + ": unknown line " + k);
  });
}

/* checks: 3 examples, voices and polite words (ចាស woman, បាទ man), no example sentence twice (dialogs may repeat one) */
const seen = new Map(), say = (t, m, ko, where) => {
  if (m && /(^|[^្])ចាស(?!់)/.test(t)) warn.push(where + ": man says ចាស: " + t);
  if (!m && /(^|[^្])បាទ/.test(t)) warn.push(where + ": woman says បាទ: " + t);
  const prev = seen.get(t); if (prev && / e\d$/.test(where) && / e\d$/.test(prev)) warn.push(where + ": same sentence as " + prev + ": " + t); else seen.set(t, where);
  texts.push({t, m: m ? 1 : 0, ko});
};
for (const tab of tabs) for (const sub of tab.subs) for (const id of sub.b){
  const b = DATA.B[id]; delete b._id;
  b.h = b.w.map(w => w[0]).join(" · ");
  if (!b.i || !b.sm || b.qz.length < 3 || b.dl.length % 2) warn.push(id + ": intro, summary, 3 quiz lines and an even dialog wanted");
  b.w.forEach(w => { if (w[4].length !== 3) warn.push(id + " " + w[0] + ": " + w[4].length + " examples");
    say(w[0], 0, w[3], "w " + id); w[4].forEach((e, k) => say(e[0], k === 1, e[2], id + " " + w[0] + " e" + (k + 1))); });
  b.dl.forEach((d, k) => say(d[1], k % 2, d[3], id + " dl" + (k + 1)));
  say(b.sm[0], 0, b.sm[2], id + " sm");
  for (const w of b.w){ const key = w[0]; if (!NDICT[key]){ NDICT[key] = w[3]; NRD[key] = w[2]; NFREQ[key] = NFREQ[key] || 1; } }
}

/* tabs go after 짝말비교 (P4), before 발음구별 (P1), like the other packs */
const at = DATA.P.findIndex(p => p.id === "P4") + 1;
DATA.P.splice(at, 0, ...tabs);

/* 도움말: menu table (7-01-02) and the list of top menus (7-02-01) name the two tabs */
const help = (k, a, b) => { const B = DATA.B[k]; if (!B || !B.info) throw new Error("no help page " + k); if (B.info.includes(b)) return; if (!B.info.includes(a)) throw new Error("help " + k + " changed: " + a); B.info = B.info.replace(a, b); };
help("7-01-02", "<tr><th>발음구별</th>", "<tr><th>비슷한말</th><td>뜻이 비슷해 헷갈리는 말 구별 (보다·보이다·만나다, 아주·너무 …)</td></tr><tr><th>단어가족</th><td>ការ·អ្នក·ទឹក·ថ្ងៃ처럼 한 말에 붙여 넓어지는 말 모음</td></tr><tr><th>발음구별</th>");
help("7-02-01", "짝말비교, 발음구별,", "짝말비교, 비슷한말, 단어가족, 발음구별,");

/* sub pictures from the Swahili pack, words in Khmer */
const sc = {}; vm.createContext(sc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/sw/data.js"), "utf8").replace(/^const /gm, "var "), sc);
const SPIC = {"P3-A": ["P3-B", ["★", "មើល · ឃើញ · ជួប"]], "P3-B": ["P3-E", ["ណាស់", "បន្តិច", "ពេក", "ដែរ · ទៀត · ម្តងទៀត"]],
  "P2-A": ["P2-B", ["អ្នក-", "사람"]], "P2-B": ["P2-C", ["ទឹក", "+", "កក", "↓", "ទឹកកក"]]};
for (const k of Object.keys(SUBPIC)) if (/^P[23]-/.test(k)) delete SUBPIC[k];
for (const [sid, [from, rep]] of Object.entries(SPIC)){
  let svg = sc.SUBPIC[from]; if (!svg) throw new Error("no Swahili picture " + from);
  let n = 0; svg = svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => a + rep[n++] + z);
  if (n !== rep.length) throw new Error("picture " + sid + ": " + n + " words, " + rep.length + " given");
  svg = svg.replace(/font-family="([^"]*)"/g, (m, f) => 'font-family="\'Khmer Local\',\'Noto Sans Khmer\',' + f.replace(/'(Thai|Khmer) Local',|'Noto Sans (Thai|Khmer)',/g, "") + '"');
  SUBPIC[sid] = svg;
}

/* write */
L[ix("const DATA=")] = "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(DATA)) + ");";
L[ix("const NDICT=")] = ndLine();
L[ix("const BLAB=")] = "const BLAB=" + JSON.stringify(BLAB) + ";";
L[ix("const SUBPIC=")] = spLine();
L[1] = L[1].replace(/\(P1-P7 study tabs[^)]*\)/, "(P1-P7 study tabs, P3 비슷한말 + P2 단어가족 from tools/km/tabs.js, P8 캄보디아 27 pages, PH 도움말)");
fs.writeFileSync(F, L.join("\n"));

const ti = process.argv.indexOf("--texts");
if (ti > 0){
  /* clip keys: app.js akey(rep(t)); rep() needs the new DATA, so lang.js runs on the written pack */
  const c2 = {}; vm.createContext(c2);
  vm.runInContext(fs.readFileSync(F, "utf8").replace(/^const /gm, "var ") + "\n" + fs.readFileSync(path.join(root, "lang/km/lang.js"), "utf8") + "\n;globalThis.__rep=rep", c2);
  const out = [], s2 = new Set();
  for (const x of texts){ const t = c2.__rep(x.t), k = t + "\u0001" + x.m; if (s2.has(k)) continue; s2.add(k); out.push(JSON.stringify({t, m: x.m, ko: x.ko})); }
  fs.writeFileSync(process.argv[ti + 1], out.join("\n") + "\n");
}
for (const x of warn) console.log("warn:", x);
const nb = tabs.reduce((a, t) => a + t.subs.reduce((c, s) => c + s.b.length, 0), 0);
console.log("lang/km/data.js: P3 + P2", nb, "bundles,", texts.length, "texts with clips,", warn.length, "warnings");
