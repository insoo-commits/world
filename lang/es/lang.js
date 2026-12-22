/* Language pack: Spanish (스페인어, Español; Central American), SpeakWorld's own pack (tools/es/build.js). */
/* Spanish-only rules, loaded before app.js (classic scripts share top-level names). */
/* Spanish is written in Latin letters with accents (á é í ó ú ñ ü): no repeat mark, no tones, no letter-run wrapping.
   Verbs and nouns change their endings (hablar: hablo, hablamos; cansado: cansada; casa: casas), so the word finders below
   also match a word by its stem (the same stem rule as tools/es/build.js); accents are ignored when matching. */
function rep(t){return t}
/* v1.24.0 RYU 2026-12-01: words with two meanings show the one THIS sentence uses (NSENSE rules read the Korean line, b = text before the word, a = after, lo = whole line) */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const i=lo.indexOf(t),b=i<0?"":lo.slice(0,i),a=i<0?"":lo.slice(i+t.length);for(const [f,m] of r){if(typeof f==="function"?f(ko,b,a,lo):f.test(ko))return m}}return NDICT[t]};
const ES_W=/[a-záéíóúñü]+/g;
const esFold=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-̂̄-̈]/g,"").normalize("NFC");   /* keeps ñ (n + U+0303) */
const esStem=w=>{w=esFold(w).replace(/[¿?¡!.,]/g,"").replace(/(ar|er|ir)se$/,"$1");if(/(ar|er|ir)$/.test(w)&&w.length>=4)return w.slice(0,-2);
  const b=w.replace(/(es|os|as|s)$/,"").replace(/[oae]$/,"");return b.length>=3?b:w};
