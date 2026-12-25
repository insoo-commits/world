/* Spanish language pack (Central American Spanish): builds lang/es/data.js from the hand-written sources in tools/es/src/ (same DSL as tools/id/build.js).
   node tools/es/build.js            (writes lang/es/data.js, prints counts and warnings)
   node tools/es/build.js --texts F  (also writes every text that needs a voice clip to F, one JSON line each: {t, m, ko})
   Sources:
     src/p5a..p5f.txt 기초회화 (scenes as in the Indonesian pack, all sentences written new for Central America: Guatemala, El Salvador, Nicaragua…)
     src/p6.txt 문자학습 (alphabet, vowels, c/g/j/h/ll/ñ/rr, stress marks, numbers), p7.txt 문장규칙, p4.txt 짝말비교, p3.txt 비슷한말, p2.txt 단어가족, p1.txt 발음구별
     src/p8.html 중미 pages, src/pics.txt their photos, src/titles.txt Spanish bundle titles
   Line DSL: "@ code | 한국어 제목 | 소개", "w es | 뜻 · 설명 | 뜻 [| 읽기]", "e N | es | ko", "t • 팁", "d 이름 | es | ko",
   "p esA | esB" (짝), "s es | ko" (한 문장에 모아 읽기, else picked), "q 질문 | 답" (else made).
   Readings come from tools/es/rd.js. [[es]] in 소개, 팁 and word notes is shown as es(한글 독음).
   Help pages (PH, 9-) are the SpeakWorld (Lao) pages in Spanish words, like tools/id/build.js.
   Dialog voices follow the speaker (SPK below): female speakers' lines go to FVS, male speakers' to MVS (app.js keyOf). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "../.."), S = p => path.join(__dirname, "src", p);
const {rd, bad} = require("./rd.js");
/* [[id]] -> id(읽기) */
const X = s => s.replace(/\[\[([^\]]+)\]\]/g, (m, a) => a + "(" + rd(a) + ")");
const warn = [];
const clean = s => s.replace(/\s+/g, " ").trim();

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
    else if (k === "d") b.dl.push({who: t[0], bn: t[1], ko: t[2]});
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
  ["P6", "문자학습", "로마자로 쓰는 스페인어: 다섯 모음, 헷갈리는 자음(c·g·j·h·ll·ñ·rr), 강세 표시와 숫자", [["2-01", "P6-A", "모음·강세"], ["2-02", "P6-B", "자음"], ["2-03", "P6-C", "숫자·쓰기"]]],
  ["P7", "문장규칙", "말 순서·부정·묻기·남성과 여성·ser와 estar·동사 바꾸기·때 등 문장을 만드는 틀", [["3-01", "P7-A", "기본문장"], ["3-02", "P7-B", "동사·때"], ["3-03", "P7-C", "문장확장"]]],
  ["P4", "짝말비교", "크다·작다 같은 반대말과 usted·tú·vos, 남녀 짝 말", [["4-01", "P4-A", "반대말"], ["4-02", "P4-B", "높임·남녀"]]],
  ["P3", "비슷한말", "뜻은 비슷하지만 쓰임이 다른 말", [["5-01", "P3-A", "헷갈리는 동사"]]],
  ["P2", "단어가족", "뿌리 하나에서 넓어지는 단어 가족", [["6-01", "P2-A", "붙여 만드는 말"]]],
  ["P1", "발음구별", "한글로 쓰면 같아서 헷갈리는 스페인어 소리", [["7-01", "P1-A", "헷갈리는 소리"]]],
  ["P8", "중미", "과테말라·엘살바도르·니카라과 등 스페인어를 쓰는 중미를 이해하기 위한 자료", [["8-01", "P8-A", "나라 한눈에"], ["8-02", "P8-B", "땅과 화산"], ["8-03", "P8-C", "역사"],
    ["8-04", "P8-D", "마야와 원주민"], ["8-05", "P8-E", "명절과 축제"], ["8-06", "P8-F", "음식 문화"], ["8-07", "P8-G", "생활과 예절"], ["8-08", "P8-H", "가 볼 만한 곳"]]],
  ["PH", "도움말", "이 앱 쓰는 법", [["9-01", "PH-0", "앱 소개"], ["9-02", "PH-A", "앱 사용법"]]]
];

