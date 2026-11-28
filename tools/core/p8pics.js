/* Country-tab photos (P8 pages) for packs built from hand-written src/p8.html (bn, vi).
   src/pics.txt, one line per page:  code | img/xx/file.jpg | 캡션 ([[현지어]] allowed) | 사진: 작가 · 라이선스
   The photo goes in the left column of a "top2" row next to the page's first facts table (like th/rw pages);
   a page without a facts table gets the photo on its own at the top.
   Photos come from Wikimedia Commons (free licences), resized to 800px wide, see tools/core/getpic.py. */
const fs = require("fs");
function readPics(file){
  const P = {};
  if (!fs.existsSync(file)) return P;
  for (const l of fs.readFileSync(file, "utf8").split("\n")){
    if (!l.trim() || l.startsWith("#")) continue;
    const [code, src, cap, credit] = l.split(" | ").map(x => x.trim());
    if (credit.startsWith("@")) continue; /* photo not downloaded yet */
    P[code] = {src, cap, credit};
  }
  return P;
}
/* h = the page source before its [[ ]] / {{ }} templates are filled in, so a caption may use [[현지어]] */
function addPic(h, p, root){
  if (!p) return h;
  const path = require("path");
  let w = 800, hh = 600;
  try { const b = fs.readFileSync(path.join(root, p.src)); for (let i = 2; i < b.length;){ const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xC0 && m <= 0xC2){ hh = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; } i += 2 + len; } } catch (e){ throw new Error("photo missing: " + p.src); }
  const fig = '<figure class="ph"><img src="' + p.src + '" width="' + w + '" height="' + hh + '" loading="lazy" alt=""><figcaption>' + p.cap +
    "<small>" + p.credit + " · Wikimedia Commons</small></figcaption></figure>";
  const i = h.indexOf('<table class="facts">');
  if (i >= 0 && i < 600){
    const j = h.indexOf("</table>", i) + 8;
    return h.slice(0, i) + '<div class="top2"><div>' + fig + "</div><div>" + h.slice(i, j) + "</div></div>" + h.slice(j);
  }
  return fig + h;
}
module.exports = {readPics, addPic};
