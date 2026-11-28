"""Download a Wikimedia Commons photo for a country page and print its credit line.
   python3 tools/core/getpic.py "File:Name.jpg" img/bd/river.jpg
   Saves an 800px-wide JPEG (height cut to 450-600px, centre) and prints "사진: 작가 · 라이선스" for src/pics.txt."""
import sys, json, re, io, time, urllib.request, urllib.parse
from PIL import Image
UA = {"User-Agent": "SpeakWorldPhotoPicker/0.1 (https://github.com/insoo-commits/world)"}
def get(u):
    for i in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e:
            print("retry", getattr(e, "code", e), file=sys.stderr); time.sleep(5 * (i + 1))
    raise SystemExit("download failed: " + u)
title, out = sys.argv[1], sys.argv[2]
if not title.startswith("File:"): title = "File:" + title
q = urllib.parse.urlencode(dict(format="json", action="query", titles=title, prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=960))
p = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
ii = p["imageinfo"][0]; m = ii["extmetadata"]
lic = m["LicenseShortName"]["value"]
artist = re.sub(r"\s+", " ", re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", ""))).strip()
artist = re.sub(r"^(Own work by |Photo by )", "", artist)[:40] or "Wikimedia Commons"
url = ii.get("thumburl") or ii["url"]
im = Image.open(io.BytesIO(get(url.replace("thumb.wikimedia.org", "upload.wikimedia.org").split("?")[0]))).convert("RGB")
w = 800; h = round(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
H = min(600, max(450, h))
if h > H: t = (h - H) // 2; im = im.crop((0, t, w, t + H))
im.save(out, "JPEG", quality=76, optimize=True, progressive=True)
print(f"사진: {artist} · {lic}")
