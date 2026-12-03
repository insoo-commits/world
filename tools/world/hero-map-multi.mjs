// SpeakWorld hero map for a language spoken in many countries (RYU 2026-12-03): Korea -> 2-3 yellow pins, no country names.
// Needs the same packages as hero-map.mjs. Run: node hero-map-multi.mjs ../../img/hero
import fs from "fs"; import {feature} from "topojson-client"; import {geoContains} from "d3-geo";
const topo=JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json")); const land=feature(topo,topo.objects.land);
const KR=[126.98,37.57];
// D = destinations, F = points the frame must hold (others come in from the edge)
const EN=[[120.98,14.6],[36.82,-1.29],[77.21,28.61]], ES=[[269.49,14.63],[270.8,13.69],[273.75,12.13]];   // en = Philippines, East Africa, South Asia; es = Guatemala, El Salvador, Nicaragua (the app's own lead text)
const M={en:{D:EN,F:EN}};
const OUT=process.argv[2]||"."; fs.mkdirSync(OUT,{recursive:true});
for(const [sfx,W,H,bx0,bx1,by0,by1,nx] of [["",1400,320,.42,.76,.12,.6,150],["p",640,400,.4,.8,.14,.6,58]])
for(const [c,m] of Object.entries(M)){
  const pts=[KR,...m.F],x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
  const k=Math.min((bx1-bx0)*W/(x1-x0),(by1-by0)*H/(y1-y0)),L=(x0+x1)/2-(bx0+bx1)/2*W/k,T=(y0+y1)/2+(by0+by1)/2*H/k;
  const pr=ll=>[(ll[0]-L)*k,(T-ll[1])*k],st=W/nx,s=st;let d="";
  for(let y=st/2;y<H;y+=st)for(let x=st/2;x<W;x+=st){const lon=L+x/k,lat=T-y/k;let lo=((lon+180)%360+360)%360-180;
    if(lat>-57&&lat<80&&geoContains(land,[lo,lat]))d+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(st*.27).toFixed(2)}"/>`;}
  const [kx,ky]=pr(KR);let routes="",pins="",qx=0,qy=0;
  m.D.forEach((b,i)=>{const [tx,ty]=pr(b),mx=(kx+tx)/2,my=Math.min(ky,ty)-Math.hypot(kx-tx,ky-ty)*[.22,.06,.3][i];qx+=mx;qy+=my;
    routes+=`<path d="M${kx.toFixed(1)},${ky.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}" stroke="#fff" stroke-opacity=".75" stroke-width="${s*.26}" fill="none" stroke-dasharray="${s*.9} ${s*.7}" stroke-linecap="round"/>`;
    pins+=`<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${s*2.4}" fill="#F2B200" opacity=".22"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${s*.85}" fill="#F2B200" stroke="#fff" stroke-width="${s*.3}"/>`;});
  qx/=m.D.length;qy/=m.D.length;
  const vx=kx-qx,vy=ky-qy,n=Math.hypot(vx,vy)||1,ux=vx/n,uy=vy/n,an=ux>.35?"start":ux<-.35?"end":"middle";
  const lab=`<text x="${(kx+ux*s*2.6).toFixed(1)}" y="${(ky+uy*s*2.6+s*.75+(an==="middle"&&uy>0?s*.6:0)).toFixed(1)}" text-anchor="${an}" opacity=".85">한국</text>`;
  fs.writeFileSync(`${OUT}/map${sfx}-${c}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<g fill="#fff" fill-opacity=".26">${d}</g>${routes}
<circle cx="${kx}" cy="${ky}" r="${s*1.9}" fill="#fff" opacity=".18"/><circle cx="${kx}" cy="${ky}" r="${s*.85}" fill="#fff"/>${pins}
${sfx?"":`<g font-family="IBM Plex Sans KR,Noto Sans KR,sans-serif" font-weight="700" font-size="${s*2.2}" fill="#fff">${lab}</g>`}
</svg>`);}
