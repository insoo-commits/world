// 두 기록 폴더(tools/check/snap.js)를 비교: 계산된 스타일, 위치·크기, 화면 사진을 한 점까지 비교.
// 사용: node tools/check/diff.js <정리 전 폴더> <정리 후 폴더> [--out <보고서 폴더>] [--max 30]
// 차이가 하나도 없으면 "차이 0" 과 함께 0으로 끝나고, 있으면 1로 끝남 (배포하지 않는다는 뜻).
// 보고서: <보고서 폴더>/report.md (화면마다 무엇이 달라졌는지) + 사진이 다른 화면은 <이름>.diff.png (다른 점 빨강).
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const [A, B] = process.argv.slice(2).filter((x, i, a) => !x.startsWith("--") && !(a[i - 1] || "").startsWith("--"));
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : process.argv[i + 1]; };
if (!A || !B){ console.error("사용: node tools/check/diff.js <전 폴더> <후 폴더>"); process.exit(2); }
const OUT = arg("out", path.join(B, "diff")), MAX = +arg("max", 30);
/* 화면 사진: 색이 TOL(0~255)보다 더 달라야 다른 점으로 셈. 스타일·위치가 모두 같고 다른 점이 NOISE개 이하면
   그림 그리는 장치의 잡음(둥근 모서리·흐림 효과 가장자리의 몇 점)으로 보고 따로 적기만 함. 엄격하게: --tol 0 --noise 0 */
