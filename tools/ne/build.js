/* Nepali language pack: builds lang/ne/data.js from the hand-written sources in tools/ne/src/.
   node tools/ne/build.js            (writes lang/ne/data.js, prints counts and warnings)
   node tools/ne/build.js --texts F  (also writes every text that needs a voice clip to F, one JSON line each: {t, m, ko})
   Sources:
     src/p5a.txt .. p5h.txt 기초회화 (JeyCampus K2 Nepali sentences where they fit, the rest new; tools/ne/skel.js made the first draft)
     src/p6.txt 문자학습, p7.txt 문장규칙, p4.txt 짝말비교, p3.txt 비슷한말, p2.txt 단어가족, p1.txt 발음구별
     src/p8.html 네팔 pages, src/titles.txt Nepali bundle titles
   Line DSL: "@ code | 한국어 제목 | 소개", "w bn | 뜻 · 설명 | 뜻 [| 읽기]", "e J|A|N | bn | ko", "t • 팁", "d 이름 | bn | ko",
   "p bnA | bnB" (짝), "s bn | ko" (한 문장에 모아 읽기, else picked), "q 질문 | 답" (else made).
   Readings come from tools/ne/rd.js. Help pages (PH, 9-) are the SpeakWorld (Lao) pages in Nepali words, like tools/sw/split.js.
   [[네팔어]] in 소개, 팁 and word notes is shown as 네팔어(한글 독음). A dialog line may start with J: or A: (where it came from); that is dropped. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "../.."), S = p => path.join(__dirname, "src", p);
const {rd} = require("./rd.js");
const warn = [];
const clean = s => s.replace(/\s+/g, " ").trim();

/* [[ne]] -> ne(읽기) */
const X = s => s.replace(/\[\[([^\]]+)\]\]/g, (m, a) => a + "(" + rd(a) + ")");
/* ---------- DSL ---------- */
function parse(file){
  const out = [];
  let b = null;
  for (const raw of fs.readFileSync(file, "utf8").split("\n")){
    const l = raw.replace(/\s+$/, "");
    if (!l || l[0] === "#") continue;
    const k = l[0], rest = l.slice(2), t = rest.split(" | ").map(x => x.trim());
    if (k === "@"){ b = {code: t[0], t: t[1], i: X(t[2] || ""), w: [], tp: [], dl: [], pr: [], sm: null, qz: []}; out.push(b); continue; }
    if (!b) throw new Error(file + ": line before @: " + l);
    if (k === "w") b.w.push({bn: t[0], note: X(t[1]), ko: t[2], rd: t[3] || null, e: []});
    else if (k === "e"){ const w = b.w[b.w.length - 1]; if (!w) throw new Error(b.code + ": e before w"); w.e.push({src: t[0], bn: t[1], ko: t[2]}); }
    else if (k === "t") b.tp.push(X(rest.trim()));
    else if (k === "d") b.dl.push({who: t[0], bn: t[1].replace(/^[JAN]:\s*/, ""), ko: t[2]});
    else if (k === "p") b.pr.push([t[0], t[1]]);
    else if (k === "s") b.sm = {bn: t[0], ko: t[1]};
    else if (k === "q") b.qz.push([t[0], t[1]]);
    else throw new Error(file + ": bad line " + l);
  }
  return out;
}
const p5 = fs.readdirSync(path.join(__dirname, "src")).filter(f => /^p5[a-z]\.txt$/.test(f)).sort().flatMap(f => parse(S(f)));
const study = {P5: p5, P6: parse(S("p6.txt")), P7: parse(S("p7.txt")), P4: parse(S("p4.txt")), P3: parse(S("p3.txt")), P2: parse(S("p2.txt")), P1: parse(S("p1.txt"))};
/* RYU 2026-12-04: a third, everyday example (실생활) for each word that has only two: src/ex3.txt, one line per word
   "bundle | headword | sentence | 한국어"; added only where the word still has two, kept apart from p*.txt (same as tools/en) */
{ const byCode = {}; for (const k in study) for (const b of study[k]) byCode[b.code] = b;
  const ex3 = S("ex3.txt"); if (fs.existsSync(ex3)) for (const raw of fs.readFileSync(ex3, "utf8").split("\n")){
    const l = raw.trim(); if (!l || l[0] === "#") continue;
    const [code, hw, tx, ko] = l.split(" | ").map(x => x.trim()), b = byCode[code], w = b && b.w.find(x => x.bn === hw);
    if (!w){ warn.push("ex3: no word " + code + " " + hw); continue; }
    if (!tx || !ko){ warn.push("ex3: empty line " + l); continue; }
    if (w.e.length === 2) w.e.push({src: "N", bn: tx, ko, x3: 1});
  } }

