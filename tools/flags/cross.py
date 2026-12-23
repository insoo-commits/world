# v1.52.0 RYU 2026-12-01: hero badge = the chosen language's country flag crossed with the Korean flag.
# Writes img/flag/x-<lang>.svg (100x100). Run: python3 tools/flags/cross.py
# SpeakWorld v1.26.0: same tool as JeyCampus (kor-app-en tools/flags/cross.py) plus th km id mn sw rw es.
import math, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "img", "flag")
def star(cx, cy, R, r=None, n=5, rot=-90):
    r = r or R*0.382; p = []
    for i in range(2*n):
        a = math.radians(rot + i*180/n); rr = R if i % 2 == 0 else r
        p.append(f"{cx+rr*math.cos(a):.2f},{cy+rr*math.sin(a):.2f}")
    return " ".join(p)
# rectangular flags, 150 x 100
def kr():
    R = 25
    s = '<rect width="150" height="100" fill="#fff"/>'
    s += f'<g transform="translate(75 50) rotate(33.69)"><circle r="{R}" fill="#0047A0"/><path d="M{-R} 0 A{R} {R} 0 0 1 {R} 0 A{R/2} {R/2} 0 0 0 0 0 A{R/2} {R/2} 0 0 1 {-R} 0Z" fill="#CD2E3A"/></g>'
    def tri(ang, pat):
        L, T, G, d0 = 25, 4.2, 2.1, 37; g = ''
        for i, solid in enumerate(pat):
            d = d0 + i*(T+G)
            if solid: g += f'<rect x="{-L/2}" y="{-d-T}" width="{L}" height="{T}"/>'
            else:
                w = (L-2.1)/2
                g += f'<rect x="{-L/2}" y="{-d-T}" width="{w}" height="{T}"/><rect x="{L/2-w}" y="{-d-T}" width="{w}" height="{T}"/>'
        return f'<g transform="translate(75 50) rotate({ang})">{g}</g>'
    a = 56.31
    return s + '<g fill="#111">' + tri(-a, [1,1,1]) + tri(a, [0,1,0]) + tri(180-a, [0,0,0]) + tri(180+a, [1,0,1]) + '</g>'
F = {"kr": kr()}
F["zh"] = '<rect width="150" height="100" fill="#EE1C25"/>' + f'<polygon points="{star(25,25,15)}" fill="#FFFF00"/>' + "".join(
    f'<polygon points="{star(x,y,5,rot=math.degrees(math.atan2(25-y,25-x)))}" fill="#FFFF00"/>' for x, y in [(50,10),(60,20),(60,35),(50,45)])
F["vi"] = '<rect width="150" height="100" fill="#DA251D"/>' + f'<polygon points="{star(75,52,30)}" fill="#FFCD00"/>'
F["my"] = '<rect width="150" height="100" fill="#34B233"/><rect width="150" height="33.4" fill="#FECB00"/><rect y="66.6" width="150" height="33.4" fill="#EA2839"/>' + f'<polygon points="{star(75,56,38)}" fill="#fff"/>'
uz = '<rect width="150" height="100" fill="#fff"/><rect width="150" height="33" fill="#0099B5"/><rect y="67" width="150" height="33" fill="#1EB53A"/><rect y="33" width="150" height="2.2" fill="#CE1126"/><rect y="64.8" width="150" height="2.2" fill="#CE1126"/>'
uz += '<circle cx="20" cy="16.5" r="10" fill="#fff"/><circle cx="24" cy="16.5" r="8.6" fill="#0099B5"/>'
for y, n in [(8,3),(16.5,4),(25,5)]:
    for i in range(n): uz += f'<polygon points="{star(66-i*7.5,y,2.8)}" fill="#fff"/>'
