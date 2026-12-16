/* Chinese title banner: lang/zh/header.svg (night) and header-day.svg (day). node tools/zh/header.js
   The Great Wall running over green mountain ridges with watchtowers on the left, a red pavilion with a curved roof and lanterns
   in the middle, karst peaks over a river with a bamboo raft on the right (like Guilin), willow branches in front
   (same size and layout idea as the other packs' banners). */
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "../../lang/zh");
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function scene(day){
  const P = day ? {s0: "#6cb7e6", s1: "#c4e4f4", s2: "#f4ecd9", far: "#9cc3b0", m1: "#6f9d6a", m2: "#4f7f4c", wall: "#d8c7a4", wshade: "#b7a27a", river: "#3f8fb8", river2: "#8cc5e0",
                   karst: "#5f8f78", karst2: "#7aa98f", red: "#c8261d", red2: "#9e1b14", roof: "#3a3f4a", roof2: "#575e6b", gold: "#f2b200", raft: "#b08850", willow: "#7fae4a", willow2: "#5e8c35", cloud: "#ffffff", lamp: "#e23a2a"}
                : {s0: "#0b1530", s1: "#1d2c50", s2: "#43405a", far: "#2c3e4c", m1: "#233a2c", m2: "#1a2d21", wall: "#8f846c", wshade: "#6d6350", river: "#163452", river2: "#2f5a80",
                   karst: "#20362c", karst2: "#2a4638", red: "#8f241d", red2: "#6d1813", roof: "#1f232b", roof2: "#2e333d", gold: "#d9a400", raft: "#6b5538", willow: "#2f4524", willow2: "#25381c", cloud: "#ffffff", lamp: "#ff5a3c"};
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s0}"/><stop offset=".62" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="${P.lamp}" stop-opacity=".55"/><stop offset="1" stop-color="${P.lamp}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="300" fill="url(#sky)"/>`;
  seed = 11;
  if (!day){ for (let i = 0; i < 90; i++) s += `<circle cx="${Math.round(rnd() * 1200)}" cy="${Math.round(rnd() * 140)}" r="${rnd() < .3 ? 1.5 : 1}" fill="#fff" opacity=".7"/>`;
    s += `<circle cx="380" cy="56" r="24" fill="#f3ecd2" opacity=".93"/>`; }
  else { s += `<circle cx="380" cy="58" r="28" fill="#fff6d0" opacity=".95"/>`;
    for (const [cx, cy, k] of [[520, 50, .8], [880, 40, .9], [1120, 84, .6]]) s += `<g fill="${P.cloud}" opacity=".85"><ellipse cx="${cx}" cy="${cy}" rx="${60 * k}" ry="${14 * k}"/><ellipse cx="${cx - 20 * k}" cy="${cy - 10 * k}" rx="${28 * k}" ry="${16 * k}"/><ellipse cx="${cx + 18 * k}" cy="${cy - 8 * k}" rx="${24 * k}" ry="${12 * k}"/></g>`; }
  /* far misty mountains */
  s += `<path d="M0 170 Q80 120 160 150 Q240 100 330 140 Q410 110 490 146 Q560 120 640 156 Q700 140 760 170 L760 300 L0 300Z" fill="${P.far}" opacity=".8"/>`;
  /* left mountain ridges with the Great Wall following the ridge line */
  const ridge = "M0 300 L0 196 Q50 170 100 176 Q150 182 190 150 Q230 120 280 140 Q330 160 370 180 Q410 198 450 214 L470 300Z";
  s += `<path d="${ridge}" fill="${P.m1}"/><path d="M0 300 L0 236 Q90 214 170 230 Q280 250 470 300Z" fill="${P.m2}"/>`;
  const pts = [[0, 190], [50, 166], [100, 170], [150, 176], [190, 144], [230, 116], [280, 134], [330, 154], [370, 174], [410, 192], [450, 208]];
  s += `<path d="M${pts.map(p => p.join(" ")).join(" L")}" stroke="${P.wall}" stroke-width="9" fill="none" stroke-linejoin="round"/>`;
  s += `<path d="M${pts.map(([x, y]) => x + " " + (y - 6)).join(" L")}" stroke="${P.wshade}" stroke-width="2" fill="none" stroke-dasharray="4 4"/>`;
  for (const [x, y] of [[100, 170], [230, 116], [370, 174]]) s += `<rect x="${x - 13}" y="${y - 30}" width="26" height="30" fill="${P.wall}"/><rect x="${x - 15}" y="${y - 34}" width="30" height="5" fill="${P.wshade}"/><rect x="${x - 4}" y="${y - 22}" width="8" height="10" rx="4" fill="${P.wshade}"/>`;
  /* river */
  s += `<rect x="0" y="232" width="1200" height="68" fill="${P.river}"/>`;
  for (const [x, y, w] of [[480, 246, 120], [640, 262, 160], [560, 282, 110], [820, 252, 90], [960, 276, 140], [1080, 248, 80]]) s += `<rect x="${x}" y="${y}" width="${w}" height="2" rx="1" fill="${P.river2}" opacity=".7"/>`;
  /* karst peaks on the right, reflected */
  const K = [[760, 120, 46], [830, 90, 40], [900, 132, 50], [970, 100, 44], [1040, 128, 48], [1110, 96, 42], [1180, 124, 46]];
  for (const [x, top, w] of K){ s += `<path d="M${x - w} 236 Q${x - w * .7} ${top + 40} ${x - w * .3} ${top + 8} Q${x} ${top - 6} ${x + w * .3} ${top + 8} Q${x + w * .7} ${top + 40} ${x + w} 236Z" fill="${top < 110 ? P.karst2 : P.karst}"/>`;
    s += `<path d="M${x - w} 236 Q${x} 262 ${x + w} 236Z" fill="${P.karst}" opacity=".35"/>`; }
  /* bamboo raft with a boatman */
  s += `<rect x="880" y="250" width="90" height="7" rx="3" fill="${P.raft}"/><path d="M880 250 L870 244 M970 250 L980 244" stroke="${P.raft}" stroke-width="4"/>` +
       `<rect x="921" y="224" width="6" height="26" fill="${P.roof}"/><circle cx="924" cy="219" r="6" fill="${P.roof}"/><path d="M912 216 L924 206 L936 216Z" fill="${P.raft}"/><path d="M930 232 L960 262" stroke="${P.raft}" stroke-width="2.5"/>`;
  /* red pavilion with a curved roof */
  s += `<rect x="520" y="214" width="170" height="12" fill="${P.wshade}"/><rect x="530" y="206" width="150" height="9" fill="${P.wall}"/>`;
  s += `<g fill="${P.red}">` + [0, 1, 2, 3].map(i => `<rect x="${546 + i * 38}" y="150" width="9" height="56"/>`).join("") + `</g><rect x="540" y="146" width="130" height="8" fill="${P.red2}"/>`;
  s += `<path d="M500 148 Q520 140 532 128 L678 128 Q690 140 710 148 Q680 146 666 140 L544 140 Q530 146 500 148Z" fill="${P.roof}"/><path d="M532 128 Q560 112 574 98 L636 98 Q650 112 678 128Z" fill="${P.roof2}"/>`;
  s += `<path d="M540 108 Q560 102 574 90 L636 90 Q650 102 670 108 Q650 106 640 100 L570 100 Q560 106 540 108Z" fill="${P.roof}"/><circle cx="605" cy="84" r="5" fill="${P.gold}"/><rect x="580" y="156" width="50" height="14" fill="${P.gold}" opacity=".9"/>`;
  /* lanterns */
  for (const x of [552, 658]){ if (!day) s += `<circle cx="${x}" cy="168" r="22" fill="url(#glow)"/>`; s += `<path d="M${x} 154 L${x} 158" stroke="${P.roof}" stroke-width="2"/><ellipse cx="${x}" cy="168" rx="9" ry="11" fill="${P.lamp}"/><rect x="${x - 4}" y="156" width="8" height="3" fill="${P.gold}"/><rect x="${x - 4}" y="177" width="8" height="3" fill="${P.gold}"/><path d="M${x} 180 L${x} 188" stroke="${P.gold}" stroke-width="2"/>`; }
  /* willow in front */
  s += `<path d="M470 300 Q466 260 476 232 Q480 214 498 204" stroke="${P.raft}" stroke-width="7" fill="none"/>`;
  for (let i = 0; i < 9; i++){ const x = 452 + i * 9, len = 40 + (i % 3) * 14; s += `<path d="M${x + 20} ${206 - (i % 2) * 6} Q${x + 6} ${226} ${x + 2} ${206 + len}" stroke="${i % 2 ? P.willow : P.willow2}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  s += `<ellipse cx="490" cy="204" rx="44" ry="12" fill="${P.willow2}"/>`;
  s += `</svg>`;
  return s;
}
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, "header.svg"), scene(false));
fs.writeFileSync(path.join(out, "header-day.svg"), scene(true));
console.log("lang/zh/header.svg, header-day.svg");
