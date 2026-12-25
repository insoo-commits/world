/* Japanese language pack (for travel and volunteering in Japan): builds lang/ja/data.js from the hand-written sources in tools/ja/src/
   (same DSL as tools/zh/build.js).
   node tools/ja/build.js            (writes lang/ja/data.js, prints counts and warnings)
   node tools/ja/build.js --texts F  (also writes every text that needs a voice clip to F, one JSON line each: {t, m, ko})
   Sources:
     src/p5a..p5g.txt 기초회화, src/p6.txt 문자학습 (히라가나, 가타카나, 소리 규칙, 한자), p7.txt 문장규칙, p4.txt 짝말비교, p3.txt 비슷한말,
     p2.txt 단어가족 (one character, many words), p1.txt 발음구별 (long vowels, っ, voiced sounds)
     src/p8.html 일본 pages (first line "#menu 8-01 이름 | …"), src/pics.txt their photos, src/titles.txt Japanese bundle titles,
     src/comp-*.txt word parts (COMP: 漢字 | 漢(뜻)+字(뜻)), src/extra.txt more words for the ※ notes (日本語 | 뜻)
   Line DSL: "@ code | 한국어 제목 | 소개", "w 日本語 | 뜻 · 설명 | 뜻 [| 읽기]", "e N | 日本語 | ko", "t • 팁", "d 이름 | 日本語 | ko",
   "p A | B" (짝), "s 日本語 | ko" (한 문장에 모아 읽기, else picked), "q 질문 | 답" (else made). Check one file: node tools/ja/lint.js <file>.
   Readings come from tools/ja/rd.js (かな · 한글 독음, cache src/yomi.json; missing texts -> /tmp/ja-need.json -> python3 tools/ja/yomi.py).
   Words change their endings (食べる 食べました) and are not spaced, so where a headword stands in a sentence and which words get ※ notes is
   worked out here from the word cache (tools/ja/match.js) and written into data.js as JHL and JNOTE (lang.js LHL, LWORDS read them).
   [[日本語]] in 소개, 팁 and word notes is shown as 日本語(읽기).
   Help pages (PH, 9-) are the SpeakWorld (Lao) pages in Japanese words, like tools/zh/build.js.
   Dialog voices follow the speaker (tools/ja/spk.js): female speakers' lines go to FVS, male speakers' to MVS (app.js keyOf). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "../.."), S = p => path.join(__dirname, "src", p);
const {rd, bad, need, JA} = require("./rd.js"), {span: spanOf, words, core, find, norm} = require("./match.js");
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
  ["P5", "기초회화", "인사·공항·숙소·식당·시장·전철·병원·봉사활동·지진 안전 등 장면별 단어와 문장", [
    ["1-01", "P5-K", "인사·기본표현"], ["1-02", "P5-Q", "사람·소개"], ["1-03", "P5-J", "숫자·돈·시간"], ["1-04", "P5-A", "공항·출입국"],
    ["1-05", "P5-F", "숙소·생활"], ["1-06", "P5-B", "음식·식당"], ["1-07", "P5-C", "가게·쇼핑"], ["1-08", "P5-E", "교통·길찾기"],
    ["1-09", "P5-D", "건강·병원"], ["1-10", "P5-G", "돈·통신"], ["1-11", "P5-H", "날씨·여가"], ["1-12", "P5-I", "약속·초대"],
    ["1-13", "P5-O", "봉사활동"], ["1-14", "P5-L", "안전·긴급"], ["1-15", "P5-N", "예절·문화"]]],
  ["P6", "문자학습", "히라가나, 가타카나, 작은 っ와 긴소리 같은 소리 규칙, 숫자와 한자 읽기", [["2-01", "P6-A", "히라가나"], ["2-02", "P6-B", "가타카나"], ["2-03", "P6-C", "소리 규칙"], ["2-04", "P6-D", "한자·숫자"]]],
  ["P7", "문장규칙", "말 순서·です·조사·ます·て 꼴·형용사·세는 말·비교 등 문장을 만드는 틀", [["3-01", "P7-A", "기본문장"], ["3-02", "P7-B", "동사·형용사"], ["3-03", "P7-C", "문장확장"]]],
  ["P4", "짝말비교", "크다·작다, 사다·팔다 같은 반대말과 내 가족·남의 가족, 높임 짝 말", [["4-01", "P4-A", "반대말"], ["4-02", "P4-B", "가족·높임"]]],
  ["P3", "비슷한말", "で·に, 知る·わかる, あげる·くれる처럼 뜻은 비슷하지만 쓰임이 다른 말", [["5-01", "P3-A", "헷갈리는 말"]]],
  ["P2", "단어가족", "学·電·車·日·食처럼 한자 하나에서 넓어지는 단어 가족", [["6-01", "P2-A", "넓혀 가는 말"]]],
  ["P1", "발음구별", "おばさん·おばあさん 같은 길이 짝, っ, 맑은 소리와 탁한 소리처럼 헷갈리는 일본어 소리", [["7-01", "P1-A", "헷갈리는 소리"]]],
  ["PH", "도움말", "이 앱 쓰는 법", [["9-01", "PH-0", "앱 소개"], ["9-02", "PH-A", "앱 사용법"]]]
];
/* the 일본 tab: sub menus from the first line of tools/ja/src/p8.html ("#menu 8-01 이름 | 8-02 이름 | …") */
const P8M = (/^#menu (.+)$/m.exec(fs.readFileSync((process.env.P8 || S("p8.html")), "utf8")) || [, ""])[1].split("|").map(x => x.trim()).filter(Boolean).map((x, k) => { const m = /^(\d-\d\d) (.+)$/.exec(x); return [m[1], "P8-" + "ABCDEFGHIJ"[k], m[2]]; });
const PARTS = PARTS_.slice(); PARTS.splice(PARTS.length - 1, 0, ["P8", "일본", "일본에서 여행하고 봉사할 때 알아 두면 좋은 나라 이야기", P8M]);

/* ---------- study bundles ---------- */
const B = {}, NDICT = {}, NRD = {}, NFREQ = {}, texts = [];
/* dialog speakers: 1 = male voice (Keita), 0 = female voice (Nanami); others alternate by line (tools/ja/spk.js) */
const SPK = require("./spk.js");
const MV = new Set(), FV = new Set();
const sentenceLike = s => /[。？！]$/.test(s) || [...s].length > 6;
const has = (sen, w) => !!spanOf(sen, w), hasForm = has;
const HLW = new Set();   /* sentence + headword pairs whose place goes into JHL */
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
    for (const w of W) for (const e of [...w[4].map(x => x[0]), ...b.dl.map(d => d.bn)]) HLW.add(e + "\u0001" + w[0]);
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
      ? ["‘" + w[3] + "’를 일본어로?", w[0] + " (" + w[2] + ")"]
      : [w[0] + " 의 뜻은?", w[3]]);
    B[b.code] = {t: b.t, h: W.map(w => w[0]).slice(0, 8).join(" · "), i: b.i, w: W, tp: b.tp.map(t => t.startsWith("•") ? t : "• " + t), nx: [], pr, dl, sm, qz};
    /* ※ notes dictionary: words and short phrases (not P6 letters, not P7 sentence patterns) */
    if (pid !== "P6") for (const w of W){
      if (pid === "P7" || / · /.test(w[0]) || /…|^-|-$/.test(w[0]) || !JA.test(w[0])) continue;
      const key = w[0].replace(/[。？！，]/g, "").trim();
      if (NDICT[key] === undefined){ NDICT[key] = w[3]; NRD[key] = w[2]; }
      else { const more = w[3].split(", ").filter(x => !NDICT[key].replace(/\([^)]*\)\s*/g, "").split(", ").includes(x.replace(/\([^)]*\)\s*/g, ""))); if (more.length && NDICT[key].length < 12) NDICT[key] += ", " + more.join(", "); }   
    }
    /* voice clips: words, examples (2nd = male), pairs, dialog (even lines = male), summary */
    for (const w of W){ texts.push({t: w[0], m: 0, ko: w[3]}); w[4].forEach((e, k) => texts.push({t: e[0], m: k === 1 ? 1 : 0, ko: e[2]})); }
    dl.forEach((d, k) => { const g = SPK[d[0]] === undefined ? (k % 2) : SPK[d[0]]; texts.push({t: d[1], m: g, ko: d[3]}); (g ? MV : FV).add(d[1]); });
    if (sm) texts.push({t: sm[0], m: 0, ko: sm[2]});
  }
}
for (const l of fs.existsSync(S("extra.txt")) ? fs.readFileSync(S("extra.txt"), "utf8").split("\n") : []){ const [w, m] = l.split(" | ").map(x => x.trim()); if (!m || l[0] === "#") continue; if (NDICT[w] !== undefined){ warn.push("extra: already a headword " + w); continue; } NDICT[w] = m; NRD[w] = rd(w); }
/* ※ notes of every sentence: at each word the longest known word or phrase that starts there, compared by dictionary form.
   JNOTE {sentence: [[word, start, end], …]}; NFREQ = how many sentences have the word (for the note order) */
