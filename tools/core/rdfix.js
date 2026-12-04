/* RYU 2026-12-05: Hangul readings follow the real sound, and a final t is written ㅌ (eat 잍, Thai สวัสดี 싸왙디), not the loanword ㅅ.
   tcoda(s): every Hangul block with a ㅅ final in a reading gets ㅌ instead (ㅅ and ㅌ finals sound the same, [t̚]). Used by every pack's rd.js
   and by tools/core/rdpost.js for the packs whose readings came from the old single-language apps. */
const tcoda = s => String(s).replace(/[가-힣]/g, c => { const n = c.charCodeAt(0) - 0xAC00; return n % 28 === 19 ? String.fromCharCode(c.charCodeAt(0) + 6) : c; });
module.exports = {tcoda};