F["uz"] = uz
F["lo"] = '<rect width="150" height="100" fill="#002868"/><rect width="150" height="25" fill="#CE1126"/><rect y="75" width="150" height="25" fill="#CE1126"/><circle cx="75" cy="50" r="20" fill="#fff"/>'
F["bn"] = '<rect width="150" height="100" fill="#006A4E"/><circle cx="67" cy="50" r="27" fill="#F42A41"/>'
# English: several countries -> a blue flag with a white globe
F["en"] = '<rect width="150" height="100" fill="#1D4F91"/><g fill="none" stroke="#fff" stroke-width="3.2"><circle cx="75" cy="50" r="30"/><ellipse cx="75" cy="50" rx="13" ry="30"/><path d="M45 50H105M49 35H101M49 65H101M75 20V80"/></g>'
# Nepal: pennant (non-rectangular), drawn inside the 150x100 box from the pole side
moon = f'<path d="M14 40 A11 11 0 0 0 36 40 A11 7 0 0 1 14 40Z" fill="#fff"/><polygon points="{star(25,45,6,3.2,8)}" fill="#fff"/>'
sun = f'<polygon points="{star(25,74,10,5.6,12)}" fill="#fff"/>'
F["ne"] = '<path d="M2 2 L62 42 H24 L62 98 H2Z" fill="#003893"/><path d="M6 9 L50 39 H15 L52 94 H6Z" fill="#DC143C"/>' + moon + sun

# SpeakWorld extra countries (v1.26.0)
F["th"] = '<rect width="150" height="100" fill="#fff"/><rect width="150" height="16.7" fill="#A51931"/><rect y="83.3" width="150" height="16.7" fill="#A51931"/><rect y="33.3" width="150" height="33.4" fill="#2D2A4A"/>'
aw = '<g fill="#fff"><rect x="49" y="62" width="52" height="5"/><rect x="53" y="56" width="44" height="6"/>'
for x, top in [(57,44),(93,44),(66,38),(84,38)]:
    aw += f'<path d="M{x-4} 56 V{top+6} L{x} {top} L{x+4} {top+6} V56Z"/>'
aw += '<path d="M69 56 V36 L75 26 L81 36 V56Z"/></g>'
F["km"] = '<rect width="150" height="100" fill="#E00025"/><rect width="150" height="25" fill="#032EA1"/><rect y="75" width="150" height="25" fill="#032EA1"/>' + aw
F["id"] = '<rect width="150" height="100" fill="#fff"/><rect width="150" height="50" fill="#E70011"/>'
g = "#FFD900"
soy = (f'<g fill="{g}" transform="translate(25 50) scale(.82) translate(-50 -48)"><path d="M50 14 C53 18 54 21 50 26 C46 21 47 18 50 14Z"/><path d="M44 20 C46 23 46 25 44 27 C42 25 42 23 44 20Z"/><path d="M56 20 C58 23 58 25 56 27 C54 25 54 23 56 20Z"/><circle cx="50" cy="33" r="4.5"/>'
       '<path d="M43.5 37.5 A6.5 6.5 0 0 0 56.5 37.5 A6.5 4.2 0 0 1 43.5 37.5Z"/><path d="M43 44 H57 L50 50Z"/><rect x="43" y="52" width="14" height="2.8"/><circle cx="50" cy="63" r="7"/><rect x="43" y="71.5" width="14" height="2.8"/><path d="M43 76.5 H57 L50 82Z"/><rect x="36" y="52" width="4" height="30"/><rect x="60" y="52" width="4" height="30"/>'
       '<path d="M50 56 A3.5 3.5 0 0 1 50 63 A3.5 3.5 0 0 0 50 70 A7 7 0 0 1 50 56Z" fill="#C4272F"/></g>')
