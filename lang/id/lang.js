/* Language pack: Indonesian (인도네시아어, Bahasa Indonesia), SpeakWorld's own pack (tools/id/build.js). */
/* Indonesian-only rules, loaded before app.js (classic scripts share top-level names). */
/* Indonesian is written in Latin letters: no repeat mark, no tone marks (no tones), no letter-run wrapping */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words); a doubled word (anak-anak) is looked up whole, then as its parts */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[…?!.,]/g,"").trim().toLowerCase();const H=" "+hw.replace(/-/g," ")+" ";
  const ws=lo.toLowerCase().match(/[a-z][a-z\-]*/g)||[];
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");if(NDICT[t]!==undefined){hit=t;len=L;break}}
    if(!hit&&ws[i].includes("-")){const p=ws[i].split("-")[0];if(NDICT[p]!==undefined)hit=p}
    i+=len;if(!hit||seen.has(hit)||hit===hw||H.includes(" "+hit+" "))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: whole words, any case; a single word also finds it with endings and verb prefixes (makan: makanannya, dimakan) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[?!.,]/g,"").trim()).filter(Boolean);let o=e;
  for(const p of ps){const k=esc(p).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");let re=new RegExp("(^|[^A-Za-z])("+k+")(?![A-Za-z])","i"),m=re.exec(o);
    if(!m&&!/\s/.test(p)&&p.length>2){re=new RegExp("(^|[^A-Za-z])((?:me[mn]?g?|ber?|di|ter|ke|pe[mn]?g?|se)?"+k+"(?:nya|lah|kah|kan|an|i|mu|ku)*)(?![A-Za-z])","i");m=re.exec(o)}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{merah:[[/샬롯/,"샬롯(bawang merah)"]],kepala:[[/이장/,"이장(kepala desa)"]],coba:[[/해 보|먹어 보/,"해 보다"]],goreng:[[/볶/,"볶다·튀기다"]],dingin:[[/추워/,"춥다"]],kecil:[[/잘게/,"잘게"],[/어린/,"어린"]],tutup:[[/쉬어/,"쉬다(문 닫음)"]],buka:[[/장이 서/,"열다(장이 서다)"]]});
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"ini": ["이것", "이니"], "air": ["물", "아이르"], "minum": ["마시다", "미눔"], "saya": ["저, 나", "사야"], "siap": ["준비됐다, 알겠다", "시압"], "pak": ["~님 (남자 어른)", "빡"], "jangan": ["~하지 마세요", "장안"], "khawatir": ["걱정하다", "카와띠르"], "umurnya": ["그(녀)의 나이", "우무르냐"], "tahun": ["해, 살", "따훈"], "meter": ["미터", "메뜨르"], "lagi": ["더", "라기"], "tas": ["가방", "따스"], "pernah": ["~한 적 있다", "쁘르나"], "ke": ["~에, ~로", "끄"], "kami": ["우리 (듣는 사람 빼고)", "까미"], "bola": ["공", "볼라"]};