/* ---------- study bundles ---------- */
const B = {}, NDICT = {}, NRD = {}, NFREQ = {}, texts = [];
/* dialog speakers: 1 = male voice (Andrés), 0 = female voice (Marta); others alternate by line */
const SPK = {"인수": 1, "카를로스": 1, "호세": 1, "목사": 1, "농부": 1, "선생": 1, "기사": 1, "행인": 1, "경찰": 1, "의사": 1, "관리인": 1, "손님": 1, "할아버지": 1, "이장": 1, "아저씨": 1,
  "마리아": 0, "아나": 0, "루시아": 0, "직원": 0, "상인": 0, "아주머니": 0, "할머니": 0, "간호사": 0, "약사": 0, "집주인": 0, "아이들": 0, "아이": 0, "선생님": 0, "은행원": 0};
const MV = new Set(), FV = new Set();
const sentenceLike = s => /[.?!]$/.test(s) || s.split(" ").length > 4;
const deacc = s => s.normalize("NFD").replace(/[\u0300-\u0308]/g, "").normalize("NFC");
const strip = x => " " + deacc(x.toLowerCase()).replace(/[.?!,…":;¿¡()]/g, " ").replace(/\s+/g, " ").trim() + " ";
/* whole words only, accents ignored: "casa" is in "Mi casa es grande" but not in "casado" */
const has = (s, w) => { const S = strip(s).replace(/-/g, " "), ps = w.split(/\s*(?:·|\.\.\.|…)\s*/).map(p => strip(p).replace(/-/g, " ").trim()).filter(Boolean); return ps.length > 0 && ps.every(p => S.includes(" " + p + " ")); };
/* Spanish changes word endings: a word also counts when a word of the sentence starts with its stem (verbs: hablar → habl-: hablo,
   hablamos; nouns and adjectives: -o/-a/-e/-s: cansado → cansad-: cansada; casa → casas). Irregular verbs (ir: voy) need the form itself. */
/* irregular verbs: the stems their forms start with (dormir: duermo, durmió) */
const IRR = {dormir: ["duerm", "durm"], repetir: ["repit"], dar: ["doy", "da", "dio", "di"], cerrar: ["cierr"], ser: ["soy", "es", "son", "somos", "era", "fue"],
  entender: ["entiend"], decir: ["dig", "dic", "dij"], servir: ["sirv"], caer: ["cai", "cay", "cae"], ir: ["voy", "va", "vamos", "fui", "fue"], venir: ["veng", "vien", "vin"],
  tener: ["teng", "tien", "tuv"], hacer: ["hag", "hic", "hiz"], poder: ["pued", "pud"], querer: ["quier", "quis"], pedir: ["pid"], traer: ["traig", "traj"], hervir: ["hierv"], freir: ["fri"]};
const stemOf = x => { x = deacc(x.toLowerCase()).replace(/[¿?¡!.,]/g, "").trim(); x = x.replace(/(ar|er|ir)se$/, "$1"); if (/(ar|er|ir)$/.test(x) && x.length >= 4) return x.slice(0, -2);
  const b = x.replace(/(es|os|as|s)$/, "").replace(/[oae]$/, ""); return b.length >= 3 ? b : x; };
const hasForm = (s, w) => { if (/^-/.test(w)) return true; if (has(s, w)) return true; const S = strip(s).trim().split(" ");
  return w.split(/\s*·\s*/).some(part => part.trim().split(/\s+/).filter(x => x.length > 1).every(x => { const v = deacc(x.toLowerCase()).replace(/[¿?¡!.,]/g, "").replace(/(ar|er|ir)se$/, "$1"), z = [stemOf(x), ...(IRR[v] || [])]; return S.some(y => z.some(q => q.length >= 2 ? y.startsWith(q) : y === q)); })); };
for (const [pid, list] of Object.entries(study)){
  for (const b of list){
    if (B[b.code]) throw new Error("bundle twice: " + b.code);
    if (!b.w.length) throw new Error(b.code + ": no words");
    const W = b.w.map(w => {
      if (w.e.length < 2) warn.push(b.code + " " + w.bn + ": " + w.e.length + " example(s)");
      if (pid !== "P6" && pid !== "P7" && !w.e.some(e => hasForm(e.bn, w.bn.replace(/^… | …$/g, "")))) warn.push(b.code + " " + w.bn + ": headword not in its examples");
      if (pid !== "P6" && pid !== "P7" && w.e[2] && w.e[2].x3 && !hasForm(w.e[2].bn, w.bn.replace(/^… | …$/g, ""))) warn.push(b.code + " " + w.bn + ": headword not in 실생활 example");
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
      ? ["‘" + w[3] + "’를 스페인어로?", w[0] + " (" + w[2] + ")"]
      : [w[0] + " 의 뜻은?", w[3]]);
    B[b.code] = {t: b.t, h: W.map(w => w[0]).slice(0, 8).join(" · "), i: b.i, w: W, tp: b.tp.map(t => t.startsWith("•") ? t : "• " + t), nx: [], pr, dl, sm, qz};
    /* ※ notes dictionary: words and short phrases (not P6 letters, not P7 sentence patterns) */
    if (pid !== "P6") for (const w of W){
      if (pid === "P7" || / · /.test(w[0]) || /…|^-|-$/.test(w[0])) continue;
      const key = w[0].replace(/[.?!]/g, "").trim().toLowerCase();
      if (NDICT[key] === undefined){ NDICT[key] = w[3]; NRD[key] = w[2]; }
      else if (!NDICT[key].split(", ").includes(w[3]) && NDICT[key].length < 12) NDICT[key] += ", " + w[3];   /* nước 나라, 물 */
    }
    /* voice clips: words, examples (2nd = male), pairs, dialog (even lines = male), summary */
    for (const w of W){ texts.push({t: w[0], m: 0, ko: w[3]}); w[4].forEach((e, k) => texts.push({t: e[0], m: k === 1 ? 1 : 0, ko: e[2]})); }
    dl.forEach((d, k) => { const g = SPK[d[0]] === undefined ? (k % 2) : SPK[d[0]]; texts.push({t: d[1], m: g, ko: d[3]}); (g ? MV : FV).add(d[1]); });
    if (sm) texts.push({t: sm[0], m: 0, ko: sm[2]});
  }
}
/* word counts in all sentences, for the ※ note order */
const allLines = Object.values(B).flatMap(b => [...b.w.flatMap(w => w[4].map(e => e[0])), ...b.dl.map(d => d[1])]).map(strip);
for (const k in NDICT){ const q = " " + k + " "; NFREQ[k] = allLines.filter(s => s.includes(q)).length; }
/* a line said by both a male and a female speaker keeps the line-number voice */
for (const t of [...MV]) if (FV.has(t)){ MV.delete(t); FV.delete(t); }

/* ---------- 중미 pages ---------- */
const span = bn => '<span class="lo">' + bn + '</span> <span class="r">' + rd(bn) + "</span>";
const P8 = {};
const {readPics, addPic} = require("../core/p8pics.js"), PICS = readPics(S("pics.txt"));
{
  const src = fs.readFileSync(S("p8.html"), "utf8").split(/^=== /m).filter(x => x.trim());
  for (const part of src){
    const nl = part.indexOf("\n"), [code, ko, bn] = part.slice(0, nl).split(" | ").map(x => x.trim());
    let h = addPic(part.slice(nl + 1).trim(), PICS[code], root)
      .replace(/<<([^|>]+)\|([^>]+)>>/g, (m, a, z) => '<div><span class="lo">' + a + '</span> <span class="r">' + rd(a) + '.</span><span class="m">' + z + "</span></div>")
      .replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, (m, a, z) => "<div>" + span(a) + '<span class="m">' + z + "</span></div>")
      .replace(/\[\[([^\]]+)\]\]/g, (m, a) => span(a));
    if (/\[\[|\{\{|<</.test(h)) throw new Error(code + ": template left");
    P8[code] = {t: ko, bn, info: "<h2>" + ko + '</h2><div class="sub2 lo">' + bn + "</div>" + h};
  }
}

/* ---------- help pages: the SpeakWorld (Lao) pages in Spanish words (= tools/id/build.js) ---------- */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc);
const LD = lc.__D;
const bnw = s => s.replace(/라오스어/g, "스페인어").replace(/라오어/g, "스페인어");
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
const nb = Object.values(B), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const H = {};
let p1 = bnw(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "과테말라·엘살바도르·니카라과 같은 중미 나라에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요. 중미에서 쓰는 말투(usted, vos, Con gusto)를 따랐어요.");
p1 = must(p1, " 스페인어는 PhasaLAO를 이어받음", "");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "여 개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 10) * 10).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "<tr><th>설치</th>", "<tr><th>번역</th><td>스페인어 문장과 뜻은 AI로 만들고 다듬었어요. 아직 원어민 확인을 다 거치지 않아 어색한 표현이 있을 수 있어요. 현지 사람에게 한 번 더 물어보고, 이상한 곳은 알려 주세요.</td></tr><tr><th>설치</th>");
H["9-01-01"] = p1;
H["9-01-02"] = '<h2>메뉴 구성</h2><div class="sub2">9개 대분류</div><table class="facts">' + PARTS.map(p => "<tr><th>" + p[1] + "</th><td>" + ({
  P5: "인사, 가족, 숫자·돈, 식당, 시장, 교통, 숙소, 병원, 날씨, 여행, 초대, 예절, 봉사활동 같은 장면별 회화",
  P6: "로마자와 다섯 모음, 강세 표시(á é í ó ú), 헷갈리는 자음(c·g·j·h·ll·ñ·rr), 숫자와 줄임말",
  P7: "말 순서, 부정(no), 묻기, 남성·여성(el·la), ser와 estar, 동사 바꾸기(-o·-a·-amos), 때(했다·할 거다), 원하다·할 수 있다·해야 한다",
  P4: "반대말, 높임 짝(usted·tú·vos), 남자·여자 짝 말, 공손한 말",
  P3: "ser·estar, saber·conocer, pedir·preguntar, llevar·traer, ver·mirar처럼 뜻이 비슷한 말 구별",
  P2: "comer(먹다)·trabajar(일하다)·enfermo(아픈)·enseñar(가르치다)·casa(집)에서 넓어지는 말",
  P1: "한글로 쓰면 같아지는 소리(r와 rr, b와 v, 강세 자리, ll·y, s·c·z)",
  P8: "나라들, 땅과 화산, 역사, 마야와 원주민, 명절, 음식, 생활 예절, 봉사·여행 준비, 가 볼 만한 곳",
  PH: "앱 소개와 사용법"})[p[0]] + "</td></tr>").join("") + "</table>";
H["9-01-03"] = '<h2>소리와 독음</h2><div class="sub2">음성과 한글 독음 읽는 법</div><table class="facts">' +
  "<tr><th>스페인어 음성</th><td>과테말라 말투의 여자 목소리와 남자 목소리 두 가지예요. 대화에서는 말하는 사람에 맞춰 목소리가 바뀌어요.</td></tr>" +
  '<tr><th>한국어 음성</th><td>"한국어 음성"을 켜면 스페인어 다음에 한국어 뜻을 읽어 줘요.</td></tr>' +
  "<tr><th>한글 독음</th><td>스페인어 소리를 한글로 비슷하게 적은 거예요 (예: " + ["gracias", "agua", "buenos días"].map(span).join(", ") + "). 글자대로 읽는 말이라 독음과 음성이 잘 맞아요.</td></tr>" +
  "<tr><th>ㄲ ㄸ ㅃ</th><td>c(k)·t·p는 숨을 섞지 않는 소리라 된소리로 적었어요: casa(까사), tortilla(또르띠야), pan(빤). s·z와 e·i 앞의 c는 ㅆ(sí 씨, gracias 그라씨아스)로 적었어요.</td></tr>" +
  "<tr><th>중미 소리</th><td>중미에서는 c(e·i 앞)와 z를 s처럼 읽고(cinco 신꼬, zapato 사빠또), ll과 y는 '이' 소리예요(calle 까예, yo 요). h는 소리 나지 않고(hola 올라), j와 e·i 앞의 g는 목에서 내는 ㅎ이에요(jugo 후고, gente 헨떼).</td></tr>" +
  "<tr><th>r와 rr</th><td>낱말 가운데의 r는 혀를 한 번 튕기고, 낱말 처음의 r와 rr는 혀를 여러 번 떨어요. 한글로는 둘 다 ㄹ이라 음성으로 구별하세요(pero 뻬로 '그런데', perro 뻬로 '개').</td></tr>" +
  "<tr><th>강세</th><td>모음이나 n·s로 끝나는 낱말은 끝에서 두 번째, 나머지는 마지막 음절을 세게 읽어요. 규칙에서 벗어나면 á처럼 표시해요(café 까페). 독음에는 강세를 적지 않았으니 음성으로 익히세요.</td></tr></table>" +
  "<p>기계 음성이라 드물게 어색한 발음이 있을 수 있어요. 이상한 소리를 발견하면 알려 주세요.</p>";
let p3 = bnw(LD.B["10-02-01"].info);
p3 = must(p3, "발음구별, 듣기연습, 라오스, 도움말", "발음구별, 중미, 도움말");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#es/2-01-01</b>");
p3 = must(p3, "스페인어, 독음(한글), 한국어 뜻", "스페인어(예: agua), 독음(아구아), 한국어 뜻(물)");
p3 = must(p3, "자음·모음·성조를 훑어보고", "다섯 모음과 강세, 헷갈리는 자음을 훑어보고");
H["9-02-01"] = p3;
H["9-02-02"] = bnw(LD.B["10-02-02"].info);
H["9-02-03"] = bnw(LD.B["10-02-03"].info);
H["9-02-04"] = bnw(LD.B["10-02-04"].info);
H["9-02-05"] = bnw(LD.B["10-02-06"].info);
H["9-02-06"] = bnw(LD.B["10-02-07"].info);
for (const k in H) if (/[຀-໿]|라오|PhasaLAO|벵골|방글/.test(H[k])) throw new Error("Lao left in Spanish help " + k + ": " + (/.{0,30}([຀-໿]|라오|PhasaLAO|벵골|방글).{0,30}/.exec(H[k].replace(/<[^>]+>/g, "")) || [""])[0]);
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

/* ---------- titles (Korean, Spanish) ---------- */
const TT = {};
for (const l of fs.readFileSync(S("titles.txt"), "utf8").split("\n")){ const m = /^(\S+) \| (.+)$/.exec(l.trim()); if (m) TT[m[1]] = m[2].trim(); }
const BLAB = {};
for (const k of Object.keys(B).sort()){
  const bnT = TT[k] || (B[k].info ? (P8[k] ? P8[k].bn : "") : "");
  if (!bnT && !k.startsWith("9-")) warn.push(k + ": no Spanish title");
  BLAB[k] = [B[k].t, bnT];
}

/* ---------- pictures for the sub menus: the drawings of the other packs, their words in Spanish ---------- */
const pics = {};
for (const L of ["sw", "km", "rw", "th"]){ const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(root, "lang", L, "data.js"), "utf8") + "\n;globalThis.__P=SUBPIC", c); pics[L] = c.__P; }
const KHD = s => s.replace(/[០-៩]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x17E0 + 48)).replace(/៛/g, "Q");
const SPIC = {
  "P5-K": ["sw", "P5-K", ["¿Cómo está?", "¡Bien!"]], "P5-Q": ["sw", "P4-E", ["yo", "papá", "mamá"]], "P5-J": ["km", "P5-J", KHD],
  "P5-B": ["sw", "P5-B", ["Menú", "Quiero esto"]], "P5-C": ["sw", "P5-C", ["¿Cuánto cuesta?"]], "P5-E": ["km", "P5-E", ["¿Adónde?"]],
  "P5-F": ["km", "P5-F", []], "P5-D": ["sw", "P5-D", ["Me duele la cabeza"]], "P5-G": ["sw", "P5-G", ["Banco", "Q"]], "P5-H": ["sw", "P5-H", []],
  "P5-M": ["sw", "P5-M", ["Vuelo AV 631", "→ 08:30"]], "P5-I": ["sw", "P5-I", []], "P5-N": ["sw", "P5-O", ["¡Hola!", "¡Pase adelante!"]], "P5-O": ["rw", "P5-M", []],
  "P6-A": ["km", "P6-B", ["a", "아", "e", "에", "i", "이", "o", "오", "u", "우", "á", "강세"]],
  "P6-B": ["km", "P6-A", ["c", "ㄲ·ㅆ", "g", "ㄱ·ㅎ", "j", "ㅎ", "h", "×", "ll", "이", "ñ", "니", "rr", "ㄹㄹ", "z", "ㅆ"]],
  "P6-C": ["km", "P6-C", ["uno  dos  tres", "1     2     3"]],
  "P7-A": ["km", "P7-A", ["Yo + como + arroz", "나 + 먹다 + 밥"]], "P7-B": ["km", "P7-B", ["hablo · hablé", "voy a hablar"]],
  "P7-C": ["km", "P7-C", ["el", "la", "los", "las ___"]], "P4-A": ["km", "P4-A", ["grande", "pequeño"]], "P4-B": ["km", "P4-B", ["usted", "tú"]],
  "P3-A": ["sw", "P3-B", ["★", "ser · estar"]], "P2-A": ["sw", "P2-A", ["comer", "먹다 → 음식"]],
  "P1-A": ["km", "P1-A", ["pero", "그런데", "perro", "개", "papa", "감자", "papá", "아빠"]]
};
const SUBPIC = {};
for (const [sid, [L, from, rep]] of Object.entries(SPIC)){
  let svg = pics[L][from]; if (!svg) throw new Error("no picture " + L + " " + from);
  if (typeof rep === "function") svg = svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => a + rep(t) + z);
  else { let n = 0; svg = svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => { if (n >= rep.length) throw new Error("picture " + sid + ": more words than given"); return a + rep[n++] + z; }); if (n !== rep.length) throw new Error("picture " + sid + ": " + n + " words, " + rep.length + " given"); }
  svg = svg.replace(/font-family="([^"]*)"/g, (m, f) => 'font-family="\'IBM Plex Sans KR\',' + f.replace(/'(Thai|Khmer) Local',|'Noto Sans (Thai|Khmer)',/g, "") + '"');
  const left = (svg.match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(x => x.replace(/<[^>]+>/g, "")).filter(x => /[฀-๿ក-៿]/.test(x));
  if (left.length) throw new Error("picture " + sid + ": foreign words left " + left.join(", "));
  SUBPIC[sid] = svg;
}