const allLines = [...new Set(Object.values(B).flatMap(b => [...b.w.flatMap(w => w[4].map(e => e[0])), ...b.dl.map(d => d[1]), ...(b.sm ? [b.sm[0]] : [])]))];
const JNOTE = {}, JHL = {}, IDX = {};
for (const k in NDICT){ NFREQ[k] = 0; const H = core(k)[0]; if (!H.length) continue; for (const x of new Set([H[0].b, H[0].s])) (IDX[x] = IDX[x] || []).push([H, k]); }
for (const k in IDX) IDX[k].sort((a, b) => b[0].length - a[0].length || b[1].length - a[1].length);
for (const l of allLines){
  const W = words(l); if (!W) continue; const o = [];
  for (let i = 0; i < W.length;){
    let hit = null;
    if (W[i].c && !/[px]/.test(W[i].c)) for (const [H, k] of [...(IDX[W[i].s] || []), ...(IDX[W[i].b] || [])].filter(([H]) => H.every((h, j) => { const w = W[i + j]; return !w || w.s !== h.s || w.k === h.k || h.s === "何"; }))   /* 五月 is not 月 つき */
      .sort((a, b) => b[0].length - a[0].length || (b[0][0].s === W[i].s) - (a[0][0].s === W[i].s))){ const r = find(W.slice(i, i + H.length), H); if (r && r[0] === 0){ hit = [H, k]; break; } }
    if (!hit){ i++; continue; }
    const e = i + hit[0].length; o.push([hit[1], W[i].i, W[e - 1].z]); NFREQ[hit[1]]++; i = e;
  }
  if (o.length) JNOTE[l] = o;
}
for (const x of HLW){ const [l, w] = x.split("\u0001"), r = spanOf(l, w); if (!r) continue; const i = l.indexOf(w); if (r.length === 1 && r[0][0] === i && r[0][1] === i + w.length) continue; JHL[l + "|" + w] = r; }
/* a line said by both a male and a female speaker keeps the line-number voice */
for (const t of [...MV]) if (FV.has(t)){ MV.delete(t); FV.delete(t); }