/* known word for a sentence word: the word itself, else the longest one-word dictionary entry whose stem starts it (3+ letters) */
let ES_IDX=null,ES_F=null;
const esIndex=()=>{if(ES_IDX)return ES_IDX;ES_IDX=[];ES_F={};for(const k in NDICT){ES_F[esFold(k)]=k;if(!k.includes(" ")){const s=esStem(k);if(s.length>=3)ES_IDX.push([s,k])}}ES_IDX.sort((a,b)=>b[0].length-a[0].length);return ES_IDX};
const esBase=x=>{if(NDICT[x]!==undefined)return x;esIndex();const f=esFold(x);if(ES_F[f])return ES_F[f];for(const [s,k] of ES_IDX)if(f.startsWith(s)&&f.length-s.length<=5)return k;return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word by its stem */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[¿?¡!.,…]/g,"").replace(/\s+/g," ").trim().toLowerCase();const hws=new Set(hw.split(" "));
  const ws=(lo.toLowerCase().match(ES_W)||[]);esIndex();
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?esBase(t):(NDICT[t]!==undefined?t:(ES_F[esFold(t)]||null));if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length&&ws.length>1||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole phrase, else each word of it by its stem (hablar: hablo; cansado: cansada) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[¿?¡!.,]/g,"").trim()).filter(Boolean);let o=e;
  const L="a-zA-ZáéíóúñüÁÉÍÓÚÑÜ",q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^"+L+"])",A="(?!["+L+"])";
  /* a stem without accents matches the word with or without them */
  const acc=s=>q(s).replace(/a/g,"[aá]").replace(/e/g,"[eé]").replace(/i/g,"[ií]").replace(/o/g,"[oó]").replace(/u/g,"[uúü]");
  for(const p of ps){let m=new RegExp(B+"("+q(esc(p))+")"+A,"i").exec(o);
    if(!m&&!/^-/.test(p)){const parts=p.split(/\s+/);if(parts.length===1){const s=esStem(p);if(s.length>=3)m=new RegExp(B+"("+acc(s)+"["+L+"]*)","i").exec(o)}
      else{for(const x of parts){if(x.length<3)continue;const s=esStem(x);const r=new RegExp(B+"("+acc(s.length>=3?s:esFold(x))+"["+L+"]*)","i").exec(o);if(r){const i=r.index+r[1].length;o=o.slice(0,i)+"<mark>"+r[2]+"</mark>"+o.slice(i+r[2].length)}}continue}}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
/* v1.24.0 RYU 2026-12-01: note meanings that must follow the sentence */
Object.assign(NSENSE,{hoy:[[(k,b,a,lo)=>/hoyo/i.test(lo),"구멍(hoyo)"]],"sí":[[(k,b,a,lo)=>/\bsi\b/i.test(lo)&&!/sí/i.test(lo),"만약(si)"]],"mañana":[[/아침/,"아침(la mañana)"]],casa:[[/거의/,"거의(casi)"]],ayuda:[[/차장/,"차장(ayudante)"]],"baño":[[/씻어/,"씻다(bañarse)"]],hijo:[[/딸/,"딸(hija)"]],comprar:[[/약속/,"약속(compromiso)"]],pagar:[[/쪽/,"쪽(página)"]],jugo:[[/놀|축구/,"놀다(jugar)"]],"¿cuándo":[[(k,b,a,lo)=>!/\?/.test(lo),"~할 때(cuando)"]],iglesia:[[/성당/,"성당·교회"]],bien:[[/아주/,"아주(bien)"]],trabajo:[[/수고/,"수고했어요(buen trabajo)"]]});
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"seis": ["여섯", "세이스"], "siete": ["일곱", "시에떼"], "ocho": ["여덟", "오초"], "son": ["~이다 (여럿)", "손"], "diez": ["열, 10", "디에스"], "córdobas": ["코르도바 (니카라과 돈)", "꼬르도바스"], "pan": ["빵", "빤"], "otro": ["다른", "오뜨로"], "color": ["색", "꼴로르"], "y": ["그리고, 더하기", "이"], "dieciséis": ["16", "디에시세이스"], "quince": ["15", "낀세"], "septiembre": ["9월", "셉띠엠브레"], "dieciocho": ["18", "디에시오초"], "diecinueve": ["19", "디에시누에베"], "quinientos": ["500", "끼니엔또스"], "sr": ["~씨 (남자, señor)", "세뇨르"], "dr": ["박사, 의사 (doctor)", "독또르"], "avenida": ["대로, 번가", "아베니다"], "onda": ["(¿Qué onda? = 뭐 해?, 잘 지내?)", "온다"], "soy": ["~이에요 (나는)", "소이"], "coreano": ["한국 사람", "꼬레아노"], "vivo": ["살아요", "비보"], "en": ["~에", "엔"], "guatemala": ["과테말라", "과떼말라"], "seúl": ["서울", "세울"], "adónde": ["어디로", "아돈데"], "va": ["가요", "바"], "ya": ["벌써, 이제", "야"], "terminé": ["끝냈어요", "떼르미네"], "puedo": ["~해도 돼요?, ~할 수 있어요", "뿌에도"], "entrar": ["들어가다", "엔뜨라르"], "es": ["~이다", "에스"], "muy": ["아주", "무이"], "bonito": ["예쁜", "보니또"], "tengo": ["가지고 있어요", "뗑고"], "hambre": ["배고픔", "암브레"], "sed": ["목마름", "셋"], "calor": ["더위", "깔로르"]};

