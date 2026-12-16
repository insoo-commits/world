/* Chinese voice clips: lists what lang/zh/audio/ still needs and where each clip comes from.
   node tools/zh/voice.js plan    -> writes /tmp/zh-voice/plan.json and prints counts
     female <akey>.mp3      : zh-CN-XiaoxiaoNeural (words, examples, female speakers' dialog lines)
     male   m_<akey>.mp3    : zh-CN-YunxiNeural (예문 2, male speakers' dialog lines)
     Korean k_<akey(ko)>.mp3: the same Korean clip from another pack (lang/<code>/audio/k_*.mp3, same key = same words) when there is one, else ko-KR-SunHiNeural
   node tools/zh/voice.js index   -> writes lang/zh/audio/index.js from the clips on disk (--bump <folder>: new version for the remade clips in that folder)
   Clips are mono 24 kHz 16 kbps (ffmpeg), like the other packs. Making the TTS clips: python3 tools/vi/tts.py /tmp/zh-voice/plan.json lang/zh/audio */
const fs = require("fs"), path = require("path"), {execFileSync} = require("child_process");
const root = path.join(__dirname, "../.."), AD = path.join(root, "lang/zh/audio");
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const akey = t => fnv(String(t).replace(/\s+/g, " ").trim());                       /* = app.js akey (rep() does nothing for Chinese) */
const koSay = t => String(t).replace(/[①-⑳]/g, "").replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/\s+/g, " ").trim() || String(t);
const cmd = process.argv[2];
if (cmd === "plan"){
  const tmp = "/tmp/zh-voice"; fs.mkdirSync(tmp, {recursive: true}); fs.mkdirSync(AD, {recursive: true});
  if (!process.env.NOBUILD) execFileSync("node", [path.join(__dirname, "build.js"), "--texts", tmp + "/texts.jsonl"], {stdio: "ignore"});   /* NOBUILD=1: use the texts.jsonl already there */
  const T = fs.readFileSync(tmp + "/texts.jsonl", "utf8").trim().split("\n").map(l => JSON.parse(l));
  const have = new Set(fs.readdirSync(AD));
  const other = {}; for (const L of fs.readdirSync(path.join(root, "lang"))){ const d = path.join(root, "lang", L, "audio"); if (L === "zh" || !fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.startsWith("k_") && !other[f]) other[f] = path.join(d, f); }
  const plan = {copy: [], tts: []}, seen = new Set();
  /* what the Chinese voice says: Korean left out; pinyin letters (문자학습 headwords b, zh, ai ei ao ou) are read as the syllables
     Chinese schools recite them with (b 玻, zh 知, ai 哀), "…" and A/B placeholders dropped */
  const PY = {b: "玻", p: "坡", m: "摸", f: "佛", d: "得", t: "特", n: "讷", l: "勒", g: "哥", k: "科", h: "喝", j: "基", q: "欺", x: "希", zh: "知", ch: "吃", sh: "诗", r: "日", z: "资", c: "次", s: "思",
    a: "啊", o: "喔", e: "鹅", i: "衣", u: "乌", "ü": "鱼", ai: "爱", ei: "诶", ao: "熬", ou: "欧", ie: "耶", "üe": "约", uo: "我", an: "安", ang: "昂", en: "恩", eng: "灯", in: "因", ing: "英", ong: "红"};
  const say = t => { t = String(t).replace(/\s*\([^)]*[가-힣][^)]*\)/g, "").replace(/[가-힣]+/g, "").replace(/…|\.\.\./g, "").replace(/\bA(?=[\u4e00-\u9fff])|(?<=[\u4e00-\u9fff])B\b/g, "").replace(/\s+/g, " ").trim();
    if (/^[a-zü ]+$/.test(t) && t.split(" ").every(x => PY[x])) return t.split(" ").map(x => PY[x]).join("，");
    return t || "…"; };
  const want = (file, voice, text) => {
    if (seen.has(file) || have.has(file)) return; seen.add(file);
    if (other[file]) plan.copy.push({file, from: other[file]}); else plan.tts.push({file, voice, text});
  };
  for (const x of T){
    const k = akey(x.t);
    if (x.m) want("m_" + k + ".mp3", "zh-CN-YunxiNeural", say(x.t)); else want(k + ".mp3", "zh-CN-XiaoxiaoNeural", say(x.t));
    if (x.ko) want("k_" + akey(x.ko) + ".mp3", "ko-KR-SunHiNeural", koSay(x.ko));
  }
  for (const c of plan.copy) fs.copyFileSync(c.from, path.join(AD, c.file));
  fs.writeFileSync(tmp + "/plan.json", JSON.stringify(plan));
  const by = v => plan.tts.filter(x => x.voice === v).length;
  console.log("Korean copied from other packs", plan.copy.length, "· TTS female", by("zh-CN-XiaoxiaoNeural"), "male", by("zh-CN-YunxiNeural"), "Korean", by("ko-KR-SunHiNeural"));
} else if (cmd === "index"){
  const ks = fs.readdirSync(AD).filter(f => f.endsWith(".mp3") && !f.startsWith("_")).map(f => f.slice(0, -4)).sort();
  /* keeps each clip's version; "index --bump <folder>" raises it for the clips whose file is in that folder (remade clips), so phones fetch the new copies */
  let old = {}; try { old = JSON.parse(fs.readFileSync(path.join(AD, "index.js"), "utf8").replace(/^window\.AUDIO_INDEX=/, "").replace(/;\s*$/, "")); } catch (e) {}
  const bumped = new Set(process.argv[3] === "--bump" && process.argv[4] ? fs.readdirSync(process.argv[4]).map(f => f.replace(/\.mp3$/, "")) : []);
  fs.writeFileSync(path.join(AD, "index.js"), "window.AUDIO_INDEX={" + ks.map(k => JSON.stringify(k) + ":" + ((old[k] || 1) + (bumped.has(k) ? 1 : 0))).join(",") + "};\n");
  const mb = fs.readdirSync(AD).filter(f => f.endsWith(".mp3")).reduce((a, f) => a + fs.statSync(path.join(AD, f)).size, 0) / 1048576;
  console.log("lang/zh/audio/index.js", ks.length, "clips,", mb.toFixed(1), "MB");
} else console.log("node tools/zh/voice.js plan | index");
