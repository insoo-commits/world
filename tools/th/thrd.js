/* v1.81.0 (RYU 2026-12-05 "태국어도 독음"): Thai script -> 한글 독음 for machine output, same way as LORD (tools/lo/lord.js):
   cheapest path over app words (exact readings) + rule syllables. App style: ก ㄲ, ต ㄸ, ป ㅃ, จ ㅉ, ส-group ㅆ, finals k ㄱ / t ㅌ / p ㅂ. */
var THRD = (function(){
  var A=0,AE=1,YA=2,YAE=3,EO=4,E=5,YEO=6,YE=7,O=8,WA=9,WAE=10,OE=11,YO=12,U=13,WEO=14,WE=15,WI=16,YU=17,EU=18,UI=19,I=20;
  var YG = {}; YG[A]=YA; YG[AE]=YAE; YG[EO]=YEO; YG[E]=YE; YG[O]=YO; YG[U]=YU;
  var WG = {}; WG[A]=WA; WG[AE]=WAE; WG[EO]=WEO; WG[E]=WE; WG[I]=WI;
  var CH = {"ก":1,"ข":15,"ฃ":15,"ค":15,"ฅ":15,"ฆ":15,"ง":-1,"จ":13,"ฉ":14,"ช":14,"ซ":10,"ฌ":14,"ญ":-2,"ฎ":3,"ฏ":4,"ฐ":16,"ฑ":16,"ฒ":16,"ณ":2,"ด":3,"ต":4,"ถ":16,"ท":16,"ธ":16,"น":2,"บ":7,"ป":8,"ผ":17,"ฝ":17,"พ":17,"ฟ":17,"ภ":17,"ม":6,"ย":-2,"ร":5,"ล":5,"ว":-3,"ศ":10,"ษ":10,"ส":10,"ห":18,"ฬ":5,"อ":11,"ฮ":18};
  var FN = {"ก":1,"ข":1,"ค":1,"ฆ":1,"ง":21,"น":4,"ณ":4,"ญ":4,"ร":4,"ล":4,"ฬ":4,"ม":16,"บ":17,"ป":17,"พ":17,"ฟ":17,"ภ":17};
  function H(l,v,t){ return String.fromCharCode(0xAC00 + l*588 + v*28 + (t||0)); }
  function onset(c){
    var pre = "", g = null;
    if (c.length > 1 && (c[0]==="ห" || (c[0]==="อ" && c[1]==="ย"))) c = c.slice(1);
    if (c==="ทร" || c==="ศร" || c==="สร" || c==="ซร") c = "ซ";
    if (c.length===2 && c[1]==="ว"){ g = "w"; c = c[0]; }
    else if (c.length===2 && (c[1]==="ร" || c[1]==="ล")){ var l0 = CH[c[0]]; pre = H(l0 < 0 ? 11 : l0, EU, c[1]==="ล" ? 8 : 0); c = c[1]; }
    var l = CH[c]; if (l == null) return null;
    if (l === -1){ pre += "응"; l = 11; } else if (l === -2){ l = 11; g = "y"; } else if (l === -3){ l = 11; g = "w"; }
    return [pre, l, g];
  }
  function fin(f){ if (!f) return [0, null]; var c = f[0]; if (c==="ย") return [0, I]; if (c==="ว") return [0, U]; return [FN[c] != null ? FN[c] : 25, null]; }
  function build(c, pieces, f){
    var o = onset(c); if (!o) return ""; var v = pieces[0], fx = fin(f);
    if (o[2]==="y" && YG[v] != null) v = YG[v]; else if (o[2]==="w" && WG[v] != null) v = WG[v]; else if (o[2]==="w") pieces = [U].concat(pieces);
    if (o[2]==="w" && pieces[0]===U && pieces.length > 1) v = U;
    var seq = [[o[1], o[2]==="w" && pieces[0]===U && pieces.length>1 ? U : v]].concat(pieces.slice(1).map(function(p){ return [11,p]; }));
    if (fx[1] != null) seq.push([11, fx[1]]);
    var s = o[0];
    seq.forEach(function(x,k){ s += H(x[0], x[1], k===seq.length-1 && fx[1]==null ? fx[0] : 0); });
    return s;
  }
  var C = "(?<c>ห[งญนมยรลว]|อย|[กขคปผพตบดฟ][รล]|[กขค]ว|ทร|ศร|สร|ซร|[ก-ฮ])", T = "[่้๊๋]?";
  var F = "(?<f>(?![อหฮฉผฝฌ])[ก-ฬ](?:[ก-ฮ]?[ิุ]?์)?)(?![ะัาำิีึืุู็่้๊๋์ๅ])", RULES = [];
  function R(p, fn, cost){ RULES.push([new RegExp(p, "y"), fn, cost || 1]); }
  function V(pre, mid, pieces, open, cost){ /* closed and open forms */
    R(pre + C + mid + F, function(m){ return build(m.groups.c, pieces, m.groups.f); }, cost);
    R(pre + C + mid + "(?![ะัาำิีึืุู็่้๊๋์ๅ])", function(m){ return build(m.groups.c, open || pieces, ""); }, cost);
  }
  R("เ" + C + "็" + T + F, function(m){ return build(m.groups.c, [E], m.groups.f); });
  R("แ" + C + "็" + T + F, function(m){ return build(m.groups.c, [AE], m.groups.f); });
  R("เ" + C + T + "าะ", function(m){ return build(m.groups.c, [EO], ""); });
  V("เ", T + "า", [A, O]);
  V("เ", "ี" + T + "ย", [I, A], [I, YA]);
  V("เ", "ื" + T + "อ", [EU, A]);
  R("เ" + C + "ิ" + T + F, function(m){ return build(m.groups.c, [EU], m.groups.f); });
  R("เ" + C + T + "อะ?", function(m){ return build(m.groups.c, [EO], ""); });
  R("เ" + C + T + "ย", function(m){ return build(m.groups.c, [EO, I], ""); });
  R("เ" + C + T + "ะ", function(m){ return build(m.groups.c, [E], ""); });
  V("เ", T, [E]);
  R("แ" + C + T + "ะ", function(m){ return build(m.groups.c, [AE], ""); });
  V("แ", T, [AE]);
  R("โ" + C + T + "ะ", function(m){ return build(m.groups.c, [O], ""); });
  V("โ", T, [O]);
  R("[ใไ]" + C + T + "ย?", function(m){ return build(m.groups.c, [A, I], ""); });
  V("", "ั" + T + "ว", [U, A]);
  R(C + T + "ว" + F, function(m){ return build(m.groups.c, [U, A], m.groups.f); });
  R(C + "ั" + T + F, function(m){ return build(m.groups.c, [A], m.groups.f); });
  R(C + T + "ะ", function(m){ return build(m.groups.c, [A], ""); });
  V("", T + "า", [A]);
  R(C + T + "ำ", function(m){ return build(m.groups.c, [A], "ม"); });
  V("", "[ิี]" + T, [I]);
  V("", "[ึ]" + T, [EU]);
  V("", "ื" + T + "อ?", [EU]);
  V("", "[ุู]" + T, [U]);
  V("", T + "อ", [EO]);
  R(C + T + F, function(m){ return build(m.groups.c, [O], m.groups.f); }, 1.3);
  R(C + T + "(?![ะัาำิีึืุู็่้๊๋์ๅ])", function(m){ return build(m.groups.c, [A], ""); }, 1.6);
  R("ฤๅ?", function(){ return "르"; });
  var TH = /[฀-๿]/;
  function cands(s, p){ var out = [];
    RULES.forEach(function(r){ r[0].lastIndex = p; var m = r[0].exec(s); if (m){ var k = r[1](m); if (k) out.push([p + m[0].length, k, r[2]]); } });
    return out; }
  function read(text, dict, maxw){
    var out = [], segs = [], parts = String(text).split(/(\s+)/), tot = 0, ok = 0;
    parts.forEach(function(seg){
      if (!seg) return;
      if (!TH.test(seg)){ out.push(seg); return; }
      var n = seg.length, best = new Array(n+1).fill(null); best[0] = {c:0, path:[]};
      for (var p = 0; p < n; p++){ var b = best[p]; if (!b) continue;
        var add = function(e,c,item){ if (e>n) return; var nc = b.c + c; if (!best[e] || nc < best[e].c) best[e] = {c:nc, path:b.path.concat([item])}; };
        var ch = seg[p];
        if (ch === "ฯ"){ add(p+1, 0.1, {t:"x", s:""}); continue; }
        if (!TH.test(ch) || /[๐-๙]/.test(ch)){ add(p+1, 0.2, {t:"x", s:ch}); continue; }
        if (ch === "ๆ"){ add(p+1, 0.1, {t:"rep"}); continue; }
        if (ch === "์" || /[่้๊๋]/.test(ch)){ add(p+1, 0.5, {t:"x", s:""}); continue; }
        for (var e = Math.min(n, p+maxw); e > p; e--){ var w = seg.slice(p,e); if (dict.has(w)) add(e, 1, {t:"d", s:dict.get(w), n:e-p, w:w}); }
        cands(seg,p).forEach(function(c){ add(c[0], 1.6 * c[2], {t:"r", s:c[1], n:c[0]-p}); });
        add(p+1, 8, {t:"u", n:1});
      }
      var path = best[n].path, buf = "", prev = "", lastS = "", lastW = null;
      path.forEach(function(it){
        if (it.t==="x"){ buf += it.s; return; }
        if (it.t==="rep"){ if (lastS){ buf += " " + lastS; prev = "d"; segs.push(lastW); } return; }
        if (it.t==="u"){ tot += 1; prev = "u"; segs.push(null); lastW = null; return; }
        tot += it.n; ok += it.n;
        if (it.t==="d"){ buf += (buf && !/\s$/.test(buf) ? " " : "") + it.s; prev = "d"; lastS = it.s; lastW = it.w; segs.push(it.w); }
        else { buf += (prev==="r" || !buf || /\s$/.test(buf) ? "" : " ") + it.s; prev = "r"; lastS = it.s; lastW = null; segs.push(null); }
      });
      out.push(buf);
    });
    return {rd: out.join("").replace(/\s+([?.!,])/g,"$1").trim(), known: tot ? ok/tot : 0, segs: segs};
  }
  return {read: read};
})();
if (typeof module !== "undefined") module.exports = THRD;
