/* Language pack: Chinese (중국어, 中文), SpeakWorld's own pack (tools/zh/build.js). */
/* Chinese-only rules, loaded before app.js (classic scripts share top-level names). */
/* Chinese is written without spaces and words do not change their form: app.js finds ※ note words and highlights headwords by the
   dictionary itself (like Lao and Khmer), so no LWORDS/LHL here. No repeat mark. */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
