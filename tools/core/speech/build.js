/* 인사말 원고 (RYU 2026-12-25): puts the 12 speeches into lang/<code>/data.js (in place; safe to run again).
   node tools/core/speech/build.js <code> [--plan /tmp/plan.json]   data.js + (missing voice clips) plan
   node tools/core/speech/build.js <code> --index                   lang/<code>/audio/index.js += the clips on disk
   Korean side: tools/core/speech/ko.txt (all languages). Language side: tools/<code>/src/speech.txt, same order:
     "# 01 | 제목" · "L 문장 {바꿀 말}" · "V 문장 {바꿀 말}" · "W 낱말 | 예문 | 예문 [| 설명]" · "T 도움말" · "N 낱말 | 뜻" (※ 낱말 풀이에 더할 말)
     "문장 || 한글 독음" = reading written by hand (else tools/<code>/rd.js, thrd.js, rdlat.js; km: src/speech-word.txt)
   Lao has its own source: tools/lo/add/speech.txt. tools/<code>/build.js runs this at its end, so a rebuild keeps the speeches. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "../../.."), code = process.argv[2] && !/build\.js$/.test(process.argv[2]) ? process.argv[2] : "";
/* place: new number prefix, the sub it comes after, country */
const CFG = {
  th: {pre: "1-13", after: "P5-I", land: "태국", han: 1}, km: {pre: "1-10", after: "P5-D", land: "캄보디아"}, sw: {pre: "1-17", after: "P5-I", land: "탄자니아"}, rw: {pre: "1-14", after: "P5-M", land: "르완다"},
  en: {pre: "1-16", after: "P5-O", land: "필리핀"}, es: {pre: "1-15", after: "P5-O", land: "과테말라"}, id: {pre: "1-15", after: "P5-O", land: "인도네시아"}, vi: {pre: "1-15", after: "P5-O", land: "베트남"},
  bn: {pre: "1-15", after: "P5-O", land: "방글라데시"}, ne: {pre: "1-15", after: "P5-O", land: "네팔"}, mn: {pre: "1-15", after: "P5-O", land: "몽골"}, el: {pre: "1-16", after: "P5-O", land: "그리스"},
  zh: {pre: "1-16", after: "P5-O", land: "중국"}, ja: {pre: "1-16", after: "P5-O", land: "일본"}};