/* ---------- menus ---------- */
const PARTS = [
  ["P5", "기초회화", "인사·식당·시장·교통·병원·봉사활동 등 장면별 단어와 문장", [
    ["1-01", "P5-K", "인사·기본표현"], ["1-02", "P5-Q", "사람·가족"], ["1-03", "P5-J", "숫자·돈·시간"], ["1-04", "P5-B", "음식·식당"],
    ["1-05", "P5-C", "시장·쇼핑"], ["1-06", "P5-E", "교통·길찾기"], ["1-07", "P5-F", "숙소·생활"], ["1-08", "P5-D", "건강·병원"],
    ["1-09", "P5-G", "돈·통신"], ["1-10", "P5-H", "날씨·계절"], ["1-11", "P5-M", "여가·여행"], ["1-12", "P5-I", "약속·초대"],
    ["1-13", "P5-N", "예절·명절"], ["1-14", "P5-O", "봉사활동"]]],
  ["P6", "문자학습", "데바나가리 글자: 모음과 모음 기호, 자음, 겹자음, 숫자", [["2-01", "P6-A", "모음"], ["2-02", "P6-B", "자음"], ["2-03", "P6-C", "겹자음·숫자"]]],
  ["P7", "문장규칙", "말 순서·부정·묻기·높임·때·조사·세는 말 등 문장을 만드는 틀", [["3-01", "P7-A", "기본문장"], ["3-02", "P7-B", "높임·때"], ["3-03", "P7-C", "문장확장"]]],
  ["P4", "짝말비교", "크다·작다 같은 반대말과 높임말·호칭의 짝", [["4-01", "P4-A", "반대말"], ["4-02", "P4-B", "높임·호칭"]]],
  ["P3", "비슷한말", "뜻은 비슷하지만 쓰임이 다른 말", [["5-01", "P3-A", "헷갈리는 동사"]]],
  ["P2", "단어가족", "앞뒤에 붙는 말로 넓어지는 단어 가족", [["6-01", "P2-A", "붙여 만드는 말"]]],
  ["P1", "발음구별", "한글로 쓰면 같아서 헷갈리는 네팔어 소리", [["7-01", "P1-A", "헷갈리는 자음"]]],
  ["P8", "네팔", "네팔를 이해하기 위한 자료", [["8-01", "P8-A", "나라 한눈에"], ["8-02", "P8-B", "땅과 지역"], ["8-03", "P8-C", "역사"],
    ["8-04", "P8-D", "믿음과 예절"], ["8-05", "P8-E", "명절과 축제"], ["8-06", "P8-F", "음식 문화"], ["8-07", "P8-G", "생활과 예절"], ["8-08", "P8-H", "가 볼 만한 곳"]]],
  ["PH", "도움말", "이 앱 쓰는 법", [["9-01", "PH-0", "앱 소개"], ["9-02", "PH-A", "앱 사용법"]]]
];

