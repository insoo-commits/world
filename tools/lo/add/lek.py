"""ເຫຼັ◌ clips (ເຫຼັກ ເຫຼັນ ເຫຼັ້ມ): Edge TTS, both Lao voices, reads ເຫຼັກ as ຫຼັກ 락 (RYU heard it 2026-12-22).
python3 tools/lo/add/lek.py plan.json outdir      (plan as for pause.py; every text must contain ເຫຼັ)
No spelling works: ເຫຼກ / ເຫັຼກ lose the ㄹ (헥), ເຫຼ່ກ is 랙, ເລັກ has the other tone.
So two takes are joined: take A = the real text, up to the end of the ㄹ; take B = the same text with ເຫັ (right vowel, right tone), from the vowel on.
Pauses at written spaces are made as in pause.py. Prints F1/F2 (100 Hz) @F0 around each join: ㄹ about 3-4/17, then the vowel must be 4-6/24-28 (F) or 4/22-24 (M), not 8-10/16.
Needs what pause.py needs + praat-parselmouth."""
import asyncio, io, json, os, re, subprocess, sys
import numpy as np, soundfile as sf, parselmouth, edge_tts
import pause as P

SR=P.SR
async def take(text,voice):
  for a in range(5):
    try:
      mp3,w=b"",[]
      async for c in edge_tts.Communicate(text,voice,proxy=os.environ.get("HTTPS_PROXY"),boundary="WordBoundary").stream():
        if c["type"]=="audio":mp3+=c["data"]
        else:w.append((c["offset"]/1e7,c["duration"]/1e7,c["text"]))
      x,_=sf.read(io.BytesIO(mp3),dtype="float32");return P.pad(x,P.cuts(x,w,text))
    except ValueError:raise
    except Exception as e:er=e;await asyncio.sleep(1+a)
  raise er
def feats(x,male):
  s=parselmouth.Sound(x.astype(float),SR);n=int(len(x)/SR*100)
  m=s.to_mfcc(12,0.025,0.01).to_array();ts=np.arange(n)/100
  fo=s.to_formant_burg(0.01,5,5000 if male else 5500,0.025,50);it=s.to_intensity(100,.01);p=s.to_pitch(.01,75,500);mx=it.values.max()
  M=np.zeros((n,13));k=min(n-2,m.shape[1]);M[1:1+k]=m[:13,:k].T
  g=lambda f:np.nan_to_num(np.array([f(t) for t in ts]))
  return dict(n=n,M=M,f1=g(lambda t:fo.get_value_at_time(1,t)),f2=g(lambda t:fo.get_value_at_time(2,t)),db=np.nan_to_num(np.array([it.get_value(t)for t in ts])-mx,nan=-90),f0=g(p.get_value_at_time))
def dtw(a,b):
  C=np.sqrt(((a["M"][:,None,1:]-b["M"][None,:,1:])**2).sum(-1));n,m=C.shape;D=np.full((n+1,m+1),1e18);D[0,0]=0
  for i in range(n):
    r=D[i];q=D[i+1]
    for j in range(m):q[j+1]=C[i,j]+min(r[j]+0,r[j+1]+20,q[j]+20)
  i,j=n,m;path=[]
  while i and j:
    path.append((i-1,j-1));o=(D[i-1,j-1],D[i-1,j]+20,D[i,j-1]+20);k=int(np.argmin(o))
    if k==0:i-=1;j-=1
    elif k==1:i-=1
    else:j-=1
  mp=np.zeros(n,int)
  for i,j in path[::-1]:mp[i]=j
  return mp
