/* RYU 2026-12-05 wrote a final t as ㅌ (싸왙디); RYU 2026-12-17 asked for the readings that Korean textbooks and websites use,
   so a final t is ㅅ again (สวัสดี 싸왓디, selamat 슬라맛, một 못): tcoda(s) now turns every ㅌ final in a reading back into ㅅ.
   (English keeps its own picks in tools/en/rd.js: eat 잍 etc., RYU 2026-12-05.) */
const tcoda = s => String(s).replace(/[가-힣]/g, c => { const n = c.charCodeAt(0) - 0xAC00; return n % 28 === 25 ? String.fromCharCode(c.charCodeAt(0) - 6) : c; });
module.exports = {tcoda};