/* ---------- study bundles ---------- */
const B = {}, NDICT = {}, NRD = {}, NFREQ = {}, texts = [];
const sentenceLike = s => /[।?!]$/.test(s) || s.split(" ").length > 3;
const strip = x => x.replace(/[।?!,.…]/g, " ").replace(/\s+/g, " ").trim();
const has = (s, w) => strip(s).includes(strip(w).split(" ... ")[0].trim());
/* a verb in its -नु form is found by its stem (गर्नु: गर्छु, गरेँ; लाग्नु: लाग्यो; खानु: खान्छु); 'थाहा छ' by थाहा */
const stemOf = w => { const x = strip(w); let m = /^(.*?)्?नु$/.exec(x); if (m && m[1].length >= 1) return m[1].replace(/्$/, "");
  m = /^(.*?)(नुहोस्|नुहुन्छ|नुभयो\??|छु|छ|छौ|ौँ|ऊँ|ूँ)$/.exec(x); return m && m[1].length >= 2 ? m[1].replace(/्$/, "") : null; };
const hasForm = (s, w) => has(s, w) || (stemOf(w) && strip(s).includes(stemOf(w)));
for (const [pid, list] of Object.entries(study)){
  for (const b of list){
    if (B[b.code]) throw new Error("bundle twice: " + b.code);
    if (!b.w.length) throw new Error(b.code + ": no words");
    const W = b.w.map(w => {
      if (w.e.length < 2) warn.push(b.code + " " + w.bn + ": " + w.e.length + " example(s)");
      if (pid !== "P6" && pid !== "P7" && !w.e.some(e => hasForm(e.bn, w.bn))) warn.push(b.code + " " + w.bn + ": headword not in its examples");
      if (pid !== "P6" && pid !== "P7" && w.e[2] && w.e[2].x3 && !hasForm(w.e[2].bn, w.bn)) warn.push(b.code + " " + w.bn + ": headword not in 실생활 example");
      const r = w.rd || rd(w.bn);
      return [w.bn, w.note, r, w.ko, w.e.map(e => [e.bn, rd(e.bn), e.ko])];
    });
    const byBn = Object.fromEntries(W.map(w => [w[0], w]));
    const pr = b.pr.map(([a, z]) => [a, z].map(x => { const w = byBn[x]; if (!w) throw new Error(b.code + ": pair word " + x); return [x, w[2], w[3]]; }));
    const dl = b.dl.map(d => [d.who, d.bn, rd(d.bn), d.ko]);
    /* 한 문장에 모아 읽기: the dialog line or example with the most headwords */
    let sm = b.sm ? [b.sm.bn, rd(b.sm.bn), b.sm.ko] : null;
    if (!sm && pid !== "P6"){
      const cand = [...dl.map(d => [d[1], d[2], d[3]]), ...W.flatMap(w => w[4].filter(e => sentenceLike(e[0])))];
      let best = null, bs = -1;
      for (const c of cand){ const n = W.filter(w => has(c[0], w[0])).length * 100 + c[0].length; if (n > bs){ bs = n; best = c; } }
      if (best && bs >= 200) sm = best.slice(); else if (dl.length) sm = [dl[dl.length - 1][1], dl[dl.length - 1][2], dl[dl.length - 1][3]];
    }
    /* 확인퀴즈: made from the words unless written */
    const qz = b.qz.length ? b.qz : W.slice(0, 4).map((w, k) => k % 2 === 0
      ? ["‘" + w[3] + "’를 네팔어로?", w[0] + " (" + w[2] + ")"]
      : [w[0] + " 의 뜻은?", w[3]]);
    B[b.code] = {t: b.t, h: W.map(w => w[0]).slice(0, 8).join(" · "), i: b.i, w: W, tp: b.tp.map(t => t.startsWith("•") ? t : "• " + t), nx: [], pr, dl, sm, qz};
    /* ※ notes dictionary: words and short phrases (not P6 letters, not P7 sentence patterns) */
    if (pid !== "P6") for (const w of W){
      const key = w[0].replace(/[।?!]/g, "").trim();
      if (pid === "P7" && sentenceLike(w[0])) continue;
      if (!NDICT[key]){ NDICT[key] = w[3]; NRD[key] = w[2]; }
    }
    /* voice clips: words, examples (2nd = male), pairs, dialog (even lines = male), summary */
    for (const w of W){ texts.push({t: w[0], m: 0, ko: w[3]}); w[4].forEach((e, k) => texts.push({t: e[0], m: k === 1 ? 1 : 0, ko: e[2]})); }
    dl.forEach((d, k) => texts.push({t: d[1], m: k % 2 ? 1 : 0, ko: d[3]}));
    if (sm) texts.push({t: sm[0], m: 0, ko: sm[2]});
  }
}
/* word counts in all sentences, for the ※ note order */
const allLines = Object.values(B).flatMap(b => [...b.w.flatMap(w => w[4].map(e => e[0])), ...b.dl.map(d => d[1])]);
for (const k in NDICT) NFREQ[k] = allLines.filter(s => has(s, k)).length;

