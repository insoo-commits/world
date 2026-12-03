/* Greek voice clips: lists what lang/el/audio/ still needs and where each clip comes from.
   node tools/el/voice.js plan    -> writes /tmp/el-voice/plan.json and prints counts
     female <akey>.mp3      : el-GR-AthinaNeural (words, examples, female speakers' dialog lines)
     male   m_<akey>.mp3    : el-GR-NestorasNeural (예문 2, male speakers' dialog lines)
     Korean k_<akey(ko)>.mp3: the same Korean clip from another pack (lang/<code>/audio/k_*.mp3, same key = same words) when there is one, else ko-KR-SunHiNeural
   node tools/el/voice.js index   -> writes lang/el/audio/index.js from the clips on disk (--bump <folder>: new version for the remade clips in that folder)
   Clips are mono 24 kHz 16 kbps (ffmpeg), like the other packs. Making the TTS clips: python3 tools/vi/tts.py /tmp/el-voice/plan.json lang/el/audio */
const fs = require("fs"), path = require("path"), {execFileSync} = require("child_process");
const root = path.join(__dirname, "../.."), AD = path.join(root, "lang/el/audio");
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const akey = t => fnv(String(t).replace(/\s+/g, " ").trim());                       /* = app.js akey (rep() does nothing for Greek) */
const koSay = t => String(t).replace(/[①-⑳]/g, "").replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/\s+/g, " ").trim() || String(t);
const cmd = process.argv[2];
if (cmd === "plan"){
  const tmp = "/tmp/el-voice"; fs.mkdirSync(tmp, {recursive: true}); fs.mkdirSync(AD, {recursive: true});
  if (!process.env.NOBUILD) execFileSync("node", [path.join(__dirname, "build.js"), "--texts", tmp + "/texts.jsonl"], {stdio: "ignore"});   /* NOBUILD=1: use the texts.jsonl already there */
  const T = fs.readFileSync(tmp + "/texts.jsonl", "utf8").trim().split("\n").map(l => JSON.parse(l));
  const have = new Set(fs.readdirSync(AD));
  const other = {}; for (const L of fs.readdirSync(path.join(root, "lang"))){ const d = path.join(root, "lang", L, "audio"); if (L === "el" || !fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.startsWith("k_") && !other[f]) other[f] = path.join(d, f); }
  const plan = {copy: [], tts: []}, seen = new Set();
  /* what the Greek voice says: Korean notes in brackets are left out (r (가운데) → r), "+ 원형" too */
  const say = t => String(t).replace(/\s*\([^)]*[가-힣][^)]*\)/g, "").replace(/\s*\+\s*원형/g, "").replace(/[가-힣]+/g, "").replace(/\s+/g, " ").trim() || String(t);
  const want = (file, voice, text) => {
    if (seen.has(file) || have.has(file)) return; seen.add(file);
    if (other[file]) plan.copy.push({file, from: other[file]}); else plan.tts.push({file, voice, text});
  };
  for (const x of T){
    const k = akey(x.t);
    if (x.m) want("m_" + k + ".mp3", "el-GR-NestorasNeural", say(x.t)); else want(k + ".mp3", "el-GR-AthinaNeural", say(x.t));
    if (x.ko) want("k_" + akey(x.ko) + ".mp3", "ko-KR-SunHiNeural", koSay(x.ko));
  }
  for (const c of plan.copy) fs.copyFileSync(c.from, path.join(AD, c.file));
  fs.writeFileSync(tmp + "/plan.json", JSON.stringify(plan));
  const by = v => plan.tts.filter(x => x.voice === v).length;
  console.log("Korean copied from other packs", plan.copy.length, "· TTS female", by("el-GR-AthinaNeural"), "male", by("el-GR-NestorasNeural"), "Korean", by("ko-KR-SunHiNeural"));
} else if (cmd === "index"){
  const ks = fs.readdirSync(AD).filter(f => f.endsWith(".mp3") && !f.startsWith("_")).map(f => f.slice(0, -4)).sort();
  /* keeps each clip's version; "index --bump <folder>" raises it for the clips whose file is in that folder (remade clips), so phones fetch the new copies */
  let old = {}; try { old = JSON.parse(fs.readFileSync(path.join(AD, "index.js"), "utf8").replace(/^window\.AUDIO_INDEX=/, "").replace(/;\s*$/, "")); } catch (e) {}
  const bumped = new Set(process.argv[3] === "--bump" && process.argv[4] ? fs.readdirSync(process.argv[4]).map(f => f.replace(/\.mp3$/, "")) : []);
  fs.writeFileSync(path.join(AD, "index.js"), "window.AUDIO_INDEX={" + ks.map(k => JSON.stringify(k) + ":" + ((old[k] || 1) + (bumped.has(k) ? 1 : 0))).join(",") + "};\n");
  const mb = fs.readdirSync(AD).filter(f => f.endsWith(".mp3")).reduce((a, f) => a + fs.statSync(path.join(AD, f)).size, 0) / 1048576;
  console.log("lang/el/audio/index.js", ks.length, "clips,", mb.toFixed(1), "MB");
} else console.log("node tools/el/voice.js plan | index");
