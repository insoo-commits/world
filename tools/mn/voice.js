/* Mongolian voice clips: lists what lang/mn/audio/ still needs and where each clip comes from.
   node tools/mn/voice.js plan    -> writes /tmp/mn-voice/plan.json and prints counts
     female <akey>.mp3      : mn-MN-YesuiNeural (words, examples, female speakers' dialog lines)
     male   m_<akey>.mp3    : mn-MN-BataaNeural (예문 2, male speakers' dialog lines)
     voices at their own pitch, same as JeyCampus Mongolian (RYU 2026-12-04; the +45Hz/+30Hz raise of 2026-12-03 sounded different from Jey)
     Korean k_<akey(ko)>.mp3: the same Korean clip from another pack (lang/<code>/audio/k_*.mp3, same key = same words) when there is one, else ko-KR-SunHiNeural
   node tools/mn/voice.js index   -> writes lang/mn/audio/index.js from the clips on disk (--bump: new version for every Mongolian clip)
   Clips are mono 24 kHz 16 kbps (ffmpeg), like the other packs. Making the TTS clips: python3 tools/vi/tts.py /tmp/mn-voice/plan.json lang/mn/audio */
const fs = require("fs"), path = require("path"), {execFileSync} = require("child_process");
const root = path.join(__dirname, "../.."), AD = path.join(root, "lang/mn/audio");
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const akey = t => fnv(String(t).replace(/\s+/g, " ").trim());                       /* = app.js akey (rep() does nothing for Mongolian) */
const koSay = t => String(t).replace(/[①-⑳]/g, "").replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/\s+/g, " ").trim() || String(t);
const cmd = process.argv[2];
if (cmd === "plan"){
  const tmp = "/tmp/mn-voice"; fs.mkdirSync(tmp, {recursive: true}); fs.mkdirSync(AD, {recursive: true});
  execFileSync("node", [path.join(__dirname, "build.js"), "--texts", tmp + "/texts.jsonl"], {stdio: "ignore"});
  const T = fs.readFileSync(tmp + "/texts.jsonl", "utf8").trim().split("\n").map(l => JSON.parse(l));
  const have = new Set(fs.readdirSync(AD));
  const other = {}; for (const L of fs.readdirSync(path.join(root, "lang"))){ const d = path.join(root, "lang", L, "audio"); if (L === "mn" || !fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.startsWith("k_") && !other[f]) other[f] = path.join(d, f); }
  const plan = {copy: [], tts: []}, seen = new Set();
  const want = (file, voice, text, pitch) => {
    if (seen.has(file) || have.has(file)) return; seen.add(file);
    if (other[file]) plan.copy.push({file, from: other[file]}); else plan.tts.push(pitch ? {file, voice, text, pitch} : {file, voice, text});
  };
  for (const x of T){
    const k = akey(x.t);
    if (x.m) want("m_" + k + ".mp3", "mn-MN-BataaNeural", x.t); else want(k + ".mp3", "mn-MN-YesuiNeural", x.t);
    if (x.ko) want("k_" + akey(x.ko) + ".mp3", "ko-KR-SunHiNeural", koSay(x.ko));
  }
  for (const c of plan.copy) fs.copyFileSync(c.from, path.join(AD, c.file));
  fs.writeFileSync(tmp + "/plan.json", JSON.stringify(plan));
  const by = v => plan.tts.filter(x => x.voice === v).length;
  console.log("Korean copied from other packs", plan.copy.length, "· TTS female", by("mn-MN-YesuiNeural"), "male", by("mn-MN-BataaNeural"), "Korean", by("ko-KR-SunHiNeural"));
} else if (cmd === "index"){
  const ks = fs.readdirSync(AD).filter(f => f.endsWith(".mp3") && !f.startsWith("_")).map(f => f.slice(0, -4)).sort();
  /* keeps each clip's version; "index --bump" raises it for every Mongolian clip (not k_) after a voice change, so phones fetch the new copies */
  let old = {}; try { old = JSON.parse(fs.readFileSync(path.join(AD, "index.js"), "utf8").replace(/^window\.AUDIO_INDEX=/, "").replace(/;\s*$/, "")); } catch (e) {}
  const bump = process.argv[3] === "--bump", ver = k => (old[k] || 1) + (bump && !k.startsWith("k_") ? 1 : 0);
  fs.writeFileSync(path.join(AD, "index.js"), "window.AUDIO_INDEX={" + ks.map(k => JSON.stringify(k) + ":" + ver(k)).join(",") + "};\n");
  const mb = fs.readdirSync(AD).filter(f => f.endsWith(".mp3")).reduce((a, f) => a + fs.statSync(path.join(AD, f)).size, 0) / 1048576;
  console.log("lang/mn/audio/index.js", ks.length, "clips,", mb.toFixed(1), "MB");
} else console.log("node tools/mn/voice.js plan | index");
