/* 설치 입구 시안 (2026-12-16 RYU "본문에서 설치 방법을 못 찾는 사람"): shot.js가 앱을 띄운 뒤 넣는 시안 코드.
   window.MOCK = "A" (아래 독에 설치 단추) | "B" (⚙ 학습 설정 맨 위 한 줄) | "C" (맨 위 띠에 설치 알약) | "base".
   window.MOCK_HOW() = 단추를 누르면 열리는 설치 안내 창 (iPhone/iPad Safari처럼 바로 설치 창이 없는 기기용) */
(function(){
  const V = window.MOCK || "base", R = document.documentElement;
  const W = innerWidth, dev = W < 700 ? "phone" : W < 1100 ? "pad" : "pc";
  const IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  const SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
  const INST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M12 8v6M9 11l3 3 3-3"/></svg>';
  const css = document.createElement("style"); css.textContent = `
  /* A: dock button = same round button as ⌂ 🔍 ⚙, icon + small label */
  #dock .dkinst{flex-direction:column;gap:1px!important;padding:0 6px!important}
  #dock .dkinst .ico{width:18px!important;height:18px!important}
  #dock .dkinst .lb2{font-size:10.5px;font-weight:700;line-height:1;letter-spacing:-.02em;color:var(--accent)}
  /* B: settings sheet top row (same look as the intro's 내려받기 "앱 설치" row) */
  .imk-row{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:12px 14px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 7%,var(--sheet)),var(--sheet))}
  .imk-row img{width:40px;height:40px;border-radius:10px;flex:none}
  .imk-row .t{flex:1;min-width:0;display:grid;gap:2px}.imk-row b{font-size:15px;color:var(--ink)}.imk-row small{font-size:12.5px;color:var(--muted);line-height:1.35}
  .imk-y{flex:none;height:38px;min-width:64px;padding:0 14px;border-radius:12px;border:0;background:#F2B200;color:#2a2000;font:inherit;font-weight:700;font-size:14.5px;display:inline-flex;align-items:center;gap:5px;cursor:pointer}
  .imk-y svg{width:16px;height:16px}
  /* C: top band pill beside the language pill (outline, not filled) */
  .imk-pill{display:inline-flex;align-items:center;gap:5px;height:36px;padding:0 12px;border-radius:18px;border:1.5px solid rgba(255,255,255,.75);background:rgba(255,255,255,.14);color:#fff;font:inherit;font-weight:700;font-size:14px;white-space:nowrap;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
  .imk-pill svg{width:16px;height:16px}
  #app header .pband .imk-pill{margin-left:auto;margin-right:8px}
  .imk-pc{position:absolute;z-index:5}
  /* the sheet a tap opens (iPhone/iPad Safari): same frame as the ⚙ sheet */
  .imk-sh{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center}
  .imk-sh .bg{position:absolute;inset:0;background:rgba(10,20,30,.42)}
  html.dark .imk-sh .bg{background:rgba(0,0,0,.66)}
  .imk-sh .pn{position:relative;width:min(420px,100%);box-sizing:border-box;margin:0 auto;background:var(--sheet);color:var(--ink);border-radius:22px 22px 0 0;border-top:3px solid var(--accent);padding:18px 18px max(18px,env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.18)}
  @media (min-width:700px){.imk-sh{align-items:center}.imk-sh .pn{border-radius:22px;border:1px solid var(--line);border-top:3px solid var(--accent)}}
  .imk-sh .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}.imk-sh .hd img{width:46px;height:46px;border-radius:12px}
  .imk-sh h3{margin:0;font-size:18px}.imk-sh .hd p{margin:2px 0 0;font-size:13px;color:var(--muted)}
  .imk-sh .det{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:4px 10px;margin-bottom:10px}
  .imk-sh .det b{color:var(--ink)}
  .imk-sh ol{margin:0;padding:0;list-style:none;display:grid;gap:8px;counter-reset:s}
  .imk-sh li{counter-increment:s;display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.45}
  .imk-sh li::before{content:counter(s);flex:none;width:24px;height:24px;border-radius:50%;border:1.5px solid var(--accent);color:var(--accent);font-weight:700;font-size:13px;display:grid;place-items:center;margin-top:1px}
  .imk-sh .kbd{display:inline-flex;vertical-align:-5px;width:24px;height:24px;border:1px solid var(--line);border-radius:7px;align-items:center;justify-content:center;color:var(--accent)}
  .imk-sh .kbd svg{width:16px;height:16px}
  .imk-sh .ft{display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px}
  .imk-sh .ft small{color:var(--muted);font-size:12.5px}
  .imk-sh .ok{height:40px;padding:0 20px;border-radius:12px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);font:inherit;font-weight:700}
  `; document.head.appendChild(css);

  const how = () => { const s = document.createElement("div"); s.className = "imk-sh";
    const k = h => `<span class="kbd">${h}</span>`;
    const steps = dev === "pc" ? [`주소창 끝의 설치 아이콘 ${k(INST)} 을 눌러요.`, `‘설치’를 누르면 자기 창으로 열리고 바탕화면 바로가기가 생겨요.`]
      : dev === "pad" ? [`오른쪽 위 공유 단추 ${k(SHARE)} 를 눌러요.`, `‘홈 화면에 추가’ → ‘추가’를 눌러요.`]
      : [`아래쪽 공유 단추 ${k(SHARE)} 를 눌러요.`, `아래로 내려 ‘홈 화면에 추가’를 골라요.`, `‘추가’를 누르면 홈 화면에 생겨요.`];
    const nm = dev === "pc" ? "PC · Chrome/Edge" : dev === "pad" ? "iPad · Safari" : "iPhone · Safari";
    s.innerHTML = `<div class="bg"></div><div class="pn" role="dialog"><div class="hd"><img src="icon-192.png" alt=""><div><h3>홈 화면에 설치</h3><p>앱스토어 없이, 앱처럼 화면 가득 열려요.</p></div></div>
      <span class="det">지금 쓰는 기기: <b>${nm}</b></span><ol>${steps.map(t => `<li><span>${t}</span></li>`).join("")}</ol>
      <div class="ft"><small>설치하면 이 단추는 사라져요.</small><button class="ok" type="button">닫기</button></div></div>`;
    document.body.appendChild(s); };
  window.MOCK_HOW = how;

  if (V === "A"){ const ref = document.querySelector("#dock .dkset"); if (ref){ const b = document.createElement("button"); b.type = "button"; b.className = "dkinst"; b.setAttribute("aria-label", "앱 설치"); b.title = "앱 설치";
      b.innerHTML = `<span class="ico">${IC}</span><span class="lb2">설치</span>`; ref.after(b); b.style.minWidth = ref.getBoundingClientRect().width / (parseFloat(getComputedStyle(ref).zoom) || 1) + "px"; } }
  if (V === "B"){ const add = () => { const p = document.querySelector("#swsets .swsp"); if (!p || p.querySelector(".imk-row")) return;
      const r = document.createElement("div"); r.className = "imk-row";
      r.innerHTML = `<img src="icon-192.png" alt=""><span class="t"><b>앱으로 설치하기</b><small>홈 화면에서 바로 열리고, 화면이 넓어져요.</small></span><button type="button" class="imk-y">${IC}설치</button>`;
      p.prepend(r); };
    new MutationObserver(add).observe(document.body, {childList: true, subtree: true}); }
  if (V === "C"){ const pill = `${IC}앱 설치`;
    const pb = document.querySelector("#app header .pband");
    if (pb && getComputedStyle(pb).display !== "none"){ const b = document.createElement("button"); b.type = "button"; b.className = "imk-pill"; b.innerHTML = pill; pb.querySelector(".ppill").before(b); }
    else { /* iPad/PC: top right of the title band, left of the flag badge */
      const h = document.querySelector("#app header"); const fl = h && h.querySelector(".hflag, .flag, .badge, [class*=flag]");
      const b = document.createElement("button"); b.type = "button"; b.className = "imk-pill imk-pc"; b.innerHTML = pill;
      h.appendChild(b); const hr = h.getBoundingClientRect();
      let right = 24; if (fl){ const fr = fl.getBoundingClientRect(); right = hr.right - fr.left + 18; }
      const top = fl ? fl.getBoundingClientRect().top - hr.top + (fl.getBoundingClientRect().height - 36) / 2 : 24;
      b.style.right = right + "px"; b.style.top = top + "px"; if (getComputedStyle(h).position === "static") h.style.position = "relative"; } }
})();
