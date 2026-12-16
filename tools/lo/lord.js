/* v1.80.0 (RYU 2026-12-05 "라오어 독음 안 나온다"): Lao script -> 한글 독음 for machine output. Rules ported from
   tools/lo/source/src/review_tools/tr.py (the app's reading rules: ㅅ계열 ㅆ, ຍ = ㄴ+y, ə 닫힌 ㅡ/열린 ㅓ, ເ-ັ ㅔ, ແ ㅒ …);
   segmentation = cheapest path over app words (exact readings) + rule syllables. */
var LORD = (function(){
  var C0 = "ກຂຄງຈສຊຍດຕຖທນບປຜຝພຟມຢຣລວຫອຮໜໝ", TONE = "່້໊໋";
  var FIN = {"ກ":1,"ງ":21,"ດ":7,"ນ":4,"ບ":17,"ມ":16};
  var L = {"ກ":1,"ຂ":15,"ຄ":15,"ຈ":13,"ສ":10,"ຊ":10,"ດ":3,"ຕ":4,"ຖ":16,"ທ":16,"ນ":2,"ບ":7,"ປ":8,"ຜ":17,"ຝ":17,"ພ":17,"ຟ":17,"ມ":6,"ຣ":5,"ລ":5,"ຫ":18,"ອ":11,"ຮ":18,"ໜ":2,"ໝ":6};
  var A=0,AE=1,YA=2,YAE=3,EO=4,E=5,YEO=6,YE=7,O=8,WA=9,WAE=10,OE=11,YO=12,U=13,WEO=14,WE=15,WI=16,YU=17,EU=18,UI=19,I=20;
  var YG = {}; YG[A]=[YA]; YG[AE]=[YAE]; YG[EO]=[YEO]; YG[E]=[YE]; YG[O]=[YO]; YG[U]=[YU]; YG[I]=[I]; YG[EU]=[EU];
  var WG = {}; WG[A]=[WA]; WG[AE]=[WAE]; WG[EO]=[WEO]; WG[E]=[WE]; WG[I]=[WI]; WG[O]=[O]; WG[U]=[U]; WG[EU]=[EU];
  function H(l,v,t){ return String.fromCharCode(0xAC00 + l*588 + v*28 + (t||0)); }
  function onset(init){
    var i = init === "ຫຼ" ? "ລ" : init.replace("ຼ","");
    if (i.length===2 && i[0]==="ຫ" && "ງຍນມລວ".indexOf(i[1])>=0) i = i[1];
    var cl = null;
    if (i.length===2 && i[1]==="ວ"){ cl="w"; i=i[0]; } else if (i.length===2 && i[1]==="ຣ"){ cl="r"; i=i[0]; }
    var base = i==="ງ" ? [["응",11,null]] : i==="ຍ" ? [["",2,"y"]] : i==="ຢ" ? [["",11,"y"]] : i==="ວ" ? [["",11,"w"]] : [["",L[i],null]];
    var out = [];
    base.forEach(function(b){
      if (cl==="w") out.push([b[0],b[1],"w"]);
      else if (cl==="r") out.push([b[0],b[1],null]);
      else out.push(b);
    });
    return out;
  }
  function build(init,pieces,fin,off){
    var b = onset(init)[0], l = b[1], g = b[2], v0 = pieces[0];
    if (l == null) return "";
    var v = g==null ? v0 : ((g==="y" ? YG : WG)[v0] || [v0])[0];
    /* RYU 2026-12-16: C+ວ+າ = 꾸와/쿠와 (ກວາດ 꾸왇, ຂວາ 쿠와, ຄວາມ 쿠왐), not ㅘ in one syllable and not 꾸아 (that is ◌ວ◌ ua, ກວດ 꾸앋) */
    var pre = ""; if (g==="w" && l!==11 && v0===A){ pre = H(l,U); l = 11; }
    var seq = [[l,v]].concat(pieces.slice(1).map(function(p){ return [11,p]; }), (off||[]).map(function(p){ return [11,p]; }));
    var s = b[0] + pre;
    seq.forEach(function(x,k){ s += H(x[0], x[1], k===seq.length-1 ? fin : 0); });
    return s;
  }
  var T = "["+TONE+"]?", Fc = "[ກງດນບມ]", RULES = [];
  function R(p,fn){ RULES.push([new RegExp(p,"y"), fn]); }
  function fin(m){ var f = m.groups.f; return f ? FIN[f] : 0; }
  function offg(m,p){ var o = m.groups.o; return o==="ຍ" ? [I] : o==="ວ" ? [p && p[p.length-1]===A ? O : U] : null; }
  function make(I_){
    function V3(pre,mid,p){
      R(pre+I_+mid+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,p,fin(m)); });
      R(pre+I_+mid+"(?<o>[ຍວ])", function(m){ return build(m.groups.i,p,0,offg(m,p)); });
      R(pre+I_+mid, function(m){ return build(m.groups.i,p,0); });
    }
    R("ເ"+I_+"[ິີ]"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[EU],fin(m)); });
    R("ເ"+I_+"[ິີ]"+T+"ຍ", function(m){ return build(m.groups.i,[EU],0,[I]); });
    R("ເ"+I_+"[ິີ]"+T, function(m){ return build(m.groups.i,[EO],0)+"ᵚ"; }); /* RYU 2026-12-16: open ເ◌ີ = 어 with small ᵚ (between 어 and 으) */
    V3("ເ","[ຶື]"+T+"ອ",[EU,A]);
    R("ເ"+I_+T+"ົ"+T+"າ", function(m){ return build(m.groups.i,[A,O],0); });
    R("ເ"+I_+T+"າະ", function(m){ return build(m.groups.i,[EO],0); });
    R("ເ"+I_+"ັ"+T+"ຍ", function(m){ return build(m.groups.i,[I,YA],0); });
    R("ເ"+I_+"ັ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[E],fin(m)); });
    R("ເ"+I_+T+"ະ", function(m){ return build(m.groups.i,[E],0); });
    R("ເ"+I_+T+"ຍ", function(m){ return build(m.groups.i,[I,YA],0); });
    V3("ເ",T,[E]);
    R("ແ"+I_+T+"ະ", function(m){ return build(m.groups.i,[AE],0); });
    R("ແ"+I_+"ັ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[AE],fin(m)); });
    V3("ແ",T,[AE]);
    R("ໂ"+I_+T+"ະ", function(m){ return build(m.groups.i,[O],0); });
    V3("ໂ",T,[O]);
    R("[ໄໃ]"+I_+T, function(m){ return build(m.groups.i,[A,I],0); });
    R(I_+"ັ"+T+"ອ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[EO],fin(m)); });
    R(I_+"ັ"+T+"ຽ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[I,YA],fin(m)); });
    R(I_+"ັ"+T+"ວ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[U,A],fin(m)); });
    R(I_+"ັ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[A],fin(m)); });
    R(I_+"ັ"+T+"(?<o>[ຍວ])", function(m){ return build(m.groups.i,[A],0,offg(m,[A])); });
    R(I_+"ົ"+T+"ວະ?", function(m){ return build(m.groups.i,[U,A],0); });
    R(I_+"ົ"+T+"(?<f>"+Fc+")", function(m){ return build(m.groups.i,[O],fin(m)); });
    R(I_+"ົ"+T+"(?<o>[ຍວ])", function(m){ return build(m.groups.i,[O],0,offg(m)); });
    R(I_+T+"ະ", function(m){ return build(m.groups.i,[A],0); });
    V3("",T+"າ",[A]);
    R(I_+T+"(?:ຳ|ໍ"+T+"າ)", function(m){ return build(m.groups.i,[A],16); });
    R(I_+T+"ໍ"+T, function(m){ return build(m.groups.i,[EO],0); });
    V3("","[ິີ]"+T,[I]);
    V3("","[ຶື]"+T,[EU]);
    V3("","[ຸູ]"+T,[U]);
    R(I_+T+"ອ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[EO],fin(m)); });
    R(I_+T+"ອ(?<o>ຍ)", function(m){ return build(m.groups.i,[EO],0,[I]); });
    R(I_+T+"ຽ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[I,YA],fin(m)); });
    R(I_+T+"ຽວ", function(m){ return build(m.groups.i,[I,YA],0,[U]); });
    R(I_+T+"ວ(?<f>"+Fc+")", function(m){ return build(m.groups.i,[U,A],fin(m)); });
    R(I_+T+"ວຍ", function(m){ return build(m.groups.i,[U,A],0,[I]); });
  }
  make("(?<i>(?:ຫ[ງຍນມລວ]|ຫຼ|["+C0+"])ຼ?)");
  make("(?<i>["+C0+"][ວຣ])");
  var LAO = /[຀-໿]/;
  /* RYU 2026-12-16: ລ between vowels = ㄹㄹ (ເວລາ 웰라, ຫຼາຍໆ 라일라이): inside one word an open syllable before ㄹ gets ㄹ 받침 */
  function ll(s){ var a = s.split(""); for (var i = 1; i < a.length; i++){ var x = a[i-1].charCodeAt(0)-0xAC00, y = a[i].charCodeAt(0)-0xAC00;
    if (x>=0 && x<11172 && y>=0 && y<11172 && Math.floor(y/588)===5 && x%28===0) a[i-1] = String.fromCharCode(0xAC00 + x + 8); } return a.join(""); }
  function cands(s,p){ var out = [];
    RULES.forEach(function(r){ r[0].lastIndex = p; var m = r[0].exec(s); if (m){ var k = r[1](m); if (k) out.push([p + m[0].length, k]); } });
    return out; }
  /* text -> reading; dict = Map(lao word -> reading); returns {rd, known (0..1)} */
  function read(text, dict, maxw){
    var out = [], segs = [], rds = [], parts = String(text).split(/(\s+)/);
    var tot = 0, ok = 0;
    parts.forEach(function(seg){
      if (!seg) return;
      if (!LAO.test(seg)){ out.push(seg); return; }
      var n = seg.length, best = new Array(n+1).fill(null); best[0] = {c:0, path:[]};
      for (var p = 0; p < n; p++){ var b = best[p]; if (!b) continue;
        var add = function(e,c,item){ if (e>n) return; var nc = b.c + c; if (!best[e] || nc < best[e].c) best[e] = {c:nc, path:b.path.concat([item])}; };
        var ch = seg[p];
        if (!LAO.test(ch) || /[໐-໙]/.test(ch)){ add(p+1, 0.2, {t:"x", s:ch}); continue; }
        if (ch === "ໆ"){ add(p+1, 0.1, {t:"rep"}); continue; }
        for (var e = Math.min(n, p+maxw); e > p+1; e--){ var w = seg.slice(p,e); if (dict.has(w)) add(e, 1, {t:"d", s:dict.get(w), n:e-p, w:w}); }
        if (dict.has(ch)) add(p+1, 1, {t:"d", s:dict.get(ch), n:1, w:ch});
        cands(seg,p).forEach(function(c){ add(c[0], 1.6, {t:"r", s:c[1], n:c[0]-p, src:seg.slice(p,c[0])}); });
        add(p+1, 8, {t:"u", n:1});
      }
      var path = best[n].path, buf = "", prev = "", lastS = "", lastW = null;
      path.forEach(function(it, k){
        if (it.t==="x"){ buf += it.s; prev = "x"; return; }
        if (it.t==="rep"){ if (lastS){ buf += " " + lastS; prev = "d"; segs.push(lastW); rds.push(lastS); } return; }
        if (it.t==="u"){ tot += 1; prev = "u"; segs.push(null); rds.push(null); lastW = null; return; }
        tot += it.n; ok += it.n;
        if (it.t==="d"){ buf += (buf && !/\s$/.test(buf) ? " " : "") + it.s; prev = "d"; lastS = it.s; lastW = it.w; segs.push(it.w); rds.push(it.s); }
        else { var s1 = it.s;
          buf += (prev==="r" || !buf || /\s$/.test(buf) ? "" : " ") + s1; prev = "r"; lastS = s1; lastW = it.src || null; segs.push(it.src || null); rds.push(s1); }
      });
      out.push(ll(buf));
    });
    return {rd: out.join("").replace(/\s+([?.!,])/g,"$1").trim(), known: tot ? ok/tot : 0, segs: segs, rds: rds};
  }
  return {read: read};
})();
if (typeof module !== "undefined") module.exports = LORD;
