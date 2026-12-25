/* 라오스어 실생활 필수 표현 보강 (RYU 2026-12-07): tools/lo/add/essentials.txt → lang/lo/data.js 새 묶음.
   node tools/lo/add/build.js [plan.json]   (다시 돌려도 같은 결과: 이미 있는 묶음은 새로 만들어 덮어씀)
   독음 = tools/lo/lord.js (앱 단어 독음 그대로 + 규칙), tools/lo/add/rdfix.txt (라오=독음) 이 먼저.
   plan.json: tools/vi/tts.py 용 음성 목록 (라오 여 Keomany, 예문2·대화 짝수 줄·짝 문장 남 Chanthavong m_, 한국어 SunHi k_).
   tts.py 뒤에 다시 돌리면 lang/lo/audio/index.js 를 디스크의 mp3로 다시 씀. */
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "..", ".."), dp = path.join(root, "lang/lo/data.js"), ap = path.join(root, "lang/lo/audio");
const LORD = require(path.join(root, "tools/lo/lord.js"));
let src = fs.readFileSync(dp, "utf8");
const ctx = {window: {}}; vm.createContext(ctx);
/* only the data lines: the v1.98.0 regroup block at the end of data.js changes DATA/SUBPIC at load time and must not be baked in */
/* only the three data lines: other code in data.js (라오스·도움말 tabs, v1.98.0 regroup) changes DATA at load time and must not be written back */
vm.runInContext(src.split("\n").filter(l => /^const (DATA|BLAB|SUBPIC)=/.test(l)).join("\n") + ";this.DATA=DATA;this.BLAB=BLAB;this.SUBPIC=SUBPIC;", ctx);
const D = ctx.DATA, BLAB = ctx.BLAB, SUBPIC = ctx.SUBPIC;
/* rep() lives in lang.js, which also adds tabs to DATA when it loads: run it in its own context so nothing of it is written back */
const ctx2 = {window: {}}; vm.createContext(ctx2); vm.runInContext(src + ";" + fs.readFileSync(path.join(root, "lang/lo/lang.js"), "utf8"), ctx2);
const rep = t => vm.runInContext("rep(" + JSON.stringify(t) + ")", ctx2);
const akey = t => {t = rep(String(t)).replace(/\s+/g, " ").trim(); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++){h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0} return h.toString(36)};

/* v1.237.0 (RYU 2026-12-25): --src speech.txt = 인사말 원고 (L 원고 줄, V 바꿔 말하기, @ 이미 있는 낱말카드 그대로) */
const argv = process.argv.slice(2), si = argv.indexOf("--src"), SRC = si < 0 ? "essentials.txt" : argv.splice(si, 2)[1], PLAN = argv[0];
const slot = t => { const m = /\{([^}]*)\}/.exec(t); return [t.replace(/[{}]/g, ""), m ? m[1] : ""]; };
const reuse = lo => { const h = Object.entries(D.B).filter(([k, b]) => !/^1-15-/.test(k) && !b.info).flatMap(([k, b]) => b.w.filter(w => w[0] === lo && w[4].length === 3).map(w => [k, w])).sort((a, b) => (b[0][0] === "1") - (a[0][0] === "1")); if (!h.length) throw new Error("@ not found " + lo); return JSON.parse(JSON.stringify(h[0][1])); };

/* parse */
const bundles = []; let cur = null;
for (const raw of fs.readFileSync(path.join(__dirname, SRC), "utf8").split("\n")){
  const l = raw.trim(); if (!l || l[0] === "#") continue;
  const tag = l[0], f = l.slice(2).split("|").map(x => x.trim());
  if (tag === "B"){ const [id, sub, ko, lo, intro, sp] = f; cur = {id, sub, ko, lo, b: {t: ko, h: "", i: intro, w: [], tp: [], nx: [], pr: [], dl: [], sm: null, qz: []}}; if (sp){ cur.b.sp = sp; cur.b.sv = []; cur.b.sm = [null, null, null]; } bundles.push(cur); continue; }
  const b = cur.b;
  if (tag === "@") b.w.push(Object.assign(reuse(f[0]), {old: 1}));
  else if (tag === "L"){ const [t, m] = slot(f[0]); b.dl.push(["", t, null, f[1], m]); }
  else if (tag === "V"){ const [t, m] = slot(f[1]); b.sv.push([f[0], t, null, f[2], m]); }
  else if (tag === "W") b.w.push([f[0], f[1], null, f[2], []]);
  else if (tag === "E") b.w[b.w.length - 1][4].push([f[0], null, f[1]]);
  else if (tag === "T") b.tp.push(l.slice(2));
  else if (tag === "N") b.nx.push(l.slice(2));
  else if (tag === "P") b.pr.push([[f[0], null, f[1]], [f[2], null, f[3]]]);
  else if (tag === "D") b.dl.push([f[0], f[1], null, f[2]]);
  else if (tag === "S") b.sm = [f[0], null, f[1]];
  else if (tag === "Q") b.qz.push([f[0], f[1]]);
  else throw new Error("bad line " + l);
}

