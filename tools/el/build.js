/* Greek language pack (Modern Greek for travel and volunteering in Greece and Cyprus): builds lang/el/data.js from the hand-written
   sources in tools/el/src/ (same DSL as tools/es/build.js).
   node tools/el/build.js            (writes lang/el/data.js, prints counts and warnings)
   node tools/el/build.js --texts F  (also writes every text that needs a voice clip to F, one JSON line each: {t, m, ko})
   Sources:
     src/p5a..p5g.txt 기초회화 (scenes incl. airport, rooms, tavernas, ferries, clinic, NGO volunteering, safety)
     src/p6.txt 문자학습 (the Greek alphabet, two-letter vowels and consonants, stress mark, numbers, signs), p7.txt 문장규칙,
     p4.txt 짝말비교, p3.txt 비슷한말, p2.txt 단어가족, p1.txt 발음구별
     src/p8.html 그리스 pages (first line "#menu 8-01 이름 | …"), src/pics.txt their photos, src/titles-*.txt Greek bundle titles,
     src/comp-*.txt word parts (COMP, written into data.js), src/irr-*.json irregular forms for the headword check (tools/el/irr.js)
   Line DSL: "@ code | 한국어 제목 | 소개", "w el | 뜻 · 설명 | 뜻 [| 읽기]", "e N | el | ko", "t • 팁", "d 이름 | el | ko",
   "p elA | elB" (짝), "s el | ko" (한 문장에 모아 읽기, else picked), "q 질문 | 답" (else made). Check one file: node tools/el/lint.js <file>.
   Readings come from tools/el/rd.js. [[el]] in 소개, 팁 and word notes is shown as el(한글 독음).
   Help pages (PH, 9-) are the SpeakWorld (Lao) pages in Greek words, like tools/es/build.js.
   Dialog voices follow the speaker (tools/el/spk.js): female speakers' lines go to FVS, male speakers' to MVS (app.js keyOf). */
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

