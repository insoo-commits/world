/* v1.27.0 (RYU 2026-12-02, same as JeyCampus v1.60.0): iPhone / iPad home-screen start pictures (apple-touch-startup-image).
   The language-change wait screen (.sww in index.html) without its bar and tip, in SpeakWorld's own colour (iOS picks the picture
   before any page runs, so it cannot know the language), light or dark by the device's setting. One picture per screen size and
   orientation. Run: node tools/splash.js  →  img/splash/*.jpg and img/splash/links.html (paste into index.html <head>).
   index.html (#swlaunch script after #boot) shows the same screen for 1.2 s more, so a fast start is not a blink. */
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), out = path.join(root, "img", "splash");
const PHONES = [[440,956,3],[402,874,3],[430,932,3],[393,852,3],[428,926,3],[390,844,3],[375,812,3],[414,896,3],[414,896,2],[414,736,3],[375,667,2],[320,568,2]];
const PADS = [[1032,1376,2],[1024,1366,2],[834,1210,2],[834,1194,2],[820,1180,2],[834,1112,2],[810,1080,2],[768,1024,2],[744,1133,2]];
const html = fs.readFileSync(path.join(root, "index.html"), "utf8"), a = html.indexOf(".sww{"), b = html.indexOf("#boot.sww.out");
if (a < 0 || b < 0) throw new Error(".sww CSS not found in index.html");
const css = html.slice(a, b), ele = "data:image/webp;base64," + fs.readFileSync(path.join(root, "img", "ele", "main.webp")).toString("base64");
const M = fs.readFileSync(path.join(root, "index.html"), "utf8").match(/<!--swlaunch-->([\s\S]*?)<!--\/swlaunch-->/);   // the markup the page uses, kept in one place
if (!M) throw new Error("swlaunch markup not found in index.html");
const inner = /innerHTML='([^']*)'/.exec(M[1])[1].replace("img/ele/main.webp", ele), C = /--wc:(#[0-9a-fA-F]{6})/.exec(M[1])[1], D = /--wd:(#[0-9a-fA-F]{6})/.exec(M[1])[1];
const page = dk => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@500;700&display=block">
<style>html,body{margin:0}${css}.sww *{animation:none!important}</style></head><body><div class="sww${dk ? " dk" : ""}" style="--wc:${C};--wd:${D}">${inner}</div></body></html>`;
(async () => {
  fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
  const br = await chromium.launch(), links = [];
  const list = [...PHONES.map(x => [...x, "portrait"]), ...PADS.map(x => [...x, "portrait"]), ...PADS.map(([w, h, r]) => [h, w, r, "landscape"])];
  for (const [w, h, r, o] of list) for (const dk of [0, 1]){
    const c = await br.newContext({viewport: {width: w, height: h}, deviceScaleFactor: r}), p = await c.newPage();
    await p.setContent(page(dk), {waitUntil: "networkidle"}); await p.evaluate(() => document.fonts.ready);
    const f = `${w * r}x${h * r}${dk ? "-d" : ""}.jpg`; await p.screenshot({path: path.join(out, f), type: "jpeg", quality: 82}); await c.close();
    const dw = o === "portrait" ? w : h, dh = o === "portrait" ? h : w;
    links.push(`<link rel="apple-touch-startup-image" media="(device-width:${dw}px) and (device-height:${dh}px) and (-webkit-device-pixel-ratio:${r}) and (orientation:${o}) and (prefers-color-scheme:${dk ? "dark" : "light"})" href="img/splash/${f}">`);
  }
  await br.close();
  fs.writeFileSync(path.join(out, "links.html"), links.join("") + "\n");
  console.log(links.length + " pictures");
})();
