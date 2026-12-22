"""Lao clips with a 0.35 s pause at every written space (RYU 2026-12-09, again 2026-12-22).
python3 tools/lo/add/pause.py plan.json outdir
plan.json = {"tts": [{file, voice, text, gap}]} from build.js; gap = the TTS text with ", " at each space that needs a pause.
Items without a ", " in gap are voiced as they are. The pause goes where Edge TTS says the phrase ends (WordBoundary),
at the quietest spot there; the longest silence of the clip is often inside a word, so never pick by length.
Use this for EVERY re-voicing of Lao sentences: v1.210.1-3 used plain text and lost 420 pauses.
Needs edge-tts, numpy, soundfile, ffmpeg."""
import asyncio, io, json, os, re, ssl, subprocess, sys
import numpy as np, soundfile as sf
import edge_tts, edge_tts.communicate as ec

CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA): ec._SSL_CTX = ssl.create_default_context(cafile=CA)
PAUSE, SR, H, QUIET = 0.35, 24000, 240, -40  # seconds, Hz, samples per 10 ms frame, dB
clean = lambda s: re.sub(r"[\s,.!?…:‘’–-]", "", s)

def cuts(x, words, gap):
    """[(start, end)] frames of the silence at each ', ' of gap."""
    m = len(x) // H
    db = 20 * np.log10(np.sqrt((x[:m * H].reshape(m, H) ** 2).mean(1) + 1e-12))
    out, want = [], 0
    for part in gap.split(", ")[:-1]:
        want += len(clean(part)); got = 0; hit = None
        for (o, d, w), nxt in zip(words, words[1:]):
            got += len(clean(w))
            if got == want: hit = (o + d, nxt[0])
        if not hit: raise ValueError("no word boundary after " + part)
        a, b = max(0, int(hit[0] * 100) - 6), min(m, int(hit[1] * 100) + 8)
        best, i = (0, 0), a
        while i < b:
            j = i
            while j < b and db[j] < QUIET: j += 1
            if j - i > best[1] - best[0]: best = (i, j)
            i = max(j, i + 1)
        if best[0] == best[1]: i = a + int(db[a:b].argmin()); best = (i, i + 1)
        s, e = best
        while e < m and db[e] < QUIET: e += 1
        while s > 0 and db[s - 1] < QUIET: s -= 1
        out.append((s, e))
    return out

def pad(x, cs):
    out, p = [], 0
    for s, e in cs:
        mid = (s + e) // 2 * H; seg = x[p:mid].copy()
        if e - s < 3: seg[-120:] *= np.linspace(1, 0, 120)  # no real silence: soft end, no click
        out += [seg, np.zeros(int(max(0, PAUSE - (e - s) / 100) * SR), np.float32)]; p = mid
    return np.concatenate(out + [x[p:]])

async def one(j, out, sem, bad):
    async with sem:
        for a in range(5):
            try:
                mp3, words = b"", []
                async for c in edge_tts.Communicate(j.get("gap") or j["text"], j["voice"], proxy=os.environ.get("HTTPS_PROXY"), boundary="WordBoundary").stream():
                    if c["type"] == "audio": mp3 += c["data"]
                    else: words.append((c["offset"] / 1e7, c["duration"] / 1e7, c["text"]))
                x, sr = sf.read(io.BytesIO(mp3), dtype="float32"); assert sr == SR
                y = pad(x, cuts(x, words, j.get("gap") or j["text"]))
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "16k", os.path.join(out, j["file"])],
                               input=(np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes(), check=True)
                return
            except ValueError as e: err = e; break
            except Exception as e: err = e; await asyncio.sleep(1 + 2 * a)
        bad.append(j["file"]); print("FAIL", j["file"], j["text"], err)

async def main(plan, out):
    os.makedirs(out, exist_ok=True); sem = asyncio.Semaphore(10); bad = []
    jobs = json.load(open(plan))["tts"]
    lek = [j["file"] for j in jobs if "ເຫຼັ" in j["text"]]  # the voice says 락 for ເຫຼັກ
    if lek: print("SKIPPED, voice these with lek.py:", *lek); jobs = [j for j in jobs if j["file"] not in lek]
    await asyncio.gather(*(one(j, out, sem, bad) for j in jobs)); print("made", len(jobs) - len(bad), "failed", len(bad))

if __name__ == "__main__": asyncio.run(main(sys.argv[1], sys.argv[2]))
