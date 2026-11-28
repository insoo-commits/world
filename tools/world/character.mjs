// SpeakWorld character 말풍선 친구 (RYU 2026-11-28, option B): node character.mjs writes bubble/{main,happy,think,try}.svg; app pictures img/ele/*.webp are these at 536x579 (screenshot, transparent)
// SpeakWorld character "말풍선 친구" (RYU 2026-11-28 chose option B): four poses like the elephant's (main, happy, think, try)
import fs from "fs";
const INK = "#1F4466", BODY = "#FFFFFF", SHADE = "#DCEFF8", HP = "#0F5F86", HPY = "#F2C230", CHEEK = "#F4A3B5";
const W = 536, H = 579;
const shadow = `<ellipse cx="268" cy="556" rx="150" ry="14" fill="#000" opacity=".08"/>`;
const feet = `<g fill="#1C86B8" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M196 486q-4 46 4 58h66q6-12 0-46z"/><path d="M340 486q4 46-4 58h-66q-6-12 0-46z"/></g>
 <g fill="#fff"><circle cx="216" cy="536" r="6"/><circle cx="236" cy="538" r="6"/><circle cx="300" cy="538" r="6"/><circle cx="320" cy="536" r="6"/></g>`;
// bubble body: rounded square with a tail at the lower left
const body = `<path d="M150 92h236q72 0 72 72v226q0 72-72 72H232l-74 52 14-52h-22q-72 0-72-72V164q0-72 72-72z" fill="${BODY}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
 <path d="M412 140q28 18 28 56v180q0 54-50 66q28-24 28-66V196q0-32-6-56z" fill="${SHADE}"/>
 <path d="M150 120q-38 4-42 46" fill="none" stroke="#fff" stroke-width="0"/>
 <path d="M126 150q8-34 46-38" fill="none" stroke="${SHADE}" stroke-width="12" stroke-linecap="round"/>`;
const phones = `<path d="M96 250q0-200 172-200t172 200" fill="none" stroke="${HP}" stroke-width="22" stroke-linecap="round"/>
 <g fill="${HP}" stroke="${INK}" stroke-width="8"><rect x="58" y="214" width="64" height="104" rx="26"/><rect x="414" y="214" width="64" height="104" rx="26"/></g>
 <g fill="${HPY}"><rect x="80" y="240" width="16" height="52" rx="8"/><rect x="440" y="240" width="16" height="52" rx="8"/></g>`;
const cheeks = `<ellipse cx="180" cy="300" rx="30" ry="16" fill="${CHEEK}" opacity=".7"/><ellipse cx="356" cy="300" rx="30" ry="16" fill="${CHEEK}" opacity=".7"/>`;
const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="29" fill="#0A2540"/><circle cx="${x + 8}" cy="${y - 11}" r="9" fill="#fff"/><circle cx="${x - 8}" cy="${y + 10}" r="4" fill="#fff"/>`;
const happyEye = x => `<path d="M${x - 24} 260q24-28 48 0" fill="none" stroke="#0A2540" stroke-width="10" stroke-linecap="round"/>`;
const arm = (d, hand) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><circle cx="${hand[0]}" cy="${hand[1]}" r="24" fill="#fff" stroke="${INK}" stroke-width="9"/>`;
const book = `<g transform="translate(268 432)"><path d="M-150-58l150 12 150-12v112l-150 12-150-12z" fill="#1C4E9E" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
 <path d="M-140-66q70-6 140 16v110q-70-22-140-16z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M140-66q-70-6-140 16v110q70-22 140-16z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
 <text x="-70" y="16" text-anchor="middle" font-family="Noto Sans KR,sans-serif" font-weight="800" font-size="46" fill="#1C4E9E">안녕</text>
 <text x="72" y="12" text-anchor="middle" font-family="Space Grotesk,Arial,sans-serif" font-weight="700" font-size="40" fill="#C8341F">Hello</text>
 <path d="M-110 36h80M30 34h80" stroke="#9DB8D6" stroke-width="5" stroke-linecap="round"/></g>`;
const spark = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-20q4 16 20 20q-16 4-20 20q-4-16-20-20q16-4 20-20z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${inner}</svg>`;
const P = {
  main: svg(shadow + feet + body + phones + cheeks + eye(208, 250) + eye(328, 250) +
    `<path d="M246 312q22 22 44 0" fill="none" stroke="#0A2540" stroke-width="9" stroke-linecap="round"/>` +
    book + arm("M80 380q-10 30 18 46", [118, 430]) + arm("M456 380q10 30-18 46", [418, 430])),
  happy: svg(shadow + feet + body + phones + cheeks + happyEye(208) + happyEye(328) +
    `<path d="M236 300q32 50 64 0z" fill="#C8341F" stroke="#0A2540" stroke-width="7" stroke-linejoin="round"/><path d="M250 318q18 16 36 0" fill="#F4A3B5"/>` +
    book + arm("M80 360q-40-40-30-120", [64, 232]) + arm("M456 360q40-40 30-120", [472, 232]) +
    spark(44, 120, 1.6, "#F2C230") + spark(490, 96, 1.3, "#F2C230") + spark(500, 300, .9, "#F4A3B5")),
  think: svg(shadow + feet + body + phones + cheeks + eye(208, 252) + eye(328, 252) +
    `<path d="M180 206q24-12 48-2M308 204q24-10 48 2" fill="none" stroke="#0A2540" stroke-width="8" stroke-linecap="round"/><path d="M250 322h36" stroke="#0A2540" stroke-width="9" stroke-linecap="round"/>` +
    arm("M80 380q-6 36 30 50", [130, 432]) + arm("M456 380q30 20 6 -10", [420, 372]) +
    `<g transform="translate(420 372) rotate(-38)"><rect x="-12" y="-104" width="24" height="110" rx="4" fill="#F2C230" stroke="${INK}" stroke-width="6"/><path d="M-12-104l12-26 12 26z" fill="#F7D9B0" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="-12" y="-6" width="24" height="16" rx="3" fill="#F4A3B5" stroke="${INK}" stroke-width="6"/></g>` +
    `<text x="478" y="96" text-anchor="middle" font-family="Space Grotesk,Arial,sans-serif" font-weight="700" font-size="86" fill="#1C4E9E">?</text>`),
  try: svg(shadow + feet + body + phones + cheeks + eye(208, 254) +
    `<path d="M306 258q22-22 44 0" fill="none" stroke="#0A2540" stroke-width="10" stroke-linecap="round"/><path d="M180 204l52 14M356 204l-52 14" stroke="#0A2540" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M244 312q24 26 48 0" fill="none" stroke="#0A2540" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M392 150q-14 22 0 32q14-10 0-32z" fill="#7CC6EA" stroke="${INK}" stroke-width="5"/>` +
    arm("M80 380q-30 10-30 60", [68, 446]) + arm("M456 380q34-6 40-60", [480, 312]) +
    `<text x="2" y="540" font-family="Noto Sans KR,sans-serif" font-weight="800" font-size="44" fill="#C8341F" transform="rotate(-8 2 540)">화이팅!</text>`)
};
fs.mkdirSync("bubble", { recursive: true });
for (const k in P) fs.writeFileSync(`bubble/${k}.svg`, P[k]);
