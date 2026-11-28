// node tools/compare-phasalao.js <PhasaLAO url> <this app url>   (STATS=<PhasaLAO stats URL> to show the 2 stats help pages on both)
// Render every bundle in every mode on the original PhasaLAO (A) and the split app (B); compare the HTML.
const { chromium } = require("playwright");
const A = process.argv[2] || "http://127.0.0.1:8801/", Bu = process.argv[3] || "http://127.0.0.1:8802/";
const init = () => {
  try { sessionStorage.setItem("jc-intro", "closed"); sessionStorage.setItem("pl-intro", "closed"); localStorage.setItem("speakworld-lang", "lo"); } catch (e) {}
  let s = 1; window.__seed = () => { s = 12345; }; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
};
/* known, intended differences (v0.2 SpeakWorld name, language button, help rows) are made equal before comparing */
const norm = h => h.replace(/lang\/lo\/audio\//g, "audio/").replace(/v4\.52|v0\.[0-9]+/g, "VER").replace(/\?v=[0-9.]+/g, "?v=X")
  .replace(/<button type="button" class="logo" id="langbtn"[\s\S]*?<\/button>/, '<span class="logo">PhasaLAO</span>')
  .replace(/<tr><th>언어 바꾸기<\/th>[\s\S]*?<\/tr>/, "").replace(/<tr><th>(이름|주소)<\/th>[\s\S]*?<\/tr>/g, "")
  .replace(/SpeakWorld/g, "PhasaLAO").replace(/ alt="(PhasaLAO )?사용 안내 포스터"/g, "");
async function grab(url, width) {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width, height: 900 } });
  await ctx.addInitScript(init);
  /* PhasaLAO shows two more help pages (사용 통계, 의견) only when a stats URL is set; give B the same URL to compare (localhost never sends) */
  if (process.env.STATS) await ctx.addInitScript(u => { let L; Object.defineProperty(window, "LANG", { configurable: true, get: () => L, set: v => { L = v; if (v && !v.stats) v.stats = u; } }); }, process.env.STATS);
  const pg = await ctx.newPage();
  const errs = []; pg.on("pageerror", e => errs.push(String(e))); pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await pg.goto(url); await pg.waitForFunction(() => !document.getElementById("boot") && typeof goto === "function", null, { timeout: 60000 });
  await pg.waitForTimeout(1500);
  const first = norm(await pg.evaluate(() => document.getElementById("app").innerHTML));
  const res = await pg.evaluate(() => {
    const out = {}; const ids = PARTS.flatMap(p => p.subs.flatMap(s => s.b));
    for (const id of ids) for (const m of ["dlg", "cards", "quiz"]) {
      window.__seed(); goto(id); S.mode = m; S.quiz = null; window.__seed(); render();
      out[id + "|" + m] = document.getElementById("app").innerHTML;
    }
    const ls = Object.keys(localStorage).sort();
    return { out, ls, n: ids.length };
  });
  await br.close();
  for (const k in res.out) res.out[k] = norm(res.out[k]);
  return { first, errs, ...res };
}
(async () => {
  for (const w of [390, 1280]) {
    const [a, b] = await Promise.all([grab(A, w), grab(Bu, w)]);
    const keys = Object.keys(a.out); let diff = 0, shown = 0;
    for (const k of keys) if (a.out[k] !== b.out[k]) { diff++; if (shown++ < 3) {
      const x = a.out[k], y = b.out[k] || ""; let i = 0; while (x[i] === y[i]) i++;
      console.log("DIFF", k, "\n A:", x.slice(Math.max(0, i - 80), i + 120), "\n B:", y.slice(Math.max(0, i - 80), i + 120)); } }
    console.log(`width ${w}: bundles ${a.n}/${b.n}, renders ${keys.length}, differ ${diff}, first screen ${a.first === b.first ? "same" : "DIFFERENT"}`);
    console.log(" storage A:", a.ls.join(" ")); console.log(" storage B:", b.ls.join(" "));
    console.log(" errors A:", a.errs.slice(0, 5)); console.log(" errors B:", b.errs.slice(0, 5));
  }
})();
