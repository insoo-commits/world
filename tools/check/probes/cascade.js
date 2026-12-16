/* snap.js --probe 용 (정리 3단계, 2026-12-16): 지금 화면에서 CSS 규칙 하나하나가 어느 요소에 맞고, 속성마다 누가 이기는지 기록.
   결과: sheets  = 스타일 시트 목록 [{k: 이름, sel: [규칙 선택자…], lh: [[긴 속성 이름, 1=!important]…] 규칙마다}]
         sigs    = (요소, 속성)마다 맞은 선언들의 줄 "규칙|imp|명시도" 를 이기는 순서로 이어 붙인 것 (같은 것은 한 번만)
   규칙 표시: "시트번호:규칙번호" (규칙번호 = 시트 안에서 @media 안까지 포함한 스타일 규칙 순서), 인라인 style = "IN" */
/* init: 앱이 뜨기 전부터 style 속성(인라인 스타일)이 한 번이라도 바뀐 요소와 속성을 모아 둠 (지금은 지워졌어도) */
module.exports = function(){
  const split = s => { const o = []; let d = 0, c = "", q = null; for (const ch of s){ if (q){ c += ch; if (ch === q) q = null; continue; } if (ch === '"' || ch === "'") q = ch; if ("([".includes(ch)) d++; else if (")]".includes(ch)) d--; if (ch === "," && !d){ o.push(c.trim()); c = ""; } else c += ch; } o.push(c.trim()); return o; };
  function specC(comp){ let a = 0, b = 0, c = 0, i = 0;
    while (i < comp.length){ const ch = comp[i];
      if (ch === "#" || ch === "."){ const m = comp.slice(i).match(/^[.#](\\.|[\w-])+/); if (ch === "#") a++; else b++; i += m[0].length; }
      else if (ch === "["){ const j = comp.indexOf("]", i); b++; i = j + 1; }
      else if (ch === ":"){ const m = comp.slice(i).match(/^::?[\w-]+/); let j = i + m[0].length, arg = null;
        if (comp[j] === "("){ let d = 0, k = j; for (;; k++){ if (comp[k] === "(") d++; else if (comp[k] === ")" && !--d) break; } arg = comp.slice(j + 1, k); j = k + 1; }
        const nm = m[0];
        if (nm.startsWith("::") || [":before", ":after", ":first-line", ":first-letter"].includes(nm)) c++;
        else if (nm === ":where"){}
        else if ([":is", ":not", ":has", ":matches", ":-webkit-any"].includes(nm) && arg !== null){ let mx = [0, 0, 0]; for (const x of split(arg)){ const s = spec(x); if (cmp(s, mx) > 0) mx = s; } a += mx[0]; b += mx[1]; c += mx[2]; }
        else b++;
        i = j; }
      else { const m = comp.slice(i).match(/^(\*|[\w-]+)/); if (!m){ i++; continue; } if (m[0] !== "*") c++; i += m[0].length; } }
    return [a, b, c]; }
  function spec(sel){ const s = sel.trim().replace(/\s*([>+~])\s*/g, "$1").replace(/\s+/g, " "); let d = 0, cur = "", t = [0, 0, 0], q = null;
    const flush = () => { if (cur){ const x = specC(cur); t = [t[0] + x[0], t[1] + x[1], t[2] + x[2]]; } cur = ""; };
    for (const ch of s){ if (q){ cur += ch; if (ch === q) q = null; continue; } if (ch === '"' || ch === "'") q = ch; if ("([".includes(ch)) d++; else if (")]".includes(ch)) d--; if (!d && " >+~".includes(ch)) flush(); else cur += ch; }
    flush(); return t; }
  function cmp(x, y){ for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; }
  const PE = /(::?(before|after|placeholder|marker|selection|backdrop|first-line|first-letter|-webkit-[\w-]+|file-selector-button))$/;
  /* 괄호 밖의 :hover :focus :focus-visible :focus-within :active 를 지움 */
  const DYN = sel => { let o = "", d = 0, i = 0; while (i < sel.length){ const ch = sel[i]; if (ch === "(") d++; else if (ch === ")") d--;
      if (!d && ch === ":" && sel[i + 1] !== ":"){ const m = sel.slice(i).match(/^:(hover|focus-visible|focus-within|focus|active)(?![\w-])/); if (m){ i += m[0].length; continue; } }
      o += ch; i++; } return o.replace(/(^|[\s>+~])(?=[\s>+~]|$)/g, "$1*"); };
  const sheets = [], perEl = new Map(); let sIdx = 0;
  const add = (el, pe, entry) => { let m = perEl.get(el); if (!m){ m = new Map(); perEl.set(el, m); } const k = pe || ""; let a = m.get(k); if (!a) m.set(k, a = []); a.push(entry); };
  for (const sh of document.styleSheets){
    const own = sh.ownerNode; let k;
    if (own && own.tagName === "LINK") k = "L:" + (own.getAttribute("href") || "").split("?")[0];
    else k = "S:" + ((own && own.textContent) || "").slice(0, 160);
    const info = {k, sel: [], lh: []}; sheets.push(info); const si = sIdx++; let n = 0;
    let rules; try { rules = sh.cssRules; } catch (e){ continue; }
    const walk = (list, active) => { for (const r of list){
      if (r instanceof CSSMediaRule){ walk(r.cssRules, active && matchMedia(r.conditionText || r.media.mediaText).matches); continue; }
      if (r instanceof CSSSupportsRule){ walk(r.cssRules, active && CSS.supports(r.conditionText)); continue; }
      if (!(r instanceof CSSStyleRule)) continue;
      const ri = n++; info.sel.push(r.selectorText); const lh = [];
      for (let i = 0; i < r.style.length; i++){ const p = r.style[i]; lh.push([p, r.style.getPropertyPriority(p) === "important" ? 1 : 0]); }
      info.lh.push(lh);
      if (!active || !lh.length) continue;
      const order = si * 1e5 + ri;
      for (const item of split(r.selectorText)){
        const m = item.match(PE); const host = m ? item.slice(0, -m[1].length) || "*" : item; const pe = m ? "::" + m[1].replace(/^:+/, "") : "";
        let els; try { els = document.querySelectorAll(host); } catch (e){ continue; }
        const sp = spec(item);
        for (const el of els) add(el, pe, [si + ":" + ri, order, sp, lh, 0]);
        /* :hover·:focus 처럼 손가락·마우스로 생기는 상태: 그 상태를 빼고도 맞는 요소 = "그렇게 되면 맞을 요소" (dyn 표시) */
        const dh = DYN(host);
        if (dh !== host){ let more; try { more = document.querySelectorAll(dh || "*"); } catch (e){ more = []; } const seen = new Set(els); for (const el of more) if (!seen.has(el)) add(el, pe, [si + ":" + ri, order, sp, lh, 1]); } } } };
    walk(rules, true);
  }
  const sigs = new Set(), keep = new Set(), ever = window.__everInline || new Map();
  for (const [el, m] of perEl){
    if (el.closest("head")) continue;
    for (const [pe, entries] of m){
      /* 한 규칙이 여러 선택자로 맞으면 가장 높은 명시도 하나 */
      const best = new Map(); for (const e of entries){ const k = e[0] + "/" + e[4], o = best.get(k); if (!o || cmp(e[2], o[2]) > 0) best.set(k, e); }
      for (const k of [...best.keys()]) if (k.endsWith("/1") && best.has(k.slice(0, -2) + "/0")) best.delete(k);
      const byProp = new Map();
      for (const e of best.values()) for (const [p, imp] of e[3]){ let a = byProp.get(p); if (!a) byProp.set(p, a = []); a.push([e[0], imp, e[2], e[1], e[4]]); }
      if (!pe) for (let i = 0; i < el.style.length; i++){ const p = el.style[i]; let a = byProp.get(p); if (!a) byProp.set(p, a = []); a.push(["IN", el.style.getPropertyPriority(p) === "important" ? 1 : 0, [1e3, 0, 0], 9e9, 0]); }
      const ev = !pe && ever.get(el);
      if (ev) for (const p of ev){ const a = byProp.get(p); if (a) for (const x of a) if (x[1] && x[0] !== "IN" && !x[4]) keep.add(x[0] + "|" + p); }
      for (const [p, a] of byProp){
        if (!a.some(x => x[1])) continue; /* !important 없는 속성은 볼 필요 없음 */
        a.sort((x, y) => (y[1] - x[1]) || cmp(y[2], x[2]) || (y[3] - x[3]));
        sigs.add(p + "=" + pe + "=" + a.map(x => x[0] + "|" + x[1] + "|" + x[2].join(".") + "|" + x[3] + (x[4] ? "|d" : "")).join(" ")); } } }
  return {sheets: sheets.map(s => ({k: s.k, sel: s.sel, lh: s.lh})), sigs: [...sigs], keep: [...keep]};
};
module.exports.init = function(){
  const ever = window.__everInline = new Map();
  const note = el => { const st = el.style; if (!st || !st.length) return; let s = ever.get(el); if (!s) ever.set(el, s = new Set()); for (let i = 0; i < st.length; i++) s.add(st[i]); };
  new MutationObserver(ms => { for (const m of ms){ if (m.type === "attributes") note(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1){ note(n); n.querySelectorAll && n.querySelectorAll("[style]").forEach(note); } } })
    .observe(document, {attributes: true, attributeFilter: ["style"], childList: true, subtree: true});
};
