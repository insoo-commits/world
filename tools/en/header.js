/* English title banner: lang/en/header.svg (night) and header-day.svg (day). node tools/en/header.js
   Where English is the shared language on the trip: a plane over a tropical bay, palm trees, a small school with a flag pole,
   a colourful jeepney-like bus on the shore road and acacia trees on the right (same size and layout idea as the other packs' banners). */
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "../../lang/en");
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function palm(x, base, h, lean, trunk, leaf){
  const tx = x + lean, ty = base - h;
  let s = `<path d="M${x - 4} ${base} Q${x + lean * .3} ${base - h * .5} ${tx - 2} ${ty} L${tx + 3} ${ty} Q${x + lean * .3 + 6} ${base - h * .5} ${x + 5} ${base}Z" fill="${trunk}"/>`;
  for (const [dx, dy] of [[-46, 10], [-34, -14], [-6, -22], [24, -16], [44, 8], [10, 18]])
    s += `<path d="M${tx} ${ty} Q${tx + dx * .5} ${ty + dy - 14} ${tx + dx} ${ty + dy} Q${tx + dx * .45} ${ty + dy * .4 - 2} ${tx} ${ty + 3}Z" fill="${leaf}"/>`;
  return s;
}
function acacia(x, base, w, c){
  return `<rect x="${x - 3}" y="${base - 44}" width="6" height="44" fill="${c}"/><path d="M${x} ${base - 34} L${x - 18} ${base - 52} M${x} ${base - 30} L${x + 16} ${base - 50}" stroke="${c}" stroke-width="4"/>` +
    `<ellipse cx="${x}" cy="${base - 58}" rx="${w}" ry="11" fill="${c}"/>`;
}
function scene(day){
  const P = day ? {s0: "#6cbbe9", s1: "#bfe3f5", s2: "#f7e8cf", sea: "#2f8fc0", sea2: "#7cc3e0", sand: "#ecd7a6", hill: "#5d8a3a", hill2: "#476f2b", far: "#8fb0c4",
                   trunk: "#8a6a44", leaf: "#2f7a3a", school: "#f4efe4", roof: "#b03a32", trim: "#d9c9a6", dark: "#4a3726", bus: "#e0a526", bus2: "#2f6fb3", plane: "#ffffff", cloud: "#ffffff", acacia: "#3d5f2a"}
                : {s0: "#0a1631", s1: "#1c2c50", s2: "#3e4a64", sea: "#12304c", sea2: "#21486a", sand: "#6f6650", hill: "#1d3520", hill2: "#14271a", far: "#2c3b55",
                   trunk: "#4a3b2a", leaf: "#16351d", school: "#b6ae9c", roof: "#6c2a26", trim: "#8c8068", dark: "#241a12", bus: "#8f6a1c", bus2: "#1f4670", plane: "#c9d2e2", cloud: "#ffffff", acacia: "#132a18"};
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s0}"/><stop offset=".62" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient></defs><rect width="1200" height="300" fill="url(#sky)"/>`;
  seed = 7;
  if (!day){ for (let i = 0; i < 90; i++) s += `<circle cx="${Math.round(rnd() * 1200)}" cy="${Math.round(rnd() * 140)}" r="${rnd() < .3 ? 1.5 : 1}" fill="#fff" opacity=".7"/>`;
    s += `<circle cx="1010" cy="62" r="24" fill="#f3ecd2" opacity=".93"/><circle cx="1021" cy="55" r="21" fill="${P.s0}" opacity=".9"/>`; }
  else { s += `<circle cx="1010" cy="62" r="28" fill="#fff6d0" opacity=".95"/>`;
    for (const [cx, cy, k] of [[200, 64, 1], [560, 44, .8], [860, 96, .7]]) s += `<g fill="${P.cloud}" opacity=".85"><ellipse cx="${cx}" cy="${cy}" rx="${60 * k}" ry="${14 * k}"/><ellipse cx="${cx - 20 * k}" cy="${cy - 10 * k}" rx="${28 * k}" ry="${16 * k}"/><ellipse cx="${cx + 18 * k}" cy="${cy - 8 * k}" rx="${24 * k}" ry="${12 * k}"/></g>`; }
  /* a plane climbing to the right, with a dashed trail */
  s += `<path d="M330 120 Q420 96 520 70" stroke="${P.plane}" stroke-width="2" stroke-dasharray="7 6" fill="none" opacity=".7"/>` +
       `<g transform="translate(540 64) rotate(-16)" fill="${P.plane}"><path d="M-30 -3 L26 -4 Q36 0 26 4 L-30 3Z"/><path d="M-2 -3 L-14 -22 L-6 -22 L10 -3Z"/><path d="M-2 3 L-14 22 L-6 22 L10 3Z"/><path d="M-28 -2 L-34 -12 L-28 -12 L-22 -2Z"/></g>`;
  /* far islands */
  s += `<path d="M0 206 Q90 168 200 192 Q300 150 420 196 L420 210 L0 210Z" fill="${P.far}"/><path d="M520 208 Q600 182 690 204 L690 212 L520 212Z" fill="${P.far}"/>`;
  /* green hills on the right with acacia trees */
  s += `<path d="M700 236 Q820 170 960 200 Q1070 168 1200 190 L1200 300 L700 300Z" fill="${P.hill}"/>`;
  s += acacia(1060, 214, 34, P.acacia) + acacia(1150, 206, 28, P.acacia);
  /* sea with light lines and a small outrigger boat */
  s += `<path d="M0 210 L720 210 Q700 236 660 256 L0 256Z" fill="${P.sea}"/>`;
  for (const [x, y, w] of [[50, 222, 120], [250, 232, 160], [470, 222, 110], [120, 246, 90], [380, 246, 140]]) s += `<rect x="${x}" y="${y}" width="${w}" height="2" rx="1" fill="${P.sea2}" opacity=".7"/>`;
  s += `<path d="M300 230 L360 230 L352 238 L308 238Z" fill="${P.roof}"/><path d="M290 242 L372 242" stroke="${P.dark}" stroke-width="2"/><path d="M296 234 L296 242 M366 234 L366 242" stroke="${P.dark}" stroke-width="1.5"/><path d="M330 230 L330 208 L346 226Z" fill="${P.school}"/>`;
  /* a small school with a flag pole */
  s += `<rect x="760" y="214" width="150" height="56" fill="${P.school}"/><path d="M748 216 L835 186 L922 216Z" fill="${P.roof}"/>` +
       [776, 806, 866, 892].map(x => `<rect x="${x}" y="230" width="16" height="16" fill="${P.dark}" opacity=".75"/>`).join("") + `<rect x="830" y="240" width="20" height="30" fill="${P.dark}"/>` +
       `<rect x="930" y="168" width="3" height="102" fill="${P.trim}"/><path d="M933 170 L962 178 L933 186Z" fill="${P.bus2}"/>`;
  /* beach and shore road with a colourful bus */
  s += `<path d="M0 300 L0 262 Q160 252 330 262 T660 264 L1200 270 L1200 300Z" fill="${P.sand}"/><rect x="560" y="276" width="640" height="24" fill="${P.hill2}"/>`;
  s += `<g transform="translate(980 248)"><path d="M0 28 L0 8 Q0 2 8 2 L92 2 Q104 4 108 16 L110 28Z" fill="${P.bus}"/><rect x="-2" y="0" width="100" height="5" rx="2" fill="${P.bus2}"/>` +
       [10, 30, 50, 70].map(x => `<rect x="${x}" y="9" width="14" height="10" fill="${P.dark}" opacity=".7"/>`).join("") + `<rect x="0" y="20" width="110" height="3" fill="${P.bus2}"/>` +
       `<circle cx="22" cy="30" r="7" fill="${P.dark}"/><circle cx="88" cy="30" r="7" fill="${P.dark}"/></g>`;
  /* palm trees on the beach */
  s += palm(80, 280, 92, 26, P.trunk, P.leaf) + palm(150, 282, 70, -18, P.trunk, P.leaf) + palm(640, 284, 84, -22, P.trunk, P.leaf) + `</svg>`;
  return s;
}
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, "header.svg"), scene(false));
fs.writeFileSync(path.join(out, "header-day.svg"), scene(true));
console.log("lang/en/header.svg, header-day.svg");