/* v1.42.0 COMP: word → morpheme parts shown after the hint line (RYU 2026-12-03), hand-checked */
const COMP={"selamat pagi":"selamat(평안한)+pagi(아침)","apa kabar?":"apa(무엇)+kabar(소식)","senang bertemu":"senang(기쁘다)+bertemu(만나다)","sampai jumpa":"sampai(~까지)+jumpa(만남)","terima kasih":"terima(받다)+kasih(사랑·호의)","sekali lagi":"sekali(한 번)+lagi(더)","artinya apa?":"artinya(그 뜻)+apa(무엇)","di mana":"di(~에)+mana(어디)","sudah menikah":"sudah(이미)+menikah(결혼하다)","baik hati":"baik(좋다)+hati(마음)","hari ini":"hari(날)+ini(이)","minggu depan":"minggu(주)+depan(앞)","jam berapa?":"jam(시)+berapa(몇)","air putih":"air(물)+putih(하얗다)","nasi goreng":"nasi(밥)+goreng(볶다)","mi goreng":"mi(면)+goreng(볶다)","daging sapi":"daging(고기)+sapi(소)","berapa harganya?":"berapa(얼마)+harganya(그 값)","kantong plastik":"kantong(주머니)+plastik(비닐)","uang kecil":"uang(돈)+kecil(작다)","kamar pas":"kamar(방)+pas(입어 보다)","pesan ojek online":"pesan(주문하다)+ojek(오토바이 택시)+online(온라인)","di mana?":"di(~에)+mana(어디)","belok kiri":"belok(돌다)+kiri(왼쪽)","belok kanan":"belok(돌다)+kanan(오른쪽)","di depan":"di(~에)+depan(앞)","di belakang":"di(~에)+belakang(뒤)","di sebelah":"di(~에)+sebelah(옆)","di seberang":"di(~에)+seberang(건너편)","di atas":"di(~에)+atas(위)","di bawah":"di(~에)+bawah(아래)","rumah sakit":"rumah(집)+sakit(아프다)","kantor polisi":"kantor(사무소)+polisi(경찰)","berapa lama?":"berapa(얼마)+lama(오래)","kamar mandi":"kamar(방)+mandi(목욕하다)","ruang tamu":"ruang(공간)+tamu(손님)","tempat tidur":"tempat(곳)+tidur(자다)","kipas angin":"kipas(부채)+angin(바람)","cuci baju":"cuci(빨다)+baju(옷)","cuci piring":"cuci(씻다)+piring(접시)","sikat gigi":"sikat(솔)+gigi(이)","obat nyamuk":"obat(약)+nyamuk(모기)","minum obat":"minum(마시다)+obat(약)","sesudah makan":"sesudah(~후에)+makan(먹다)","ambil uang":"ambil(가져가다)+uang(돈)","kartu saya tertelan":"kartu(카드)+saya(나의)+tertelan(삼켜지다)","tukar uang":"tukar(바꾸다)+uang(돈)","kirim uang":"kirim(보내다)+uang(돈)","paket data":"paket(묶음)+data(데이터)","tidak dengar":"tidak(아니)+dengar(듣다)","tunggu sebentar":"tunggu(기다리다)+sebentar(잠깐)","nanti telepon lagi":"nanti(이따가)+telepon(전화하다)+lagi(다시)","musim hujan":"musim(계절)+hujan(비)","musim kemarau":"musim(계절)+kemarau(가뭄)","main gitar":"main(놀다·연주하다)+gitar(기타)","waktu luang":"waktu(시간)+luang(비다)","sepak bola":"sepak(차다)+bola(공)","bulu tangkis":"bulu(깃털)+tangkis(막아 치다)","tepat waktu":"tepat(정확하다)+waktu(시간)","silakan masuk":"silakan(어서 ~하세요)+masuk(들어오다)","silakan dimakan":"silakan(어서 ~하세요)+dimakan(먹히다)","tidak bisa":"tidak(아니)+bisa(할 수 있다)","lain kali":"lain(다른)+kali(번)","turut berduka cita":"turut(함께하다)+berduka(슬퍼하다)+cita(마음)","tangan kanan":"tangan(손)+kanan(오른쪽)","makan pakai tangan":"makan(먹다)+pakai(쓰다)+tangan(손)","mari makan":"mari(자)+makan(먹다)","buka puasa":"buka(열다)+puasa(금식)","hari raya":"hari(날)+raya(크다)","libur nasional":"libur(휴일)+nasional(국가의)","ikuti saya":"ikuti(따르다)+saya(나)","angkat tangan":"angkat(들다)+tangan(손)","silakan duduk":"silakan(어서 ~하세요)+duduk(앉다)","nama dan umur":"nama(이름)+dan(~와)+umur(나이)","buka mulut":"buka(열다)+mulut(입)","tarik napas":"tarik(당기다)+napas(숨)","gotong royong":"gotong(함께 들다)+royong(함께하다)","jaga kesehatan":"jaga(지키다)+kesehatan(건강)","selamat jalan":"selamat(평안한)+jalan(길)","selamat tinggal":"selamat(평안한)+tinggal(머물다)","satu juta":"satu(1)+juta(백만)","silakan dicoba":"silakan(어서 ~하세요)+dicoba(시도되다)","rumah makan":"rumah(집)+makan(먹다)","makan siang":"makan(먹다)+siang(낮)","orang sakit":"orang(사람)+sakit(아프다)"};

