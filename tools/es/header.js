/* Spanish (Central America) title banner: lang/es/header.svg (night) and header-day.svg (day). node tools/es/header.js
   Three volcanoes over a lake (like Lake Atitlán), a colonial church and the yellow arch of Antigua, a boat and coffee hills
   (same size and layout idea as the other packs' banners). */
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "../../lang/es");
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function volcano(cx, base, w, h, c, cap){
  const top = base - h, tw = w * .08;
  return `<path d="M${cx - w / 2} ${base} Q${cx - w * .2} ${base - h * .55} ${cx - tw} ${top} L${cx + tw} ${top} Q${cx + w * .2} ${base - h * .55} ${cx + w / 2} ${base}Z" fill="${c}"/>` +
    (cap ? `<path d="M${cx - tw * 2.4} ${top + h * .14} Q${cx - tw * 1.4} ${top + h * .05} ${cx - tw} ${top} L${cx + tw} ${top} Q${cx + tw * 1.4} ${top + h * .05} ${cx + tw * 2.4} ${top + h * .14} Q${cx} ${top + h * .1} ${cx - tw * 2.4} ${top + h * .14}Z" fill="${cap}"/>` : "");
}
function scene(day){
  const P = day ? {s0: "#7fc4ee", s1: "#c8e7f6", s2: "#f6ecd6", v1: "#7d93a8", v2: "#6a8299", v3: "#8aa0b3", cap: "#c9d4dd", lake: "#3f8fb8", lake2: "#6fb3d3", hill: "#4f7a2a", hill2: "#3f6a20",
                   church: "#f3e9d2", trim: "#d9b44a", arch: "#f0c43c", archd: "#c9962a", roof: "#b5543a", dark: "#5a3a22", boat: "#c0392b", cloud: "#ffffff"}
                : {s0: "#0a1631", s1: "#1b2d52", s2: "#3d4b66", v1: "#2a3850", v2: "#223047", v3: "#2f3e57", cap: "#46546c", lake: "#14304a", lake2: "#1f4363", hill: "#17301a", hill2: "#112514",
                   church: "#b9b09a", trim: "#8f7a3c", arch: "#a8892e", archd: "#7c6422", roof: "#6e3424", dark: "#2a1c12", boat: "#6e2a22", cloud: "#ffffff"};
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s0}"/><stop offset=".62" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient></defs><rect width="1200" height="300" fill="url(#sky)"/>`;
  seed = 11;
  if (!day){ for (let i = 0; i < 90; i++) s += `<circle cx="${Math.round(rnd() * 1200)}" cy="${Math.round(rnd() * 140)}" r="${rnd() < .3 ? 1.5 : 1}" fill="#fff" opacity=".7"/>`;
    s += `<circle cx="1010" cy="62" r="24" fill="#f3ecd2" opacity=".93"/><circle cx="1021" cy="55" r="21" fill="${P.s0}" opacity=".9"/>`; }
  else { s += `<circle cx="1010" cy="62" r="28" fill="#fff6d0" opacity=".95"/>`;
    for (const [cx, cy, k] of [[200, 64, 1], [560, 40, .8], [880, 92, .7]]) s += `<g fill="${P.cloud}" opacity=".85"><ellipse cx="${cx}" cy="${cy}" rx="${60 * k}" ry="${14 * k}"/><ellipse cx="${cx - 20 * k}" cy="${cy - 10 * k}" rx="${28 * k}" ry="${16 * k}"/><ellipse cx="${cx + 18 * k}" cy="${cy - 8 * k}" rx="${24 * k}" ry="${12 * k}"/></g>`; }
  /* three volcanoes behind the lake (a small smoke puff on the left one) */
  s += volcano(250, 212, 380, 150, P.v3, P.cap) + volcano(520, 212, 330, 120, P.v1, P.cap) + volcano(410, 212, 300, 96, P.v2, null);
  s += `<g fill="${day ? "#ffffff" : "#8c96a8"}" opacity=".55"><ellipse cx="262" cy="52" rx="16" ry="8"/><ellipse cx="282" cy="40" rx="20" ry="9"/><ellipse cx="306" cy="30" rx="16" ry="7"/></g>`;
  /* coffee hills on the right */
  s += `<path d="M640 230 Q760 168 900 196 Q1020 160 1200 186 L1200 300 L640 300Z" fill="${P.hill}"/>`;
  for (let i = 0; i < 26; i++){ const x = 700 + i * 19 + (i % 2) * 6, y = 214 - Math.sin(i / 3) * 8 + (i % 3) * 4; s += `<circle cx="${x}" cy="${y}" r="7" fill="${P.hill2}"/>`; }
  /* lake with light lines and a boat */
  s += `<path d="M0 212 L700 212 Q680 240 640 262 L0 262Z" fill="${P.lake}"/>`;
  for (const [x, y, w] of [[60, 224, 120], [260, 236, 160], [470, 226, 110], [130, 250, 90], [380, 252, 140]]) s += `<rect x="${x}" y="${y}" width="${w}" height="2" rx="1" fill="${P.lake2}" opacity=".7"/>`;
  s += `<path d="M300 232 L372 232 L362 242 L310 242Z" fill="${P.boat}"/><rect x="330" y="222" width="18" height="10" fill="${P.church}"/>`;
  /* the yellow arch (Antigua) with its clock */
  s += `<path d="M860 300 L860 196 L1010 196 L1010 300 L968 300 L968 250 Q935 214 902 250 L902 300Z" fill="${P.arch}"/><rect x="852" y="186" width="166" height="12" fill="${P.archd}"/>` +
       `<path d="M910 186 L910 168 Q935 150 960 168 L960 186Z" fill="${P.arch}"/><circle cx="935" cy="174" r="8" fill="${P.church}"/><path d="M935 169 L935 174 L939 176" stroke="${P.dark}" stroke-width="1.6" fill="none"/>` +
       [870, 990].map(x => `<rect x="${x}" y="206" width="10" height="16" rx="5" fill="${P.archd}"/>`).join("");
  /* a colonial church front */
  s += `<path d="M1040 300 L1040 210 L1060 210 L1060 190 L1080 178 L1100 190 L1100 210 L1150 210 L1150 300Z" fill="${P.church}"/><rect x="1036" y="206" width="118" height="6" fill="${P.trim}"/>` +
       `<path d="M1082 300 L1082 262 Q1095 248 1108 262 L1108 300Z" fill="${P.dark}"/><rect x="1074" y="196" width="12" height="12" rx="6" fill="${P.dark}"/><rect x="1118" y="230" width="12" height="16" rx="6" fill="${P.dark}"/><rect x="1056" y="230" width="12" height="16" rx="6" fill="${P.dark}"/>`;
  /* front shore */
  s += `<path d="M0 300 L0 266 Q160 256 330 266 T660 268 L860 270 L860 300Z" fill="${P.hill2}"/></svg>`;
  return s;
}
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, "header.svg"), scene(false));
fs.writeFileSync(path.join(out, "header-day.svg"), scene(true));
console.log("lang/es/header.svg, header-day.svg");
