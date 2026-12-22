/* Language pack: Rwandan (르완다어, Kinyarwanda), from RWANDA Lang v1.33 (insoo-commits/rwanda-app), made by tools/rw/split.js. */
/* Rwandan-only rules, loaded before app.js (classic scripts share top-level names). */
/* Kinyarwanda is written in Latin letters: no repeat mark, no tone marks (tones are not written), no letter-run wrapping */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
/* ※ notes: the known words of a sentence (RWANDA Lang notesOf); app.js notesOf calls this instead of its Lao/Thai splitter */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[…?!]/g,"").trim().toLowerCase().replace(/’/g,"'");const hws=new Set(hw.split(/\s+/));
  const ws=(lo.toLowerCase().replace(/’/g,"'").match(/[a-z][a-z'\-]*/g)||[]).map(x=>x.replace(/-+$/,""));
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");if(NDICT[t]!==undefined){hit=t;len=L;break}}
    if(!hit){let x=ws[i];const k=x.indexOf("'");if(k>0&&NDICT[x.slice(k+1)]!==undefined)hit=x.slice(k+1);else{if(k>0)x=x.slice(k+1);for(const v of "iua")if(NDICT[v+x]!==undefined){hit=v+x;break}}}
    i+=len;if(!hit||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw.length>3&&hit.length>3&&hw.includes(hit)&&hit.includes(" ")))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: whole words, any case (RWANDA Lang hl) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const k=esc(w.replace(/[…?!]/g,"").trim());if(!k)return e;const re=new RegExp("(^|[^A-Za-z'’])("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![A-Za-z])","i");const m=re.exec(e);if(!m)return e;const i=m.index+m[1].length;return e.slice(0,i)+"<mark>"+m[2]+"</mark>"+e.slice(i+m[2].length)};
/* RWANDA Lang moved bundles (IDMAP1): moves saved progress once (rw-idv), same as RWANDA Lang did */
function LMIGRATE(store){let known=store.get("rw-known",{});const saved=store.get("rw-sel",{});const IDMAP1={"4-02-01": "4-07-04", "6-01-09": "6-02-10", "6-04-04": "6-02-11", "6-04-05": "6-02-12", "6-01-10": "6-01-09", "6-01-11": "6-01-10", "6-01-12": "6-01-11", "6-01-13": "6-01-12", "6-01-14": "6-01-13", "6-01-15": "6-01-14", "6-01-16": "6-01-15", "6-01-17": "6-01-16", "6-01-18": "6-01-17", "6-01-19": "6-01-18", "6-01-20": "6-01-19", "6-01-21": "6-01-20", "6-01-22": "6-01-21", "6-01-23": "6-01-22", "6-01-24": "6-01-23", "6-01-25": "6-01-24", "6-01-26": "6-01-25", "6-01-27": "6-01-26", "6-01-28": "6-01-27", "6-01-29": "6-01-28"};if(store.get("rw-idv",0)<1){const k2={};for(const k in known){const m=/^(\d-\d{2}-\d{2})::/.exec(k);k2[m&&IDMAP1[m[1]]?IDMAP1[m[1]]+k.slice(m[1].length):k]=known[k]}known=k2;store.set("rw-known",known);if(saved.bun)for(const k in saved.bun)if(IDMAP1[saved.bun[k]])saved.bun[k]=IDMAP1[saved.bun[k]];store.set("rw-sel",saved);store.set("rw-idv",1)}
return {known,saved}}
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
NDICT.ubugari="너비";
Object.assign(NSENSE,{isoko:[[k=>/수원|샘/.test(k)&&!/시장/.test(k),"수원·샘"]],urutoki:[[/바나나 밭/,"바나나 밭"]],igare:[[/수레/,"수레"]],gabanya:[[/나눠|나누/,"나누다"]],kurira:[[/올라|오르/,"오르다"]],umutima:[[/심장/,"심장"]],isi:[[/지구/,"지구"]],ubuzima:[[/생활|삶/,"삶·생활"]],ikirere:[[/하늘/,"하늘"]],ikibazo:[[/문제/,"문제"]],yahagurutse:[[/일어/,"일어났다"]],imibare:[[/숫자/,"숫자"]],umugore:[[/여자/,"여자"]],ejo:[[/미래/,"미래"]]});

/* v1.42.0 COMP: word → morpheme parts shown after the hint line (RYU 2026-12-03), hand-checked */
const COMP={"Ni meza":"ni(~이다)+meza(좋은)","Witwa nde?":"witwa(너는 불린다)+nde(누구)","Ndi Umunyakoreya":"ndi(나는 ~이다)+Umunyakoreya(한국 사람)","Nkomoka muri Koreya":"nkomoka(나는 왔다)+muri(~에서)+Koreya(한국)","Ntuye i Kigali":"ntuye(나는 산다)+i(~에)+Kigali(키갈리)","Ndi umwarimu":"ndi(나는 ~이다)+umwarimu(선생님)","Mfite imyaka":"mfite(나는 가지고 있다)+imyaka(해들)","Nishimiye kukumenya":"nishimiye(나는 기쁘다)+kukumenya(너를 알게 되어)","Ni byo":"ni(~이다)+byo(그것)","Si byo":"si(~이 아니다)+byo(그것)","Nta kibazo":"nta(없다)+kibazo(문제)","Ni byiza":"ni(~이다)+byiza(좋은)","Ongera uvuge":"ongera(다시 하다)+uvuge(말해)","Buhoro buhoro":"buhoro(천천히)+buhoro(천천히)","Bivugwa gute?":"bivugwa(말해지다)+gute(어떻게)","Bisobanura iki?":"bisobanura(뜻하다)+iki(무엇)","Mfite inyota":"mfite(나는 가지고 있다)+inyota(목마름)","Mfite ubwoba":"mfite(나는 가지고 있다)+ubwoba(두려움)","Tegereza gato":"tegereza(기다려)+gato(조금)","Ni ikosa ryanjye":"ni(~이다)+ikosa(잘못)+ryanjye(나의)","Ni ukuri":"ni(~이다)+ukuri(진실)","Ni byiza cyane":"ni(~이다)+byiza(좋은)+cyane(아주)","mirongo itatu":"mirongo(십들)+itatu(3)","mirongo ine":"mirongo(십들)+ine(4)","mirongo itanu":"mirongo(십들)+itanu(5)","magana abiri":"magana(백들)+abiri(2)","ibihumbi bibiri":"ibihumbi(천들)+bibiri(2)","ibihumbi icumi":"ibihumbi(천들)+icumi(10)","ku wa mbere":"ku(~에)+wa(~째)+mbere(첫째)","ku wa kabiri":"ku(~에)+wa(~째)+kabiri(둘째)","ku wa gatatu":"ku(~에)+wa(~째)+gatatu(셋째)","ku wa kane":"ku(~에)+wa(~째)+kane(넷째)","ku wa gatanu":"ku(~에)+wa(~째)+gatanu(다섯째)","ku wa gatandatu":"ku(~에)+wa(~째)+gatandatu(여섯째)","mu gitondo":"mu(~에)+gitondo(아침)","ku manywa":"ku(~에)+manywa(낮)","uyu munsi":"uyu(이)+munsi(날)","Ni saa ngahe?":"ni(~이다)+saa(시)+ngahe(몇)","saa moya":"saa(시)+moya(1)","saa mbiri":"saa(시)+mbiri(2)","saa tatu":"saa(시)+tatu(3)","saa sita":"saa(시)+sita(6)","saa kumi":"saa(시)+kumi(10)","ubwa mbere":"ubwa(~번째)+mbere(첫째)","ubwa kabiri":"ubwa(~번째)+kabiri(둘째)","ubwa nyuma":"ubwa(~번째)+nyuma(마지막)","Mufite iki?":"mufite(여러분은 가지고 있다)+iki(무엇)","Ndashaka kwishyura":"ndashaka(나는 원한다)+kwishyura(지불하다)","Ni angahe?":"ni(~이다)+angahe(얼마)","birimo urusenda":"birimo(들어 있다)+urusenda(고추)","icyayi cy'amata":"icyayi(차)+cy'(~의)+amata(우유)","ikawa y'umukara":"ikawa(커피)+y'(~의)+umukara(검은색)","buri wese yishyura":"buri(각)+wese(모두)+yishyura(지불하다)","ibyo kurya bisigaye":"ibyo kurya(음식)+bisigaye(남은)","ibigori byokeje":"ibigori(옥수수)+byokeje(구운)","ibirayi bikaranze":"ibirayi(감자)+bikaranze(튀긴)","igitoki cyokeje":"igitoki(바나나)+cyokeje(구운)","inyama z'inka":"inyama(고기)+z'(~의)+inka(소)","inyama z'ihene":"inyama(고기)+z'(~의)+ihene(염소)","reka ndebe":"reka(~하게 해)+ndebe(내가 보다)","ikawa y'u Rwanda":"ikawa(커피)+y'(~의)+u Rwanda(르완다)","ibikozwe n'intoki":"ibikozwe(만들어진 것들)+n'(~로)+intoki(손가락들)","iduka ry'imiti":"iduka(가게)+ry'(~의)+imiti(약들)","umuti w'amenyo":"umuti(약)+w'(~의)+amenyo(이들)","impapuro z'isuku":"impapuro(종이들)+z'(~의)+isuku(청결)","komeza imbere":"komeza(계속하다)+imbere(앞)","imbere ya":"imbere(앞)+ya(~의)","inyuma ya":"inyuma(뒤)+ya(~의)","Ujya he?":"ujya(너는 가다)+he(어디)","ikibuga cy'indege":"ikibuga(마당·장)+cy'(~의)+indege(비행기)","ingofero ya moto":"ingofero(모자)+ya(~의)+moto(오토바이)","hagarara hano":"hagarara(서라)+hano(여기)","igiciro cya moto":"igiciro(값)+cya(~의)+moto(오토바이)","kugura itike":"kugura(사다)+itike(표)","amatara yo ku muhanda":"amatara(등들)+yo ku(~에 있는)+muhanda(길)","inzira y'abanyamaguru":"inzira(길)+y'(~의)+abanyamaguru(보행자들)","impanuka yo mu muhanda":"impanuka(사고)+yo mu(~에서의)+muhanda(길)","sitasiyo ya lisansi":"sitasiyo(역·소)+ya(~의)+lisansi(휘발유)","hafi aha":"hafi(가까이)+aha(여기)","kure cyane":"kure(멀리)+cyane(아주)","umuyobozi w'ishuri":"umuyobozi(책임자)+w'(~의)+ishuri(학교)","Wakoze neza":"wakoze(너는 했다)+neza(잘)","Mwakoze neza":"mwakoze(여러분은 했다)+neza(잘)","Ntucike intege":"ntucike(꺾이지 마)+intege(힘)","Tega amatwi":"tega(기울여라)+amatwi(귀들)","tuzongera guhura":"tuzongera(우리는 다시 ~할 것이다)+guhura(만나다)","urugendo rwiza":"urugendo(여행)+rwiza(좋은)","kwinjira mu ishuri":"kwinjira(들어가다)+mu(~에)+ishuri(학교·교실)","indirimbo y'igihugu":"indirimbo(노래)+y'(~의)+igihugu(나라)","ifunguro ryo ku ishuri":"ifunguro(식사)+ryo ku(~에서의)+ishuri(학교)","inama y'ababyeyi":"inama(회의)+y'(~의)+ababyeyi(부모들)","umunsi w'ababyeyi":"umunsi(날)+w'(~의)+ababyeyi(부모들)","gusoza umwaka":"gusoza(마치다)+umwaka(해)","ikiruhuko kirekire":"ikiruhuko(휴식)+kirekire(긴)","gusiba ishuri":"gusiba(빠지다)+ishuri(학교)","gutera imbere":"gutera(내딛다)+imbere(앞)","Mfite ikibazo":"mfite(나는 가지고 있다)+ikibazo(질문·문제)","Nshobora kubaza?":"nshobora(나는 할 수 있다)+kubaza(묻다)","Nshobora gusohoka?":"nshobora(나는 할 수 있다)+gusohoka(나가다)","Koreya y'Epfo":"Koreya(한국)+y'(~의)+Epfo(남쪽)","umurwa mukuru":"umurwa(도시)+mukuru(큰)","ibiryo bya Koreya":"ibiryo(음식)+bya(~의)+Koreya(한국)","umubiri w'umuntu":"umubiri(몸)+w'(~의)+umuntu(사람)","izuba n'ukwezi":"izuba(해)+n'(~와)+ukwezi(달)","ikarita y'isi":"ikarita(지도)+y'(~의)+isi(세계)","umuco wa Koreya":"umuco(문화)+wa(~의)+Koreya(한국)","Muzamure ukuboko":"muzamure(여러분 올리세요)+ukuboko(팔)","amazi ashyushye":"amazi(물)+ashyushye(따뜻한)","kujya ku kazi":"kujya(가다)+ku(~에)+kazi(일)","kureba televiziyo":"kureba(보다)+televiziyo(텔레비전)","Murakaza neza":"murakaza(여러분 오셨다)+neza(잘)","Gira amahoro":"gira(가져라)+amahoro(평화)","Mufite icyumba?":"mufite(여러분은 가지고 있다)+icyumba(방)","ijoro rimwe":"ijoro(밤)+rimwe(하나)","ifunguro rya mu gitondo":"ifunguro(식사)+rya(~의)+mu gitondo(아침에)","gusohoka mu cyumba":"gusohoka(나가다)+mu(~에서)+cyumba(방)","amazi ntaza":"amazi(물)+ntaza(오지 않는다)","umuriro wabuze":"umuriro(불·전기)+wabuze(없어졌다)","inshuro eshatu ku munsi":"inshuro(번)+eshatu(3)+ku munsi(하루에)","nyuma yo kurya":"nyuma(뒤)+yo(~의)+kurya(먹다)","kurumwa n'umubu":"kurumwa(물리다)+n'(~에게)+umubu(모기)","amazi ateretse":"amazi(물)+ateretse(고인)","kohereza amafaranga":"kohereza(보내다)+amafaranga(돈)","umubare w'ibanga":"umubare(숫자)+w'(~의)+ibanga(비밀)","kwakira amafaranga":"kwakira(받다)+amafaranga(돈)","igihe cy'imvura":"igihe(때·철)+cy'(~의)+imvura(비)","igihe cy'izuba":"igihe(때·철)+cy'(~의)+izuba(해)","pariki y'igihugu":"pariki(공원)+y'(~의)+igihugu(나라)","igiti cy'ikawa":"igiti(나무)+cy'(~의)+ikawa(커피)","imirima y'icyayi":"imirima(밭들)+y'(~의)+icyayi(차)","umunsi mukuru":"umunsi(날)+mukuru(큰)","Isabukuru nziza!":"isabukuru(생일)+nziza(좋은)","umupira w'amaguru":"umupira(공)+w'(~의)+amaguru(다리들)","ku gihe":"ku(~에)+gihe(때)","Ndi mu nama":"ndi(나는 있다)+mu(~에)+nama(회의)","ubutumwa bugufi":"ubutumwa(메시지)+bugufi(짧은)","umwana mwiza":"umwana(아이)+mwiza(좋은)","inzu yanjye":"inzu(집)+yanjye(나의)","umwana wanjye":"umwana(아이)+wanjye(나의)","umwana wawe":"umwana(아이)+wawe(너의)","umwana we":"umwana(아이)+we(그의)","umwana wacu":"umwana(아이)+wacu(우리의)","umwana wanyu":"umwana(아이)+wanyu(너희의)","umwana wabo":"umwana(아이)+wabo(그들의)","abana beza":"abana(아이들)+beza(좋은)","igitabo cyiza":"igitabo(책)+cyiza(좋은)","ibitabo byiza":"ibitabo(책들)+byiza(좋은)","inzu nziza":"inzu(집)+nziza(좋은)","amagambo meza":"amagambo(말들)+meza(좋은)","ndimo kurya":"ndimo(나는 ~하는 중이다)+kurya(먹다)","ndimo kwiga":"ndimo(나는 ~하는 중이다)+kwiga(공부하다)","maze kurya":"maze(이미 ~했다)+kurya(먹다)","kimwe na":"kimwe(같은 하나)+na(~와)","cyane kuruta":"cyane(아주)+kuruta(~보다)","nta na kimwe":"nta(없다)+na(~도)+kimwe(하나)","gushyira hasi":"gushyira(놓다)+hasi(아래)","mukuru wanjye":"mukuru(손위)+wanjye(나의)","murumuna wanjye":"murumuna(손아래)+wanjye(나의)","nyiri iduka":"nyiri(주인)+iduka(가게)","umuntu mukuru":"umuntu(사람)+mukuru(큰·나이 든)","icyumweru gishize":"icyumweru(주)+gishize(지난)","icyumweru gitaha":"icyumweru(주)+gitaha(오는)","umwaka ushize":"umwaka(해)+ushize(지난)","umwaka utaha":"umwaka(해)+utaha(오는)","buri gihe":"buri(매)+gihe(때)","rimwe na rimwe":"rimwe(한 번)+na(~와)+rimwe(한 번)","nta na rimwe":"nta(없다)+na(~도)+rimwe(한 번)","muri iki gihe":"muri(~에)+iki(이)+gihe(때)","gufata bisi":"gufata(잡다)+bisi(버스)","mfite ibitotsi":"mfite(나는 가지고 있다)+ibitotsi(졸음)","mfite umwanya":"mfite(나는 가지고 있다)+umwanya(시간·자리)","nta mwanya mfite":"nta(없다)+mwanya(시간)+mfite(나는 가지고 있다)","akazi kenshi":"akazi(일)+kenshi(많은)","umuntu wese":"umuntu(사람)+wese(모든)","amazi meza":"amazi(물)+meza(좋은)","ifunguro rya saa sita":"ifunguro(식사)+rya(~의)+saa sita(12시)","ifunguro rya nimugoroba":"ifunguro(식사)+rya(~의)+nimugoroba(저녁)","kugira ngo":"kugira(가지다)+ngo(~라고)","umuhanda mukuru":"umuhanda(길)+mukuru(큰)","umwaka mushya":"umwaka(해)+mushya(새로운)","amakuru mashya":"amakuru(소식)+mashya(새로운)","umukozi w'isuku":"umukozi(일꾼)+w'(~의)+isuku(청결)"};

/* v1.231.0 (RYU 2026-12-22 "다른 언어도 같은 방식으로 점검해서 수정"): every ※ note compared with its Korean line. */
(()=>{const P=(w,r)=>{NSENSE[w]=r.concat(NSENSE[w]||[])},L=(re,g,no)=>[(k,b,a,lo)=>re.test(lo)&&!(no&&no.test(lo)),g],N=(r,g,y)=>[(k)=>!r.test(k)&&(!y||y.test(k)),g];
P("muri",[N(/여러분|계세|있어요\?/,"~에·~ 안에")]);
P("iki",[L(/(^|[^a-z'])iki (gi|cy|ki)[a-z]+/i,"이 (iki + 명사)",/shaka iki|ni iki|iki\?/i),[/뭘|뭐|무엇|무슨/,"무엇"]]);
P("buri",[L(/(^|[^a-z])buri (cyumweru|kwezi|gitondo|munsi|mwaka|wa|joro|gihe|muntu|[a-z]+)/i,"~마다·매(buri)",/buri (he|hehe|hano|aho|ku|mu|kure|hafi)\b/i)]);
P("nyuma",[[/마지막/,"마지막·뒤"],[/그다음|다음에|뒤에|후에/,"그 뒤에·나중에"]]);
P("hanyuma",[[/다가|고,|고 |그다음|다음/,"그다음에(~하고 나서)"]]);
P("keza",[[/케자/,"케자(사람 이름, 뜻은 '예쁜')"]]);
P("mbere",[[/1일|첫 번째|첫째|1팀|1등|월요일/,"첫째(ya mbere 첫 번째)"],[/앞/,"앞"],[/전에|먼저/,"전에·먼저"]]);
P("fata",[[/타요|타고|타세/,"타라(잡아라)"],[/드세요|먹어/,"먹어라(약·음식)"],[/가져가|챙겨/,"가져가라(잡아라)"],[/찍/,"찍어라(fata ifoto)"],[/받/,"받아라"]]);
P("gufata",[[/찍/,"찍다(gufata ifoto 사진 찍다)"],[/먹으러|식사|점심/,"먹다(gufata ifunguro 식사하다)"],[/청혼/,"(gufata irembo 청혼하다)"]]);
P("dufate",[[/찍/,"찍자(dufate ifoto)"]]);
P("ambara",[[/써요|쓰세요|써라/,"써라(입어라)"],[/매요|매세요/,"매라(입어라)"],[/신어|신으/,"신어라(입어라)"]]);
P("nambaye",[[/신었/,"나는 신었다(입었다)"],[/썼/,"나는 썼다(입었다)"]]);
P("meza",[[/식탁|책상|상에|탁자/,"식탁·책상"],[/예뻐|예쁜|예쁘/,"예쁜·좋은"],[/좋아|좋은/,"좋은"]]);
P("ibiro",[[/킬로/,"킬로(kg)"]]);
P("urye",[L(/(^|[^a-z])rye(?![a-z])/i,"그의(rye)",/urye/i)]);
P("inzu",[[/이발소/,"집(inzu yo kogosha 이발소)"],[/건물/,"건물·집"]]);
P("imana",[[/다행/,"하나님(Imana ishimwe 다행이에요)"],[/복 /,"하나님(Imana imuhe umugisha 복 받으시길)"]]);
P("ibiri",[N(/있는 것/,"둘(2)",/2|두 |둘|이틀/)]);
P("itatu",[[/사흘/,"셋(iminsi itatu 사흘)"]]);
P("munsi",[L(/uyu munsi/i,"날(uyu munsi 오늘)"),L(/ku munsi/i,"날(ku munsi 하루에·~ 날에)")]);
P("ku munsi",[[/날에|기념일|날엔/,"~ 날에"]]);
P("n'ebyiri",[L(/saa kumi n'ebyiri/i,"그리고 둘(saa kumi n'ebyiri = 6시, 르완다 시간)")]);
P("z'ijoro",[[/저녁/,"밤의·저녁의"]]);
P("uhari",[[/안 들어|안 잡혀|없어/,"있는(nta … uhari ~이 없다)"]]);
P("yabonye",[[/받았/,"받았다·얻었다"],[/독립/,"얻었다(yabonye ubwigenge 독립했다)"],[/1등|했어요/,"얻었다·차지했다"]]);
P("nabonye",[[/받았/,"나는 받았다(얻었다)"]]);
P("watsinze",[[/합격/,"합격했다·이겼다(너)"],[/이겼/,"이긴 (사람)"]]);
P("mwana",[[/이 아이|아이는|아이예요/,"아이"]]);
P("bibi",[[/심해/,"나쁜·심한"]]);
P("mubi",[[/안 좋/,"안 좋은·나쁜"],[/약해/,"나쁜(신호가 약한)"]]);
P("gutwara",[[/드는/,"들다·나르다"],[/가져가/,"가져가다"]]);
P("shyira",[[/충전/,"꽂아라(shyira ku muriro 충전하다)"],[/대요|대세요/,"대라·놓아라"],[/서명/,"해라(shyira umukono 서명하다)"]]);
P("funga",[[/다물/,"다물어라(닫아라)"],[/감아/,"감아라(닫아라)"],[/잠가|잠그/,"잠가라(닫아라)"]]);
P("ameze",[[/닮/,"~ 같다(ameze nka ~와 닮았다)"],[/안 좋/,"~ 상태이다(meze nabi 몸이 안 좋다)"]]);
P("iba",[L(/(^|[^a-z])ba [A-Za-z]/,"~의(ba)",/(^|[^a-z])iba(?![a-z])/i)]);
P("aba",[L(/(^|[^a-z])aba (ni|ba|bana|banyeshuri|bantu|[a-z]+)/i,"이 (사람들) (aba)",/wese|aba inshuti|aba mu|aba i /i)]);
P("ndi",[N(/저는|나는|이에요|예요/,"나는 ~에 있다",/있어/)]);
P("uri",[N(/너는|당신은/,"있다(그것이·네가 ~에)",/있어/)]);
P("kiri",[[/어디|멀어|가까/,"있다(그것이 ~에·~한 상태)"]]);
P("iri",[[/멀어|가까/,"있다(그것이 ~에·~한 상태)"]]);
P("riri",[[/멀어|가까/,"있다(그것이 ~에·~한 상태)"]]);
P("na",[[/로 낼|으로 |로 /,"~로·~와"],[/은요\?|는요\?/,"~는요?(그리고)"]]);
P("se",[L(/(^|[^a-z])se\?/i,"~은요?(물음)"),[/아빠|아버지/,"그의 아버지"]]);
P("moto",[[/모토|오토바이/,"모토(오토바이 택시)"]]);
P("sawa",[[/알겠|알았|^네/,"알겠어요·좋아요"]]);
P("vuba",[[/곧|금방/,"곧·빨리"]]);
P("uvuga",[[/네 말/,"네가 말하는 (것)"],[/할 줄|해요\?|하세요\?/,"너는 (말을) 한다"]]);
P("avuga",[[/잘해|해요/,"그는 (말을) 한다"]]);
P("bavuga",[[/써요|쓴다/,"그들은 (말을) 쓴다·말한다"]]);
P("gifite",[[/7일|글자|개/,"가지고 있다(그것은 ~이 있다)"]]);
P("rwa",[[/쪽/,"~의(urupapuro rwa cumi 10쪽)"]]);
P("icyo",[L(/ni cyo/i,"바로 그것(ni cyo 맞아요)"),L(/igihe cyo/i,"~하는(igihe cyo ~할 때)")]);
P("ibi",[L(/(^|[^a-z])ibi (bi|by)[a-z]+/i,"이 (ibi + 명사)"),[/이런/,"이런 것·이것들"]]);
P("iyo",[[/면 |때 /,"~할 때·~하면(iyo)"]]);
P("amazi",[[/배관공/,"물(umufundi w'amazi 배관공)"],[/수도/,"물·수도"]]);
P("aho",[[/거기/,"거기"]]);
P("hasi",[[/바닥/,"바닥·아래"],[/내려놓/,"아래에(gushyira hasi 내려놓다)"]]);
P("ikindi",[[/또/,"또 다른 것"],[/더/,"다른 것(하나 더)"]]);
P("nta",[[/빼/,"없이(nta rusenda 고추 빼고)"]]);
P("ni meza",[[/지내/,"좋아요(잘 지내요)"]]);
P("data",[[/아빠/,"우리 아빠(나의 아버지)"]]);
P("imyaka",[[/살/,"살·해(여럿)"]]);
P("umupira",[[/축구/,"공(umupira w'amaguru 축구)"]]);
P("umuriro",[[/정전|전기/,"전기(불)"],[/충전/,"전기(충전)"]]);
P("umuriro wabuze",[[/전기/,"전기가 나갔다(정전)"]]);
P("wagarutse",[[/들어왔/,"다시 들어왔다(돌아왔다)"]]);
P("kata",[[/썰|잘라|자르/,"썰어라·잘라라"],[/도세요|돌아/,"꺾어라(돌아라)"]]);
P("ubugari",[[/우부가리/,"우부가리(카사바·옥수수 반죽 음식)"]]);
P("urupapuro",[[/종이/,"종이"]]);
P("ingofero",[[/헬멧/,"헬멧(모자)"]]);
P("amahoro",[[/조심히|평안/,"평화(평안히)"]]);
P("nza",[[/와요/,"나는 온다"]]);
P("nzaza",[[/갈게/,"갈게요(나는 올 것이다)"]]);
P("yaguye",[[/비행기/,"착륙했다"],[/비가/,"내렸다(비가 왔다)"]]);
P("igwa",[[/비행기/,"내린다(착륙한다)"],[/비가/,"내린다(비가 온다)"]]);
P("gusura",[[/가 보|보러/,"찾아가다(방문하다)"]]);
P("nasuye",[[/가 봤/,"나는 가 봤다(방문했다)"],[/찾아뵈/,"나는 찾아뵈었다"]]);
P("andika",[[/쳐|입력/,"쳐요·입력해요(써요)"]]);
P("ihangane",[[/진정/,"진정하세요(참으세요)"],[/참아/,"참아요"]]);
P("ikonje",[[/시원/,"시원한·차가운"]]);
P("uyu",[[/올해/,"이(uyu mwaka 올해)"],[/오늘/,"이(uyu munsi 오늘)"]]);
P("we",[[/그녀|그 사람|그분/,"그의·그녀의"]]);
P("ye",[[/성적|태도|그 아이/,"그의·그 아이의"]]);
P("ngwino",[[/와요|오세요/,"와요(와라)"]]);
P("mfite",[[/허락받/,"나는 가지고 있다(mfite uruhushya 허락받았어요)"]]);
P("nyinshi",[[/아주 목|너무/,"많은(inyota nyinshi 심한 목마름)"]]);
P("wo",[[/가장/,"바로 그것(ni wo)"]]);
P("ka",[[/군\.|군이/,"~의(akarere ka ~ 군)"]]);
P("ibitego",[[/대 /,"골들(점수)"]]);
P("kuruhuka",[[/쉬고 싶/,"쉬는 것(쉬다)"]]);
P("ndumva",[[/느껴/,"나는 느낀다"],[/들어/,"나는 듣는다"]]);
P("nshobora",[[/돼요|될까/,"나는 ~할 수 있다(~해도 돼요?)"]]);
P("tujye",[[/가요/,"가자(같이 가요)"]]);
P("turi",[[/하고 있/,"우리는 ~하는 중이다"],[/있어/,"우리는 ~에 있다"]]);
P("ufite",[[/목말라|배고파/,"너는 ~이 있다(ufite inyota 목마르다 꼴)"]]);
P("umuntu",[[/아무/,"사람(nta muntu 아무도)"]]);
P("umuyobozi",[[/교장/,"책임자(umuyobozi w'ishuri 교장)"],[/책임자/,"책임자·지도자"]]);
P("yuzuye",[[/균형/,"꽉 찬(indyo yuzuye 균형 잡힌 식단)"]]);
P("yose",[[/이나|내내/,"내내·온"],[/다 /,"모두·다"]]);
P("ukora",[[/무슨 일/,"너는 (일을) 한다"]]);
P("iminsi",[[/일이에요|일$/,"날들(~일)"]]);
P("habaye",[[/났어요/,"일어났다(사고가 났다)"]]);
P("ibyumba",[[/교실/,"방들(ibyumba by'ishuri 교실)"]]);
P("ishuri",[L(/mu ishuri/i,"학교(mu ishuri 교실에서)",/^$/)].map(r=>[(k,b,a,lo)=>/교실/.test(k)&&r[0](k,b,a,lo),r[1]]));
P("isomo",[[/과는|과 /,"과·수업"]]);
P("mwaramutse",[[/안녕하세요/,"안녕하세요(아침 인사)"]]);
P("murashaka",[[/드릴까|하실래/,"여러분은 원한다(뭘 드릴까요?)"]]);
P("mbabarira",[[/실례/,"실례합니다·미안해요"]]);
P("cyangwa",[[/요, .*요\?/,"또는(~요, ~요?)"]]);
P("kera",[[/옛/,"옛·옛날"]]);
P("amakuru",[[/어때/,"소식(~는 어때요?)"],[/뉴스|소식/,"소식·뉴스"]]);
P("gato",[[/작은/,"작은"],[/좀/,"좀·조금"]]);
P("rwose",[[/그럼요/,"그럼요·정말"]]);
})();
