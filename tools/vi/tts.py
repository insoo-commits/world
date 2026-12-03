"""Vietnamese voice clips with Edge TTS: python3 tools/vi/tts.py /tmp/vi-voice/plan.json lang/vi/audio
Makes every clip in plan["tts"] ({file, voice, text}) that is not on disk yet, mono 16 kHz 16 kbps (ffmpeg).
In the cloud container: SSL_CERT_FILE=/root/.ccr/ca-bundle.crt, and the proxy from HTTPS_PROXY is passed to edge-tts."""
import asyncio, json, os, subprocess, sys, tempfile
import edge_tts

plan, out = sys.argv[1], sys.argv[2]
jobs = [j for j in json.load(open(plan))["tts"] if not os.path.exists(os.path.join(out, j["file"]))]
proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
done = fail = 0

async def one(j, sem):
    global done, fail
    async with sem:
        for attempt in range(4):
            try:
                with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as t: tmp = t.name
                await edge_tts.Communicate(j["text"], j["voice"], pitch=j.get("pitch", "+0Hz"), proxy=proxy).save(tmp)
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-ac", "1", "-ar", "24000", "-b:a", "16k", os.path.join(out, j["file"])], check=True)
                os.unlink(tmp); done += 1
                if done % 100 == 0: print("done", done, "of", len(jobs), flush=True)
                return
            except Exception as e:
                err = e; await asyncio.sleep(2 + attempt * 3)
        fail += 1; print("FAIL", j["file"], j["text"][:40], err, flush=True)

async def main():
    sem = asyncio.Semaphore(int(os.environ.get("TTS_JOBS", "8")))
    await asyncio.gather(*(one(j, sem) for j in jobs))
    print("finished", done, "made,", fail, "failed", flush=True)
asyncio.run(main())