clean=lambda s:re.sub(r"[\s,.!?່້໊໋ັິີຶືຸູົຼ]","",s)
def points(A,B,text,male):
  mp=dtw(A,B);hi=560 if male else 700;res=[]
  tot=len(clean(text));act=np.where(A["db"]>-30)[0];# expected place: by share of letters, counted in sounding frames only (long rests at . ! , left out)
  used=0
  for m in re.finditer("ເຫຼັ",text):
    ex=act[min(len(act)-1,int(len(act)*(len(clean(text[:m.start()]))+1.5)/tot))]
    # vowel a in A: high F1 where B has a low F1 and a front F2
    best=None
    for i in range(max(used+3,0),A["n"]-3):
      if A["db"][i]<-16 or abs(i-ex)>40 or A["f1"][i]<hi*.93:continue
      js=range(max(0,mp[i]-5),min(B["n"],mp[i]+6));js=[j for j in js if B["db"][j]>-18 and B["f0"][j]>0]
      if not js:continue
      d=A["f1"][i]-np.median(B["f1"][js])+.25*(np.median(B["f2"][js])-A["f2"][i])-abs(i-ex)*18
      if best is None or d>best[0]:best=(d,i)
    i=best[1];v=i
    while i>0 and A["f1"][i]>(470 if male else 560):i-=1
    ta=i  # end of l
    # B: vowel onset = start of the voiced loud run around mp[v]
    j=max(range(max(0,ta+1),min(B["n"],ta+13)),key=lambda q:B["db"][q]*1.0+(6 if B["f2"][q]>(1850 if male else 2100) else 0))
    pk=B["db"][j]
    while j>0 and B["db"][j]>pk-7 and B["f0"][j]>0 and v and (B["f2"][j]>(1650 if male else 1800)):j-=1
    tb=j+1;res.append((ta,tb,v));used=v+12
  return mp,res
def join(xs,f=0.012):
  n=int(f*SR);o=xs[0]
  for x in xs[1:]:
    k=np.linspace(0,1,n);o=np.concatenate([o[:-n],o[-n:]*np.sqrt(1-k)+x[:n]*np.sqrt(k),x[n:]])
  return o
def build(xa,xb,mp,pts,A,B):
  h=int(.006*SR);segs=[];a0=0
  for q,(ta,tb,v) in enumerate(pts):
    segs.append(xa[a0:int(ta/100*SR)+h])
    if q+1<len(pts):
      # back to A at the quietest spot between
      w=range(v+4,pts[q+1][0]-3);c=min(w,key=lambda i:A["db"][i]+B["db"][mp[i]]);segs.append(xb[int(tb/100*SR)-h:int(mp[c]/100*SR)+h]);a0=int(c/100*SR)-h
    else:segs.append(xb[int(tb/100*SR)-h:])
  return join(segs)
def save(x,f):subprocess.run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar",str(SR),"-ac","1","-i","-","-b:a","16k",f],input=(np.clip(x,-1,1)*32767).astype(np.int16).tobytes(),check=True)
async def main(plan, out):
  J=json.load(open(plan))["tts"];s=asyncio.Semaphore(8);os.makedirs(out,exist_ok=True)
  assert all("ເຫຼັ" in j["gap"] for j in J), "only texts with ເຫຼັ"
  async def g(j):
    async with s:j["xa"]=await take(j["gap"],j["voice"]);j["xb"]=await take(j["gap"].replace("ເຫຼັ","ເຫັ"),j["voice"])
  await asyncio.gather(*map(g,J))
  for j in J:
    male="Chanthavong" in j["voice"];A,B=feats(j["xa"],male),feats(j["xb"],male);mp,pts=points(A,B,j["gap"],male)
    x=build(j["xa"],j["xb"],mp,pts,A,B);save(x,os.path.join(out,j["file"]));X=feats(x,male);print(j["file"],j["gap"],round(len(x)/SR,2),"s")
    for ta,tb,v in pts:print("  ",ta," ".join(f'{X["f1"][k]/100:.0f}/{X["f2"][k]/100:.0f}@{X["f0"][k]:.0f}' for k in range(max(0,ta-8),min(X["n"],ta+16),2)))

if __name__ == "__main__": asyncio.run(main(sys.argv[1], sys.argv[2]))
