/* Japanese voice clips: lists what lang/ja/audio/ still needs and where each clip comes from.
   node tools/ja/voice.js plan    -> writes /tmp/ja-voice/plan.json and prints counts
     female <akey>.mp3      : ja-JP-NanamiNeural (words, examples, female speakers' dialog lines)
     male   m_<akey>.mp3    : ja-JP-KeitaNeural (예문 2, male speakers' dialog lines)
     Korean k_<akey(ko)>.mp3: the same Korean clip from another pack (lang/<code>/audio/k_*.mp3, same key = same words) when there is one, else ko-KR-SunHiNeural
   node tools/ja/voice.js index   -> writes lang/ja/audio/index.js from the clips on disk (--bump <folder>: new version for the remade clips in that folder)
   Clips are mono 24 kHz 16 kbps (ffmpeg), like the other packs. Making the TTS clips: python3 tools/vi/tts.py /tmp/ja-voice/plan.json lang/ja/audio
   The voice reads kanji by itself; words it may read another way than the app shows (明日 あす/あした, 辛い つらい/からい, 一一〇番) are given in kana (KANA below). */
const fs = require("fs"), path = require("path"), {execFileSync} = require("child_process");
const root = path.join(__dirname, "../.."), AD = path.join(root, "lang/ja/audio");
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const akey = t => fnv(String(t).replace(/\s+/g, " ").trim());                       /* = app.js akey (rep() does nothing for Japanese) */
const koSay = t => String(t).replace(/[①-⑳]/g, "").replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/\s+/g, " ").trim() || String(t);
const {toks, KAN} = require("./rd.js");
/* words given to the voice in kana; WHOLE: only when the text is this word alone */
const KANA = new Set("明日 辛い 辛く 開い 開き 開く 描い 方 空い 空いている 止み 釜山 浅草寺 清水寺 東大寺 報連相 鶏肉 十分 二十分 三十分 二十歳 何分 一一〇番 一一九番 三〇二号室 三十七度八分 一日 三階 何階 七時 四時 九時 四人 搭乗口 数 小人 宮島 他 下ろす 下ろし 入れますか 日焼け止め".split(" "));
const WHOLE = {"は": "わ", "へ": "え", "を": "お", "わ を ん": "わ、お、ん", "…時": "じ", "…分": "ふん", "…歳": "さい", "…泊": "はく", "…人": "にん", "…枚": "まい", "…本": "ほん、ぼん、ぽん", "…個": "こ", "…杯": "はい、ばい、ぱい", "ATM": "エーティーエム", "SIMカード": "シムカード"};
/* a kanji with nothing around it is often read the Chinese way (車 しゃ, 頭 とう, 店 てん; found 2026-12-23 by comparing the headword clips with kana clips): these go in kana when alone,
   a single kana in katakana (は alone would be read わ). The other lone kanji (雨, 飴 …) stay kanji: right already, and with their own pitch */
const LONE = new Set("何時 部屋 ご飯 抜き 下 上 外 右 歯 血 頭 指 音 氷 車 薬 畳 店 箱 月 何".split(" "));
const kata = k => k.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
function say(t){
  t = String(t).replace(/\s+/g, " ").trim(); if (WHOLE[t]) return WHOLE[t];
  if (LONE.has(t)){ const T0 = toks(t); if (T0){ const k = T0.map(([s, k]) => k || s).join("").replace(/['\s]/g, ""); return k.length === 1 ? kata(k) : k; } }
  if (/^\S{1,2}( \S{1,2}){2,}$/.test(t)) return t.split(" ").join("、");                  /* あ い う え お */
  const T = toks(t); let o = T ? T.map(([s, k]) => KANA.has(s) ? k.replace(/['\s]/g, "") : s).join("") : t;
  return o.replace(/[가-힣]+/g, "").replace(/「」/g, "").replace(/^…|…(?=、)/g, "").replace(/…$/, "").replace(/ATM/g, "エーティーエム").replace(/SIM/g, "シム").replace(/\s*[·\/]\s*/g, "、").trim() || t;
}
module.exports = {say, akey, koSay};
if (require.main === module){
const cmd = process.argv[2];
if (cmd === "plan"){
  const tmp = "/tmp/ja-voice"; fs.mkdirSync(tmp, {recursive: true}); fs.mkdirSync(AD, {recursive: true});
  if (!process.env.NOBUILD) execFileSync("node", [path.join(__dirname, "build.js"), "--texts", tmp + "/texts.jsonl"], {stdio: "ignore"});   /* NOBUILD=1: use the texts.jsonl already there */
  const T = fs.readFileSync(tmp + "/texts.jsonl", "utf8").trim().split("\n").map(l => JSON.parse(l));
  const have = new Set(fs.readdirSync(AD));
  const other = {}; for (const L of fs.readdirSync(path.join(root, "lang"))){ const d = path.join(root, "lang", L, "audio"); if (L === "ja" || !fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.startsWith("k_") && !other[f]) other[f] = path.join(d, f); }
  const plan = {copy: [], tts: []}, seen = new Set();
  const want = (file, voice, text) => {
    if (seen.has(file) || have.has(file)) return; seen.add(file);
    if (other[file]) plan.copy.push({file, from: other[file]}); else plan.tts.push({file, voice, text});
  };
  for (const x of T){
    const k = akey(x.t);
    if (x.m) want("m_" + k + ".mp3", "ja-JP-KeitaNeural", say(x.t)); else want(k + ".mp3", "ja-JP-NanamiNeural", say(x.t));
    if (x.ko) want("k_" + akey(x.ko) + ".mp3", "ko-KR-SunHiNeural", koSay(x.ko));
  }
  for (const c of plan.copy) fs.copyFileSync(c.from, path.join(AD, c.file));
  fs.writeFileSync(tmp + "/plan.json", JSON.stringify(plan));
  const by = v => plan.tts.filter(x => x.voice === v).length;
  console.log("Korean copied from other packs", plan.copy.length, "· TTS female", by("ja-JP-NanamiNeural"), "male", by("ja-JP-KeitaNeural"), "Korean", by("ko-KR-SunHiNeural"));
} else if (cmd === "index"){
  const ks = fs.readdirSync(AD).filter(f => f.endsWith(".mp3") && !f.startsWith("_")).map(f => f.slice(0, -4)).sort();
  /* keeps each clip's version; "index --bump <folder>" raises it for the clips whose file is in that folder (remade clips), so phones fetch the new copies */
  let old = {}; try { old = JSON.parse(fs.readFileSync(path.join(AD, "index.js"), "utf8").replace(/^window\.AUDIO_INDEX=/, "").replace(/;\s*$/, "")); } catch (e) {}
  const bumped = new Set(process.argv[3] === "--bump" && process.argv[4] ? fs.readdirSync(process.argv[4]).map(f => f.replace(/\.mp3$/, "")) : []);
  fs.writeFileSync(path.join(AD, "index.js"), "window.AUDIO_INDEX={" + ks.map(k => JSON.stringify(k) + ":" + ((old[k] || 1) + (bumped.has(k) ? 1 : 0))).join(",") + "};\n");
  const mb = fs.readdirSync(AD).filter(f => f.endsWith(".mp3")).reduce((a, f) => a + fs.statSync(path.join(AD, f)).size, 0) / 1048576;
  console.log("lang/ja/audio/index.js", ks.length, "clips,", mb.toFixed(1), "MB");
} else console.log("node tools/ja/voice.js plan | index");
}