/* ---------- 일본 pages ---------- */
const span = bn => '<span class="lo">' + bn + '</span> <span class="r">' + rd(bn) + "</span>";
const P8 = {};
const {readPics, addPic} = require("../core/p8pics.js"), PICS = readPics(S("pics.txt"));
{
  const src = fs.readFileSync((process.env.P8 || S("p8.html")), "utf8").split(/^=== /m).filter(x => x.trim() && !x.startsWith("#menu"));
  for (const part of src){
    const nl = part.indexOf("\n"), [code, ko, bn] = part.slice(0, nl).split(" | ").map(x => x.trim());
    let h = addPic(part.slice(nl + 1).trim(), PICS[code], root)
      .replace(/<<([^|>]+)\|([^>]+)>>/g, (m, a, z) => '<div><span class="lo">' + a + '</span> <span class="r">' + rd(a).replace(/([^.?!])$/, '$1.') + '</span><span class="m">' + z + "</span></div>")
      .replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, (m, a, z) => "<div>" + span(a) + '<span class="m">' + z + "</span></div>")
      .replace(/\[\[([^\]]+)\]\]/g, (m, a) => span(a));
    if (/\[\[|\{\{|<</.test(h)) throw new Error(code + ": template left");
    P8[code] = {t: ko, bn, info: "<h2>" + ko + '</h2><div class="sub2 lo">' + bn + "</div>" + h};
  }
}

/* ---------- help pages: the SpeakWorld (Lao) pages in Japanese words (= tools/zh/build.js) ---------- */
const lc = {window: {}}; vm.createContext(lc);
vm.runInContext(fs.readFileSync(path.join(root, "lang/lo/data.js"), "utf8") + "\n;globalThis.__D=DATA", lc);
const LD = lc.__D;
const bnw = s => s.replace(/라오스어/g, "일본어").replace(/라오어/g, "일본어");
const must = (s, a, b) => { if (!s.includes(a)) throw new Error("help text changed: " + a); return s.replace(a, b); };
const nb = Object.values(B), nw = nb.reduce((a, b) => a + b.w.length, 0);
const ns = nb.reduce((a, b) => a + b.w.reduce((c, w) => c + w[4].length, 0) + b.pr.length * 2 + b.dl.length + (b.sm && b.sm[0] ? 1 : 0), 0);
const H = {};
let p1 = bnw(LD.B["10-01-01"].info);
p1 = must(p1, "라오스에서 생활하거나 일하는 한국 사람을 생각하며 만들었어요.", "일본에서 봉사활동하거나 여행하는 한국 사람이 현장에서 바로 쓸 말을 익히도록 만들었어요. 도쿄 말을 바탕으로 한 표준 일본어예요.");
p1 = must(p1, " 일본어는 PhasaLAO를 이어받음", "");
p1 = must(p1, "730여 개", Math.floor(nb.length / 10) * 10 + "여 개");
p1 = must(p1, "약 4,500개", "약 " + (Math.round(nw / 10) * 10).toLocaleString("en") + "개");
p1 = must(p1, "약 17,000개", "약 " + (Math.round(ns / 100) * 100).toLocaleString("en") + "개");
p1 = must(p1, "<tr><th>설치</th>", "<tr><th>번역</th><td>일본어 문장과 뜻은 AI로 만들고 다듬었어요. 아직 원어민 확인을 다 거치지 않아 어색한 표현이 있을 수 있어요. 현지 사람에게 한 번 더 물어보고, 이상한 곳은 알려 주세요.</td></tr><tr><th>설치</th>");
H["9-01-01"] = p1;
H["9-01-02"] = '<h2>메뉴 구성</h2><div class="sub2">9개 대분류</div><table class="facts">' + PARTS.map(p => "<tr><th>" + p[1] + "</th><td>" + ({
  P5: "인사, 가족, 숫자·돈, 공항, 숙소, 식당, 가게, 전철·신칸센, 병원, 휴대폰, 날씨, 여행, 초대, 봉사활동, 지진과 안전, 예절 같은 장면별 회화",
  P6: "히라가나와 가타카나, 탁한 소리, 작은 글자, 멈춤 소리 っ, 긴소리, ん, は·へ·を, 큰 숫자와 개수 세기, 한자 읽는 두 가지 방법, 간판 읽기",
  P7: "말 순서, です, 묻기(か), ある와 いる, ます, 조사, て 꼴, たい·できる, 형용사, 세는 말, 비교(より·一番), 이어 주는 말, 반말과 존댓말",
  P4: "반대말, 내 가족·남의 가족, 남자·여자 짝 말, 보통 말과 공손한 말",
  P3: "で·に, 知る·わかる, あげる·くれる·もらう, 見る·見える, 帰る·戻る·返す, 書く·使う처럼 뜻이 비슷한 말 구별",
  P2: "学·電·車·日·食·人 한 글자에서 넓어지는 말",
  P1: "길이만 다른 짝(おばさん·おばあさん, ビル·ビール), 멈춤 소리(来て·切って), 맑은 소리와 탁한 소리(柿·鍵), つ와 높낮이",
  P8: "나라 한눈에, 섬과 도시, 역사, 명절과 축제, 음식, 생활 예절, 여행·봉사 준비, 가 볼 만한 곳",
  PH: "앱 소개와 사용법"})[p[0]] + "</td></tr>").join("") + "</table>";
H["9-01-03"] = '<h2>소리와 독음</h2><div class="sub2">음성과 히라가나·한글 독음 읽는 법</div><table class="facts">' +
  "<tr><th>일본어 음성</th><td>표준 일본어 여자 목소리와 남자 목소리 두 가지예요. 대화에서는 말하는 사람에 맞춰 목소리가 바뀌어요.</td></tr>" +
  '<tr><th>한국어 음성</th><td>"한국어 음성"을 켜면 일본어 다음에 한국어 뜻을 읽어 줘요.</td></tr>' +
  "<tr><th>히라가나 · 한글 독음</th><td>한자가 있는 문장은 읽기 줄에 먼저 히라가나 읽기를, 그 뒤에 한글 독음을 적었어요 (예: " + ["水", "学校", "日本"].map(span).join(", ") + "). 한자가 없으면 한글 독음만 적었어요. 원래 일본어는 띄어 쓰지 않지만, 읽기 줄은 한국어처럼 띄어 썼어요.</td></tr>" +
  "<tr><th>긴소리</th><td>짧은 줄(-)은 앞 소리를 한 박자 더 끌라는 표시예요: " + ["お母さん", "先生", "コーヒー"].map(span).join(", ") + ". 길이가 다르면 뜻도 달라져요.</td></tr>" +
  "<tr><th>받침</th><td>작은 っ는 한 박자 멈추는 소리로 ㅅ 받침으로, ん은 뒤에 오는 소리에 따라 ㄴ, ㅁ, ㅇ으로 적었어요: " + ["切手", "散歩", "元気"].map(span).join(", ") + ".</td></tr>" +
  "<tr><th>ㅋ ㅌ와 ㄱ ㄷ</th><td>맑은 소리 か·た는 ㅋ·ㅌ, 탁한 소리 が·だ는 ㄱ·ㄷ으로 적었어요. 낱말 가운데의 か·た는 ㄲ·ㄸ에 가깝게 들리기도 해요.</td></tr>" +
  "<tr><th>한글에 없는 소리</th><td>つ(츠), ず(즈), ふ(후)는 한글과 소리가 조금 달라요. す(스)와 う(우)는 입술을 내밀지 않고 말해요. 음성으로 꼭 들어 보세요.</td></tr></table>" +
  "<p>기계 음성이라 드물게 어색한 발음이나 높낮이가 있을 수 있어요. 이상한 소리를 발견하면 알려 주세요.</p>";
let p3 = bnw(LD.B["10-02-01"].info);
p3 = must(p3, "발음구별, 듣기연습, 라오스, 도움말", "발음구별, 일본, 도움말");
p3 = must(p3, "<b>#2-01-01</b>", "<b>#ja/2-01-01</b>");
p3 = must(p3, "일본어, 독음(한글), 한국어 뜻", "일본어(예: 水), 히라가나와 독음(みず · 미즈), 한국어 뜻(물)");
p3 = must(p3, "자음·모음·성조를 훑어보고", "히라가나와 가타카나를 훑어보고");
H["9-02-01"] = p3;
H["9-02-02"] = bnw(LD.B["10-02-02"].info);
H["9-02-03"] = bnw(LD.B["10-02-03"].info);
H["9-02-04"] = bnw(LD.B["10-02-04"].info);
H["9-02-05"] = bnw(LD.B["10-02-06"].info);
H["9-02-06"] = bnw(LD.B["10-02-07"].info);
for (const k in H) if (/[຀-໿]|라오|PhasaLAO|벵골|방글/.test(H[k])) throw new Error("Lao left in Japanese help " + k + ": " + (/.{0,30}([຀-໿]|라오|PhasaLAO|벵골|방글).{0,30}/.exec(H[k].replace(/<[^>]+>/g, "")) || [""])[0]);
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

/* ---------- titles (Korean, Japanese) ---------- */
const TT = {};
for (const f of fs.readdirSync(path.join(__dirname, "src")).filter(f => /^titles(-.*)?\.txt$/.test(f))) for (const l of fs.readFileSync(S(f), "utf8").split("\n")){ const m = /^(\S+) \| (.+)$/.exec(l.trim()); if (m) TT[m[1]] = m[2].trim(); }
const BLAB = {};
for (const k of Object.keys(B).sort()){
  const bnT = TT[k] || (B[k].info ? (P8[k] ? P8[k].bn : "") : "");
  if (!bnT && !k.startsWith("9-")) warn.push(k + ": no Japanese title");
  BLAB[k] = [B[k].t, bnT];
}

/* ---------- pictures for the sub menus: the drawings of the other packs, their words in Japanese ---------- */
const pics = {};
for (const L of ["sw", "km", "rw", "th"]){ const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(root, "lang", L, "data.js"), "utf8") + "\n;globalThis.__P=SUBPIC", c); pics[L] = c.__P; }
const KHD = s => s.replace(/[០-៩]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x17E0 + 48)).replace(/៛/g, "Q");
const SPIC = {
  "P5-K": ["sw", "P5-K", ["お元気？", "元気！"]], "P5-Q": ["sw", "P4-E", ["私", "父", "母"]], "P5-J": ["km", "P5-J", t => KHD(t).replace(/Q/g, "円")],
  "P5-B": ["sw", "P5-B", ["メニュー", "これ、一つ"]], "P5-C": ["sw", "P5-C", ["いくら？"]], "P5-E": ["km", "P5-E", ["どこ？"]],
  "P5-F": ["km", "P5-F", []], "P5-D": ["sw", "P5-D", ["頭が痛い"]], "P5-G": ["sw", "P5-G", ["銀行", "円"]], "P5-H": ["sw", "P5-H", []],
  "P5-I": ["sw", "P5-I", []], "P5-N": ["sw", "P5-O", ["こんにちは", "どうぞ"]], "P5-O": ["rw", "P5-M", []],
  "P6-A": ["km", "P6-A", ["あ", "아", "い", "이", "う", "우", "え", "에", "お", "오", "か", "카", "さ", "사", "た", "타"]],
  "P6-B": ["km", "P6-B", ["ア", "아", "カ", "카", "サ", "사", "タ", "타", "ナ", "나", "ハ", "하"]],
  "P6-C": ["km", "P1-A", ["きて", "키테", "きって", "킷테", "ゆき", "유키", "ゆうき", "유-키"]],
  "P6-D": ["km", "P6-C", ["一  二  三", "山  水  人"]],
  "P7-A": ["km", "P7-A", ["私は + ご飯を + 食べます", "나는 + 밥을 + 먹어요"]], "P7-B": ["km", "P7-B", ["ます · ません", "ました · て"]],
  "P7-C": ["km", "P7-C", ["人", "枚", "本", "二___"]], "P4-A": ["km", "P4-A", ["大", "小"]], "P4-B": ["km", "P4-B", ["父", "お父さん"]],
  "P3-A": ["sw", "P3-B", ["★", "知る · わかる"]], "P2-A": ["sw", "P2-A", ["学", "학생 · 학교"]],
  "P1-A": ["sw", "P1-A", ["ビル", "건물", "ビール", "맥주", "柿", "감", "鍵", "열쇠"]]
};
/* the borrowed drawings are set in Africa and Southeast Asia: lighter skin, cherry trees for the acacias and palms, a Japanese house for the stilt house;
   longer Japanese words get smaller letters so that they stay inside their bubble or card */
