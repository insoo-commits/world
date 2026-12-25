/* English language pack (American English for travel and volunteering where English is the shared language: the Philippines, East Africa,
   South Asia, the Pacific…): builds lang/en/data.js from the hand-written sources in tools/en/src/ (same DSL as tools/es/build.js).
   node tools/en/build.js            (writes lang/en/data.js, prints counts and warnings)
   node tools/en/build.js --texts F  (also writes every text that needs a voice clip to F, one JSON line each: {t, m, ko})
   Sources:
     src/p5a..p5f.txt 기초회화 (scenes incl. airport, hotel, clinic, school and building work, safety)
     src/p6.txt 읽기·쓰기 (spelling, numbers, abbreviations, signs, text messages, forms), p7.txt 문장규칙, p4.txt 짝말비교 (opposites,
     American/British, Konglish, casual/polite), p3.txt 비슷한말, p2.txt 단어가족 (word families, phrasal verbs), p1.txt 발음구별 (r/l, f/p, b/v, th, 13/30)
     src/p8.html 영어권 pages, src/pics.txt their photos, src/titles.txt English bundle titles
   Line DSL: "@ code | 한국어 제목 | 소개", "w en | 뜻 · 설명 | 뜻 [| 읽기]", "e N | en | ko", "t • 팁", "d 이름 | en | ko",
   "p enA | enB" (짝), "s en | ko" (한 문장에 모아 읽기, else picked), "q 질문 | 답" (else made).
   Readings come from tools/en/rd.js (CMU dictionary → Hangul; refresh tools/en/cmu.json with python3 tools/en/cmu.py after new sentences).
   [[en]] in 소개, 팁 and word notes is shown as en(한글 독음).
   Help pages (PH, 9-) are the SpeakWorld (Lao) pages in English words, like tools/es/build.js.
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
/* RYU 2026-12-01: a third, everyday example (실생활) for each word that has only two: src/ex3.txt, one line per word
   "bundle | headword | English | 한국어"; added only where the word still has two, kept apart from p*.txt */
{ const byCode = {}; for (const k in study) for (const b of study[k]) byCode[b.code] = b;
  const ex3 = S("ex3.txt"); if (fs.existsSync(ex3)) for (const raw of fs.readFileSync(ex3, "utf8").split("\n")){
    const l = raw.trim(); if (!l || l[0] === "#") continue;
    const [code, hw, en, ko] = l.split(" | ").map(x => x.trim()), b = byCode[code], w = b && b.w.find(x => x.bn === hw);
    if (!w){ warn.push("ex3: no word " + code + " " + hw); continue; }
    if (!en || !ko){ warn.push("ex3: empty line " + l); continue; }
    if (w.e.length === 2) w.e.push({src: "N", bn: en, ko, x3: 1});
  } }

/* ---------- menus ---------- */
const PARTS_ = [
  ["P5", "기초회화", "인사·공항·숙소·식당·시장·교통·병원·봉사활동·안전 등 장면별 단어와 문장", [
    ["1-01", "P5-K", "인사·기본표현"], ["1-02", "P5-Q", "사람·소개"], ["1-03", "P5-J", "숫자·돈·시간"], ["1-04", "P5-A", "공항·출입국"],
    ["1-05", "P5-F", "숙소·생활"], ["1-06", "P5-B", "음식·식당"], ["1-07", "P5-C", "시장·쇼핑"], ["1-08", "P5-E", "교통·길찾기"],
    ["1-09", "P5-D", "건강·병원"], ["1-10", "P5-G", "돈·통신"], ["1-11", "P5-H", "날씨·여가"], ["1-12", "P5-I", "약속·초대"],
    ["1-13", "P5-O", "봉사활동"], ["1-14", "P5-L", "안전·긴급"], ["1-15", "P5-N", "예절·문화"]]],
  ["P6", "읽기쓰기", "스펠링 말하기, 숫자 읽기, 줄임말, 표지판, 메시지 영어, 서류 쓰기", [["2-01", "P6-A", "실전 읽기·쓰기"]]],
  ["P7", "문장규칙", "말 순서·be동사·부정·묻기·지난 일·앞으로 할 일·can과 have to 등 문장을 만드는 틀", [["3-01", "P7-A", "기본문장"], ["3-02", "P7-B", "동사·때"], ["3-03", "P7-C", "문장확장"]]],
  ["P4", "짝말비교", "크다·작다 같은 반대말과 미국·영국 영어, 콩글리시, 편한 말·공손한 말", [["4-01", "P4-A", "반대말"], ["4-02", "P4-B", "같은뜻다른말"]]],
  ["P3", "비슷한말", "say·tell, see·look·watch처럼 뜻은 비슷하지만 쓰임이 다른 말", [["5-01", "P3-A", "헷갈리는 동사"]]],
  ["P2", "단어가족", "help·helper·helpful 같은 단어 가족과 check in·turn on 같은 동사 짝", [["6-01", "P2-A", "넓혀 가는 말"]]],
  ["P1", "발음구별", "한글로 쓰면 같아서 헷갈리는 영어 소리 (r·l, f·p, b·v, th, 13·30)", [["7-01", "P1-A", "헷갈리는 소리"]]],
  ["PH", "도움말", "이 앱 쓰는 법", [["9-01", "PH-0", "앱 소개"], ["9-02", "PH-A", "앱 사용법"]]]
];