/* v1.42.0 COMP: word → morpheme parts shown after the hint line (RYU 2026-12-03), hand-checked */
const COMP={"buenos días":"buenos(좋은)+días(날들)","mucho gusto":"mucho(많은)+gusto(기쁨)","hasta luego":"hasta(~까지)+luego(나중)","con gusto":"con(~와 함께)+gusto(기쁨)","con permiso":"con(~와 함께)+permiso(허락)","no se preocupe":"no(아니)+se preocupe(걱정하세요)","por favor":"por(~을 위해)+favor(호의)","otra vez":"otra(다른)+vez(번)","para llevar":"para(~하려고)+llevar(가져가다)","buen provecho":"buen(좋은)+provecho(이득)","gallo pinto":"gallo(수탉)+pinto(얼룩진)","pan dulce":"pan(빵)+dulce(달다)","me queda bien":"me(나에게)+queda(맞다)+bien(잘)","me lo llevo":"me lo(그것을 내가)+llevo(가져가다)","aquí está bien":"aquí(여기)+está(~이다)+bien(좋은)","a la derecha":"a(~로)+la derecha(오른쪽)","a la izquierda":"a(~로)+la izquierda(왼쪽)","al lado de":"al(~에)+lado(옆)+de(~의)","enfrente de":"enfrente(맞은편)+de(~의)","detrás de":"detrás(뒤)+de(~의)","parque central":"parque(공원)+central(중앙의)","lavar la ropa":"lavar(씻다)+la ropa(옷)","lavar los platos":"lavar(씻다)+los platos(접시들)","papel higiénico":"papel(종이)+higiénico(위생의)","pasta de dientes":"pasta(반죽)+de(~의)+dientes(이)","antes de comer":"antes de(~전에)+comer(먹다)","sacar dinero":"sacar(꺼내다)+dinero(돈)","cuenta bancaria":"cuenta(계좌)+bancaria(은행의)","tipo de cambio":"tipo(비율)+de(~의)+cambio(교환)","no se escucha":"no(아니)+se escucha(들리다)","hace calor":"hace(하다)+calor(더위)","hace frío":"hace(하다)+frío(추위)","me gusta":"me(나에게)+gusta(마음에 들다)","tiempo libre":"tiempo(시간)+libre(자유로운)","está bien":"está(~이다)+bien(좋은)","pase adelante":"pase(들어오세요)+adelante(앞으로)","está en su casa":"está(있다)+en(~에)+su casa(당신 집)","no puedo":"no(아니)+puedo(할 수 있다)","lo siento":"lo(그것을)+siento(느끼다)","otro día":"otro(다른)+día(날)","tal vez":"tal(그런)+vez(번)","mi sentido pésame":"mi(나의)+sentido(진심 어린)+pésame(조의)","quince años":"quince(15)+años(살)","muy rico":"muy(아주)+rico(맛있는)","gracias por la comida":"gracias(고마워요)+por(~에 대해)+la comida(음식)","Semana Santa":"semana(주)+santa(거룩한)","Año Nuevo":"año(해)+nuevo(새)","levantar la mano":"levantar(들다)+la mano(손)","muy bien":"muy(아주)+bien(잘)","espere aquí":"espere(기다리세요)+aquí(여기)","gracias por todo":"gracias(고마워요)+por(~에 대해)+todo(모두)"};

