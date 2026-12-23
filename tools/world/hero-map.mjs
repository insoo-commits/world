// Main page hero background (v1.37.0, RYU 2026-12-03 chose option C): dotted world map + dashed route Korea -> the language's country.
// Needs (in tools/world): npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1   Run: node hero-map.mjs ../../img/hero
// en = many countries: hero-map-multi.mjs (RYU 2026-12-03). es = one route labelled 중미 (Guatemala·El Salvador·Nicaragua sit together).
// Writes map-<code>.svg (PC/iPad, with labels) and mapp-<code>.svg (phone, no labels). New language: add it to P and NM.
import fs from "fs"; import {feature} from "topojson-client"; import {geoContains} from "d3-geo";
const land = feature(JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json")), JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json")).objects.land);
const P = {kr:[126.98,37.57], lo:[102.6,17.97], th:[100.5,13.75], km:[104.92,11.55], rw:[30.06,-1.95], sw:[39.28,-6.8], bn:[90.41,23.81], vi:[105.85,21.03], ne:[85.32,27.72], id:[106.85,-6.21], mn:[106.92,47.92], en:[120.98,14.6], es:[270.8,13.69], el:[23.73,37.98], zh:[116.40,39.90], ja:[139.69,35.68]};
const OUT=process.argv[2]||".";
const NM={lo:"라오스",th:"태국",km:"캄보디아",rw:"르완다",sw:"탄자니아",bn:"방글라데시",vi:"베트남",ne:"네팔",id:"인도네시아",mn:"몽골",es:"중미",el:"그리스",zh:"중국",ja:"일본"};
for (const [sfx,W,H,bx0,bx1,by0,by1,nx] of [["",1400,320,.56,.84,.1,.46,150],["p",640,400,.58,.84,.12,.44,58]])
for (const c of Object.keys(NM)){
  const a=P.kr,b=P[c]; const dx=Math.max(Math.abs(a[0]-b[0]),4), dy=Math.max(Math.abs(a[1]-b[1]),4);
  const k=Math.min((bx1-bx0)*W/dx,(by1-by0)*H/dy);
  const cxp=(bx0+bx1)/2*W, cyp=(by0+by1)/2*H, cl=(a[0]+b[0])/2, ct=(a[1]+b[1])/2;
  const L=cl-cxp/k, T=ct+cyp/k;
  const pr=ll=>[(ll[0]-L)*k,(T-ll[1])*k];
  const st=W/nx; let d="";
  for(let y=st/2;y<H;y+=st)for(let x=st/2;x<W;x+=st){const lon=L+x/k,lat=T-y/k;let lo=lon>180?lon-360:lon; if(lat>-57&&lat<80&&geoContains(land,[lo,lat]))d+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(st*.27).toFixed(2)}"/>`;}
  const [kx,ky]=pr(a),[tx,ty]=pr(b); const mx=(kx+tx)/2,my=Math.min(ky,ty)-Math.hypot(kx-tx,ky-ty)*.28;
  const s=st;
  // each name sits on the side of its pin away from where the dashed route leaves it (away from the curve's control point), so the route never crosses a name
  const lab=(x,y,qx,qy,t,ex)=>{const vx=x-qx,vy=y-qy,n=Math.hypot(vx,vy)||1,ux=vx/n,uy=vy/n,lx=x+ux*s*2.6,ly=y+uy*s*2.6+s*.75,an=ux>.35?"start":ux<-.35?"end":"middle";return `<text x="${lx.toFixed(1)}" y="${(ly+(an==="middle"&&uy>0?s*.6:0)).toFixed(1)}" text-anchor="${an}"${ex}>${t}</text>`};
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<g fill="#fff" fill-opacity=".26">${d}</g>
<path d="M${kx},${ky} Q${mx},${my} ${tx},${ty}" stroke="#fff" stroke-opacity=".9" stroke-width="${s*.32}" fill="none" stroke-dasharray="${s*.9} ${s*.7}" stroke-linecap="round"/>
<circle cx="${kx}" cy="${ky}" r="${s*1.9}" fill="#fff" opacity=".18"/><circle cx="${kx}" cy="${ky}" r="${s*.85}" fill="#fff"/>
<circle cx="${tx}" cy="${ty}" r="${s*3.2}" fill="#F2B200" opacity=".22"/><circle cx="${tx}" cy="${ty}" r="${s*1.9}" fill="#F2B200" opacity=".35"/><circle cx="${tx}" cy="${ty}" r="${s*1.05}" fill="#F2B200" stroke="#fff" stroke-width="${s*.35}"/>
${sfx?"":`<g font-family="IBM Plex Sans KR,Noto Sans KR,sans-serif" font-weight="700" font-size="${s*2.2}" fill="#fff">${lab(kx,ky,mx,my,"한국",' opacity=".85"')}${lab(tx,ty,mx,my,NM[c],"")}</g>`}
</svg>`;
  fs.writeFileSync(`${OUT}/map${sfx}-${c}.svg`,svg);
}