const SMALL = {"こんにちは": .72, "お父さん": .7, "きって": .8, "ゆうき": .8, "ビール": .8, "私は + ご飯を + 食べます": .82};
const HOUSE = '<rect x="78" y="128" width="144" height="72" fill="#f3ead8"/><path d="M58,130 Q84,122 104,84 L196,84 Q216,122 242,130 Z" fill="#4a5262"/><rect x="100" y="78" width="100" height="8" rx="3" fill="#39404d"/>' +
  '<rect x="78" y="128" width="6" height="72" fill="#7a4a24"/><rect x="216" y="128" width="6" height="72" fill="#7a4a24"/><rect x="78" y="192" width="144" height="8" fill="#7a4a24"/><rect x="94" y="144" width="56" height="48" fill="#fffdf6" stroke="#7a4a24" stroke-width="3"/><path d="M122,144 V192 M94,160 H150 M94,176 H150" stroke="#7a4a24" stroke-width="2"/><rect x="164" y="144" width="40" height="48" fill="#a5703d"/><path d="M184,144 V192" stroke="#7a4a24" stroke-width="2"/>';
const cherry = (x, y, r) => [[-.75, .1, .62], [.75, .1, .62], [0, -.35, .8], [-.3, .35, .55], [.35, .35, .55]].map(([a, b, k], i) => `<circle cx="${(x + a * r).toFixed(1)}" cy="${(y + b * r).toFixed(1)}" r="${(k * r).toFixed(1)}" fill="${i % 2 ? "#f3a9c1" : "#f8c3d3"}"/>`).join("");
function jpLook(svg, sid){
  svg = svg.replace(/#7d4f33|#8a5a3c/g, "#e2ad84").replace(/#6c432a|#774b30/g, "#cf9a70");
  svg = svg.replace(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)"[^>]*fill="#5e8a3a"\/>/g, (m, x, y, r) => cherry(+x, +y, r * .5));
  let n = 0; svg = svg.replace(/<polyline points="([\d.]+),([\d.]+) [^"]*" fill="none" stroke="#4f7f46"[^>]*\/>/g, (m, x, y) => n++ ? "" : cherry(+x, +y, 28));
  if (sid === "P5-F"){ const a = svg.indexOf('<rect x="90.0" y="140.0"'), z = svg.indexOf("/>", svg.indexOf('<polyline points="220.0,200 200.0,142.0"')) + 2; if (a < 0 || z < a) throw new Error("picture P5-F: stilt house not found"); svg = svg.slice(0, a) + HOUSE + svg.slice(z); }
  return svg.replace(/(<text[^>]*font-size=")([\d.]+)("[^>]*>)([^<]*)(?=<)/g, (m, a, f, b, t) => SMALL[t] ? a + (f * SMALL[t]).toFixed(1) + b + t : m);
}
const SUBPIC = {};
for (const [sid, [L, from, rep]] of Object.entries(SPIC)){
  let svg = pics[L][from]; if (!svg) throw new Error("no picture " + L + " " + from);
  if (typeof rep === "function") svg = svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => a + rep(t) + z);
  else { let n = 0; svg = svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g, (m, a, t, z) => { if (n >= rep.length) throw new Error("picture " + sid + ": more words than given"); return a + rep[n++] + z; }); if (n !== rep.length) throw new Error("picture " + sid + ": " + n + " words, " + rep.length + " given"); }
  svg = svg.replace(/font-family="([^"]*)"/g, (m, f) => 'font-family="\'IBM Plex Sans KR\',' + f.replace(/'(Thai|Khmer) Local',|'Noto Sans (Thai|Khmer)',/g, "") + '"');
  svg = jpLook(svg, sid);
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
const PARTEN = {P1: "SOUND", P2: "ROOT", P3: "MEANING", P4: "PAIR", P5: "SCENE", P6: "LETTER", P7: "GRAMMAR", P8: "JAPAN", PH: "HELP"};
const head = "/* Language pack: Japanese (일본어, 日本語), made by tools/ja/build.js from tools/ja/src/. Do not edit by hand. */\n" +
  "/* DATA (P1-P7 study tabs, P8 일본 " + Object.keys(P8).length + " pages, PH 도움말), NDICT (+NRD NFREQ NSTOP) for ※ notes, PARTEN, BLAB, SUBPIC, SWATCH, MVS/FVS, JNOTE/JHL (word places for lang.js), COMP (dialog lines in the male/female voice by speaker) */\n";