/* ---------- 네팔 pages ---------- */
const span = bn => '<span class="lo">' + bn + '</span> <span class="r">' + rd(bn) + "</span>";
const P8 = {};
const CRED = fs.existsSync(path.join(root, "img/np/credits.json")) ? JSON.parse(fs.readFileSync(path.join(root, "img/np/credits.json"), "utf8")) : {};
{
  const src = fs.readFileSync(S("p8.html"), "utf8").split(/^=== /m).filter(x => x.trim());
  for (const part of src){
    const nl = part.indexOf("\n"), [code, ko, bn] = part.slice(0, nl).split(" | ").map(x => x.trim());
    let h = part.slice(nl + 1).trim()
      .replace(/%%([^|%]+)\|([^%]+)%%/g, (m, f, cap) => { const c = CRED[f]; if (!c) throw new Error(code + ": no credit for photo " + f);
        if (!fs.existsSync(path.join(root, "img/np", f))) throw new Error(code + ": photo missing " + f);
        return '<figure class="ph"><img src="img/np/' + f + '" width="' + c[0] + '" height="' + c[1] + '" loading="lazy" alt=""><figcaption>' + cap + "<small>사진: " + c[2] + " · " + c[3] + " · Wikimedia Commons</small></figcaption></figure>"; })
      .replace(/<<([^|>]+)\|([^>]+)>>/g, (m, a, z) => '<div><span class="lo">' + a + '</span> <span class="r">' + rd(a) + '.</span><span class="m">' + z + "</span></div>")
      .replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, (m, a, z) => "<div>" + span(a) + '<span class="m">' + z + "</span></div>")
      .replace(/\[\[([^\]]+)\]\]/g, (m, a) => span(a));
    if (/\[\[|\{\{|<<|%%/.test(h)) throw new Error(code + ": template left");
    P8[code] = {t: ko, bn, info: "<h2>" + ko + '</h2><div class="sub2 lo">' + bn + "</div>" + h};
  }
}

/* ---------- help pages: the SpeakWorld (Lao) pages in Bengali words (= tools/sw/split.js) ---------- */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc);
const LD = lc.__D;
const bnw = s => s.replace(/라오스어/g, "네팔어").replace(/라오어/g, "네팔어");
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
const nb = Object.values(B), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const H = {};
let p1 = bnw(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "네팔에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요.");
p1 = must(p1, " 네팔어는 PhasaLAO를 이어받음", "");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "여 개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 10) * 10).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "<tr><th>설치</th>", "<tr><th>번역</th><td>네팔어 문장과 뜻은 AI로 만들고 다듬었어요. 아직 원어민 확인을 다 거치지 않아 어색한 표현이 있을 수 있어요. 현지 사람에게 한 번 더 물어보고, 이상한 곳은 알려 주세요.</td></tr><tr><th>설치</th>");
H["9-01-01"] = p1;
H["9-01-02"] = '<h2>메뉴 구성</h2><div class="sub2">9개 대분류</div><table class="facts">' + PARTS.map(p => "<tr><th>" + p[1] + "</th><td>" + ({
  P5: "인사, 가족, 숫자·돈, 식당, 시장, 교통, 숙소, 병원, 날씨, 여행, 초대, 예절, 봉사활동 같은 장면별 회화",
  P6: "모음과 모음 기호, 자음, 겹자음, 네팔 숫자",
  P7: "말 순서, हो와 छ, 부정·질문, 높임, 때, 조사, 세는 말",
  P4: "반대말, 높임말 짝, 네팔 말·영어에서 온 말, 부르는 말",
  P3: "있다·원하다·알다·말하다·보다처럼 뜻이 비슷한 말 구별",
  P2: "गर्नु(하다)·लाग्नु(느끼다)·-वाला(사람)·-आलय(곳)·अ-(아닌)로 넓어지는 말",
  P1: "한글로 쓰면 같거나 비슷한 자음(ㄲ·ㅋ, ㄸ·ㅌ, 숨 섞인 소리, 혀를 마는 소리)과 같은 소리 여러 글자",
  P8: "나라, 히말라야와 지역, 역사, 믿음과 예절, 명절, 음식, 생활 예절, 봉사·여행 준비, 가 볼 만한 곳",
  PH: "앱 소개와 사용법"})[p[0]] + "</td></tr>").join("") + "</table>";
H["9-01-03"] = '<h2>소리와 독음</h2><div class="sub2">음성과 한글 독음 읽는 법</div><table class="facts">' +
  "<tr><th>네팔어 음성</th><td>네팔 여자 목소리와 남자 목소리 두 가지예요. 대화에서는 두 목소리가 번갈아 나와요.</td></tr>" +
  '<tr><th>한국어 음성</th><td>"한국어 음성"을 켜면 네팔어 다음에 한국어 뜻을 읽어 줘요.</td></tr>' +
  "<tr><th>한글 독음</th><td>네팔어 소리를 한글로 비슷하게 적은 거예요 (예: " + ["धन्यवाद", "पानी", "नेपाल"].map(span).join(", ") + ").</td></tr>" +
  "<tr><th>ㄲ ㄸ ㅃ ㅉ</th><td>네팔어의 क त ट प च는 숨을 섞지 않는 소리라 된소리로 적었어요. 숨을 섞는 ख थ ठ फ छ는 ㅋ ㅌ ㅍ ㅊ예요.</td></tr>" +
  "<tr><th>숨 섞인 ㄱ ㄷ ㅂ ㅈ</th><td>घ ध ढ भ झ는 ㄱ ㄷ ㅂ ㅈ에 숨을 섞은 소리예요. 한글로는 ग द ड ब ज와 같게 적히니 음성을 잘 들으세요.</td></tr>" +
  "<tr><th>श ष स</th><td>세 글자 모두 보통 'ㅆ' 소리예요. ब와 व도 대개 같은 'ㅂ' 소리예요.</td></tr>" +
  "<tr><th>अ</th><td>글자에 숨은 모음 अ는 '어'로 읽고, 낱말 끝에서는 대개 소리를 내지 않아요 (" + span("नाम") + ").</td></tr></table>" +
  "<p>기계 음성이라 드물게 어색한 발음이 있을 수 있어요. 이상한 소리를 발견하면 알려 주세요.</p>";
let p3 = bnw(LD.B["10-02-01"].info);
p3 = must(p3, "발음구별, 듣기연습, 라오스, 도움말", "발음구별, 네팔, 도움말");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#ne/2-01-01</b>");
p3 = must(p3, "네팔어, 독음(한글), 한국어 뜻", "네팔어(예: पानी), 독음(빠니), 한국어 뜻(물)");
p3 = must(p3, "자음·모음·성조를 훑어보고", "모음·자음과 모음 기호를 훑어보고");
H["9-02-01"] = p3;
H["9-02-02"] = bnw(LD.B["10-02-02"].info);
H["9-02-03"] = bnw(LD.B["10-02-03"].info);
H["9-02-04"] = bnw(LD.B["10-02-04"].info);
H["9-02-05"] = bnw(LD.B["10-02-06"].info);
H["9-02-06"] = bnw(LD.B["10-02-07"].info);
for (const k in H) if (/[຀-໿]|라오|성조|PhasaLAO/.test(H[k])) throw new Error("Lao left in Nepali help " + k + ": " + (/.{0,30}([຀-໿]|라오|성조|PhasaLAO).{0,30}/.exec(H[k].replace(/<[^>]+>/g, "")) || [""])[0]);
const mk = (t, h, info) => ({t, h, i: "", w: [], tp: [], nx: [], pr: [], dl: [], sm: null, qz: [], info});
for (const k in P8) B[k] = mk(P8[k].t, P8[k].bn, P8[k].info);
for (const k in H) B[k] = mk(/<h2>([^<]*)<\/h2>/.exec(H[k])[1], "", H[k]);

/* ---------- menus from the bundle numbers ---------- */
const DATA = {P: PARTS.map(([id, ko, desc, subs]) => ({id, ko, desc, subs: subs.map(([pre, sid, name]) => {
  const b = Object.keys(B).filter(k => k.startsWith(pre + "-")).sort();
  if (!b.length) throw new Error("empty sub " + sid);
  return {id: sid, name, b};
})})), B};
const inMenu = new Set(DATA.P.flatMap(p => p.subs.flatMap(s => s.b)));
for (const k in B) if (!inMenu.has(k)) throw new Error("bundle not in a menu: " + k);

/* ---------- titles (Korean, Nepali) ---------- */
const TT = {};
for (const l of fs.readFileSync(S("titles.txt"), "utf8").split("\n")){ const m = /^(\S+) \| (.+)$/.exec(l.trim()); if (m) TT[m[1]] = m[2].trim(); }
const BLAB = {};
for (const k of Object.keys(B).sort()){
  const bnT = TT[k] || (B[k].info ? (P8[k] ? P8[k].bn : "") : "");
  if (!bnT && !k.startsWith("9-")) warn.push(k + ": no Nepali title");
  BLAB[k] = [B[k].t, bnT];
}

/* ---------- pictures for the sub menus: the drawings of the other packs, their words in Nepali ---------- */
const pics = {};
for (const L of ["sw", "km", "rw", "th"]){ const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(root, "lang", L, "data.js"), "utf8") + "\n;globalThis.__P=SUBPIC", c); pics[L] = c.__P; }
const KHD = s => s.replace(/[០-៩]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x17E0 + 0x0966));
const SPIC = {
  "P5-K": ["sw", "P5-K", ["सन्चै हुनुहुन्छ?", "सन्चै छु!"]], "P5-Q": ["sw", "P4-E", ["म", "तपाईं", "उहाँ"]], "P5-J": ["km", "P5-J", KHD],
  "P5-B": ["sw", "P5-B", ["मेनु", "यो दिनुहोस्"]], "P5-C": ["sw", "P5-C", ["कति हो?"]], "P5-E": ["km", "P5-E", ["कहाँ जाने?"]],
  "P5-F": ["km", "P5-F", []], "P5-D": ["sw", "P5-D", ["टाउको दुख्यो"]], "P5-G": ["sw", "P5-G", ["बैंक", "रु"]], "P5-H": ["sw", "P5-H", []],
  "P5-M": ["sw", "P5-M", ["उडान RA 410", "→ 08:30"]], "P5-I": ["sw", "P5-I", []], "P5-N": ["sw", "P5-O", ["नमस्ते!", "आउनुहोस्!"]], "P5-O": ["rw", "P5-M", []],
  "P6-A": ["km", "P6-B", ["◌ा", "아", "◌ि", "이", "◌ु", "우", "◌े", "에", "◌ै", "어이", "◌ो", "오"]],
  "P6-B": ["km", "P6-A", ["क", "꺼", "ख", "커", "च", "쩌", "छ", "처", "त", "떠", "थ", "터", "प", "뻐", "फ", "퍼"]],
  "P6-C": ["km", "P6-C", ["क्ष  ज्ञ  न्त", "स्त  ्य  ्र"]],
  "P7-A": ["km", "P7-A", ["म + भात + खान्छु", "나 + 밥 + 먹다"]], "P7-B": ["km", "P7-B", ["खान्छु · खाँदै छु · खाएँ", "खानेछु · खाइनँ"]],
  "P7-C": ["km", "P7-C", ["वटा", "जना", "एउटा", "दुई ___"]], "P4-A": ["km", "P4-A", ["ठूलो", "सानो"]], "P4-B": ["km", "P4-B", ["तपाईं", "तिमी"]],
  "P3-A": ["sw", "P3-B", ["★", "थाहा · चिन्नु · बुझ्नु"]], "P2-A": ["sw", "P2-A", ["-गर्नु", "하다"]],
  "P1-A": ["km", "P1-A", ["ताल", "딸", "थाल", "탈", "दान", "단", "धान", "단"]]
};
const SUBPIC = {};
for (const [sid, [L, from, rep]] of Object.entries(SPIC)){
  let svg = pics[L][from]; if (!svg) throw new Error("no picture " + L + " " + from);
  if (typeof rep === "function") svg = svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => a + rep(t) + z);
  else { let n = 0; svg = svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => { if (n >= rep.length) throw new Error("picture " + sid + ": more words than given"); return a + rep[n++] + z; }); if (n !== rep.length) throw new Error("picture " + sid + ": " + n + " words, " + rep.length + " given"); }
  svg = svg.replace(/font-family="([^"]*)"/g, (m, f) => 'font-family="\'Devanagari Local\',\'Noto Sans Devanagari\',' + f.replace(/'(Thai|Khmer) Local',|'Noto Sans (Thai|Khmer)',/g, "") + '"');
  const left = (svg.match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(x => x.replace(/<[^>]+>/g, "")).filter(x => /[฀-๿ក-៿]|[a-z]{3,}/.test(x));
  if (left.length) throw new Error("picture " + sid + ": foreign words left " + left.join(", "));
  SUBPIC[sid] = svg;
}

