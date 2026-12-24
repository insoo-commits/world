/* Cloudflare Pages build (multi-language base app; from PhasaLAO v3.44 cf-build, 2026-11-25).
   Cloudflare settings:  Build command  node tools/cf-build.js   ·  Build output directory  cf   ·  branch main
   Copies the site into cf/ without the single mp3 clips, and instead joins the clips of each bundle into one pack per language:
   cf/lang/<code>/audio/p/<bundle>.bin (bundle numbers repeat between languages, so the packs live in each language's folder).
   Cloudflare Pages free plan: 20,000 files; RYU wants under 10-15k. Lao alone is about 1,000 files.
   Pack file = 4-byte little-endian header length N, N bytes of JSON [[clip, offset, length], ...], then the mp3 bytes.
   Each slice is the original mp3 file byte for byte, so the sound is unchanged. A clip used by several bundles is in each of
   their packs, so opening a bundle needs only that bundle's pack. Clips that no bundle text points to go to a few "x" packs.
   cf/lang/<code>/audio/index.js = lang/<code>/audio/index.js + window.AUDIO_PACKS = [[code, hash, "clip clip ..."], ...]
   (clips whose home is that pack). Without AUDIO_PACKS (GitHub Pages, local test) the app fetches the single mp3s.
   Run locally the same way (node tools/cf-build.js) to test; cf/ is in .gitignore. */
const fs = require("fs"), path = require("path"), crypto = require("crypto"), vm = require("vm");
const root = path.join(__dirname, ".."), out = path.join(root, "cf");
const skip = new Set([".git", ".github", "cf", "tools", "test", "node_modules", "functions"]);
fs.rmSync(out, {recursive: true, force: true});
let n = 0;
(function copy(rel){
  for (const e of fs.readdirSync(path.join(root, rel), {withFileTypes: true})){
    const r = path.join(rel, e.name);
    if (!rel && skip.has(e.name)) continue;
    if (/\.(md|py)$/.test(e.name)) continue;
    if (e.isDirectory()){ copy(r); continue; }
    if (/^lang\/[^/]+\/audio$/.test(rel) && (e.name === "index.js" || (e.name.endsWith(".mp3") && !e.name.startsWith("_")))) continue;   // packs + index below; _gap*.mp3 stay single
    fs.mkdirSync(path.join(out, rel), {recursive: true}); fs.copyFileSync(path.join(root, r), path.join(out, r)); n++;
  }
})("");

/* the clip names of each bundle: the app names a clip akey(text) ("k_" Korean meaning, "m_" male voice), see app.js */
const APP = fs.readFileSync(path.join(root, "app.js"), "utf8").split("\n");
const fnBlock = name => { const i = APP.findIndex(x => x.startsWith("function " + name + "(")); if (i < 0) throw new Error("app.js: no function " + name); let j = i + 1; while (j < APP.length && /^\s/.test(APP[j])) j++; return APP.slice(i, j).join("\n"); };
const strs = (o, acc) => { if (typeof o === "string") acc.push(o); else if (o && typeof o === "object") for (const v of Object.values(o)) strs(v, acc); return acc; };
let total = 0;
for (const code of fs.readdirSync(path.join(root, "lang")).sort()){
  const ld = path.join(root, "lang", code), audio = path.join(ld, "audio");
  if (!fs.existsSync(path.join(ld, "config.js")) || !fs.existsSync(path.join(audio, "index.js"))) continue;
  /* run the pack's scripts as the page does (they share top-level names), with no page around them */
  const ctx = vm.createContext({window: {}, document: undefined, Intl, console});
  const run = f => vm.runInContext(fs.readFileSync(path.join(ld, f), "utf8"), ctx, {filename: f});
  run("config.js"); vm.runInContext("var LANG=window.LANG", ctx);
  for (const f of ["data.js", "lang.js"]) if (fs.existsSync(path.join(ld, f))) run(f);
  vm.runInContext("let SEG=null;try{SEG=new Intl.Segmenter(LANG.seg,{granularity:'word'})}catch(e){}\n" + (/^function rep\(/m.test(fs.readFileSync(path.join(ld, "lang.js"), "utf8")) ? "" : "function rep(t){return t}\n") + fnBlock("akey"), ctx);
  const {DATA, akey} = vm.runInContext("({DATA, akey})", ctx);
  const AUDSRC = fs.readFileSync(path.join(audio, "index.js"), "utf8");
  const AUD = JSON.parse(AUDSRC.trim().replace(/^window\.AUDIO_INDEX=/, "").replace(/;$/, ""));
  const lessons = [], used = new Set();
  for (const id of DATA.P.flatMap(p => p.subs.flatMap(s => s.b))){
    const keys = new Set();
    for (const s of strs(DATA.B[id], [])) for (const t of [s, ...s.split(/\s*[·;\/|]\s*/)]){
      if (!t) continue; const k = akey(t);
      for (const kk of [k, "k_" + k, "m_" + k]) if (AUD[kk]) keys.add(kk);
    }
    if (keys.size){ lessons.push([id, [...keys]]); keys.forEach(k => used.add(k)); }
  }
  const rest = Object.keys(AUD).filter(k => !used.has(k)).sort();
  for (let i = 0; i < rest.length; i += 200) lessons.push(["x" + String(i / 200 + 1).padStart(2, "0"), rest.slice(i, i + 200)]);

  const od = path.join(out, "lang", code, "audio"), dir = path.join(od, "p"); fs.mkdirSync(dir, {recursive: true});
  const packs = [], home = new Set(); let bytes = 0;
  for (const [id, keys] of lessons){
    const parts = [], table = []; let off = 0;
    for (const k of keys){
      const f = path.join(audio, k + ".mp3"); if (!fs.existsSync(f)) continue;
      const b = fs.readFileSync(f); table.push([k, off, b.length]); parts.push(b); off += b.length;
    }
    if (!table.length) continue;
    const head = Buffer.from(JSON.stringify(table)), len = Buffer.alloc(4); len.writeUInt32LE(head.length);
    const buf = Buffer.concat([len, head, ...parts]);
    fs.writeFileSync(path.join(dir, id + ".bin"), buf); n++; bytes += buf.length;
    const mine = table.map(t => t[0]).filter(k => !home.has(k)); mine.forEach(k => home.add(k));   // home pack = first bundle that uses the clip
    packs.push([id, crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8), mine.join(" ")]);
  }
  fs.writeFileSync(path.join(od, "index.js"), AUDSRC.trim() + "\nwindow.AUDIO_PACKS=" + JSON.stringify(packs) + ";\n"); n++;
  total += bytes;
  console.log(code + ": " + packs.length + " packs, " + (bytes / 1e6).toFixed(1) + " MB · clips " + home.size + " of " + Object.keys(AUD).length + " (" + rest.length + " in x packs)");
  if (home.size < Object.keys(AUD).length) console.log(code + " missing mp3:", Object.keys(AUD).filter(k => !home.has(k)).slice(0, 20).join(" "));
}
/* RYU 2026-11-29: each language's pack files get a content version (index.html loads lang/<code>/data.js?v=<hash>), so an app
   update downloads only the files that really changed */
{ const SWH = {};
  for (const code of fs.readdirSync(path.join(out, "lang")).sort()) for (const f of ["config.js", "data.js", "lang.js", "audio/index.js", "ws.js"]){
    const p = path.join(out, "lang", code, f); if (fs.existsSync(p)) SWH[code + "/" + f] = crypto.createHash("sha1").update(fs.readFileSync(p)).digest("hex").slice(0, 10);
  }
  fs.appendFileSync(path.join(out, "langs.js"), "\nwindow.SWH=" + JSON.stringify(SWH) + ";\n"); }