function run(code, opt = {}){
  const C = CFG[code], T = path.join(root, "tools", code), F = path.join(root, "lang", code, "data.js"), AD = path.join(root, "lang", code, "audio");
  if (!C) throw new Error("no speech settings for " + code);
  const cx = {window: {}}; vm.createContext(cx); vm.runInContext(fs.readFileSync(path.join(root, "lang", code, "config.js"), "utf8"), cx); const LANG = cx.window.LANG;
  const rep = typeof LANG.rep === "function" ? LANG.rep : t => t;
  const akey = t => { t = rep(String(t)).replace(/\s+/g, " ").trim(); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  const lines = fs.readFileSync(F, "utf8").split("\n"), at = n => { const i = lines.findIndex(l => l.startsWith("const " + n + "=")); if (i < 0) throw new Error(code + ": no " + n); return i; };
  const pick = (n, names) => { const c = {}; vm.createContext(c); vm.runInContext(lines[at(n)] + "\n;this.__o={" + names.join(",") + "}", c); return c.__o; };
  const {DATA} = pick("DATA", ["DATA"]), {BLAB} = pick("BLAB", ["BLAB"]), {SUBPIC} = pick("SUBPIC", ["SUBPIC"]), nn = ["NDICT", "NRD", "NFREQ"], ND = pick("NDICT", nn), {NDICT, NRD, NFREQ} = ND;
  const p5 = DATA.P.find(p => p.id === "P5");
  for (const s of p5.subs) if (s.id !== "P5-W" && s.b.some(b => b.startsWith(C.pre + "-"))) throw new Error(code + ": number taken " + C.pre);
  for (const b of Object.keys(DATA.B)) if (b.startsWith(C.pre + "-")) delete DATA.B[b];
  /* ---- readings ---- */
  let rd, rdm = null;
  if (fs.existsSync(path.join(T, "rd.js"))){ rdm = require(path.join(T, "rd.js")); rd = rdm.rd; }
  else {
    const K = new Map(); const each = f => { for (const k in DATA.B) for (const w of DATA.B[k].w || []) f(w); };
    if (code === "th"){ const TH = require(path.join(T, "thrd.js")); for (const k in NRD) K.set(k, NRD[k]); each(w => K.set(w[0], w[2]));
      rd = t => TH.read(t, K, 30).rd; }
    else if (code === "sw" || code === "rw"){ const cnt = {}; each(w => { for (const e of [[w[0], w[2]], ...(w[4] || [])]){ const a = e[0].match(/[A-Za-z][A-Za-z'’]*/g) || [], b = String(e[1]).match(/[가-힣]+/g) || []; if (a.length === b.length) a.forEach((x, i) => { const c = cnt[x.toLowerCase()] = cnt[x.toLowerCase()] || {}; c[b[i]] = (c[b[i]] || 0) + 1; }); } });
      for (const w in cnt) K.set(w, Object.entries(cnt[w]).sort((a, b) => b[1] - a[1])[0][0]); const L = require("./rdlat.js")(code); rd = t => L(t, K); }
    else if (code === "km"){ for (const k in NRD) K.set(k, NRD[k]); each(w => K.set(w[0], w[2]));   /* no reader for Khmer: longest words of the pack + src/speech-word.txt */
      for (const l of fs.readFileSync(path.join(T, "src/speech-word.txt"), "utf8").split("\n")){ const [a, b] = l.split(" | "); if (b && l[0] !== "#") K.set(a.trim(), b.trim()); }
      rd = t => { const o = []; let i = 0; while (i < t.length){ let n = Math.min(40, t.length - i); for (; n > 0; n--) if (K.has(t.substr(i, n)) && !/[\u17b4-\u17d3]/.test(t[i + n] || "")) break;
        if (n){ o.push(K.get(t.substr(i, n))); i += n; } else if (t[i] === " "){ if (o.length) o[o.length - 1] += ","; i++; } else throw new Error("km: no reading at " + t.slice(i) + " in " + t); } return o.join(" "); }; }
    else rd = t => { miss.push(t); return ""; };
  }
  const miss = [], fix = {}; { const f = path.join(T, "src/speech-rd.txt"); if (fs.existsSync(f)) for (const l of fs.readFileSync(f, "utf8").split("\n")){ const m = /^(.+?) = (.+)$/.exec(l); if (m && l[0] !== "#") fix[m[1].trim()] = m[2].trim(); } }
  const own = {}, tx = s => { const [a, r] = s.split("||").map(x => x.trim()), m = /\{(.*?)\}/.exec(a), t = a.replace(/[{}]/g, ""); if (r) own[t] = r; return [t, m ? m[1] : ""]; };
  const RD = t => { let r = own[t] || rd(t) || ""; for (const k in fix) r = r.split(k).join(fix[k]); return r; };
  /* ---- sources ---- */
  const hasJong = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 > 0;
  const KO = s => s.replace(/\{나라\}와/g, C.land + (hasJong(C.land) ? "과" : "와")).replace(/\{나라\}/g, C.land).replace(/\{언어\}/g, LANG.name);
  const src = (f, head) => { const o = []; let b; for (const raw of fs.readFileSync(f, "utf8").split("\n")){ const l = raw.trim(); if (!l) continue; if (head.test(l)){ const p = l.slice(2).split(" | ").map(x => x.trim()); b = {no: p[0], h: p, L: [], V: [], W: [], T: [], N: []}; o.push(b); continue; } if (l[0] === "#") continue; const k = l[0]; if (!b && k === "N"){ (o.N = o.N || []).push(l.slice(2).split(" | ").map(x => x.trim())); continue; } if (!b || !b[k]) throw new Error(f + ": " + l); b[k].push(l.slice(2).trim()); } return o; };
  const KS = src(path.join(__dirname, "ko.txt"), /^B \d\d \|/), LS = src(path.join(T, "src/speech.txt"), /^# \d\d \|/), warn = [];
  if (KS.length !== LS.length) throw new Error(code + ": " + LS.length + " speeches");
  const ids = [], tts = [], V = LANG.voices, seen = new Set(), rwOnly = !V.m;
  const clip = (t, m, ko) => { const f = (m && !rwOnly ? "m_" : "") + akey(t) + ".mp3"; if (!seen.has(f)){ seen.add(f); tts.push({file: f, t, m: m && !rwOnly ? 1 : 0}); } const k = "k_" + akey(ko) + ".mp3"; if (!seen.has(k)){ seen.add(k); tts.push({file: k, t: ko, k: 1}); } };
  const addNote = (w, m) => { const lat = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u.test(w), key = lat ? w.toLowerCase() : w; if (/[…·]/.test(w) || NDICT[key] !== undefined) return; NDICT[key] = m; NRD[key] = RD(w); NFREQ[key] = NFREQ[key] || 1; };
  KS.forEach((k, i) => {
    const l = LS[i], id = C.pre + "-" + k.no, sp = k.h[3]; ids.push(id);
    for (const x of ["L", "V", "W"]) if (k[x].length !== l[x].length) throw new Error(code + " " + k.no + ": " + x + " " + l[x].length + " / " + k[x].length);
    const dl = l.L.map((s, j) => { const [t, m] = tx(s); return ["", t, RD(t), KO(k.L[j]), m]; });
    const sv = l.V.map((s, j) => { const [t, m] = tx(s), [lab, ko] = k.V[j].split(" | "); if (!m) warn.push(id + " V" + (j + 1) + ": no {}"); return [lab, t, RD(t), KO(ko), m]; });
    const w = l.W.map((s, j) => { const p = s.split(" | "), [ko, k1, k2, n] = k.W[j].split(" | "), [hw] = tx(p[0]), [e1] = tx(p[1]), [e2] = tx(p[2]), d = dl[+n - 1], me = p[3] || ko;
      const ex = [[e1, RD(e1), KO(k1)], [e2, RD(e2), KO(k2)]], own3 = [d[1], d[2], d[3]]; if (sp === "m") ex.splice(1, 0, own3); else ex.splice(0, 0, own3);
      const note = p[3] ? p[3] : ko; return [hw, note, RD(hw), me.split(" · ")[0], ex]; });
    const qz = w.map((x, j) => j % 2 ? [x[0] + " 의 뜻은?", x[3]] : ["‘" + x[3] + "’" + "를 " + LANG.name + "로?", x[0] + " (" + x[2] + ")"]);
    const tp = [...k.T.map(KO), ...l.T].slice(0, 3).map(t => "• " + t);
    DATA.B[id] = {t: k.h[1], h: w.map(x => x[0]).join(" · "), i: KO(k.h[2]), w, tp, nx: [], pr: [], dl, sm: null, qz, sp, sv};
    BLAB[id] = [k.h[1], l.h[1]];
    for (const x of w) if (code !== "ja" || x[0].length > 1) addNote(x[0].replace(/[.?!¡¿。！？]/g, "").trim(), x[3]);
    for (const x of w){ clip(x[0], 0, x[3]); x[4].forEach((e, j) => clip(e[0], j === 1, e[2])); }
    for (const x of dl) clip(x[1], sp === "m", x[3]); for (const x of sv) clip(x[1], sp === "m", x[3]);
  });
  for (const [w, m] of (LS.N || []).concat(...LS.map(b => b.N.map(s => (Array.isArray(s) ? s : s.split(" | ")).map(x => x.trim()))))) addNote(w, m);
  /* ---- menu, order, picture ---- */
  p5.subs = p5.subs.filter(s => s.id !== "P5-W"); { const k = p5.subs.findIndex(s => s.id === C.after); if (k < 0) throw new Error("no sub " + C.after); p5.subs.splice(k + 1, 0, {id: "P5-W", name: "인사말 원고", b: ids}); }
  const oi = lines.findIndex(l => l.startsWith('{const C={"order":[')); if (oi >= 0 && !lines[oi].includes('"P5-W"')) lines[oi] = lines[oi].replace('"' + C.after + '"', '"' + C.after + '","P5-W"');
  { const c = {window: {}}; vm.createContext(c); const ll = fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8").split("\n").find(l => l.startsWith("const SUBPIC=")); vm.runInContext(ll + "\n;this.__p=SUBPIC", c);
    const words = (LS[0].h[2] || "").split(" / "); let n = 0; const tf = (/font-family="([^"]*)"/.exec(Object.values(SUBPIC)[0]) || [])[1];
    SUBPIC["P5-W"] = c.__p["P5-W"].replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => { if (words[n] === undefined || words[n] === "") throw new Error(code + ": picture words"); return a + words[n++] + z; }).replace(/font-family="[^"]*"/g, m => tf ? 'font-family="' + tf + '"' : m); }
  /* ---- Japanese: places of the note words ---- */
  if (code === "ja"){ const M = require(path.join(T, "match.js")), J = pick("JNOTE", ["JNOTE", "JHL"]), IDX = {};
    for (const k in NDICT){ const H = M.core(k)[0]; if (!H.length) continue; for (const x of new Set([H[0].b, H[0].s])) (IDX[x] = IDX[x] || []).push([H, k]); }
    const all = new Set(ids.flatMap(id => [...DATA.B[id].dl.map(d => d[1]), ...DATA.B[id].sv.map(d => d[1]), ...DATA.B[id].w.flatMap(w => w[4].map(e => e[0]))]));
    for (const l of all){ const W = M.words(l), o = []; if (!W) continue;
      for (let i = 0; i < W.length;){ let hit = null;
        if (W[i].c && !/[px]/.test(W[i].c)) for (const [H, k] of [...(IDX[W[i].s] || []), ...(IDX[W[i].b] || [])].filter(([H]) => H.every((h, j) => { const w = W[i + j]; return !w || w.s !== h.s || w.k === h.k || h.s === "何"; })).sort((a, b) => b[0].length - a[0].length || (b[0][0].s === W[i].s) - (a[0][0].s === W[i].s))){ const r = M.find(W.slice(i, i + H.length), H); if (r && r[0] === 0){ hit = [H, k]; break; } }
        if (!hit){ i++; continue; } const e = i + hit[0].length; o.push([hit[1], W[i].i, W[e - 1].z]); i = e; }
      if (o.length) J.JNOTE[l] = o; }
    for (const id of ids) for (const w of DATA.B[id].w) for (const e of w[4]){ let r = M.span(e[0], w[0]); if (!r){ const st = w[0].replace(/(する|る)$/, ""), p = st === w[0] ? -1 : e[0].indexOf(st); if (p >= 0) r = [[p, p + st.length + e[0].slice(p + st.length).match(/^[ぁ-ん]*/)[0].length]]; }   /* 感じる in 感じます, 寄付する in 寄付いたします */
      if (!r) { warn.push(id + " " + w[0] + ": not in " + e[0]); continue; } const i = e[0].indexOf(w[0]); if (r.length === 1 && r[0][0] === i && r[0][1] === i + w[0].length) continue; J.JHL[e[0] + "|" + w[0]] = r; }
    lines[at("JNOTE")] = "const JNOTE=" + JSON.stringify(J.JNOTE) + ",JHL=" + JSON.stringify(J.JHL) + ";"; }
  lines[at("DATA")] = "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(DATA)) + ");";
  lines[at("BLAB")] = "const BLAB=" + JSON.stringify(BLAB) + ";"; lines[at("SUBPIC")] = "const SUBPIC=" + JSON.stringify(SUBPIC) + ";";
  { const i = at("NDICT"), rest = /,NSTOP=.*$/.exec(lines[i]); if (!rest) throw new Error(code + ": NDICT line"); lines[i] = "const NDICT=" + JSON.stringify(NDICT) + ",NRD=" + JSON.stringify(NRD) + ",NFREQ=" + JSON.stringify(NFREQ) + rest[0]; }
  if (rdm && rdm.need && rdm.need.size){ fs.writeFileSync("/tmp/" + code + "-need.json", JSON.stringify([...rdm.need])); console.log(code, "readings missing:", rdm.need.size, "-> /tmp/" + code + "-need.json (py.js / yomi.py), then run again; data.js not written"); return; }
  if (miss.length) throw new Error(code + ": no reading: " + miss.join(" / "));
  fs.writeFileSync(F, lines.join("\n"));
  for (const x of warn) console.log("warn", x); if (rdm && rdm.bad && rdm.bad.size) console.log("warn unread:", [...rdm.bad].join(" ").slice(0, 300));
  /* ---- voice clips ---- */
  const have = new Set(fs.readdirSync(AD)), koSay = t => String(t).replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/~/g, "").replace(/\s+/g, " ").trim();
  const need = tts.filter(x => !have.has(x.file));
  if (opt.plan){ const other = {}; for (const L of fs.readdirSync(path.join(root, "lang"))){ const d = path.join(root, "lang", L, "audio"); if (L !== code && fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.startsWith("k_") && !other[f]) other[f] = path.join(d, f); }
    const say = code === "ja" || code === "zh" ? t => t : t => t.replace(/[…—]/g, " ").replace(/\s+/g, " ").trim(), out = []; let n = 0;
    for (const x of need) if (x.k && other[x.file]){ fs.copyFileSync(other[x.file], path.join(AD, x.file)); n++; } else out.push({file: x.file, voice: x.k ? V.ko : x.m ? V.m : V.f, text: x.k ? koSay(x.t) : say(x.t), ...(x.k || !/^(th|km)$/.test(code) || !/\S \S/.test(x.t) ? {} : {gap: x.t.replace(/(?<![.!?,;]|และ|หรือ|និង|ឬ) (?!\d|และ|หรือ|និង|ឬ)/g, ", ")})});
    fs.writeFileSync(opt.plan, JSON.stringify({tts: out})); console.log(code, "clips", tts.length, "Korean copied", n, "to make", out.length); }
  if (opt.index){ const f = path.join(AD, "index.js"), s = fs.readFileSync(f, "utf8"), m = /window\.AUDIO_INDEX=(\{.*?\});/.exec(s), A = JSON.parse(m[1]); for (const x of tts) if (have.has(x.file)) A[x.file.slice(0, -4)] = A[x.file.slice(0, -4)] || 1; const S = {}; for (const k of Object.keys(A).sort()) S[k] = A[k]; fs.writeFileSync(f, s.replace(m[0], "window.AUDIO_INDEX=" + JSON.stringify(S) + ";")); console.log(code, "index", Object.keys(S).length, "still missing", need.length); }
  return {ids, tts: need};
}
module.exports = {run};
if (require.main === module){ const i = process.argv.indexOf("--plan"); run(code, {plan: i > 0 && process.argv[i + 1], index: process.argv.includes("--index")}); }