/* ---------- write ---------- */
const PARTEN = {P1: "SOUND", P2: "ROOT", P3: "MEANING", P4: "PAIR", P5: "SCENE", P6: "LETTER", P7: "GRAMMAR", P8: "NEPAL", PH: "HELP"};
const head = "/* Language pack: Nepali (네팔어, नेपाली), made by tools/ne/build.js from tools/ne/src/. Do not edit by hand. */\n" +
  "/* DATA (P1-P7 study tabs, P8 네팔 " + Object.keys(P8).length + " pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH */\n";
const out = [
  "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(DATA)) + ");",
  "const NDICT=" + JSON.stringify(NDICT) + ",NRD=" + JSON.stringify(NRD) + ",NFREQ=" + JSON.stringify(NFREQ) + ",NSTOP=new Set([]);",
  "const PARTEN=" + JSON.stringify(PARTEN).replace(/"(\w+)":/g, "$1:") + ";",
  "const BLAB=" + JSON.stringify(BLAB) + ";",
  "const SUBPIC=" + JSON.stringify(SUBPIC) + ";",
  "const SWATCH={};"
];
fs.mkdirSync(path.join(root, "lang/ne"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/ne/data.js"), head + out.join("\n") + "\n");
const ti = process.argv.indexOf("--texts");
if (ti > 0){
  const seen = new Set(), lines = [];
  for (const x of texts){ const k = x.t + "\u0001" + x.m; if (seen.has(k)) continue; seen.add(k); lines.push(JSON.stringify(x)); }
  fs.writeFileSync(process.argv[ti + 1], lines.join("\n") + "\n");
}
for (const w of warn) console.log("warn:", w);
console.log("lang/ne/data.js", fs.statSync(path.join(root, "lang/ne/data.js")).size, "· study bundles", nb.length, "· words", nw, "· sentences", ns, "· pages", Object.keys(P8).length, "+ help", Object.keys(H).length);
module.exports = {counts: {bundles: nb.length, words: nw, sentences: ns}};
/* 인사말 원고 (tools/ne/src/speech.txt) go in last */
require("../core/speech/build.js").run("ne");