/* packs carry their hash in the link (?h=), so they can be kept long; app files are checked every time */
/* v1.42.2 RYU 2026-12-03 ("v1.38.0 에서 안 올라간다"): the footer label stayed v1.38.0 for four releases. The version in sw.js SHELL
   is the release; the build writes it into cf/index.html (footer .ver, app.js VQ, langs.js / intro.css ?v=) so they never drift. */
{ const SV = (/speakworld-shell-v([\d.]+)/.exec(fs.readFileSync(path.join(out, "sw.js"), "utf8")) || [])[1];
  if (SV) { const ip = path.join(out, "index.html"); let h = fs.readFileSync(ip, "utf8");
    h = h.replace(/(<div class="ver">)\d{4}-\d{2}-\d{2}( v)/, "$1" + new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) + "$2") /* RYU 2026-12-14: footer date = build day (KST), was stuck at 12-08 */
         .replace(/(<div class="ver">[^<]*?)v[\d.]+( ·)/, "$1v" + SV + "$2").replace(/var VQ="\?v=[\d.]+"/, 'var VQ="?v=' + SV + '"')
         .replace(/(langs\.js|intro\.css|app\.css)\?v=[\d.]+/g, "$1?v=" + SV);
    fs.writeFileSync(ip, h); console.log("version labels = v" + SV); } }
/* 교재 PDF (RYU 2026-12-24): the books live in the branch "textbooks" (made by .github/workflows/textbook-pdf.yml, see tools/book/book.js);
   they go to cf/book/<lang>/<sub>.pdf next to the index book/<lang>.json that main carries. A book whose index line is missing is not copied.
   If the branch cannot be fetched the build still succeeds: the app shows the PDF button only for books it can find in the index, and a missing file answers 404. */
try {
  const tmp = path.join(require("os").tmpdir(), "sw-textbooks"); fs.rmSync(tmp, {recursive: true, force: true}); fs.mkdirSync(tmp, {recursive: true});
  const git = a => require("child_process").execFileSync("git", a, {cwd: tmp, stdio: ["ignore", "pipe", "pipe"]});
  git(["init", "-q"]); git(["fetch", "-q", "--depth", "1", process.env.SW_BOOK_REPO || "https://github.com/insoo-commits/world.git", "textbooks"]); git(["checkout", "-q", "FETCH_HEAD"]);
  let nb = 0, mb = 0;
  for (const f of fs.existsSync(path.join(root, "book")) ? fs.readdirSync(path.join(root, "book")).filter(x => x.endsWith(".json")) : []){
    const code = f.slice(0, -5), subs = JSON.parse(fs.readFileSync(path.join(root, "book", f), "utf8")).subs || {};
    for (const k of Object.keys(subs)){ const src = path.join(tmp, code, k + ".pdf"); if (!fs.existsSync(src)) continue;
      fs.mkdirSync(path.join(out, "book", code), {recursive: true}); fs.copyFileSync(src, path.join(out, "book", code, k + ".pdf")); nb++; n++; mb += fs.statSync(src).size; } }
  console.log("book: " + nb + " PDFs, " + (mb / 1e6).toFixed(1) + " MB");
} catch (e) { console.log("book: no PDFs (" + String(e.message || e).split("\n")[0] + ")"); }
fs.writeFileSync(path.join(out, "_headers"), "/lang/*/audio/p/*\n  Cache-Control: public, max-age=31536000, immutable\n/sw.js\n  Cache-Control: no-cache\n/book/*.json\n  Cache-Control: no-cache\n"); n++;
console.log("cf/: " + n + " files, packs " + (total / 1e6).toFixed(1) + " MB");
if (n > 15000) throw new Error("over 15,000 files (RYU's limit; Cloudflare free plan allows 20,000)");