/* ---------- write ---------- */
const PARTEN = {P1: "SOUND", P2: "ROOT", P3: "MEANING", P4: "PAIR", P5: "SCENE", P6: "LETTER", P7: "GRAMMAR", P8: "AMERICA", PH: "HELP"};
const head = "/* Language pack: Spanish (스페인어, Español; Central American), made by tools/es/build.js from tools/es/src/. Do not edit by hand. */\n" +
  "/* DATA (P1-P7 study tabs, P8 중미 " + Object.keys(P8).length + " pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH, MVS/FVS (dialog lines in the male/female voice by speaker) */\n";
const out = [
  "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(DATA)) + ");",
  "const NDICT=" + JSON.stringify(NDICT) + ",NRD=" + JSON.stringify(NRD) + ",NFREQ=" + JSON.stringify(NFREQ) + ",NSTOP=new Set([]);",
  "const PARTEN=" + JSON.stringify(PARTEN).replace(/"(\w+)":/g, "$1:") + ";",
  "const BLAB=" + JSON.stringify(BLAB) + ";",
  "const SUBPIC=" + JSON.stringify(SUBPIC) + ";",
  "const SWATCH={};",
  "const MVS=new Set(" + JSON.stringify([...MV]) + "),FVS=new Set(" + JSON.stringify([...FV]) + ");"
];
fs.mkdirSync(path.join(root, "lang/es"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/es/data.js"), head + out.join("\n") + "\n");
const ti = process.argv.indexOf("--texts");
if (ti > 0){
  const seen = new Set(), lines = [];
  for (const x of texts){ const k = x.t + "\u0001" + x.m; if (seen.has(k)) continue; seen.add(k); lines.push(JSON.stringify(x)); }
  fs.writeFileSync(process.argv[ti + 1], lines.join("\n") + "\n");
}
for (const w of warn) console.log("warn:", w);
if (bad.size) console.log("warn: unread syllables:", [...bad].join(" "));
console.log("lang/es/data.js", fs.statSync(path.join(root, "lang/es/data.js")).size, "· study bundles", nb.length, "· words", nw, "· sentences", ns, "· pages", Object.keys(P8).length, "+ help", Object.keys(H).length);
module.exports = {counts: {bundles: nb.length, words: nw, sentences: ns}};
/* 인사말 원고 (tools/es/src/speech.txt) go in last */
require("../core/speech/build.js").run("es");
