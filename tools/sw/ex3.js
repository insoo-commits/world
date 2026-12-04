/* Third example sentence (실생활) for Swahili words that have only two (읽기·문장규칙 tabs; RYU 2026-12-04), same as tools/sw/ex3.js.
   node tools/sw/ex3.js [plan.json]
   tools/sw/ex3.txt = one line per word: bundle|word index|Swahili|Hangul reading (swahili-app swrd.py rules)|Korean meaning.
   Adds the line as w[4][2] (only where the word still has 2 examples, so running it again changes nothing),
   writes lang/sw/data.js, and with plan.json lists the missing clips for tools/vi/tts.py:
   <key>.mp3 = Rehema (예문 3 is a female line; 예문 2 stays male), k_<key>.mp3 = SunHi Korean meaning.
   After tts.py: node tools/sw/ex3.js again re-writes lang/sw/audio/index.js from the mp3 files on disk. */
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", ".."), dp = path.join(root, "lang/sw/data.js"), ap = path.join(root, "lang/sw/audio");
const src = fs.readFileSync(dp, "utf8"), ctx = {window: {}};
vm.createContext(ctx); vm.runInContext(src + ";this.DATA=DATA;this.NDICT=NDICT;", ctx);
vm.runInContext(fs.readFileSync(path.join(root, "lang/sw/lang.js"), "utf8"), ctx);
const D = ctx.DATA, rep = t => vm.runInContext("rep(" + JSON.stringify(t) + ")", ctx);
const akey = t => {t = rep(String(t)).replace(/\s+/g, " ").trim(); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++){h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0} return h.toString(36)};
const SAYFIX = {};
const say = t => {let s = rep(String(t)).replace(/[…—]/g, " ").replace(/\s+/g, " ").trim(); for (const k in SAYFIX) s = s.split(k).join(SAYFIX[k]); return s};
const koSay = t => String(t).replace(/\s*\([^)]*\)/g, "").replace(/[;·]/g, ",").replace(/\s+/g, " ").trim() || String(t);
let added = 0; const tts = [];
for (const l of fs.readFileSync(path.join(__dirname, "ex3.txt"), "utf8").split("\n").filter(Boolean)){
  const [b, i, sw, rd, ko] = l.split("|"), w = D.B[b] && D.B[b].w[+i];
  if (!w) throw new Error("no word " + b + " " + i);
  if (w[4].length === 2){w[4].push([sw, rd, ko]); added++}
  tts.push({file: akey(sw) + ".mp3", voice: "sw-TZ-RehemaNeural", text: say(sw)}, {file: "k_" + akey(ko) + ".mp3", voice: "ko-KR-SunHiNeural", text: koSay(ko)});
}
if (added){
  const lines = src.split("\n"), n = lines.findIndex(x => x.startsWith("const DATA="));
  lines[n] = "const DATA=JSON.parse(" + JSON.stringify(JSON.stringify(D)) + ");";
  fs.writeFileSync(dp, lines.join("\n"));
}
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({tts: tts.filter(j => !fs.existsSync(path.join(ap, j.file)))}));
const idx = fs.readFileSync(path.join(ap, "index.js"), "utf8"), m = /^window\.AUDIO_INDEX=(\{.*?\});/.exec(idx), A = JSON.parse(m[1]);
for (const f of fs.readdirSync(ap)) if (f.endsWith(".mp3") && !f.startsWith("_")){const k = f.slice(0, -4); if (!A[k]) A[k] = 1}
const S = {}; for (const k of Object.keys(A).sort()) S[k] = A[k];
fs.writeFileSync(path.join(ap, "index.js"), idx.replace(m[0], "window.AUDIO_INDEX=" + JSON.stringify(S) + ";"));
console.log("added", added, "examples; clips listed", tts.length, "; index", Object.keys(S).length);