/* v1.231.0 (RYU 2026-12-22 "다른 언어도 같은 방식으로 점검해서 수정"): every ※ note compared with its Korean line. Notes are found by word stem, so look-alike words (sal → Salvador, caro → Carlos) got a wrong meaning: L(…) rules read the Spanish line. */
(()=>{const P=(w,r)=>{NSENSE[w]=r.concat(NSENSE[w]||[])},L=(re,g,no)=>[(k,b,a,lo)=>re.test(lo)&&!(no&&no.test(lo)),g],N=(r,g,y)=>[(k)=>!r.test(k)&&(!y||y.test(k)),g];
P("sal",[L(/salvador/i,"엘살바도르(El Salvador 나라 이름)",/\bsal\b/i),L(/\bsal(e|en|imos|go|ir|ió|gan?)\b/i,"떠나다·나가다(salir)",/\bsal\b/i),L(/salad/i,"짠(salado)",/\bsal\b/i),L(/\bsalud/i,"건강(salud)",/\bsal\b/i)]);
P("caro",[L(/carlos/i,"카를로스(사람 이름)",/\bcar[oa]s?\b/i)]);
P("cama",[L(/campo/i,"밭·들(campo)",/\bcamas?\b/i),L(/camin(o|ar|a|amos)/i,"길·걷다(camino, caminar)",/\bcamas?\b/i),L(/camar[oó]n/i,"새우(camarón)",/\bcamas?\b/i),L(/camis/i,"셔츠(camisa)",/\bcamas?\b/i),L(/cami[oó]n/i,"버스·트럭(camión)",/\bcamas?\b/i)]);
P("frío",[L(/\bfrit[oa]s?\b/i,"튀긴(frito)",/\bfr[ií][oa]s?\b/i)]);
P("papá",[L(/\bpapas?\b/i,"감자(papa)",/pap[aá]s?\b.*pap[aá]\b|papá/i)]);
P("saber",[L(/s[aá]bado/i,"토요일(sábado)",/\b(s[eé]|sab[eií]\w*)\b/i),[/몰랐|몰라|모르/,"알다(no saber 모르다)"]]);
P("venir",[L(/\bvend/i,"팔다(vender)",/\bv(ien|en[gi]|in)\w*/i),L(/ventana/i,"창문(ventana)",/\bv(ien|en[gi]|in)\w*/i)]);
P("mano",[L(/\bmanej/i,"운전하다(manejar)",/\bmanos?\b/i),L(/manojo/i,"단·묶음(manojo)",/\bmanos?\b/i),L(/managua/i,"마나과(니카라과 수도)",/\bmanos?\b/i)]);
P("regalo",[L(/regal(ó|a|an|as|e|ar)\b/i,"주다·선물하다(regalar)",/\bregalos?\b/i)]);
P("sí",[L(/(^|[^a-záéíóúñ])si /i,"만약·~면(si)",/sí/i)]);
P("cenar",[L(/centro de salud/i,"보건소(centro de salud)",/\bcen(a|o|ar|amos|é)\b/i),L(/centro/i,"시내·한가운데(centro)",/\bcen(a|o|ar|amos|é)\b/i)]);
P("salud",[L(/centro de salud/i,"보건(centro de salud 보건소)")]);
P("nuevo",[L(/\bnueve\b/i,"아홉·9(nueve)",/\bnuev[oa]s?\b/i)]);
P("sol",[L(/\bs[oó]lo\b/i,"~만·단지(solo)",/\bsol\b/i),L(/\bsolter/i,"미혼(soltero)",/\bsol\b/i),L(/\bsolas?\b/i,"혼자(solo)",/\bsol\b/i)]);
P("verde",[L(/verdura/i,"채소(verdura)",/\bverdes?\b/i),[/풋/,"덜 익은·초록색"]]);
P("casa",[L(/\bcaso\b/i,"경우(en caso de ~일 때)",/\bcasas?\b/i),[/편히|편하게/,"집(está en su casa 편히 계세요)"]]);
P("pala",[L(/palabra/i,"말·낱말(palabra)",/\bpalas?\b/i),L(/\bpalm/i,"야자(palma)",/\bpalas?\b/i)]);
P("pie",[L(/\bpiernas?\b/i,"다리(pierna)",/\bpies?\b/i),L(/\bpiel\b/i,"피부(piel)",/\bpies?\b/i),L(/\ba pie\b/i,"발(a pie 걸어서)"),L(/\bpiedra/i,"돌(piedra)",/\bpies?\b/i)]);
P("recibo",[L(/\brecib(í|ió|en|e|imos|ir)\b/i,"받다(recibir)",/\brecibos?\b/i)]);
P("seguro",[[/안전/,"안전한"],[/정말|확실/,"확실한(¿Seguro? 정말요?)"]]);
P("tardar",[L(/buenas tardes/i,"오후(buenas tardes 낮 인사)",/tard(a|an|o|ó|ar|amos)\b/i),L(/\btardes?\b/i,"오후(tarde)",/tard(a|an|o|ó|ar|amos)\b/i)]);
P("tarde",[[/이따/,"이따가(más tarde)"],[/오후|안녕/,"오후"]]);
P("corto",[L(/\bcort(o|é|ó|a|e|ar|amos)\b/i,"썰다·베다(cortar)",/pelo|cort[oa]s? \w+o|muy cort/i)]);
P("cortar",[[/베었|베였|베여/,"베다·썰다"]]);
P("ser",[[/참을성/,"~이 되다·~이다"],[/돼요|되나요/,"되다(puede ser 될 수 있다)"]]);
P("servirse",[L(/para servirle/i,"돕다(para servirle 언제든지요)"),[/나르/,"음식을 내다(servir)"],[/차렸/,"차려 놓은(servida)"]]);
P("freír",[L(/frente/i,"앞·맞은편(frente a)",/fr(eír|ía|ío|ito|eí)/i)]);
P("juntos",[L(/\bjunto a/i,"옆에(junto a)")]);
P("secar",[L(/\bsec[oa]s?\b/i,"마른·건조한(seco)",/sec(ar|amos|an|ó)\b/i)]);
P("¡ayuda",[L(/ayudante/i,"차장·조수(ayudante)"),L(/\bayudo\b/i,"도와 드리다(ayudar)")]);
P("hora",[[/몇 시/,"시(¿a qué hora? 몇 시에)"]]);
P("tomar",[N(/먹|드세|드시|마시|마실/,"타다·잡다",/타요|타고|타세|타야|탈/),[/마시|마실|음료/,"마시다"]]);
P("llevar",[[/들어가/,"들어 있다(재료)"],[/입|신고|쓰고/,"입다·걸치다"],[/걸려|됐어|된 지/,"(시간이) 되다"]]);
P("llamar",[[/이름/,"~라고 하다(llamarse 이름이 ~이다)"],[/불러|부를/,"부르다"]]);
P("pedir",[L(/pedazo/i,"조각(pedazo)",/\bpedir\b|\bpid/i),[/주문/,"주문하다"],[/부를게|불러/,"부르다(주문)"]]);
P("cargar",[[/충전/,"충전하다"],[/짊어|메/,"짊어지다·나르다"]]);
P("limpiar",[[/깨끗/,"깨끗한(limpio)"],[/씻으|닦/,"씻다·닦다"]]);
P("esperar",[[/싶어|바라|좋겠/,"바라다"]]);
P("abuelo",[[/할머니/,"할머니(abuela)"]]);
P("hermano",[[/누나|언니/,"누나·언니(hermana)"],[/여동생/,"여동생(hermana)"],N(/형|오빠|남동생|형제/,"동생·형제",/동생/)]);
P("hijo",[N(/아들/,"아이·자녀",/아이|자녀|애/)]);
P("¡vamos",[N(/해 봐|하자|합시다|가자/,"가요(vamos a ~에 가요)",/가요|갈|가는/),[/거예요|할게/,"~할 거예요(vamos a + 동사)"]]);
P("levantarse",[[/손/,"들다(levantar la mano 손 들다)"]]);
P("cambiar",[[/환율/,"환율(cambio)"],[/잔돈/,"잔돈(cambio)"],[/환전/,"바꾸다(환전)"]]);
P("número",[[/잘못 걸/,"번호(equivocarse de número 잘못 걸다)"],[/숫자/,"숫자"],[/순번/,"번호(número de turno 순번)"]]);
P("¿qué",[[/무슨|어떤/,"무슨·뭐"],[/몇 시/,"몇(¿qué hora? 몇 시)"],[/잘 가|얼마나|정말|참/,"(인사·감탄에 쓰는 말)"]]);
P("está",[N(/있어/,"~이에요·~해요(상태)")]);
P("por favor",[[/주세요|주실|줄래|세요/,"부탁해요(~해 주세요)"]]);
P("no",[N(/아니요|아니에요|아뇨/,"안·~지 않다(부정)")]);
P("¿cómo",[[/잘 지내|지냈/,"어떻게(¿cómo está? 잘 지내요?)"],[/이름|뭐/,"어떻게(¿cómo se llama? 이름이 뭐예요?)"]]);
P("hablar",[[/말해|말하/,"말하다"],[/영어|스페인어|한국어/,"(말을) 하다"]]);
P("usted",[N(/당신/,"당신(높임, 우리말에서는 흔히 생략)")]);
P("pero",[[/지만|는데|그래도/,"하지만·그래도"]]);
P("mucho",[[/반가/,"아주(mucho gusto 반가워요)"],[/정말|아주|너무/,"아주·많이"]]);
P("perder",[[/잃어/,"잃어버리다"],[/놓쳤|놓치/,"놓치다"]]);
P("perdón",[[/실례/,"실례합니다·미안해요"]]);
P("sin",[[/없는|없이|없으면/,"~ 없이"]]);
P("¿cuánto",[[/몇 살/,"몇(¿cuántos años? 몇 살)"],[/몇/,"몇·얼마나"]]);
P("entiendo",[[/모르|못 알아/,"알겠어요(no entiendo 모르겠어요)"],[/알아들/,"알아듣다"]]);
P("luz",[[/전기|정전/,"전기·불"]]);
P("me gusta",[[/싫/,"좋아해요(no me gusta 싫어요)"],[/마음에/,"마음에 들어요"]]);
P("ver",[[/만나/,"만나다·보다"]]);
P("buscar",[[/데리러/,"데리러 가다"]]);
P("lavar",[[/설거지/,"씻다(lavar los platos 설거지하다)"],[/빨래/,"빨다(빨래하다)"]]);
P("mesa",[[/식탁/,"식탁"]]);
P("niño",[[/어릴/,"아이(desde niños 어릴 때부터)"],[/얘들아/,"얘들아(niños)"]]);
P("traer",[[/갖다|주시겠/,"갖다주다"]]);
P("Tengo",[[/배고파|목말라|더워|추워|졸려/,"있어요(tengo hambre 배고파요 꼴)"]]);
P("bien",[N(/지내/,"좋아요·잘",/괜찮|좋|잘|편하/)]);
P("está bien",[[/괜찮|돼요/,"괜찮아요·좋아요"]]);
P("grande",[[/대가족/,"큰(familia grande 대가족)"]]);
P("mirar",[[/구경/,"구경하다·보다"]]);
P("pastilla",[[/알/,"알약(한 알)"]]);
P("rojo",[[/빨개|빨갛/,"빨간"]]);
P("visitar",[[/보러/,"보러 오다(방문하다)"],[/손님/,"손님(visita)"]]);
P("ahorita",[[/금방/,"금방·곧"]]);
P("bolsa",[[/가방/,"가방"]]);
P("cerrado",[[/막혀/,"막힌·닫힌"],[/휴무/,"쉬는(닫은)"]]);
P("cocina",[[/요리/,"요리하다(cocinar)"]]);
P("con gusto",[[/물론|좋아요/,"기꺼이(좋아요)"]]);
P("doctor",[[/선생님/,"의사 선생님"]]);
P("escuchar",[[/들려/,"들리다·듣다"]]);
P("fresco",[[/시원/,"시원한"],[/싱싱/,"싱싱한"]]);
P("gracias",[[/덕분/,"고마워요(gracias a ~ 덕분에)"]]);
P("leche",[[/밀크커피/,"우유(café con leche 밀크커피)"]]);
P("muy bien",[[/지내/,"아주 잘(지내요)"],[/잘한다|잘해/,"아주 잘"]]);
P("negro",[[/검정|까매|까만/,"검은"]]);
P("precio",[[/값/,"값·가격"]]);
P("preguntar",[[/질문/,"질문(pregunta)"]]);
P("rápido",[[/빨리/,"빨리"]]);
P("señor",[[/아가씨/,"아가씨(señorita)"],[/ 씨/,"~ 씨(señor)"]]);
P("subirse",[[/올랐|올라/,"오르다"]]);
P("blanco",[[/흰/,"흰"]]);
P("comer",[[/드시|드세/,"드시다·먹다"]]);
P("cerca",[[/근처/,"근처·가까이"]]);
})();
