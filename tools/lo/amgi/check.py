import sys,re,json,os
HERE=os.path.dirname(os.path.abspath(__file__))
rows={r['id']:r for r in json.load(open(os.path.join(HERE,'rows.json'),encoding='utf-8'))}
LAO=re.compile(r'[຀-໿]'); H=re.compile(r'[가-힣]')
def norm(s): return re.sub(r'[\s.?!,;:…“”"\'()]+','',s)
for f in sys.argv[1:]:
    c=int(re.search(r'out_(\d+)',f).group(1)); ids=[l.split('\t')[0] for l in open(os.path.join(HERE,'in_%02d.txt'%c),encoding='utf-8')]
    seen=set(); bad=0
    for n,l in enumerate(open(f,encoding='utf-8'),1):
        l=l.rstrip('\n')
        if not l: continue
        p=l.split('\t')
        if len(p)!=10: print('COLS',n,len(p)); bad+=1; continue
        i,am,rd,ko,ex,src,nl,nr,nk,note=p; seen.add(i)
        if i not in rows: print('ID?',i); bad+=1; continue
        r=rows[i]; hw=re.sub(r'[~…\s]','',r['w'].split('·')[0].split('/')[0])
        if not LAO.search(am) or LAO.search(rd) or not H.search(rd) or not H.search(ko) or not ex: print('EMPTY/SCRIPT',i); bad+=1
        if hw and norm(hw) not in norm(am): print('NOHW',i,r['w'],am)
        if len(norm(am))>30: print('LONG',i,am)
        m=re.match(r'기존 예문 ([123])$',src)
        if m:
            e=r['ex'][int(m.group(1))-1][0] if len(r['ex'])>=int(m.group(1)) else ''
            if norm(e)!=norm(am): print('NOTSAME',i,am,'|',e); bad+=1
            if not (LAO.search(nl) and H.search(nr) and H.search(nk)): print('NONEW',i); bad+=1
        elif src!='새로 만듦': print('SRC',i,src); bad+=1
        else:
            for k,e in enumerate(r['ex'],1):
                if norm(e[0])==norm(am): print('SAMEEX',i,k,am,'(새로 만듦인데 예문',k,'과 같음 → 기존 예문으로 바꿀 것)'); bad+=1
    miss=[x for x in ids if x not in seen]
    print(f,'rows',len(seen),'missing',len(miss),miss[:5],'bad',bad)
