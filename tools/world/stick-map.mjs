// PC sticky menu bar side maps (v1.65.0, RYU 2026-12-04 chose option B): left = small dotted world with the country's pin, right = dashed route Korea -> the country.
// Needs (in tools/world): npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1   Run: node stick-map.mjs ../../img/stick
// Writes <code>-w.svg and <code>-r.svg. Colours are stand-ins that index.html swaps for the theme's colours at run time:
// #010101 dots (accent), #020202 route + Korea pin (accent), #030303 pin ring (sheet), #040404 names (muted), #050505 name halo (bar colour).
// New language: add it to P and NM, rerun.
import fs from "fs"; import {feature} from "topojson-client"; import {geoContains} from "d3-geo";
const T=JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json"));const land=feature(T,T.objects.land);
const P={kr:[126.98,37.57],lo:[102.6,17.97],th:[100.5,13.75],km:[104.92,11.55],vi:[105.85,21.03],id:[106.85,-6.21],ne:[85.32,27.72],bn:[90.41,23.81],mn:[106.92,47.92],sw:[39.28,-6.8],rw:[30.06,-1.95],en:[120.98,14.6],es:[270.8,13.69],el:[23.73,37.98],zh:[116.40,39.90],ja:[139.69,35.68]};
const NM={lo:"라오스",th:"태국",km:"캄보디아",vi:"베트남",id:"인도네시아",ne:"네팔",bn:"방글라데시",mn:"몽골",sw:"탄자니아",rw:"르완다",en:"필리핀",es:"중미",el:"그리스",zh:"중국",ja:"일본"};
const OUT=process.argv[2]||".";
const has=(lon,lat)=>{const l=lon>180?lon-360:lon<-180?lon+360:lon;return lat>-57&&lat<80&&geoContains(land,[l,lat])};
const dots=(rows,W,f)=>{let d="";for(let r=0;r<rows;r++)for(let q=0;q<W;q++){const [lon,lat]=f(q+.5,r+.5);if(has(lon,lat))d+=`<circle cx="${q+.5}" cy="${r+.5}" r=".36"/>`}return d};
// the world (same for every language, only the pin moves): 20 rows from 76N to 56S, left edge 160W
const RW=20,DW=132/RW,WW=Math.round(360/DW),WD=dots(RW,WW,(x,y)=>[-160+x*DW,76-y*DW]);
for(const c of Object.keys(NM)){
  const b=P[c];const px=(((b[0]+160)%360+360)%360)/DW,py=(76-b[1])/DW;
  fs.writeFileSync(`${OUT}/${c}-w.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${RW}"><g fill="#010101" fill-opacity=".5">${WD}</g><circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="1.5" fill="#F2B200" opacity=".3"/><circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r=".62" fill="#F2B200" stroke="#030303" stroke-width=".22"/></svg>\n`);
  // the route: 18 rows over the two places' latitudes (x1.9), at least 56 columns wide, 10 columns of room for a name at each end; the curve never leaves the top
  const a=P.kr,lo0=Math.min(a[0],b[0]),lo1=Math.max(a[0],b[0]),la0=Math.min(a[1],b[1]),la1=Math.max(a[1],b[1]);
  const rows=18,span=Math.max(la1-la0,10)*1.9,dl=span/rows,top=(la0+la1)/2+span/2;
  const pad=Math.max(10,(56-(lo1-lo0)/dl)/2),L=lo0-dl*pad,W=Math.round((lo1-lo0)/dl+2*pad);
  const d=dots(rows,W,(x,y)=>[L+x*dl,top-y*dl]);
  const pr=ll=>[(ll[0]-L)/dl,(top-ll[1])/dl];const[kx,ky]=pr(a),[tx,ty]=pr(b);const mx=(kx+tx)/2,my=Math.max(Math.min(ky,ty)-Math.hypot(kx-tx,ky-ty)*.3,(4-ky-ty)/2);
  const e=kx>tx,off=e?1.6:-1.6,f=n=>n.toFixed(2);
  fs.writeFileSync(`${OUT}/${c}-r.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${rows}"><g fill="#010101" fill-opacity=".5">${d}</g><path d="M${f(kx)},${f(ky)} Q${f(mx)},${f(my)} ${f(tx)},${f(ty)}" stroke="#020202" stroke-width=".32" fill="none" stroke-dasharray=".9 .7" stroke-linecap="round"/><circle cx="${f(kx)}" cy="${f(ky)}" r=".7" fill="#020202"/><circle cx="${f(tx)}" cy="${f(ty)}" r="1.7" fill="#F2B200" opacity=".3"/><circle cx="${f(tx)}" cy="${f(ty)}" r=".8" fill="#F2B200" stroke="#030303" stroke-width=".25"/><g font-family="IBM Plex Sans KR,Noto Sans KR,sans-serif" font-weight="700" font-size="3.1" fill="#040404" stroke="#050505" stroke-width=".9" paint-order="stroke" stroke-linejoin="round"><text x="${f(kx+off)}" y="${f(ky+.75)}" text-anchor="${e?"start":"end"}">한국</text><text x="${f(tx-off)}" y="${f(ty+.75)}" text-anchor="${e?"end":"start"}">${NM[c]}</text></g></svg>\n`);
}