F["mn"] = '<rect width="150" height="100" fill="#C4272F"/><rect x="50" width="50" height="100" fill="#015197"/>' + soy
F["sw"] = '<rect width="150" height="100" fill="#00A3DD"/><path d="M0 0 H150 L0 100Z" fill="#1EB53A"/><path d="M-5 103 L155 -3" stroke="#FCD116" stroke-width="40"/><path d="M-5 103 L155 -3" stroke="#000" stroke-width="27"/>'
rays = "".join(f'<path d="M122 25 L{122+15*math.cos(math.radians(a-4)):.2f} {25+15*math.sin(math.radians(a-4)):.2f} L{122+15*math.cos(math.radians(a+4)):.2f} {25+15*math.sin(math.radians(a+4)):.2f}Z"/>' for a in range(0, 360, 15))
F["rw"] = f'<rect width="150" height="100" fill="#00A1DE"/><rect y="50" width="150" height="25" fill="#FAD201"/><rect y="75" width="150" height="25" fill="#20603D"/><g fill="#E5BE01">{rays}</g><circle cx="122" cy="25" r="8" fill="#00A1DE"/><circle cx="122" cy="25" r="6.4" fill="#E5BE01"/>'
F["es"] = '<rect width="150" height="100" fill="#0067C6"/><rect y="33" width="150" height="34" fill="#fff"/><circle cx="95" cy="44" r="5" fill="#F5B301"/><path d="M45 67 L62 47 L68 53 L78 40 L90 53 L97 47 L110 67Z" fill="#4E7A1E"/><path d="M74.5 44.5 L78 40 L81.5 44.5 L79.5 46 L78 44 L76.5 46Z" fill="#fff"/>'
WAVE = "M0 0 Q37.5 -9 75 0 T150 0 V100 Q112.5 109 75 100 T0 100Z"
# el (v1.43.0): Greece, nine blue and white stripes with a white cross in the blue canton
F["el"] = '<rect width="150" height="100" fill="#0D5EAF"/><rect y="11.11" width="150" height="11.11" fill="#fff"/><rect y="33.33" width="150" height="11.11" fill="#fff"/><rect y="55.56" width="150" height="11.11" fill="#fff"/><rect y="77.78" width="150" height="11.11" fill="#fff"/><rect width="55.56" height="55.56" fill="#0D5EAF"/><rect y="22.22" width="55.56" height="11.11" fill="#fff"/><rect x="22.22" width="11.11" height="55.56" fill="#fff"/>'
def _cn():
    g = f'<polygon points="{star(25, 25, 15)}"/>'
    for x, y in [(50, 10), (60, 20), (60, 35), (50, 45)]:
        g += f'<polygon points="{star(x, y, 5, rot=math.degrees(math.atan2(25 - y, 25 - x)))}"/>'
    return '<rect width="150" height="100" fill="#EE1C25"/><g fill="#FFFF00">' + g + '</g>'
F["zh"] = _cn()
# ja: Japan, a crimson disc on white (disc = 3/5 of the height)
F["ja"] = '<rect width="150" height="100" fill="#fff"/><circle cx="75" cy="50" r="30" fill="#BC002D"/>'
def flag(code, x, y, ang, w, mirror, cid):
    s = w/150
    body = F[code]
    clip = f'<clipPath id="{cid}"><path d="{WAVE}"/></clipPath>' if code != "ne" else ""
    inner = f'<g clip-path="url(#{cid})">{body}</g>' if clip else body
    sh = f'<path d="{WAVE}" fill="rgba(0,0,0,.18)" transform="translate(4 5)"/>' if code != "ne" else ""
    edge = f'<path d="{WAVE}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>' if code != "ne" else ""
    gloss = '<path d="M0 0 Q37.5 -9 75 0 T150 0 V30 Q75 14 0 38Z" fill="rgba(255,255,255,.18)"/>' if code != "ne" else ""
    m = " scale(-1 1) translate(-150 0)" if mirror and code != "ne" else (" scale(-1 1) translate(-64 0)" if mirror else "")
    return clip, f'<g transform="translate({x} {y}) rotate({ang}) scale({s}){m}">{sh}{inner}{gloss}{edge}</g>'
def cross(code):
    # two poles crossing near the bottom; Korea flies to the left, the other country to the right
    cl1, k = flag("kr", 48, 22, -13, 43, True, "wk")
    cl2, o = flag(code, 52, 22, 13, 43, False, "wo")
    k = k.replace(f'translate(48 22) rotate(-13) scale({43/150})', f'translate(48 22) rotate(-13) scale({43/150}) translate(-150 0)')
    poles = ('<g stroke-linecap="round"><path d="M66 84 L47 19" stroke="#7A5230" stroke-width="3"/><path d="M34 84 L53 19" stroke="#7A5230" stroke-width="3"/></g>'
             '<circle cx="47" cy="18" r="3" fill="#E3B341"/><circle cx="53" cy="18" r="3" fill="#E3B341"/>')
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' + cl1 + cl2 + '</defs>'
            + poles + k + o + '</svg>')
for c in ["lo", "th", "km", "vi", "id", "ne", "bn", "mn", "sw", "rw", "en", "es", "el", "zh", "ja"]:
    open(os.path.join(OUT, f"x-{c}.svg"), "w").write(cross(c))
for c, v in F.items():
    open(os.path.join("/tmp/claude-0/s", f"r-{c}.svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -10 160 120">{v}</svg>')