const TOL = +arg("tol", 8), NOISE = +arg("noise", 150), noiseList = [];
fs.mkdirSync(OUT, {recursive: true});
const load = f => JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));
const styleOf = (s, i) => { if (i < 0) return null; const o = {}; s.table[i].split(",").forEach((v, k) => { o[s.props[k]] = s.vals[+v]; }); return o; };
const ids = d => fs.readdirSync(d).filter(f => f.endsWith(".json.gz")).map(f => f.slice(0, -8));
const ia = ids(A), ib = ids(B), all = [...new Set([...ia, ...ib])].sort();
const lines = [], sum = {states: 0, same: 0, styleDiff: 0, rectDiff: 0, elDiff: 0, pixDiff: 0, errDiff: 0, noise: 0};
const propCount = new Map();
const pngPairs = [];
for (const id of all){
  sum.states++;
  if (!ia.includes(id) || !ib.includes(id)){ lines.push(`## ${id}\n- 한쪽에만 있는 화면 (${ia.includes(id) ? "후" : "전"}에 없음)\n`); sum.elDiff++; continue; }
  const a = load(path.join(A, id + ".json.gz")), b = load(path.join(B, id + ".json.gz"));
  const ma = new Map(a.els.map(e => [e[0], e])), mb = new Map(b.els.map(e => [e[0], e]));
  const out = []; let nS = 0, nR = 0, nE = 0;
  for (const [k] of ma) if (!mb.has(k)){ nE++; if (nE <= MAX) out.push(`- 없어진 요소: \`${k}\``); }
  for (const [k] of mb) if (!ma.has(k)){ nE++; if (nE <= MAX) out.push(`- 새 요소: \`${k}\``); }
  for (const [k, ea] of ma){ const eb = mb.get(k); if (!eb) continue;
    for (const [slot, nm] of [[1, ""], [3, "::before"], [4, "::after"]]){
      if (ea[slot] < 0 && eb[slot] < 0) continue;
      const A1 = styleOf(a, ea[slot]) || {}, B1 = styleOf(b, eb[slot]) || {};
      const ps = (ea[slot] < 0) !== (eb[slot] < 0) ? ["content"] : [...new Set([...Object.keys(A1), ...Object.keys(B1)])].filter(p => A1[p] !== B1[p]);
      if (!ps.length) continue; nS++;
      ps.forEach(p => propCount.set(p, (propCount.get(p) || 0) + 1));
      if (nS <= MAX) out.push(`- 스타일 \`${k}${nm}\`: ` + ps.slice(0, 6).map(p => `${p} \`${A1[p] ?? "(없음)"}\` → \`${B1[p] ?? "(없음)"}\``).join(", ") + (ps.length > 6 ? ` 외 ${ps.length - 6}개` : ""));
    }
    if (ea[2].join() !== eb[2].join()){ nR++; if (nR <= MAX) out.push(`- 위치·크기 \`${k}\`: [${ea[2]}] → [${eb[2]}]`); }
  }
  const errA = (a.errors || []).join("|"), errB = (b.errors || []).join("|");
  if (errA !== errB){ sum.errDiff++; out.push(`- 오류가 달라짐: 전 ${JSON.stringify(a.errors)} / 후 ${JSON.stringify(b.errors)}`); }
  if (a.size.join() !== b.size.join()) out.push(`- 페이지 크기 [${a.size}] → [${b.size}]`);
  if (a.cls !== b.cls) out.push(`- html 클래스 \`${a.cls}\` → \`${b.cls}\``);
  if (nS) sum.styleDiff++; if (nR) sum.rectDiff++; if (nE) sum.elDiff++;
  const pa = path.join(A, id + ".png"), pb = path.join(B, id + ".png");
  if (fs.existsSync(pa) && fs.existsSync(pb)) pngPairs.push([id, pa, pb, out]);
  if (out.length || nS || nR || nE) lines.push(`## ${id}\n- 스타일 다름 ${nS}, 위치·크기 다름 ${nR}, 요소 수 다름 ${nE}\n` + out.join("\n") + "\n");
  else sum.same++;
}
(async () => {
  /* 사진: 바이트가 같으면 같음, 다르면 브라우저에서 한 점씩 비교하고 다른 점을 빨갛게 표시한 그림을 남김 */
  const need = pngPairs.filter(([id, pa, pb]) => !fs.readFileSync(pa).equals(fs.readFileSync(pb)));
  if (need.length){
    const {chromium} = require("playwright"); const br = await chromium.launch(); const pg = await br.newPage();
    for (const [id, pa, pb] of need){
      const r = await pg.evaluate(async ([TOL, NOISE, da, db]) => {
        const im = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
        const [x, y] = await Promise.all([im(da), im(db)]); const w = Math.max(x.width, y.width), h = Math.max(x.height, y.height);
        const c = n => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.drawImage(n, 0, 0); return [cv, g, g.getImageData(0, 0, w, h)]; };
        const [, , A1] = c(x), [cv, g, B1] = c(y); let n = 0; const o = g.createImageData(w, h);
        for (let i = 0; i < A1.data.length; i += 4){ const d = Math.max(Math.abs(A1.data[i] - B1.data[i]), Math.abs(A1.data[i + 1] - B1.data[i + 1]), Math.abs(A1.data[i + 2] - B1.data[i + 2])) > TOL;
          if (d){ n++; o.data[i] = 255; o.data[i + 1] = 0; o.data[i + 2] = 0; o.data[i + 3] = 255; } else { const v = (B1.data[i] + B1.data[i + 1] + B1.data[i + 2]) / 3; o.data[i] = o.data[i + 1] = o.data[i + 2] = 200 + v / 5; o.data[i + 3] = 255; } }
        if (!n) return {n: 0}; if (n <= NOISE) return {n, noise: 1}; g.putImageData(o, 0, 0); return {n, w, h, url: cv.toDataURL("image/png")};
      }, [TOL, NOISE, "data:image/png;base64," + fs.readFileSync(pa).toString("base64"), "data:image/png;base64," + fs.readFileSync(pb).toString("base64")]);
      if (r.noise){ sum.noise++; noiseList.push(`${id} ${r.n}점`); continue; }
      if (r.n){ sum.pixDiff++; fs.writeFileSync(path.join(OUT, id + ".diff.png"), Buffer.from(r.url.split(",")[1], "base64"));
        const at = lines.findIndex(l => l.startsWith("## " + id + "\n")); const msg = `- 화면 사진: ${r.n}점 다름 → ${id}.diff.png`;
        if (at >= 0) lines[at] += msg + "\n"; else { lines.push(`## ${id}\n${msg}\n`); sum.same--; } }
    }
    await br.close();
  }
  const top = [...propCount].sort((x, y) => y[1] - x[1]).slice(0, 15).map(([p, n]) => `${p} ${n}`).join(", ");
  const head = `# 비교 결과\n\n전: ${A}  ·  후: ${B}\n\n화면 ${sum.states}개 중 똑같음 ${sum.same}개. 스타일 다름 ${sum.styleDiff}, 위치·크기 다름 ${sum.rectDiff}, 요소 다름 ${sum.elDiff}, 사진 다름 ${sum.pixDiff}, 오류 달라짐 ${sum.errDiff}.\n` + (top ? `\n가장 많이 달라진 속성: ${top}\n` : "") + (noiseList.length ? `\n참고(실패 아님): 스타일·위치는 같고 사진만 몇 점 다른 화면 ${noiseList.length}개 — ${noiseList.join(", ")}\n` : "") + "\n";
  fs.writeFileSync(path.join(OUT, "report.md"), head + lines.join("\n"));
  const clean = sum.same === sum.states;
  console.log(head.trim()); console.log(clean ? "\n차이 0: 계산된 스타일·위치·크기·화면이 모두 같아요." : `\n차이 있음 → ${path.join(OUT, "report.md")}`);
  process.exit(clean ? 0 : 1);
})();
