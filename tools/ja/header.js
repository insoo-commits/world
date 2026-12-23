/* Japanese title banner: lang/ja/header.svg (night) and header-day.svg (day). node tools/ja/header.js
   Mount Fuji with a snow cap behind a lake on the left, a five-storey pagoda and a small red bridge in the middle, a red torii gate
   standing in the water on the right with low green hills behind, cherry branches in front
   (same size and layout idea as the other packs' banners). */
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "../../lang/ja");
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function scene(day){
  const P = day ? {s0: "#79bde8", s1: "#cfe6f3", s2: "#f9e3e4", far: "#a9c4cc", fuji: "#5f7fa3", fuji2: "#50708f", snow: "#ffffff", h1: "#7fa873", h2: "#5b8a55", water: "#4b97bd", water2: "#a5d3e6",
                   red: "#cf3a2b", red2: "#a62a1e", roof: "#3c4250", roof2: "#565e6e", wall: "#f1e6d2", gold: "#f2b200", trunk: "#6b4a38", petal: "#f7b7cb", petal2: "#ee8fae", cloud: "#ffffff", win: "#8a6a4c"}
                : {s0: "#0c1330", s1: "#232a55", s2: "#54395c", far: "#2b3a52", fuji: "#2c3a5e", fuji2: "#243150", snow: "#cfd8ea", h1: "#22382f", h2: "#192b25", water: "#17304f", water2: "#365f86",
                   red: "#a03226", red2: "#7a231a", roof: "#1d212b", roof2: "#2f3542", wall: "#8d8270", gold: "#ffcf5c", trunk: "#3d2b22", petal: "#a9637f", petal2: "#874a66", cloud: "#ffffff", win: "#ffcf5c"};
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s0}"/><stop offset=".6" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient></defs><rect width="1200" height="300" fill="url(#sky)"/>`;
  seed = 11;
  if (!day){ for (let i = 0; i < 90; i++) s += `<circle cx="${Math.round(rnd() * 1200)}" cy="${Math.round(rnd() * 140)}" r="${rnd() < .3 ? 1.5 : 1}" fill="#fff" opacity=".7"/>`;
    s += `<circle cx="820" cy="58" r="24" fill="#f3ecd2" opacity=".93"/>`; }
  else { s += `<circle cx="820" cy="60" r="28" fill="#fff4cf" opacity=".95"/>`;
    for (const [cx, cy, k] of [[90, 60, .7], [540, 44, .8], [1080, 70, .8]]) s += `<g fill="${P.cloud}" opacity=".85"><ellipse cx="${cx}" cy="${cy}" rx="${60 * k}" ry="${14 * k}"/><ellipse cx="${cx - 20 * k}" cy="${cy - 10 * k}" rx="${28 * k}" ry="${16 * k}"/><ellipse cx="${cx + 18 * k}" cy="${cy - 8 * k}" rx="${24 * k}" ry="${12 * k}"/></g>`; }
  /* far hills along the whole lake shore */
  s += `<path d="M0 214 Q90 188 180 204 Q330 176 470 206 Q600 186 720 204 Q840 170 950 196 Q1070 168 1200 194 L1200 240 L0 240Z" fill="${P.far}"/>`;
  /* Mount Fuji with its snow cap */
  s += `<path d="M40 232 Q170 184 236 84 Q244 74 256 78 Q268 72 280 78 Q292 74 300 84 Q366 184 500 232Z" fill="${P.fuji}"/><path d="M300 84 Q366 184 500 232 L330 232 Q300 150 286 78 Q294 76 300 84Z" fill="${P.fuji2}"/>`;
  s += `<path d="M236 84 Q244 74 256 78 Q268 72 280 78 Q292 74 300 84 Q318 112 338 138 L322 130 L312 146 L298 128 L286 150 L270 130 L256 152 L244 130 L230 146 L220 130 L200 138 Q220 112 236 84Z" fill="${P.snow}"/>`;
  /* shore and lake */
  s += `<path d="M0 226 Q120 212 260 224 Q420 214 560 222 Q640 208 760 224 L780 240 L0 240Z" fill="${P.h1}"/><path d="M860 236 Q960 196 1060 214 Q1140 200 1200 212 L1200 240Z" fill="${P.h2}"/>`;
  s += `<rect x="0" y="236" width="1200" height="64" fill="${P.water}"/>`;
  for (const [x, y, w] of [[110, 252, 130], [270, 268, 150], [420, 250, 90], [640, 272, 140], [820, 256, 90], [1010, 282, 120], [1100, 250, 80]]) s += `<rect x="${x}" y="${y}" width="${w}" height="2" rx="1" fill="${P.water2}" opacity=".75"/>`;
  /* five-storey pagoda */
  s += `<rect x="560" y="222" width="100" height="10" fill="${P.wall}"/>`;
  for (let i = 0; i < 5; i++){ const y = 222 - i * 30, w = 58 - i * 6, r = 52 - i * 5, x = 610;
    s += `<rect x="${x - w / 2}" y="${y - 20}" width="${w}" height="20" fill="${P.red}"/><rect x="${x - w / 2 + 5}" y="${y - 15}" width="${w - 10}" height="9" fill="${P.wall}"/><rect x="${x - 4}" y="${y - 15}" width="8" height="15" fill="${P.win}"/>`;
    s += `<path d="M${x - r} ${y - 17} Q${x - w / 2} ${y - 21} ${x - w / 2 + 6} ${y - 31} L${x + w / 2 - 6} ${y - 31} Q${x + w / 2} ${y - 21} ${x + r} ${y - 17} Q${x} ${y - 23} ${x - r} ${y - 17}Z" fill="${i % 2 ? P.roof2 : P.roof}"/>`; }
  s += `<rect x="608" y="44" width="4" height="28" fill="${P.gold}"/>` + [48, 54, 60, 66].map(y => `<rect x="603" y="${y}" width="14" height="2.5" fill="${P.gold}"/>`).join("");
  /* arched red bridge */
  s += `<path d="M690 240 Q755 206 820 240" stroke="${P.red}" stroke-width="7" fill="none"/><path d="M690 226 Q755 192 820 226" stroke="${P.red2}" stroke-width="4" fill="none"/>` +
       [[700, 221, 236], [728, 212, 226], [755, 208, 223], [782, 212, 226], [810, 221, 236]].map(([x, a, b]) => `<rect x="${x - 2}" y="${a - 4}" width="4" height="${b - a + 4}" fill="${P.red2}"/>`).join("");
  /* torii gate in the water, with its reflection */
  s += `<g fill="${P.red}"><path d="M958 142 L972 142 L976 256 L952 256Z"/><path d="M1068 142 L1082 142 L1088 256 L1064 256Z"/><rect x="940" y="160" width="160" height="10"/></g>` +
       `<path d="M918 122 Q1020 138 1122 122 L1116 140 Q1020 150 924 140Z" fill="${P.red}"/><path d="M912 114 Q1020 132 1128 114 L1123 124 Q1020 139 917 124Z" fill="${P.roof}"/><rect x="1012" y="146" width="16" height="16" fill="${P.gold}"/>` +
       `<g fill="${P.red2}" opacity=".35"><path d="M952 258 L976 258 L972 288 L958 288Z"/><path d="M1064 258 L1088 258 L1082 288 L1068 288Z"/></g><rect x="944" y="254" width="40" height="3" rx="1.5" fill="${P.water2}"/><rect x="1056" y="254" width="40" height="3" rx="1.5" fill="${P.water2}"/>`;
  /* cherry branch from the upper left and one in the lower middle */
  const bloom = (x, y, r) => { let g = ""; for (let i = 0; i < 5; i++){ const a = i * 72 * Math.PI / 180; g += `<circle cx="${(x + Math.cos(a) * r * .7).toFixed(1)}" cy="${(y + Math.sin(a) * r * .7).toFixed(1)}" r="${(r * .55).toFixed(1)}"/>`; } return g; };
  s += `<path d="M-10 20 Q70 30 130 62 Q160 78 196 80 M70 38 Q92 62 96 92 M130 62 Q150 48 172 46" stroke="${P.trunk}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  seed = 29; const spots = [[20, 26], [48, 22], [66, 46], [84, 34], [98, 66], [94, 94], [112, 50], [132, 70], [150, 52], [174, 44], [164, 82], [198, 80], [80, 74], [36, 44]];
  spots.forEach(([x, y], i) => { s += `<g fill="${i % 2 ? P.petal : P.petal2}">${bloom(x, y, 9 + rnd() * 4)}</g><circle cx="${x}" cy="${y}" r="2" fill="${P.gold}"/>`; });
  for (let i = 0; i < 20; i++){ const x = Math.round(120 + rnd() * 1000), y = Math.round(70 + rnd() * 200); s += `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.1" fill="${P.petal}" transform="rotate(${Math.round(rnd() * 180)} ${x} ${y})" opacity=".9"/>`; }
  return s + `</svg>`;
}
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, "header.svg"), scene(false));
fs.writeFileSync(path.join(out, "header-day.svg"), scene(true));
console.log("lang/ja/header.svg, header-day.svg");