/* the 영어권 tab: sub menus from the first line of tools/en/src/p8.html ("#menu 8-01 이름 | 8-02 이름 | …") */
const P8M = (/^#menu (.+)$/m.exec(fs.readFileSync(S("p8.html"), "utf8")) || [, ""])[1].split("|").map(x => x.trim()).filter(Boolean).map((x, k) => { const m = /^(\d-\d\d) (.+)$/.exec(x); return [m[1], "P8-" + "ABCDEFGHIJ"[k], m[2]]; });
const PARTS = PARTS_.slice(); PARTS.splice(PARTS.length - 1, 0, ["P8", "영어권", "필리핀·동아프리카·남아시아·태평양처럼 영어로 통하는 봉사·여행지를 이해하기 위한 자료", P8M]);
/* ---------- study bundles ---------- */
const B = {}, NDICT = {}, NRD = {}, NFREQ = {}, texts = [];
/* dialog speakers: 1 = male voice (Andrés), 0 = female voice (Marta); others alternate by line */
const SPK = {"인수": 1, "조셉": 1, "대니얼": 1, "기사": 1, "행인": 1, "경찰": 1, "의사": 1, "심사관": 1, "환자": 1, "상인": 1,
  "민지": 0, "그레이스": 0, "프리야": 0, "직원": 0, "아이들": 0, "아이": 0, "간호사": 0, "약사": 0, "집주인": 0, "할머니": 0, "은행원": 0, "승무원": 0, "관광객": 0};
const MV = new Set(), FV = new Set();
const sentenceLike = s => /[.?!]$/.test(s) || s.split(" ").length > 4;
const deacc = s => s;
const strip = x => " " + x.toLowerCase().replace(/[’]/g, "'").replace(/[.?!,…":;()]/g, " ").replace(/\s+/g, " ").trim() + " ";
/* whole words only: "bag" is in "My bag is lost" but not in "baggage" */
const has = (s, w) => { const S = strip(s).replace(/-/g, " "), ps = w.split(/\s*(?:·|\.\.\.|…)\s*/).map(p => strip(p).replace(/-/g, " ").trim()).filter(Boolean); return ps.length > 0 && ps.every(p => S.includes(" " + p + " ")); };
/* English changes word endings a little: a word also counts in its -s, -es, -ed, -ing, -er forms (work: works, worked, working);
   irregular forms (go: went) are in IRR */
const IRR = {go: ["went", "goes", "gone"], eat: ["ate", "eaten"], have: ["had", "has"], see: ["saw", "seen"], come: ["came"], take: ["took", "taken"], get: ["got"],
  buy: ["bought"], sleep: ["slept"], lose: ["lost"], lost: ["lose"], give: ["gave"], make: ["made"], do: ["did", "does", "done"], say: ["said"], tell: ["told"], speak: ["spoke"],
  bring: ["brought"], find: ["found"], leave: ["left"], left: ["leave"], hold: ["held"], fall: ["fell"], bite: ["bit"], steal: ["stole"], stolen: ["stole", "steal"],
  i: ["i'm", "i'll", "i'd", "i've"], "i'm": ["i am"], "i'd": ["i would"], is: ["it's", "that's", "what's"], are: ["you're", "we're", "they're"], will: ["i'll", "we'll", "won't"],
  "can't": ["cannot"], "don't": ["do not"], "you're": ["you are"], meet: ["met"], pay: ["paid"], feel: ["felt"], hurt: ["hurts"], cut: ["cuts"], throw: ["threw"], sit: ["sat"],
  swim: ["swam"], sing: ["sang"], think: ["thought"], teach: ["taught"], lend: ["lent"], hear: ["heard"], know: ["knew"], understand: ["understood"], forget: ["forgot"], wear: ["wore"], win: ["won"], miss: ["missed"],
  child: ["children"], children: ["child", "kids"], kid: ["kids"], man: ["men"], woman: ["women"], person: ["people"], sheep: ["sheep"], tooth: ["teeth"], foot: ["feet"],
  mango: ["mangoes"], potato: ["potatoes"], tomato: ["tomatoes"], big: ["bigger", "biggest"], hot: ["hotter"], good: ["better", "best"], bad: ["worse", "worst"]};
const forms = x => { x = x.toLowerCase().replace(/[’]/g, "'").replace(/[?!.,]/g, ""); const f = [x, x + "s", x + "es", x + "ed", x + "d", x + "ing", x + "er", x + "ers", x + "est", x + "'s"];
  if (/e$/.test(x)) f.push(x.slice(0, -1) + "ing"); if (/y$/.test(x)) f.push(x.slice(0, -1) + "ies", x.slice(0, -1) + "ied", x.slice(0, -1) + "ier");
  if (/[^aeiou][aeiou][bdgmnpt]$/.test(x)) f.push(x + x.slice(-1) + "ing", x + x.slice(-1) + "ed", x + x.slice(-1) + "er");
  return f.concat(IRR[x] || []); };
const hasForm = (s, w) => { if (/^-/.test(w)) return true; if (has(s, w)) return true; const S = " " + strip(s).trim() + " ";
  return w.split(/\s*·\s*/).some(part => { const ws = part.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return ws.every(x => forms(x).some(f => S.includes(" " + f + " "))); }); };
for (const [pid, list] of Object.entries(study)){
  for (const b of list){
    if (B[b.code]) throw new Error("bundle twice: " + b.code);
    if (!b.w.length) throw new Error(b.code + ": no words");
    const W = b.w.map(w => {
      if (w.e.length < 2) warn.push(b.code + " " + w.bn + ": " + w.e.length + " example(s)");
      if (pid !== "P7" && !w.e.some(e => hasForm(e.bn, w.bn.replace(/^… | …$/g, "")))) warn.push(b.code + " " + w.bn + ": headword not in its examples");
      if (pid !== "P7" && w.e[2] && w.e[2].x3 && !hasForm(w.e[2].bn, w.bn.replace(/^… | …$/g, ""))) warn.push(b.code + " " + w.bn + ": headword not in 실생활 example");
      const r = w.rd || rd(w.bn);
      return [w.bn, w.note, r, w.ko, w.e.map(e => [e.bn, rd(e.bn), e.ko])];
    });
    const byBn = Object.fromEntries(W.map(w => [w[0], w]));
    const pr = b.pr.map(([a, z]) => [a, z].map(x => { const w = byBn[x]; if (!w) throw new Error(b.code + ": pair word " + x); return [x, w[2], w[3]]; }));
    const dl = b.dl.map(d => [d.who, d.bn, rd(d.bn), d.ko]);
    /* 한 문장에 모아 읽기: the dialog line or example with the most headwords */
    let sm = b.sm ? [b.sm.bn, rd(b.sm.bn), b.sm.ko] : null;
    if (!sm){
      const cand = [...dl.map(d => [d[1], d[2], d[3]]), ...W.flatMap(w => w[4].filter(e => sentenceLike(e[0])))];
      let best = null, bs = -1;
      for (const c of cand){ const n = W.filter(w => has(c[0], w[0])).length * 100 + c[0].length; if (n > bs){ bs = n; best = c; } }
      if (best && bs >= 200) sm = best.slice(); else if (dl.length) sm = [dl[dl.length - 1][1], dl[dl.length - 1][2], dl[dl.length - 1][3]];
    }
    /* 확인퀴즈: made from the words unless written */
    const qz = b.qz.length ? b.qz : W.slice(0, 4).map((w, k) => k % 2 === 0
      ? ["‘" + w[3] + "’를 영어로?", w[0] + " (" + w[2] + ")"]
      : [w[0] + " 의 뜻은?", w[3]]);
    B[b.code] = {t: b.t, h: W.map(w => w[0]).slice(0, 8).join(" · "), i: b.i, w: W, tp: b.tp.map(t => t.startsWith("•") ? t : "• " + t), nx: [], pr, dl, sm, qz};
    /* ※ notes dictionary: words and short phrases (not P6 letters, not P7 sentence patterns) */
    for (const w of W){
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

/* ---------- 영어권 pages ---------- */
const span = bn => '<span class="lo">' + bn + '</span> <span class="r">' + rd(bn) + "</span>";
const P8 = {};
const {readPics, addPic} = require("../core/p8pics.js"), PICS = readPics(S("pics.txt"));
{
  const src = fs.readFileSync(S("p8.html"), "utf8").split(/^=== /m).filter(x => x.trim() && !x.startsWith("#menu"));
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

/* ---------- help pages: the SpeakWorld (Lao) pages in English words (= tools/es/build.js) ---------- */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc);
const LD = lc.__D;
const bnw = s => s.replace(/라오스어/g, "영어").replace(/라오어/g, "영어");
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
const nb = Object.values(B), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const H = {};
let p1 = bnw(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "필리핀, 케냐·우간다 같은 동아프리카, 인도·스리랑카, 태평양 섬나라처럼 영어가 서로 통하는 말로 쓰이는 곳에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요. 발음은 미국식이고, 현지에서 쓰는 말(CR, ma'am, matatu)도 함께 실었어요.");
p1 = must(p1, " 영어는 PhasaLAO를 이어받음", "");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "여 개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 10) * 10).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "<tr><th>설치</th>", "<tr><th>번역</th><td>영어 문장과 뜻은 AI로 만들고 다듬었어요. 아직 원어민 확인을 다 거치지 않아 어색한 표현이 있을 수 있어요. 현지 사람에게 한 번 더 물어보고, 이상한 곳은 알려 주세요.</td></tr><tr><th>설치</th>");
H["9-01-01"] = p1;
H["9-01-02"] = '<h2>메뉴 구성</h2><div class="sub2">9개 대분류</div><table class="facts">' + PARTS.map(p => "<tr><th>" + p[1] + "</th><td>" + ({
  P5: "인사, 자기소개, 숫자·돈, 공항·입국, 숙소, 식당, 시장, 교통, 병원, 은행·통신, 날씨, 약속, 봉사활동, 안전, 예절 같은 장면별 회화",
  P6: "스펠링 불러 주기, 전화번호·연도 읽기, 줄임말(a.m., ETA), 건물·길·공항 표지판, 메시지 영어, 입국 카드 같은 서류 쓰기",
  P7: "말 순서, be동사, 부정(not·don't), 묻기(Do you…?), 지난 일(-ed), 앞으로 할 일(will), 지금 하는 일(-ing), can·have to·should, There is, 비교",
  P4: "반대말, 미국 영어·영국 영어, 콩글리시 바로잡기(노트북 → laptop), 편한 말·공손한 말",
  P3: "say·tell·speak·talk, see·look·watch, borrow·lend, bring·take, make·do, hear·listen처럼 뜻이 비슷한 말 구별",
  P2: "help·helper·helpful 같은 단어 가족과 check in, turn on, get off 같은 동사 짝",
  P1: "한글로 쓰면 같아지는 소리(r과 l, f와 p, b와 v, th와 s, ship·sheep, 13과 30)",
  P8: P8M.map(x => x[2]).join(", "),
  PH: "앱 소개와 사용법"})[p[0]] + "</td></tr>").join("") + "</table>";
H["9-01-03"] = '<h2>소리와 독음</h2><div class="sub2">음성과 한글 독음 읽는 법</div><table class="facts">' +
  "<tr><th>영어 음성</th><td>미국식 발음의 여자 목소리와 남자 목소리 두 가지예요. 대화에서는 말하는 사람에 맞춰 목소리가 바뀌어요.</td></tr>" +
  '<tr><th>한국어 음성</th><td>"한국어 음성"을 켜면 영어 다음에 한국어 뜻을 읽어 줘요.</td></tr>' +
  "<tr><th>한글 독음</th><td>영어 소리를 한글로 비슷하게 적은 거예요 (예: " + ["thank you", "water", "excuse me"].map(span).join(", ") + "). 영어는 철자와 소리가 달라서 발음 사전을 바탕으로 적었어요. 독음은 길잡이로만 쓰고 음성을 따라 하세요.</td></tr>" +
  "<tr><th>ㄹ 하나, 소리 둘</th><td>r과 l은 한글로 둘 다 ㄹ이에요: rice(밥)와 lice(머릿니), right와 light. 발음구별 탭에서 소리로 구별해 보세요.</td></tr>" +
  "<tr><th>ㅍ ㅂ ㅅ</th><td>f와 p는 둘 다 ㅍ(fork 포크, pork 포크), v와 b는 둘 다 ㅂ, th와 모음 앞의 s는 둘 다 ㅆ으로 적혀요(think 씽크, sick 씩). f·v는 윗니를 아랫입술에 대고, th는 혀끝을 이 사이로 살짝 내밀어요.</td></tr>" +
  "<tr><th>받침</th><td>흔히 쓰는 발음대로 적었어요: 짧은 모음 뒤 끝의 t는 ㅌ(eat 잍), k·p는 받침(sick 씩, sleep 슬립), d는 드(need 니드), 아이·에이 같은 소리 뒤는 트·크(night 나이트, make 메이크)예요. 미국식으로 모음 사이의 t는 ㄹ처럼(water 워러), you 앞 소리는 이어 읽어요(thank you 땡큐, could you 쿠쥬).</td></tr>" +
  "<tr><th>센 소리</th><td>영어는 낱말마다 세게 읽는 자리가 있어요. thirTEEN(13)과 THIRty(30)처럼 뜻이 달라지기도 해요. 독음에는 적지 않았으니 음성으로 익히세요.</td></tr>" +
  "<tr><th>여러 나라 영어</th><td>필리핀, 케냐, 인도 사람들의 영어는 미국 영어와 소리가 조금 달라요. r을 굴리거나 글자대로 읽는 일이 많아요. 다르게 들려도 같은 말이니 자신 있게 말해 보세요.</td></tr></table>" +
  "<p>기계 음성이라 드물게 어색한 발음이 있을 수 있어요. 이상한 소리를 발견하면 알려 주세요.</p>";
let p3 = bnw(LD.B["10-02-01"].info);
p3 = must(p3, "발음구별, 듣기연습, 라오스, 도움말", "발음구별, 영어권, 도움말");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#en/2-01-01</b>");
p3 = must(p3, "영어, 독음(한글), 한국어 뜻", "영어(예: water), 독음(워터), 한국어 뜻(물)");
p3 = must(p3, "자음·모음·성조를 훑어보고", "스펠링 말하기와 표지판, 줄임말을 훑어보고");
H["9-02-01"] = p3;
H["9-02-02"] = bnw(LD.B["10-02-02"].info);
H["9-02-03"] = bnw(LD.B["10-02-03"].info);
H["9-02-04"] = bnw(LD.B["10-02-04"].info);
H["9-02-05"] = bnw(LD.B["10-02-06"].info);
H["9-02-06"] = bnw(LD.B["10-02-07"].info);
for (const k in H) if (/[຀-໿]|라오|PhasaLAO|벵골|방글/.test(H[k])) throw new Error("Lao left in English help " + k + ": " + (/.{0,30}([຀-໿]|라오|PhasaLAO|벵골|방글).{0,30}/.exec(H[k].replace(/<[^>]+>/g, "")) || [""])[0]);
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
  if (!bnT && !k.startsWith("9-")) warn.push(k + ": no English title");
  BLAB[k] = [B[k].t, bnT];
}

/* ---------- pictures for the sub menus: the drawings of the other packs, their words in Spanish ---------- */
const pics = {};
for (const L of ["sw", "km", "rw", "th"]){ const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(root, "lang", L, "data.js"), "utf8") + "\n;globalThis.__P=SUBPIC", c); pics[L] = c.__P; }
const KHD = s => s.replace(/[០-៩]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x17E0 + 48)).replace(/៛/g, "Q");
const SPIC = {
  "P5-K": ["sw", "P5-K", ["How are you?", "Fine!"]], "P5-Q": ["sw", "P4-E", ["me", "dad", "mom"]], "P5-J": ["km", "P5-J", KHD],
  "P5-A": ["sw", "P5-M", ["Flight KE 621", "→ 08:30"]], "P5-B": ["sw", "P5-B", ["Menu", "This one"]], "P5-C": ["sw", "P5-C", ["How much?"]], "P5-E": ["km", "P5-E", ["Where to?"]],
  "P5-F": ["km", "P5-F", []], "P5-D": ["sw", "P5-D", ["My head hurts"]], "P5-G": ["sw", "P5-G", ["Bank", "$"]], "P5-H": ["sw", "P5-H", []],
  "P5-I": ["sw", "P5-I", []], "P5-O": ["rw", "P5-M", []], "P5-L": ["sw", "P5-D", ["Help!"]], "P5-N": ["sw", "P5-O", ["Hello!", "Come in!"]],
  "P6-A": ["km", "P6-A", ["A", "에이", "B", "비", "C", "씨", "EXIT", "출구", "a.m.", "오전", "ETA", "도착", "thx", "고마워", "ASAP", "빨리"]],
  "P7-A": ["km", "P7-A", ["I + eat + rice", "나 + 먹다 + 밥"]], "P7-B": ["km", "P7-B", ["work · worked", "will work"]],
  "P7-C": ["km", "P7-C", ["a", "the", "and", "but ___"]], "P4-A": ["km", "P4-A", ["big", "small"]], "P4-B": ["km", "P4-B", ["lift", "elevator"]],
  "P3-A": ["sw", "P3-B", ["★", "say · tell"]], "P2-A": ["sw", "P2-A", ["help", "돕다 → helper"]],
  "P1-A": ["km", "P1-A", ["rice", "밥", "lice", "머릿니", "fork", "포크", "pork", "돼지고기"]]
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
const PARTEN = {P1: "SOUND", P2: "ROOT", P3: "MEANING", P4: "PAIR", P5: "SCENE", P6: "READ", P7: "GRAMMAR", P8: "WORLD", PH: "HELP"};
const head = "/* Language pack: English (영어; American pronunciation, for places where English is the shared language), made by tools/en/build.js from tools/en/src/. Do not edit by hand. */\n" +
  "/* DATA (P1-P7 study tabs, P8 영어권 " + Object.keys(P8).length + " pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH, MVS/FVS (dialog lines in the male/female voice by speaker) */\n";
const out = [
  "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(DATA)) + ");",
  "const NDICT=" + JSON.stringify(NDICT) + ",NRD=" + JSON.stringify(NRD) + ",NFREQ=" + JSON.stringify(NFREQ) + ",NSTOP=new Set([]);",
  "const PARTEN=" + JSON.stringify(PARTEN).replace(/"(\w+)":/g, "$1:") + ";",
  "const BLAB=" + JSON.stringify(BLAB) + ";",
  "const SUBPIC=" + JSON.stringify(SUBPIC) + ";",
  "const SWATCH={};",
  "const MVS=new Set(" + JSON.stringify([...MV]) + "),FVS=new Set(" + JSON.stringify([...FV]) + ");"
];
fs.mkdirSync(path.join(root, "lang/en"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/en/data.js"), head + out.join("\n") + "\n");
const ti = process.argv.indexOf("--texts");
if (ti > 0){
  const seen = new Set(), lines = [];
  for (const x of texts){ const k = x.t + "\u0001" + x.m; if (seen.has(k)) continue; seen.add(k); lines.push(JSON.stringify(x)); }
  fs.writeFileSync(process.argv[ti + 1], lines.join("\n") + "\n");
}
for (const w of warn) console.log("warn:", w);
if (bad.size) console.log("warn: unread syllables:", [...bad].join(" "));
console.log("lang/en/data.js", fs.statSync(path.join(root, "lang/en/data.js")).size, "· study bundles", nb.length, "· words", nw, "· sentences", ns, "· pages", Object.keys(P8).length, "+ help", Object.keys(H).length);
module.exports = {counts: {bundles: nb.length, words: nw, sentences: ns}};
/* 인사말 원고 (tools/en/src/speech.txt) go in last */
require("../core/speech/build.js").run("en");