/* readings */
const dict = new Map(); let W = 1;
const addw = (a, r) => { if (a && r && a.length > 1 && !/[\s◌]/.test(a) && !dict.has(a)){ dict.set(a, r); W = Math.max(W, a.length); } };
const fixp = path.join(__dirname, "rdfix.txt"), FIX = {};
if (fs.existsSync(fixp)) for (const l of fs.readFileSync(fixp, "utf8").split("\n")){ const m = /^([^#=]+)=(.+)$/.exec(l.trim()); if (m){ FIX[m[1].trim()] = m[2].trim(); dict.set(m[1].trim(), m[2].trim()); W = Math.max(W, m[1].trim().length); } }
const mine = new Set(bundles.map(x => x.id));
for (const [k, b] of Object.entries(D.B)){ if (b.info || mine.has(k)) continue; for (const w of b.w) addw(w[0], w[2]); }
const low = [];
const rd = t => { if (FIX[t]) return FIX[t]; const r = LORD.read(t, dict, W); if (r.known < 1) low.push(t + " => " + r.rd); return r.rd; };
for (const x of bundles) for (const w of x.b.w){ if (w.old) continue; w[2] = rd(w[0]); addw(w[0], w[2]); }
for (const x of bundles){ const b = x.b;
  b.h = b.w.map(w => w[0]).join(" · ");
  for (const w of b.w) if (!w.old) for (const e of w[4]) e[1] = rd(e[0]);
  for (const p of b.pr) for (const q of p) q[1] = rd(q[0]);
  for (const d of b.dl) d[2] = rd(d[1]);
  for (const v of b.sv || []) v[2] = rd(v[1]);
  if (b.sm[0]) b.sm[1] = b.sm[0].split(" — ").map(rd).join(" — ");
  if (b.w.some(w => w[4].length !== 3) || b.tp.length > 3 || b.qz.length < 3) throw new Error("check " + x.id);
}

/* place */
const P5 = D.P.find(p => p.id === "P5");
for (const x of bundles){
  D.B[x.id] = x.b; BLAB[x.id] = [x.ko, x.lo];
  let s = P5.subs.find(s => s.id === x.sub);
  if (!s){ s = {id: x.sub, name: x.sub === "P5-W" ? "인사말 원고" : "봉사활동", b: []}; const k = P5.subs.findIndex(s => s.id === (x.sub === "P5-W" ? "P5-V" : "P5-I")); P5.subs.splice(k + 1, 0, s); }
  if (!s.b.includes(x.id)) s.b.push(x.id);
}
for (const [sid, T] of [["P5-V", ["ອາສາສະໝັກ", "ບ້ານ · ໂຮງຮຽນ"]], ["P5-W", ["ຄຳກ່າວ", "ສະບາຍດີ · ຂອບໃຈ"]]]) if (!SUBPIC[sid] && P5.subs.some(s => s.id === sid)){ const base = SUBPIC["P5-L"], c = sid.slice(-1); let n = 0;
  SUBPIC[sid] = base.replace(/id="([^"]+)"/g, `id="$1${c}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${c})`).replace(/(<text[^>]*>)[^<]*(<\/text>)/g, (m, a, b) => a + (T[n++] || "") + b); }

/* write data.js */
const lines = src.split("\n"), set = (pre, val) => { const n = lines.findIndex(x => x.startsWith(pre)); if (n < 0) throw new Error(pre); lines[n] = val; };
set("const DATA=", "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");");
set("const BLAB=", "const BLAB=" + JSON.stringify(BLAB) + ";");
set("const SUBPIC=", "const SUBPIC=" + JSON.stringify(SUBPIC) + ";");
src = lines.join("\n");
if (!src.includes('"P5-I","P5-V","P5-A"')) src = src.replace('"P5-I","P5-A"', '"P5-I","P5-V","P5-A"');
if (!src.includes('"P5-V","P5-W"') && P5.subs.some(s => s.id === "P5-W")) src = src.replace('"P5-V","P5-A"', '"P5-V","P5-W","P5-A"');
fs.writeFileSync(dp, src);

/* voice plan */
const SAY = [["ເຟສບຸກ", "ເຟສະບຸກ"], ["ໄວໄຟຟຣີ", "ວາຍຟາຍ ຟຣີ"], ["ໄວໄຟ", "ວາຍຟາຍ"], ["ໂມງ", "ມົງ"], ["ມື້", "ມື່"], ["ໄຜ່", "ຜ່າຍ"], ["ຜ້າໄໝ", " ຜ້າ ໄໝ"], ["ຝຣັ່ງ", "ຝະລັ່ງ"], ["ເຫງົາ", "ຫງົາ"], ["ສວາຍ", "ສູວາຍ"], ["QR", "ຄິວອາ"], ["USB", "ຢູ ເອັສ ບີ"], ["Shift", "ຊິຟ"], ["Alt", "ອໍລ໌"], ["Enter", "ເອັນເຕີ"]];  /* RYU 2026-12-16: Latin letters in a Lao sentence are SPOKEN the English way (QR 큐알); the written text and Hangul reading stay as they are */  /* ເຫງົາ: TTS split it ເຫ + ງົາ (행아오); ຫງົາ = 응아오, same tone (RYU 2026-12-22) */  /* ຝຣັ່ງ: TTS read it as one syllable 팡, ຝະລັ່ງ = 팔랑 (RYU 2026-12-08); ສວາຍ sounded 싸와이, ສູວາຍ = 쑤와이 (RYU 2026-12-08) */
const say = t => { let s = rep(String(t)).replace(/[…—]/g, " ").replace(/\s+/g, " ").trim(); s = s.replace(/ື(?=[່້໊໋]?(?![່້໊໋])(?:$|[^ກ-ຮໜໝ]|[ກ-ຫຮໜໝ][ະັາິີຶືຸູົໍຽ່້໊໋ຼ]))/g, "ຶ").split("ຊຶ້").join("ຊື້"); for (const [a, b] of SAY) s = s.split(a).join(b); s = s.replace(/ໃສ(?![່້໊໋])/g, "ສາຍ"); s = s.replace(/(?<!ເ)ຊື້(?=[ກ-ຮໜໝເ-ໄ])/g, "ຊື້ "); s = s.replace(/ເ([ກ-ຮໜໝ])້ຍ(?= ?[ກ-ຮໜໝເ-ໄ])/g, "$1້ຽາ"); s = s.replace(/ເ([ກ-ຮໜໝ])້ຍ(?![ະັາິີຶືຸູົໍ່້])/g, "$1້ຽ"); s = s.replace(/ໄປງານ/g, "ໄປ ງານ"); s = s.replace(/ໄປ/g, "ປາຍ"); s = s.replace(/ໄຟ(ລ໌)?(?![່້໊໋])/g, "ຟາຍ"); s = s.replace(/[ໃໄ]ຜ(?![່້໊໋])/g, "ຜາຍ"); s = s.replace(/^([ນດ])ັ່ງ$/, "$1່ັງ"); return s; };  /* ນັ່ງ / ດັ່ງ alone: TTS ended in an i glide (나잉); tone mark typed before ັ = flat 낭, same tone (RYU 2026-12-22); the short ນັ່ງ clip is voiced at rate -25% */  /* ໄປ: Keomany often said short 뻬 (ໄປບໍ? 뻬 버); long ປາຍ (same tone) = 빠이 (RYU chose 2026-12-18, v1.210.3) */  /* ໄປງານ: TTS ran ໄປ into ງານ (팽안), a space keeps 빠이 응안 (RYU chose 띄어쓰기 2026-12-18, v1.210.2) */  /* open ◌ື (ມື ມື້ ຄື ຖື ຫຼື ຊື່ …): TTS added an i glide (므이) → short ◌ຶ (RYU chose B 2026-12-18); ຊື້ keeps its own ZWSP fix */  /* ເຟສບຸກ: reading 페쓰북 (RYU 2026-12-18), TTS said 펟북 → ເຟສະບຸກ */  /* ໄວໄຟ / ໃສ: TTS said short ai like 에이 (와이훼이, 유쎄이) and dropped ໄຟ before ຟຣີ; long ວາຍຟາຍ / ສາຍ (same tone class) = 와이파이, 싸이 (RYU chose A 2026-12-18) */  /* ຊື້ (buy) + next syllable: TTS said 씨 (ຊີ້); the zero-width space tried first (v1.209.1) made 쓰아, so a plain space after ຊື້ before the next Lao syllable (RYU chose 띄어쓰기 2026-12-18, v1.210.1) */  /* ເຈ້ຍ ເຕ້ຍ ເບ້ຍ: TTS read ເ◌້ຍ as 쩨, ◌້ຽ keeps the 이야 glide (2026-12-07) */
/* ເຈ້ຍ (ເຕ້ຍ ເບ້ຍ) before another syllable: ຈ້ຽ lost its 야 (찐니, RYU "찌야를 찌 라고 발음" 2026-12-22); ຈ້ຽາ keeps it, same tone. At the end of a phrase ຈ້ຽ is already 찌야 */
/* ໄຟ (ລົດໄຟ ໄຟຟ້າ ໄຟລ໌ …): TTS said short ai like 에이 (훼이); long ຟາຍ, same tone = f파이, as with ໄປ / ໄວໄຟ (RYU 2026-12-22) */
/* ໃຜ: TTS said short ai with a soft start, heard as 헤이; long ຜາຍ (same tone) has the ㅍ burst and 아이 = 파이; ໄຜ່ (bamboo) the same way → ຜ່າຍ (RYU 2026-12-23) */
/* ເຫຼັ◌ (ເຫຼັກ ເຫຼັນ ເຫຼັ້ມ): TTS says 락, no respelling helps → voiced by lek.py, pause.py skips them (RYU 2026-12-22) */
/* written space = 0.35 s pause (RYU 2026-12-09): gap = TTS text with ", " there, voiced by pause.py; not beside ແລະ / ຫຼື, punctuation or before a number */
const gap = t => { const w = String(t).replace(/\s+/g, " ").trim().split(" "), no = /^(ແລະ|ຫຼື)$/; let o = w[0]; for (let i = 1; i < w.length; i++){ const p = w[i - 1], c = w[i]; o += (/[.,!?;:…\-–—]$/.test(p) || /^[\-–—.,!?0-9]/.test(c) || no.test(p) || no.test(c) ? " " : ", ") + c; } return say(o); };
const koSay = t => String(t).replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/~/g, "").replace(/\s+/g, " ").trim() || String(t);
const tts = [], F = "lo-LA-KeomanyNeural", M = "lo-LA-ChanthavongNeural", K = "ko-KR-SunHiNeural";
const lo = (t, m) => { tts.push({file: akey(t) + ".mp3", voice: F, text: say(t), gap: gap(t)}); if (m) tts.push({file: "m_" + akey(t) + ".mp3", voice: M, text: say(t), gap: gap(t)}); };
const ko = t => tts.push({file: "k_" + akey(t) + ".mp3", voice: K, text: koSay(t)});
for (const x of bundles){ const b = x.b;
  for (const w of b.w){ lo(w[0]); ko(w[3]); w[4].forEach((e, i) => { lo(e[0], i === 1); ko(e[2]); }); }
  for (const p of b.pr) p.forEach((q, i) => { lo(q[0], i === 1); ko(q[2]); });
  b.dl.forEach((d, i) => { lo(d[1], b.sp ? b.sp === "m" : i % 2 === 1); ko(d[3]); });
  for (const v of b.sv || []){ lo(v[1], b.sp === "m"); ko(v[3]); }
  if (b.sm[0]){ lo(b.sm[0]); ko(b.sm[2]); }
}
const uniq = [...new Map(tts.map(j => [j.file, j])).values()];
if (PLAN) fs.writeFileSync(PLAN, JSON.stringify({tts: uniq.filter(j => !fs.existsSync(path.join(ap, j.file)))}));
const idx = fs.readFileSync(path.join(ap, "index.js"), "utf8"), m = /^window\.AUDIO_INDEX=(\{.*?\});/.exec(idx), A = JSON.parse(m[1]);
for (const f of fs.readdirSync(ap)) if (f.endsWith(".mp3") && !f.startsWith("_")){ const k = f.slice(0, -4); if (!A[k]) A[k] = 1; }
const S = {}; for (const k of Object.keys(A).sort()) S[k] = A[k];
fs.writeFileSync(path.join(ap, "index.js"), idx.replace(m[0], "window.AUDIO_INDEX=" + JSON.stringify(S) + ";"));
const miss = uniq.filter(j => !fs.existsSync(path.join(ap, j.file))).length;
console.log("bundles", bundles.length, "words", bundles.reduce((a, x) => a + x.b.w.length, 0), "clips", uniq.length, "missing", miss, "index", Object.keys(S).length);
if (low.length) console.log("LOW-CONFIDENCE READINGS:\n" + low.join("\n"));
