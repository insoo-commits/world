// World map picture for the intro before a language is chosen (img/world/). Needs: npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1
// node map.mjs W H lon0 lon1 lat0 lat1 dotStep > out.svg  (used: 1920 1080 -15 190 -40 70 12 = wide; 900 1500 20 140 -30 60 10 = phone), then screenshot the SVG to JPG
import fs from "fs"; import {feature} from "topojson-client"; import {geoEquirectangular, geoContains} from "d3-geo";
const topo = JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json"));
const land = feature(topo, topo.objects.land);
const [W, H, lon0, lon1, lat0, lat1, step] = process.argv.slice(2).map(Number);
const k = W / (lon1 - lon0), latc = (lat0 + lat1) / 2;
const proj = ll => [(ll[0] - lon0) * k, H / 2 - (ll[1] - latc) * k]; proj.invert = p => [p[0] / k + lon0, latc - (p[1] - H / 2) / k];
// fitExtent on a polygon with lat lines straight in equirect works fine
let dots = "";
for (let y = step/2; y < H; y += step) for (let x = step/2; x < W; x += step) {
  const ll = proj.invert([x, y]); if (ll[1] > -57 && ll[1] < 80 && geoContains(land, ll)) dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(step*0.28).toFixed(1)}"/>`;
}
const P = {kr:[126.98,37.57], lo:[102.6,17.97], th:[100.5,13.75], km:[104.92,11.55], rw:[30.06,-1.95], sw:[39.28,-6.8], bn:[90.41,23.81], vi:[105.85,21.03], ne:[85.32,27.72], id:[106.85,-6.21], mn:[106.92,47.92], en:[120.98,14.6], es:[269.49,14.63], el:[23.73,37.98], zh:[116.40,39.90], ja:[139.69,35.68]};   // en: Manila (the Philippines)   // es: Guatemala City, -90.51° written as 269.49° (east across the Pacific)
const C = {lo:"#F2A65A", th:"#F07895", km:"#B79BE8", rw:"#5CC3F0", sw:"#5FD39A", bn:"#F2D45C", vi:"#EE6A4E", ne:"#8FA6F2", id:"#B8E05C", mn:"#E58BE0", en:"#9EE7FF", es:"#4FE3D8", el:"#E8F0FF", zh:"#FFE08A", ja:"#FFB3D1"};
const [kx, ky] = proj(P.kr);
let arcs = "", pins = "";
for (const k of ["lo","th","km","rw","sw","bn","vi","ne","id","mn","en","es","el","zh","ja"]) { let [x, y] = proj(P[k]);
  if (x > W - step * 1.4) x = W - step * 1.4;   // beyond the right edge (Central America): the pin sits on the edge, its arc points that way
  const mx = (kx + x) / 2, my = Math.min(ky, y) - Math.abs(kx - x) * 0.22;
  arcs += `<path d="M${kx},${ky} Q${mx},${my} ${x},${y}" stroke="${C[k]}" stroke-opacity=".85" stroke-width="${step*0.28}" fill="none" stroke-dasharray="${step*0.9} ${step*0.6}" stroke-linecap="round"/>`;
  pins += `<circle cx="${x}" cy="${y}" r="${step*2.4}" fill="${C[k]}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${step*1.1}" fill="${C[k]}" stroke="#fff" stroke-width="${step*0.3}"/>`; }
pins += `<circle cx="${kx}" cy="${ky}" r="${step*2.6}" fill="#fff" opacity=".2"/><circle cx="${kx}" cy="${ky}" r="${step*1.2}" fill="#fff"/><circle cx="${kx}" cy="${ky}" r="${step*0.55}" fill="#E5484D"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><radialGradient id="g" cx="62%" cy="40%" r="75%"><stop offset="0" stop-color="#1F5F7A"/><stop offset=".55" stop-color="#123A55"/><stop offset="1" stop-color="#0A1F33"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/><g fill="#BFE3F2" fill-opacity=".38">${dots}</g>${arcs}${pins}</svg>`;
process.stdout.write(svg);