/* ---------- menus ---------- */
const PARTS_ = [
  ["P5", "기초회화", "인사·공항·숙소·식당·시장·교통·배·병원·봉사활동·안전 등 장면별 단어와 문장", [
    ["1-01", "P5-K", "인사·기본표현"], ["1-02", "P5-Q", "사람·소개"], ["1-03", "P5-J", "숫자·돈·시간"], ["1-04", "P5-A", "공항·출입국"],
    ["1-05", "P5-F", "숙소·생활"], ["1-06", "P5-B", "음식·식당"], ["1-07", "P5-C", "시장·쇼핑"], ["1-08", "P5-E", "교통·길찾기"],
    ["1-09", "P5-D", "건강·병원"], ["1-10", "P5-G", "돈·통신"], ["1-11", "P5-H", "날씨·여가"], ["1-12", "P5-I", "약속·초대"],
    ["1-13", "P5-O", "봉사활동"], ["1-14", "P5-L", "안전·긴급"], ["1-15", "P5-N", "예절·문화"]]],
  ["P6", "문자학습", "그리스 문자 24자, 두 글자 모음·자음(αι ου μπ ντ), 강세 표시, 숫자와 간판 읽기", [["2-01", "P6-A", "글자"], ["2-02", "P6-B", "글자조합·강세"], ["2-03", "P6-C", "숫자·읽기"]]],
  ["P7", "문장규칙", "말 순서·부정·묻기·남성 여성 중성·동사 바꾸기·때·θέλω να 등 문장을 만드는 틀", [["3-01", "P7-A", "기본문장"], ["3-02", "P7-B", "동사·때"], ["3-03", "P7-C", "문장확장"]]],
  ["P4", "짝말비교", "크다·작다 같은 반대말과 εσύ·εσείς 높임 짝, 남녀 짝 말", [["4-01", "P4-A", "반대말"], ["4-02", "P4-B", "높임·남녀"]]],
  ["P3", "비슷한말", "ξέρω·γνωρίζω, λέω·μιλάω처럼 뜻은 비슷하지만 쓰임이 다른 말", [["5-01", "P3-A", "헷갈리는 동사"]]],
  ["P2", "단어가족", "뿌리 하나에서 넓어지는 단어 가족과 작고 귀여운 말", [["6-01", "P2-A", "넓혀 가는 말"]]],
  ["P1", "발음구별", "강세 자리, 같은 '이' 소리, θ·δ, γ·χ, μπ·ντ처럼 헷갈리는 그리스어 소리", [["7-01", "P1-A", "헷갈리는 소리"]]],
  ["PH", "도움말", "이 앱 쓰는 법", [["9-01", "PH-0", "앱 소개"], ["9-02", "PH-A", "앱 사용법"]]]
];
/* the 그리스 tab: sub menus from the first line of tools/el/src/p8.html ("#menu 8-01 이름 | 8-02 이름 | …") */
const P8M = (/^#menu (.+)$/m.exec(fs.readFileSync((process.env.P8 || S("p8.html")), "utf8")) || [, ""])[1].split("|").map(x => x.trim()).filter(Boolean).map((x, k) => { const m = /^(\d-\d\d) (.+)$/.exec(x); return [m[1], "P8-" + "ABCDEFGHIJ"[k], m[2]]; });
const PARTS = PARTS_.slice(); PARTS.splice(PARTS.length - 1, 0, ["P8", "그리스", "그리스와 키프로스에서 여행하고 봉사할 때 알아 두면 좋은 나라 이야기", P8M]);

/* ---------- study bundles ---------- */
const B = {}, NDICT = {}, NRD = {}, NFREQ = {}, texts = [];
/* dialog speakers: 1 = male voice (Nestoras), 0 = female voice (Athina); others alternate by line (tools/el/spk.js) */
const SPK = require("./spk.js"), IRR = require("./irr.js");
const MV = new Set(), FV = new Set();
const sentenceLike = s => /[.;!]$/.test(s) || s.split(" ").length > 4;
/* Greek: case and stress marks ignored, final ς = σ */
const deacc = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase().replace(/ς/g, "σ");
const strip = x => " " + deacc(x).replace(/[.;!,…":·«»()?]/g, " ").replace(/\s+/g, " ").trim() + " ";
/* whole words only: "σπίτι" is in "Το σπίτι μου" */
const has = (s, w) => { const S = strip(s).replace(/-/g, " "), ps = w.split(/\s*(?:·|\.\.\.|…)\s*/).map(p => strip(p).replace(/-/g, " ").trim()).filter(Boolean); return ps.length > 0 && ps.every(p => S.includes(" " + p + " ")); };
/* Greek changes word endings (κάνω: κάνετε, έκανα; καλός: καλή, καλά), so a word also counts when a word of the sentence starts with its
   stem; irregular forms (τρώω: έφαγα) come from tools/el/irr.js (same rule as tools/el/lint.js) */
const END = /(ομαστε|οσαστε|ονται|ομουν|ουσαμε|ουσατε|ουσαν|ομαι|εσαι|εται|ουμε|ουνε|αμε|ατε|ουν|ετε|εισ|ειτε|ει|ω|οσ|ου|ον|οι|ουσ|ων|ασ|εσ|α|η|ησ|ο|ι|ια|ιο|ιου|ιων|ε|ησα|ησε|ισα|ισε|σα|σε|ξα|ξε|ψα|ψε|ηκα|ηκε)$/;
const stemOf = w => { const b = w.replace(END, ""); return b.length >= 3 ? b : w.length > 4 ? w.slice(0, -2) : w; };
const hasForm = (s, w) => { if (has(s, w)) return true; const S = strip(s).trim().split(" "), H = strip(w.replace(/^…|…$/g, "")).trim().split(" ").filter(Boolean);
  return H.filter(h => h.length > 2 || H.length === 1).every(h => { const z = [stemOf(h), ...(IRR[h] || []).map(deacc)]; return S.some(y => y === h || z.some(q => q.length >= 2 && (q.length >= 3 ? y.startsWith(q) : y === q))); }); };
for (const [pid, list] of Object.entries(study)){
  for (const b of list){
    if (B[b.code]) throw new Error("bundle twice: " + b.code);
    if (!b.w.length) throw new Error(b.code + ": no words");
    const W = b.w.map(w => {
      if (w.e.length < 2) warn.push(b.code + " " + w.bn + ": " + w.e.length + " example(s)");
      if (pid !== "P6" && pid !== "P7" && !w.e.some(e => hasForm(e.bn, w.bn.replace(/^… | …$/g, "")))) warn.push(b.code + " " + w.bn + ": headword not in its examples");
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
      ? ["‘" + w[3] + "’를 그리스어로?", w[0] + " (" + w[2] + ")"]
      : [w[0] + " 의 뜻은?", w[3]]);
    B[b.code] = {t: b.t, h: W.map(w => w[0]).slice(0, 8).join(" · "), i: b.i, w: W, tp: b.tp.map(t => t.startsWith("•") ? t : "• " + t), nx: [], pr, dl, sm, qz};
    /* ※ notes dictionary: words and short phrases (not P6 letters, not P7 sentence patterns) */
    if (pid !== "P6") for (const w of W){
      if (pid === "P7" || / · /.test(w[0]) || /…|^-|-$/.test(w[0])) continue;
      const key = w[0].replace(/[.;!]/g, "").trim().toLowerCase();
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

/* ---------- 그리스 pages ---------- */
const span = bn => '<span class="lo">' + bn + '</span> <span class="r">' + rd(bn) + "</span>";
const P8 = {};
const {readPics, addPic} = require("../core/p8pics.js"), PICS = readPics(S("pics.txt"));
{
  const src = fs.readFileSync((process.env.P8 || S("p8.html")), "utf8").split(/^=== /m).filter(x => x.trim() && !x.startsWith("#menu"));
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

/* ---------- help pages: the SpeakWorld (Lao) pages in Greek words (= tools/id/build.js) ---------- */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc);
const LD = lc.__D;
const bnw = s => s.replace(/라오스어/g, "그리스어").replace(/라오어/g, "그리스어");
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
const nb = Object.values(B), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const H = {};
let p1 = bnw(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "그리스와 키프로스에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요. 오늘날 그리스 사람들이 쓰는 현대 그리스어예요.");
p1 = must(p1, " 그리스어는 PhasaLAO를 이어받음", "");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "여 개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 10) * 10).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "<tr><th>설치</th>", "<tr><th>번역</th><td>그리스어 문장과 뜻은 AI로 만들고 다듬었어요. 아직 원어민 확인을 다 거치지 않아 어색한 표현이 있을 수 있어요. 현지 사람에게 한 번 더 물어보고, 이상한 곳은 알려 주세요.</td></tr><tr><th>설치</th>");
H["9-01-01"] = p1;
H["9-01-02"] = '<h2>메뉴 구성</h2><div class="sub2">9개 대분류</div><table class="facts">' + PARTS.map(p => "<tr><th>" + p[1] + "</th><td>" + ({
  P5: "인사, 가족, 숫자·돈, 공항, 숙소, 식당, 시장, 교통·배, 병원, 날씨, 여행, 초대, 봉사활동, 안전, 예절 같은 장면별 회화",
  P6: "그리스 문자 24자, 두 글자 모음(αι ει οι ου αυ ευ)과 자음(μπ ντ γκ τσ τζ), 강세 표시, 숫자와 간판 읽기, 그리스식 물음표(;)",
  P7: "말 순서, 부정(δεν), 묻기, 남성·여성·중성(ο η το), 동사 바꾸기, 때(했다·할 거다 θα), 원하다·할 수 있다·해야 한다",
  P4: "반대말, 높임 짝(εσύ·εσείς), 남자·여자 짝 말, 공손한 말",
  P3: "ξέρω·γνωρίζω, βλέπω·κοιτάζω, ρωτάω·ζητάω, παίρνω·φέρνω, λέω·μιλάω처럼 뜻이 비슷한 말 구별",
  P2: "먹다·일하다·배우다·아프다에서 넓어지는 말, 작고 귀여운 말(-άκι)",
  P1: "한글로 쓰면 같아지는 소리(강세 자리, 같은 '이' 소리, θ·δ, γ·χ, μπ·ντ)",
  P8: "나라 한눈에, 땅과 섬, 역사, 명절과 축제, 음식, 생활 예절, 여행·봉사 준비, 가 볼 만한 곳",
  PH: "앱 소개와 사용법"})[p[0]] + "</td></tr>").join("") + "</table>";
H["9-01-03"] = '<h2>소리와 독음</h2><div class="sub2">음성과 한글 독음 읽는 법</div><table class="facts">' +
  "<tr><th>그리스어 음성</th><td>그리스 표준 말투의 여자 목소리와 남자 목소리 두 가지예요. 대화에서는 말하는 사람에 맞춰 목소리가 바뀌어요.</td></tr>" +
  '<tr><th>한국어 음성</th><td>"한국어 음성"을 켜면 그리스어 다음에 한국어 뜻을 읽어 줘요.</td></tr>' +
  "<tr><th>한글 독음</th><td>그리스어 소리를 한글로 비슷하게 적은 거예요 (예: " + ["ευχαριστώ", "νερό", "καλημέρα"].map(span).join(", ") + "). 현대 그리스어는 글자와 소리가 거의 규칙대로 맞아서 독음과 음성이 잘 맞아요.</td></tr>" +
  "<tr><th>ㄲ ㄸ ㅃ</th><td>κ·τ·π는 숨을 섞지 않는 소리라 된소리로 적었어요: καφές(까페스), τι(띠), πολύ(뽈리).</td></tr>" +
  "<tr><th>한글에 없는 소리</th><td>θ는 혀끝을 이 사이에 살짝 물고 내는 바람 소리(영어 think의 th)라 ㅆ으로, δ는 같은 자리에서 목을 울리는 소리(영어 this의 th)라 ㄷ으로 적었어요. β는 윗니를 아랫입술에 대는 v, φ는 f, χ는 목에서 긁는 ㅎ이에요. 음성으로 꼭 들어 보세요.</td></tr>" +
  "<tr><th>같은 '이' 소리</th><td>ι, η, υ, ει, οι는 모두 '이'로 읽어요. 그래서 독음이 같아도 글자가 다를 수 있어요. αι는 '에', ου는 '우'예요.</td></tr>" +
  "<tr><th>강세</th><td>두 음절이 넘는 낱말에는 세게 읽는 모음 위에 ´ 표시가 있어요(καλημέρα 깔리메라: μέ를 세게). 강세 자리가 바뀌면 뜻이 바뀌기도 해요. 독음에는 강세를 적지 않았으니 음성으로 익히세요.</td></tr></table>" +
  "<p>기계 음성이라 드물게 어색한 발음이 있을 수 있어요. 이상한 소리를 발견하면 알려 주세요.</p>";
let p3 = bnw(LD.B["10-02-01"].info);
p3 = must(p3, "발음구별, 듣기연습, 라오스, 도움말", "발음구별, 그리스, 도움말");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#el/2-01-01</b>");
p3 = must(p3, "그리스어, 독음(한글), 한국어 뜻", "그리스어(예: νερό), 독음(네로), 한국어 뜻(물)");
p3 = must(p3, "자음·모음·성조를 훑어보고", "그리스 문자 24자와 두 글자 모음·자음을 훑어보고");
H["9-02-01"] = p3;
H["9-02-02"] = bnw(LD.B["10-02-02"].info);
H["9-02-03"] = bnw(LD.B["10-02-03"].info);
H["9-02-04"] = bnw(LD.B["10-02-04"].info);
H["9-02-05"] = bnw(LD.B["10-02-06"].info);
H["9-02-06"] = bnw(LD.B["10-02-07"].info);
for (const k in H) if (/[຀-໿]|라오|PhasaLAO|벵골|방글/.test(H[k])) throw new Error("Lao left in Greek help " + k + ": " + (/.{0,30}([຀-໿]|라오|PhasaLAO|벵골|방글).{0,30}/.exec(H[k].replace(/<[^>]+>/g, "")) || [""])[0]);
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

/* ---------- titles (Korean, Greek) ---------- */
const TT = {};
for (const f of fs.readdirSync(path.join(__dirname, "src")).filter(f => /^titles(-.*)?\.txt$/.test(f))) for (const l of fs.readFileSync(S(f), "utf8").split("\n")){ const m = /^(\S+) \| (.+)$/.exec(l.trim()); if (m) TT[m[1]] = m[2].trim(); }
const BLAB = {};
for (const k of Object.keys(B).sort()){
  const bnT = TT[k] || (B[k].info ? (P8[k] ? P8[k].bn : "") : "");
  if (!bnT && !k.startsWith("9-")) warn.push(k + ": no Greek title");
  BLAB[k] = [B[k].t, bnT];
}

/* ---------- pictures for the sub menus: the drawings of the other packs, their words in Greek ---------- */
const pics = {};
for (const L of ["sw", "km", "rw", "th"]){ const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(root, "lang", L, "data.js"), "utf8") + "\n;globalThis.__P=SUBPIC", c); pics[L] = c.__P; }
const KHD = s => s.replace(/[០-៩]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x17E0 + 48)).replace(/៛/g, "Q");
const SPIC = {
  "P5-K": ["sw", "P5-K", ["Τι κάνετε;", "Καλά!"]], "P5-Q": ["sw", "P4-E", ["εγώ", "μπαμπάς", "μαμά"]], "P5-J": ["km", "P5-J", KHD],
  "P5-B": ["sw", "P5-B", ["Μενού", "Αυτό, παρακαλώ"]], "P5-C": ["sw", "P5-C", ["Πόσο κάνει;"]], "P5-E": ["km", "P5-E", ["Πού;"]],
  "P5-F": ["km", "P5-F", []], "P5-D": ["sw", "P5-D", ["Πονάει το κεφάλι μου"]], "P5-G": ["sw", "P5-G", ["Τράπεζα", "€"]], "P5-H": ["sw", "P5-H", []],
  "P5-M": ["sw", "P5-M", ["Πτήση A3 931", "→ 08:30"]], "P5-I": ["sw", "P5-I", []], "P5-N": ["sw", "P5-O", ["Γεια σας!", "Περάστε!"]], "P5-O": ["rw", "P5-M", []],
  "P6-A": ["km", "P6-B", ["α", "아", "ε", "에", "η", "이", "ι", "이", "ο", "오", "ω", "오"]],
  "P6-B": ["km", "P6-A", ["αι", "에", "ει", "이", "οι", "이", "ου", "우", "μπ", "ㅂ", "ντ", "ㄷ", "γκ", "ㄱ", "τσ", "ㅊ"]],
  "P6-C": ["km", "P6-C", ["ένα  δύο  τρία", "1     2     3"]],
  "P7-A": ["km", "P7-A", ["Τρώω + ψωμί", "먹다 + 빵"]], "P7-B": ["km", "P7-B", ["μιλάω · μίλησα", "θα μιλήσω"]],
  "P7-C": ["km", "P7-C", ["ο", "η", "το", "οι ___"]], "P4-A": ["km", "P4-A", ["μεγάλος", "μικρός"]], "P4-B": ["km", "P4-B", ["εσείς", "εσύ"]],
  "P3-A": ["sw", "P3-B", ["★", "λέω · μιλάω"]], "P2-A": ["sw", "P2-A", ["τρώω", "먹다 → 음식"]],
  "P1-A": ["km", "P1-A", ["πότε", "언제", "ποτέ", "절대", "θ", "ㅆ", "δ", "ㄷ"]]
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

/* ---------- word parts (COMP) ---------- */
const COMP = {}, hwAll = new Set(Object.values(B).flatMap(b => b.w.map(w => w[0])));
for (const f of fs.readdirSync(path.join(__dirname, "src")).filter(f => /^comp-.*\.txt$/.test(f))) for (const raw of fs.readFileSync(S(f), "utf8").split("\n")){
  const l = raw.trim(); if (!l || l[0] === "#") continue; const [w, c] = l.split(" | ").map(x => x.trim());
  if (!c || !/\(.+\)\s*\+/.test(c)){ warn.push("comp: bad line " + l); continue; }
  if (!hwAll.has(w)){ warn.push("comp: not a headword " + w); continue; }
  COMP[w] = c;
}

/* ---------- write ---------- */
const PARTEN = {P1: "SOUND", P2: "ROOT", P3: "MEANING", P4: "PAIR", P5: "SCENE", P6: "LETTER", P7: "GRAMMAR", P8: "GREECE", PH: "HELP"};
const head = "/* Language pack: Greek (그리스어, Ελληνικά; Modern Greek), made by tools/el/build.js from tools/el/src/. Do not edit by hand. */\n" +
  "/* DATA (P1-P7 study tabs, P8 그리스 " + Object.keys(P8).length + " pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH, MVS/FVS, COMP (dialog lines in the male/female voice by speaker) */\n";
const out = [
  "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(DATA)) + ");",
  "const NDICT=" + JSON.stringify(NDICT) + ",NRD=" + JSON.stringify(NRD) + ",NFREQ=" + JSON.stringify(NFREQ) + ",NSTOP=new Set([]);",
  "const PARTEN=" + JSON.stringify(PARTEN).replace(/"(\w+)":/g, "$1:") + ";",
  "const BLAB=" + JSON.stringify(BLAB) + ";",
  "const SUBPIC=" + JSON.stringify(SUBPIC) + ";",
  "const SWATCH={};",
  "const MVS=new Set(" + JSON.stringify([...MV]) + "),FVS=new Set(" + JSON.stringify([...FV]) + ");",
  /* word parts after the hint line (app.js compParts), from src/comp-*.txt "word | A(뜻)+B(뜻)" */
  "const COMP=" + JSON.stringify(COMP) + ";"
];
fs.mkdirSync(path.join(root, "lang/el"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/el/data.js"), head + out.join("\n") + "\n");
const ti = process.argv.indexOf("--texts");
if (ti > 0){
  const seen = new Set(), lines = [];
  for (const x of texts){ const k = x.t + "\u0001" + x.m; if (seen.has(k)) continue; seen.add(k); lines.push(JSON.stringify(x)); }
  fs.writeFileSync(process.argv[ti + 1], lines.join("\n") + "\n");
}
for (const w of warn) console.log("warn:", w);
if (bad.size) console.log("warn: unread syllables:", [...bad].join(" "));
console.log("lang/el/data.js", fs.statSync(path.join(root, "lang/el/data.js")).size, "· study bundles", nb.length, "· words", nw, "· sentences", ns, "· pages", Object.keys(P8).length, "+ help", Object.keys(H).length);
module.exports = {counts: {bundles: nb.length, words: nw, sentences: ns}};
/* 인사말 원고 (tools/el/src/speech.txt) go in last */
require("../core/speech/build.js").run("el");