const out = [
  "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(DATA)) + ");",
  "const NDICT=" + JSON.stringify(NDICT) + ",NRD=" + JSON.stringify(NRD) + ",NFREQ=" + JSON.stringify(NFREQ) + ",NSTOP=new Set([]);",
  "const PARTEN=" + JSON.stringify(PARTEN).replace(/"(\w+)":/g, "$1:") + ";",
  "const BLAB=" + JSON.stringify(BLAB) + ";",
  "const SUBPIC=" + JSON.stringify(SUBPIC) + ";",
  "const SWATCH={};",
  "const MVS=new Set(" + JSON.stringify([...MV]) + "),FVS=new Set(" + JSON.stringify([...FV]) + ");",
  "const JNOTE=" + JSON.stringify(JNOTE) + ",JHL=" + JSON.stringify(JHL) + ";",
  /* word parts after the hint line (app.js compParts), from src/comp-*.txt "word | A(뜻)+B(뜻)" */
  "const COMP=" + JSON.stringify(COMP) + ";"
];
fs.mkdirSync(path.join(root, "lang/ja"), {recursive: true});
fs.writeFileSync(path.join(root, "lang/ja/data.js"), head + out.join("\n") + "\n");
const ti = process.argv.indexOf("--texts");
if (ti > 0){
  const seen = new Set(), lines = [];
  for (const x of texts){ const k = x.t + "\u0001" + x.m; if (seen.has(k)) continue; seen.add(k); lines.push(JSON.stringify(x)); }
  fs.writeFileSync(process.argv[ti + 1], lines.join("\n") + "\n");
}
for (const w of warn) console.log("warn:", w);
if (bad.size) console.log("warn: unread syllables:", [...bad].join(" "));
console.log("lang/ja/data.js", fs.statSync(path.join(root, "lang/ja/data.js")).size, "· study bundles", nb.length, "· words", nw, "· sentences", ns, "· pages", Object.keys(P8).length, "+ help", Object.keys(H).length);
module.exports = {counts: {bundles: nb.length, words: nw, sentences: ns}};
if (need.size){ fs.writeFileSync("/tmp/ja-need.json", JSON.stringify([...need])); console.log("warn:", need.size, "texts have no reading yet -> /tmp/ja-need.json; run python3 tools/ja/yomi.py, then build again"); }
/* 인사말 원고 (tools/ja/src/speech.txt) go in last */
require("../core/speech/build.js").run("ja");