/* v1.231.0 (RYU 2026-12-22 "다른 언어도 같은 방식으로 점검해서 수정"): every ※ note compared with its Korean line; sense rules put in front of the old ones. */
(()=>{const P=(w,r)=>{NSENSE[w]=r.concat(NSENSE[w]||[])},A=(r,y)=>(k,b,a)=>r.test(a)&&(!y||y.test(k)),Z=(r,y)=>(k,b)=>r.test(b)&&(!y||y.test(k)),N=(y,n)=>k=>y.test(k)&&!n.test(k);
P("mau",[[k=>!/(원해|싶)/.test(k),"~하려고 하다(~할래요)"]]);
P("sudah",[[k=>!/(벌써|이미)/.test(k),"~했다(이미)"]]);
P("tidak",[[k=>!/아니요/.test(k),"안·~지 않다"]]);
P("ya",[[k=>!/^\s*(네|예)[,.\s]/.test(k),"~요(부드럽게 다짐하는 말끝)"]]);
P("tolong",[[/(주세요|줘요|주실)/,"~해 주세요(부탁)"]]);
P("bisa",[[/(수 있|줄 알|수 없)/,"~할 수 있다"]]);
P("anak-anak",[[/아이들/,"아이들"]]);
P("maaf",[[/죄송/,"죄송해요"]]);
P("apa",[[/무슨/,"무슨·뭐"]]);
P("sampai",[[/(또 만나|봐요|봐!)/,"~까지(sampai jumpa 또 만나요)"],[/(까지|부르게|때까지)/,"~까지"]]);
P("boleh",[[/(수 있어요|줄래요|볼게)/,"~해도 돼요?(할 수 있어요?)"]]);
P("mas",[[/./,"~씨·저기요(또래 남자를 부르는 말)"]]);
P("mbak",[[/./,"~씨·저기요(또래 여자를 부르는 말)"]]);
P("ibu",[[A(/^\s*kota/i),"수도(ibu kota)"],[k=>!/(어머니|엄마|어머님)/.test(k),"아주머니·~씨(어른 여자)"]]);
P("bapak",[[k=>!/(아버지|아빠|아버님)/.test(k),"아저씨·선생님(어른 남자)"]]);
P("dekat",[[/(근처|옆)/,"근처·가깝다"]]);
P("angkat",[[/호스트/,"호스트(keluarga angkat 맞아 준 가족)"]]);
P("baik",[[/알겠/,"알겠어요(좋아요)"],[/(좋아요|좋으)/,"좋다·착하다"]]);
P("lupa",[[/안 가져왔/,"깜빡하다(안 가져오다)"]]);
P("selamat",[[k=>!/축하/.test(k),"안녕(인사말에 붙는 말)"]]);
P("atas",[[/(고마워|감사|축하|조의)/,"~에 대해"]]);
P("jalan",[[/(걸어|걸으)/,"걷다(jalan kaki)"],[/(가요|가세요|가다가)/,"가다·길"]]);
P("nanti",[[/나중/,"나중에·이따가"],[/이번/,"다가오는(나중)"]]);
P("warung",[[/가게/,"가게(구멍가게·작은 식당)"]]);
P("bawa",[[/(챙기|챙겨)/,"챙기다·가져가다"],[/옮겨/,"옮기다(가져가다)"]]);
P("malam",[[/저녁/,"저녁·밤"]]);
P("kaki",[[/(걸어|걸으)/,"발(jalan kaki 걷다)"],[/발/,"발·다리"]]);
P("kamar",[[A(/^\s*mandi/i),"욕실(kamar mandi)"],[A(/^\s*kecil/i),"화장실(kamar kecil)"],[A(/^\s*pas/i),"탈의실(kamar pas)"],[/호실/,"방(~호실)"]]);
P("mandi",[[Z(/kamar\s*$/i),"욕실(kamar mandi)"]]);
P("kantor",[[A(/^\s*polisi/i),"관청(kantor polisi 경찰서)"],[A(/^\s*pos/i),"관청(kantor pos 우체국)"],[/회사/,"회사·사무실"]]);
P("kurang",[[/모자라/,"모자라다"],[/(별로|덜)/,"덜·별로 ~않다"]]);
P("main",[[/(축구|배드민턴|쳐|공놀이)/,"(운동·놀이를) 하다"]]);
P("orang",[[A(/^\s*tua/i),"부모·어른(orang tua)"],[/(한 장|명)/,"명(사람 세는 말)"]]);
P("tua",[[Z(/orang\s*$/i),"부모·어른(orang tua)"],[/연세/,"나이가 많다"]]);
P("siapa",[[/(성함|이름)/,"누구(이름을 물을 때)"],[/사람/,"누구(~하는 사람)"]]);
P("angkot",[[/앙꼿/,"앙꼿(마을 버스)"]]);
P("ojek",[[/오젝/,"오젝(오토바이 택시)"]]);
P("sambal",[[/삼발/,"삼발(고추 양념)"]]);
P("sate",[[/사테/,"사테(꼬치구이)"]]);
P("berapa",[[/(며칠|어떻게|뭐예요)/,"몇·얼마"]]);
P("dalam",[[/깊/,"깊다"],[/어로/,"~(으)로·~ 안에"]]);
P("dingin",[[/시원/,"시원하다·차갑다"],[/(추우|추워|겨울)/,"춥다"],[/식겠/,"식다(차가워지다)"]]);
P("es",[[/아이스/,"얼음(아이스)"],[/코코넛/,"얼음(es kelapa 코코넛 음료)"]]);
P("mengerti",[[/(알겠|알아듣|알아들)/,"알다·알아듣다"]]);
P("naik",[[/(올랐|올라)/,"오르다"],[/(비행기로|오젝이|오토바이가)/,"타다(~을 타고)"]]);
P("pantai",[[/바닷가/,"바닷가·해변"]]);
P("senang",[[/(반가|반갑)/,"반갑다·기쁘다"],[/(좋아요|즐거)/,"즐겁다·좋아하다"]]);
P("bagaimana",[[/(어때|은요\?|는요\?)/,"어때요·어떻게"]]);
P("bagus",[[/(멋져|예뻐|잘 )/,"멋지다·좋다"]]);
P("bayar",[[/(내세요|낼게|내요)/,"(돈을) 내다"]]);
P("buka",[[/계좌/,"(계좌를) 열다·만들다"]]);
P("di sebelah",[[/(왼쪽|오른쪽|저쪽)/,"~쪽에(옆에)"]]);
P("hujan",[[/비/,"비(가 오다)"]]);
P("jadi",[[/(조각으로|몇 루피아|줄어)/,"~이 되다·~해지다"],[/(아서|어서|해서)/,"그래서"]]);
P("tadi",[[/(어젯밤|오늘 아침|아침부터)/,"아까·지난(tadi malam 어젯밤, tadi pagi 오늘 아침)"]]);
P("tahu",[[/(몰라|몰랐)/,"알다(tidak tahu 모르다)"]]);
P("teh",[[/아이스티/,"차(es teh 아이스티)"]]);
P("baru",[[/막 /,"막·방금"],[/바루/,"새(Pasar Baru 지명)"]]);
P("bilang",[[/(하세요|인사했)/,"말하다(~라고 하다)"]]);
P("cepat",[[/(금방|일찍)/,"금방·일찍(빨리)"]]);
P("coba",[[/(먹어 볼|보세요)/,"~해 보다"]]);
P("cuci",[[/설거지/,"씻다(cuci piring 설거지)"],[/세정제/,"씻다(손 씻는 비누)"]]);
P("di belakang",[[/뒤쪽/,"뒤쪽에·뒤에"]]);
P("dilarang",[[/(없어요|금연|마세요)/,"~하면 안 되다(금지)"]]);
P("enak",[[/몸이 안 좋/,"(몸이) 편하다"],[/좋아요/,"좋다(맛있다·기분 좋다)"]]);
P("hari",[[/(아침에|오후에|밤에|저녁에)/,"날(pagi hari 아침 등 때를 나타내는 말)"]]);
P("ingin",[[/싶/,"~하고 싶다"]]);
P("kakak",[[/(언니|누나|형|오빠)/,"언니·형(손위 형제)"]]);
P("kecil",[[/줄어/,"작아지다(줄다)"]]);
P("kepala",[[A(/^\s*sekolah/i),"~장(kepala sekolah 교장)"]]);
P("kerja",[[A(/^\s*sama/i),"협력(kerja sama 함께 일하다)"]]);
P("malang",[[/말랑/,"말랑(도시 이름)"]]);
P("masjid",[[/모스크/,"모스크(이슬람 사원)"]]);
P("merah",[[Z(/lampu\s*$/i),"빨간(lampu merah 신호등)"]]);
P("lampu",[[A(/^\s*merah/i),"불(lampu merah 신호등)"]]);
P("mungkin",[[/(지도|것 같)/,"~일지도 모르다(아마)"]]);
P("pesan",[[/(드릴까요|부를게)/,"주문하다·부르다"]]);
P("pintar",[[/잘/,"잘하다(똑똑하다)"]]);
P("umur",[[/살/,"나이(~살)"]]);
P("banjir",[[/잠/,"물에 잠기다(홍수)"]]);
P("belum",[[/(안 |않)/,"아직 ~ 않다"]]);
P("jam",[[/30분/,"시간(setengah jam 30분)"]]);
P("jauh",[[/오래/,"멀리(오래)"]]);
P("kembali",[[/(다시|또)/,"다시·돌아오다"]]);
P("kursi",[[/자리/,"자리·의자"]]);
P("lahir",[[/잘못한/,"겉(lahir batin 몸과 마음)"]]);
P("lama",[[/얼마나/,"오래(berapa lama 얼마나)"]]);
P("masa",[[/설마/,"설마(Masa?)"],[/기간/,"기간·시기"]]);
P("perlu",[[/(야 해|해야)/,"~해야 하다·필요하다"]]);
P("pintu",[[/(입구|출구)/,"문(pintu masuk 입구, pintu keluar 출구)"]]);
P("sabun",[[/세제/,"비누·세제"]]);
P("sama-sama",[[/저도요/,"저도요(서로 같이)"]]);
P("sesudah makan",[[/먹고 나서/,"먹은 뒤(식후)"]]);
P("tanggal",[[/\d일/,"~일(날짜)"]]);
P("tidak bisa",[[/못/,"못 ~하다(안 되다)"]]);
P("adik",[[/꼬마/,"얘야(동생뻘)"]]);
P("bakar",[[/피우/,"태우다·굽다"]]);
P("banyak",[[/정말 고마/,"많이(terima kasih banyak 정말 고마워요)"]]);
P("berdarah",[[/뎅기/,"뎅기열(demam berdarah)"]]);
P("berhenti",[[/멈춰/,"멈추다"]]);
P("biaya",[[/비는/,"비용·수수료"]]);
P("cat",[[/페인트/,"페인트·칠하다"]]);
P("cocok",[[/좋아요/,"알맞다(잘 맞다)"]]);
P("kering",[[/바삭/,"바삭하다(마르다)"]]);
P("kosong",[[/비었/,"비다"]]);
P("lucu",[[/재미있/,"재미있다·웃기다"]]);
P("luka",[[/상처/,"상처·다치다"]]);
P("mudik",[[/고향/,"고향에 가다(귀성)"]]);
P("pas",[[/만 주세요/,"딱(harga pas 정해진 값)"]]);
P("pemandangan",[[/풍경/,"풍경·경치"]]);
P("pengantin",[[/신부/,"신부·신랑"]]);
P("periksa",[[/검사/,"검사하다·진찰하다"]]);
P("potong",[[/썰/,"썰다·자르다"]]);
P("pulang",[[/돌아와/,"돌아오다·집에 가다"]]);
P("putih",[[Z(/bawang\s*$/i),"흰(bawang putih 마늘)"]]);
P("rapi",[[/줄/,"가지런하다(깔끔하다)"]]);
P("rebus",[[/끓/,"끓이다·삶다"]]);
P("rupa",[[/생김새/,"생김새·모양"]]);
P("rusak",[[/망가/,"망가지다·고장 나다"]]);
P("sandal",[[/샌들/,"샌들·슬리퍼"]]);
P("sedikit",[[/작은/,"작은·조금"]]);
P("sejuk",[[/시원/,"시원하다·선선하다"]]);
P("sekarang",[[/요즘/,"요즘·지금"]]);
P("selesai",[[/다 했/,"다 하다·끝나다"]]);
P("semangat",[[/열심/,"열심(힘)"]]);
P("setengah",[[/30분/,"반(setengah jam 30분)"]]);
P("sopan",[[/무례/,"예의 바르다(tidak sopan 무례하다)"]]);
P("suka",[[/마음에 들/,"마음에 들다·좋아하다"]]);
})();
