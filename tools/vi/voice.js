/* Vietnamese voice clips: lists what lang/vi/audio/ still needs and where each clip comes from.
   node tools/vi/voice.js plan <jeycampus clone>   -> writes /tmp/vi-voice/plan.json and prints counts
     female <akey>.mp3      : the JeyCampus Vietnamese clip of the same sentence when there is one (key "vi"+FNV("vi|"+cleanLo)), else vi-VN-HoaiMyNeural
     male   m_<akey>.mp3    : vi-VN-NamMinhNeural (예문 2, dialog lines of male speakers)
     Korean k_<akey(ko)>.mp3: the JeyCampus Korean clip of the same words (key "ko"+FNV("ko|"+cleanKo)), else ko-KR-SunHiNeural
   node tools/vi/voice.js index                   -> writes lang/vi/audio/index.js from the clips on disk
   Clips are mono 24 kHz 16 kbps (ffmpeg), like the other packs. Making the TTS clips: tools/vi/tts.py with the plan. */
const fs = require("fs"), path = require("path"), {execFileSync} = require("child_process");
const root = path.join(__dirname, "../.."), AD = path.join(root, "lang/vi/audio");
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const akey = t => fnv(String(t).replace(/\s+/g, " ").trim());                       /* = app.js akey (rep() does nothing for Vietnamese) */
const koSay = t => String(t).replace(/[①-⑳]/g, "").replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/\s+/g, " ").trim() || String(t);
/* JeyCampus src/clip.js */
const cleanKo = t => String(t).replace(/[①-⑳]/g, "").replace(/\([^)]*\)/g, " ").replace(/[\/·↔→~]/g, ", ").replace(/[຀-໿]+/g, " ").replace(/\s+/g, " ").replace(/^[, ]+|[, ]+$/g, "").trim();
const cleanLo = t => String(t).replace(/[가-힣ㄱ-ㅣ]+/g, " ").replace(/\([^)]*\)/g, " ").replace(/["“”]/g, "").replace(/\s+/g, " ").replace(/^[,; ]+|[,; ]+$/g, "").trim();
const clipKey = (lang, text) => lang + fnv(lang + "|" + text);

const cmd = process.argv[2];
if (cmd === "plan"){
  const jc = process.argv[3];
  const tmp = "/tmp/vi-voice"; fs.mkdirSync(tmp, {recursive: true});
  execFileSync("node", [path.join(__dirname, "build.js"), "--texts", tmp + "/texts.jsonl"], {stdio: "ignore"});
  const T = fs.readFileSync(tmp + "/texts.jsonl", "utf8").trim().split("\n").map(l => JSON.parse(l));
  const have = new Set(fs.existsSync(AD) ? fs.readdirSync(AD) : []);
  const jcHas = new Set(jc ? execFileSync("git", ["-C", jc, "ls-tree", "-r", "--name-only", "HEAD", "audio/"], {maxBuffer: 1 << 28}).toString().split("\n").map(x => x.replace(/^audio\//, "")) : []);
  const plan = {copy: [], tts: []}, seen = new Set();
  const want = (file, voice, text, jcFile) => {
    if (seen.has(file) || have.has(file)) return; seen.add(file);
    if (jcFile && jcHas.has(jcFile)) plan.copy.push({file, from: "audio/" + jcFile}); else plan.tts.push({file, voice, text});
  };
  for (const x of T){
    const k = akey(x.t);
    if (x.m) want("m_" + k + ".mp3", "vi-VN-NamMinhNeural", x.t, null);
    else want(k + ".mp3", "vi-VN-HoaiMyNeural", x.t, clipKey("vi", cleanLo(x.t)) + ".mp3");
    if (x.ko) want("k_" + akey(x.ko) + ".mp3", "ko-KR-SunHiNeural", koSay(x.ko), clipKey("ko", cleanKo(x.ko)) + ".mp3");
  }
  fs.writeFileSync(tmp + "/plan.json", JSON.stringify(plan));
  const by = v => plan.tts.filter(x => x.voice === v).length;
  console.log("copy from JeyCampus", plan.copy.length, "· TTS female", by("vi-VN-HoaiMyNeural"), "male", by("vi-VN-NamMinhNeural"), "Korean", by("ko-KR-SunHiNeural"));
} else if (cmd === "index"){
  const ks = fs.readdirSync(AD).filter(f => f.endsWith(".mp3") && !f.startsWith("_")).map(f => f.slice(0, -4)).sort();
  fs.writeFileSync(path.join(AD, "index.js"), "window.AUDIO_INDEX={" + ks.map(k => JSON.stringify(k) + ":1").join(",") + "};\n");
  const mb = fs.readdirSync(AD).filter(f => f.endsWith(".mp3")).reduce((a, f) => a + fs.statSync(path.join(AD, f)).size, 0) / 1048576;
  console.log("lang/vi/audio/index.js", ks.length, "clips,", mb.toFixed(1), "MB");
} else console.log("node tools/vi/voice.js plan <jeycampus clone> | index");
