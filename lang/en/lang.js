/* Language pack: English (영어), SpeakWorld's own pack (tools/en/build.js). */
/* English-only rules, loaded before app.js (classic scripts share top-level names). */
/* English is written in Latin letters: no repeat mark, no tones, no letter-run wrapping.
   Words change their endings a little (work: works, worked, working; city: cities) and some change all over (go: went),
   so the word finders below also match a word by its base form (the same idea as hasForm in tools/en/build.js). */
function rep(t){return t}
/* v1.232.0 RYU 2026-12-22: a word with several meanings shows the one THIS sentence uses. NSENSE[word]=[[regex on the English line (lower case) | fn(ko, line), gloss],…], first fit wins */
const NSENSE={};const nmean=(t,lo,ko)=>{const r=NSENSE[t];if(r&&ko!==undefined){const s=String(lo).toLowerCase().replace(/’/g,"'");for(const [f,m] of r){if(typeof f==="function"?f(ko,s):f.test(s))return m}}return NDICT[t]};
const EN_W=/[a-z]+(?:'[a-z]+)?/g;
const EN_IRR={went:"go",taught:"teach",lent:"lend",bit:"bite",goes:"go",gone:"go",ate:"eat",had:"have",has:"have",saw:"see",came:"come",took:"take",got:"get",bought:"buy",slept:"sleep",lost:"lose",gave:"give",
  made:"make",did:"do",does:"do",said:"say",told:"tell",spoke:"speak",brought:"bring",found:"find",left:"leave",held:"hold",fell:"fall",paid:"pay",felt:"feel",met:"meet",
  children:"child",kids:"kid",men:"man",women:"woman",people:"person",better:"good",best:"good",bigger:"big",was:"be",were:"be",is:"be",are:"be",am:"be"};
/* the base forms a sentence word may come from: itself, its irregular base, and the word without -s/-es/-ies/-ed/-ing/-'s */
const enBases=w=>{w=String(w).toLowerCase().replace(/’/g,"'");const o=[w];/* v1.232.0: his is not hi, news is not new, shorts is not short */if(w==="his"||w==="news"||w==="shorts")return o;if(EN_IRR[w])o.push(EN_IRR[w]);const s=w.replace(/'s$/,"");if(s!==w)o.push(s);
  if(/ies$/.test(s))o.push(s.slice(0,-3)+"y");if(/es$/.test(s))o.push(s.slice(0,-2));if(/s$/.test(s)&&!/ss$/.test(s))o.push(s.slice(0,-1));
  if(/ied$/.test(s))o.push(s.slice(0,-3)+"y");if(/ed$/.test(s)){o.push(s.slice(0,-2),s.slice(0,-1));if(/(.)\1ed$/.test(s))o.push(s.slice(0,-3))}
  if(/ing$/.test(s)&&s.length>5){o.push(s.slice(0,-3),s.slice(0,-3)+"e");if(/(.)\1ing$/.test(s))o.push(s.slice(0,-4))}return o};
const enBase=x=>{for(const b of enBases(x))if(NDICT[b]!==undefined)return b;return null};
/* ※ notes: the known words of a sentence, longest phrase first (up to 4 words), then each word by its base form */
function LWORDS(lo,w,seen,out){const hw=(w||"").replace(/[?!.,…]/g,"").replace(/\s+/g," ").trim().toLowerCase();const hws=new Set(hw.split(" "));
  const ws=(lo.toLowerCase().replace(/’/g,"'").match(EN_W)||[]);
  for(let i=0;i<ws.length;){let hit=null,len=1;for(let L=Math.min(4,ws.length-i);L>=1;L--){const t=ws.slice(i,i+L).join(" ");const b=L===1?enBase(t):(NDICT[t]!==undefined?t:null);if(b){hit=b;len=L;break}}
    i+=len;if(!hit||len===ws.length&&ws.length>1||seen.has(hit)||hit===hw||(len===1&&hws.has(hit))||(hw&&hw.includes(" ")&&hw.includes(hit)))continue;seen.add(hit);out.push(hit)}}
/* the headword in an example: the whole phrase, else each word of it in any of its forms (work: worked; go: went) */
const LHL=(text,w)=>{const e=esc(text);if(!w)return e;const ps=w.split(/\s*(?:·|…)\s*/).map(x=>x.replace(/[?!.,]/g,"").trim()).filter(Boolean);let o=e;
  const L="a-zA-Z'’",q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),B="(^|[^"+L+"])",A="(?!["+L+"])";
  const forms=x=>{x=x.toLowerCase();const f=[x];for(const k in EN_IRR)if(EN_IRR[k]===x)f.push(k);const st=x.replace(/e$/,"").replace(/y$/,"i");f.push(st+"[a-z]{0,4}");return f};
  for(const p of ps){let m=new RegExp(B+"("+q(esc(p))+")"+A,"i").exec(o);
    if(!m&&!/^-/.test(p)){const parts=p.split(/\s+/);if(parts.length===1){m=new RegExp(B+"("+forms(p).map(f=>f.includes("[")?q(f.split("[")[0])+"[a-z]{0,4}":q(f)).join("|")+")"+A,"i").exec(o)}
      else{for(const x of parts){if(x.length<3)continue;const r=new RegExp(B+"("+forms(x).map(f=>f.includes("[")?q(f.split("[")[0])+"[a-z]{0,4}":q(f)).join("|")+")"+A,"i").exec(o);if(r){const i=r.index+r[1].length;o=o.slice(0,i)+"<mark>"+r[2]+"</mark>"+o.slice(i+r[2].length)}}continue}}
    if(!m)continue;const i=m.index+m[1].length;o=o.slice(0,i)+"<mark>"+m[2]+"</mark>"+o.slice(i+m[2].length)}
  return o};
/* v1.40.0 RYU 2026-12-03: words for a sentence that would otherwise have no ※ note (pattern and letter lessons); only used then, so other notes stay as they were. word: [meaning, reading] */
const NEXTRA={"start": ["시작하다", "스타트"], "eight": ["8, 여덟", "에잇"], "sharp": ["정각에", "샤프"], "swim": ["수영하다", "스윔"], "water": ["물", "워터"], "deep": ["깊은", "딥"], "too much": ["너무 많이", "투 머치"], "party": ["파티", "파티"], "didn't": ["~하지 않았다", "디든트"], "time": ["시간", "타임"], "wear": ["쓰다, 입다", "웨어"], "helmet": ["헬멧", "헬밋"], "motorbike": ["오토바이", "모터바이크"], "ate": ["먹었다 (eat)", "에잇"], "apple": ["사과", "애플"], "touch": ["만지다", "터치"], "wire": ["전선", "와이어"], "drink": ["마시다", "드링크"], "tap water": ["수돗물", "탭 워터"], "market": ["시장", "마켓"], "hotel": ["호텔", "호텔"], "problem": ["문제", "프라블럼"], "food": ["음식", "푸드"], "great": ["아주 좋은", "그레잇"], "forget": ["잊다", "포겟"], "drive": ["운전하다", "드라이브"], "okay": ["괜찮은", "오케이"], "classroom": ["교실", "클래스룸"], "kids": ["아이들", "키즈"]};

/* v1.42.0 COMP: word → morpheme parts shown after the hint line (RYU 2026-12-03), hand-checked */
const COMP={"good morning":"good(좋은)+morning(아침)","nice to meet you":"nice(반가운)+to meet(만나서)+you(당신을)","thank you":"thank(고마워하다)+you(당신)","you're welcome":"you're(당신은 ~이다)+welcome(환영받는)","excuse me":"excuse(용서하다)+me(나를)","no problem":"no(없는)+problem(문제)","I see":"I(나)+see(알다·보다)","first time":"first(처음)+time(번)","on time":"on(~에 맞춰)+time(시간)","get up":"get(되다)+up(위로)","take a shower":"take(하다)+shower(샤워)","go to bed":"go(가다)+to bed(잠자리로)","window seat":"window(창문)+seat(자리)","boarding pass":"boarding(탑승)+pass(통행증)","last call":"last(마지막)+call(부름)","return ticket":"return(돌아감)+ticket(표)","baggage claim":"baggage(짐)+claim(찾기)","connecting flight":"connecting(연결하는)+flight(비행편)","check out":"check(확인하다)+out(밖으로)","check in":"check(확인하다)+in(안으로)","hot water":"hot(뜨거운)+water(물)","power outage":"power(전기)+outage(끊김)","mosquito net":"mosquito(모기)+net(그물)","house rules":"house(집)+rules(규칙)","bottled water":"bottled(병에 담긴)+water(물)","sold out":"sold(팔린)+out(다)","just looking":"just(그냥)+looking(보는 중)","last price":"last(마지막)+price(가격)","try on":"try(해 보다)+on(입은 상태로)","toilet paper":"toilet(화장실)+paper(종이)","pick up":"pick(집다)+up(위로)","bus stop":"bus(버스)+stop(정류장)","get off":"get(되다)+off(떨어져)","get on":"get(되다)+on(위에)","turn left":"turn(돌다)+left(왼쪽)","next to":"next(바로 옆)+to(~에)","in front of":"in(~에)+front(앞)+of(~의)","police station":"police(경찰)+station(서)","on foot":"on(~으로)+foot(발)","throw up":"throw(던지다)+up(위로)","see a doctor":"see(보다)+a doctor(의사)","blood test":"blood(피)+test(검사)","first aid kit":"first aid(응급 처치)+kit(상자)","small bills":"small(작은)+bills(지폐)","top up":"top(채우다)+up(가득)","phone number":"phone(전화)+number(번호)","rainy season":"rainy(비 오는)+season(계절)","dry season":"dry(마른)+season(계절)","free time":"free(자유로운)+time(시간)","entrance fee":"entrance(입장)+fee(요금)","come over":"come(오다)+over(건너)","come in":"come(오다)+in(안으로)","good luck":"good(좋은)+luck(운)","line up":"line(줄)+up(서다)","sit down":"sit(앉다)+down(아래로)","good job":"good(좋은)+job(일)","blood pressure":"blood(피)+pressure(압력)","keep in touch":"keep(유지하다)+in touch(연락하는)","come back":"come(오다)+back(다시)","take care":"take(가지다)+care(조심)","help yourself":"help(돕다)+yourself(당신 스스로)","capital letter":"capital(머리)+letter(글자)","first name":"first(첫)+name(이름)","last name":"last(마지막)+name(이름)","room number":"room(방)+number(번호)","flight number":"flight(비행편)+number(번호)","out of order":"out of(벗어난)+order(정상 상태)","no entry":"no(없음)+entry(들어감)","wet floor":"wet(젖은)+floor(바닥)","one way":"one(하나)+way(방향)","no parking":"no(없음)+parking(주차)","slow down":"slow(느리게 하다)+down(낮춰)","date of birth":"date(날짜)+of(~의)+birth(출생)","fill out":"fill(채우다)+out(끝까지)","emergency contact":"emergency(비상)+contact(연락처)","cell phone":"cell(칸·셀)+phone(전화)","air conditioner":"air(공기)+conditioner(조절기)","part-time job":"part-time(시간제)+job(일)","Good afternoon":"good(좋은)+afternoon(오후)","make a mistake":"make(하다)+a mistake(실수)","do your best":"do(하다)+your best(최선)","turn on":"turn(돌리다)+on(켜진)","turn off":"turn(돌리다)+off(꺼진)","turn up":"turn(돌리다)+up(위로)","turn down":"turn(돌리다)+down(아래로)","get better":"get(되다)+better(더 나은)","get lost":"get(되다)+lost(길 잃은)"};

/* v1.232.0 (RYU 2026-12-22 "다른 언어도 같은 방식으로 점검해서 수정"): every ※ note compared with its Korean line. English rules read the ENGLISH line
   (s, lower case): [regex on s | fn(ko,s), gloss]; the first rule that fits wins, else the dictionary gloss. */
(()=>{const P=(w,r)=>{NSENSE[w]=r.concat(NSENSE[w]||[])},K=(re,no)=>(k=>re.test(k)&&!(no&&no.test(k)));
P("do",[[/\bi do\./,"그래요(앞말을 대신함)"],[/\b(to|i'll|we'll|will|should i|should we|can) do\b|\bdo (it|the|my|your|our)\b|\bdid (a|our)\b|you do( |\?)|you did (it|for)/,"해요"],[/\bdid\b/,"~했어요? (물음을 만드는 말, 과거)"],[/\b(do|does)\b/,"~해요? (물음을 만드는 말)"]]);
P("please",[[K(/./,/주세요|주실|줄래|줘/),"부탁해요(공손하게 청하는 말)"]]);
P("what",[[/what (color|size|number|time|year|kind|fruit)/,"무슨·몇"],[/what's wrong|what happened/,"무슨 (일)"],[(k,s)=>!/^what\??$/.test(s.trim()),"무엇·뭐"]]);
P("take",[[/t(ake|ook|aking) (a |some )?(pictures?|photos?|selfies?)/,"(사진을) 찍어요"],[/take a (rest|break)/,"(쉬는 시간을) 가져요"],[/took a (boat )?tour/,"(투어를) 해요"],[/does it take|takes? (thirty|two|three|one|a long)|take long|it takes/,"(시간이) 걸려요"],[/do you take/,"받아요"],[/take out the trash/,"내다 버려요(take out)"],[/take (it )?out/,"꺼내요(take out)"],[/tak(e|ing) off/,"벗어요(take off)"],[/t(ake|ook) (the|a) ((green|red|blue) )?(bus|taxi|elevator|lift|ship|boat|train|jeepney)/,"타요"],[/take (him|her|them) to/,"데려가요"],[/take care/,"(take care 몸 잘 챙겨요)"],[/times a day|after meals|medicine|tablet/,"(약을) 먹어요"],[/take (an umbrella|this bag|one)/,"가져가요"]]);
P("get",[[/get to\b|get there/,"가요·도착해요"],[/get up/,"일어나요(get up)"],[/g[eo]t off/,"내려요(get off)"],[/g[eo]t on\b|get in\./,"타요(get on)"],[/g[eo]ts? lost/,"(길을) 잃어요(get lost)"],[/got married/,"(got married 결혼했어요)"],[/g[eo]t(s|ting)? (sick|homesick|cool|muddy|better)/,"~해져요·~하게 돼요"],[/get through/,"지나가요(get through)"],[/where did you get/,"사요·구해요"],[/(i|we)'ll get (it|the nurse)/,"가져와요·불러와요"],[/got into/,"(대학에) 들어갔어요"],[/get out/,"나가요(get out)"],[/get under/,"(밑으로) 들어가요"],[/get help/,"(도움을) 구해요"],[/got it/,"알았어요(Got it)"],[/get some ice cream/,"사 먹어요"],[/get the test results/,"받아요(결과가 나와요)"]]);
P("how",[[/how (many|much)/,"몇·얼마(how many / how much)"],[/how (old|big|far|long)/,"얼마나"],[/how's|how was|how about|how does it taste|how are/,"어때요"],[/how to/,"~하는 법(how to)"],[/how can i help/,"어떻게(무엇을)"]]);
P("no",[[/oh no/,"아이고(Oh no)"],[/long time no see/,"(Long time no see 오랜만이에요)"],[/\bno (hot|towels|sugar|ice|soap|signal|fan|water|bag|liquids|entry|parking)/,"~없는·~ 금지(no+이름)"],[/no more/,"더는 안(No more 이제 됐어요)"],[/no,? thanks/,"아니요(괜찮아요)"]]);
P("come",[[/can't come/,"가요(상대 쪽으로)"],[/come on/,"자, 어서(Come on)"],[/come with (vegetables|rice)/,"(같이) 나와요"]]);
P("need",[[/needs? to\b/,"~해야 해요(need to)"],[K(/괜찮아요/),"필요해요(don't need 괜찮아요)"]]);
P("up",[[/pick (\w+ )?up/,"(pick up 데리러 가요)"],[/get up|wake up|woke (\w+ )?up/,"(get up·wake up 일어나요)"],[/thr[eo]w up/,"(throw up 토해요)"],[/up to\b/,"~까지(up to)"],[/top up/,"(top up 충전해요)"],[/set (\w+ )?up/,"(set up 설정해요)"],[/hurry up/,"(hurry up 서둘러요)"],[/give up/,"(give up 포기해요)"],[/turn (\w+ )?up/,"(turn up 소리를 키워요)"],[/someone up/,"위로"]]);
P("sorry",[[/^sorry\?/,"네?(다시 말해 달라는 말)"],[/sorry for your loss/,"안타까워요(위로하는 말)"],[K(/죄송/),"죄송해요"]]);
P("stay",[[/stay (calm|together)/,"계속 ~하게 있어요"],[K(/지내|있/),"지내요·있어요"]]);
P("back",[[/on your back/,"등(허리)"],[/back door/,"뒤쪽"],[/(come|be|call|me|you) back|i'll be back/,"다시·돌아(back)"]]);
P("many",[[/how many/,"몇(how many)"],[K(/여러/),"여러·많은"]]);
P("call",[[/do you call|it's called|call me by/,"~라고 불러요"],[/call (the nurse|an ambulance|the police|your name)/,"불러요"],[/last call/,"부름(last call 마지막 안내)"],[/will call you/,"전화해요(연락해요)"]]);
P("say",[[/(forecast|sign|driver|it) says/,"~라고 해요·쓰여 있어요"],[/say cheese/,"말해요(Say cheese 웃어요)"],[/say goodbye/,"(인사를) 해요"]]);
P("brother",[[K(/형제/),"남자 형제"],[K(/남동생/),"남동생(남자 형제)"],[K(/형|오빠/),"형·오빠(남자 형제)"]]);
P("sister",[[K(/여동생/),"여동생(여자 형제)"],[K(/언니|누나/),"언니·누나(여자 형제)"],[K(/자매/),"자매(여자 형제)"]]);
P("cold",[[K(/추워|추운|춥/),"추워요"],[K(/시원/),"시원해요·차가운"],[K(/찬/),"차가운"]]);
P("gate",[[K(/정문|문 앞/),"문·정문"],[K(/게이트/),"탑승구(게이트)"]]);
P("left",[[/on the left|turn left|left (eye|hand|side)/,"왼쪽"],[/days left|left!/,"남은"],[/(bus|train|plane|boat|ferry) left/,"떠났어요(leave)"]]);
P("make",[[/makes sense/,"(make sense 이해돼요)"],[/make an appointment/,"(예약을) 해요"],[/make a police report/,"(신고를) 해요"],[/make it cheaper/,"~하게 해요"],[/make noise/,"(소리를) 내요"],[/make (a )?mistakes?/,"(실수를) 해요"],[/make two teams/,"만들어요(나눠요)"]]);
P("when",[[(k,s)=>!/(^|[.?!]\s*)when\b|since when/.test(s),"~할 때·~하면"]]);
P("work",[[/(after|start) work|go to work/,"일·직장"],[/not working|doesn't work/,"돌아가요·작동해요"]]);
P("give",[[/give up/,"(give up 포기해요)"],[/gives me a headache/,"(~하게) 해요"]]);
P("i'd like",[[K(/싶/),"~하고 싶어요·~ 주세요"],[K(/려고|할게/),"~하려고요(I'd like to)"]]);
P("play",[[K(/놀/),"놀아요"]]);
P("speak",[[/speaks? (korean|english)|speak a little|doesn't speak/,"(말을) 해요"]]);
P("turn",[[/turn (left|right)/,"돌아요"],[/turn off/,"꺼요·잠가요(turn off)"],[/turn on\b/,"켜요(turn on)"],[/turn (\w+ )?up/,"(소리를) 키워요(turn up)"],[/turned down the offer/,"거절했어요(turn down)"],[/turn down/,"(소리를) 줄여요(turn down)"]]);
P("bag",[[/bag of cement/,"포대·자루"],[K(/짐/),"가방(짐)"]]);
P("check",[[/bags? (are you checking|to check)/,"(짐을) 부쳐요"],[/security check/,"검사·검색"],[/check out this/,"봐요(check out)"],[/check your blood pressure/,"재요·확인해요"],[/check the kids for/,"살펴봐요"]]);
P("check in",[[/bags? to check in/,"(짐을) 부쳐요"]]);
P("class",[[/morning, class/,"여러분(반 학생들)"],[K(/반/),"반(학급)"]]);
P("free",[[/seat free/,"비어 있는"],[K(/무료|공짜/),"무료·공짜"],[K(/쉬어/),"시간 있어요·쉬어요"]]);
P("like",[[/, like this|like this[.!]/,"~처럼(like this 이렇게)"],[/feel like/,"~같은(feel like ~할 것 같아요)"],[K(/마음에/),"좋아해요·마음에 들어요"]]);
P("meet",[[/meeting/,"회의·모임(meeting)"]]);
P("right",[[/that's right|not right/,"맞는"],[/right now/,"바로(right now 지금)"],[/right away/,"바로(right away)"]]);
P("see",[[/long time no see/,"만나요"],[/let me see/,"봐요(Let me see 어디 봐요)"]]);
P("down",[[/sit down/,"아래로(sit down 앉아요)"],[/fell down/,"(fall down 쓰러져요)"],[/put (\w+ )?down/,"(put down 내려놓아요)"],[/turned down the offer/,"(turn down 거절해요)"],[/turn down/,"(turn down 소리를 줄여요)"]]);
P("fast",[[K(/빨리/),"빨리"]]);
P("find",[[/lost and found/,"찾은(lost and found 분실물 센터)"]]);
P("here for",[[/here for (a|one|two|three|four|five|six)\b/,"~동안 여기 있어요"]]);
P("long",[[/long time no see/,"오랜"],[/how long/,"얼마나 (오래)"],[/a long time|take long/,"오래"]]);
P("near",[[K(/근처/),"~근처에·가까이"]]);
P("welcome",[[/you're welcome/,"(You're welcome 천만에요)"],[K(/어서/),"어서 와요(환영해요)"]]);
P("bed",[[/(go|going|went) to bed/,"잠자리(go to bed 자러 가요)"],[/before bed/,"잠자리(before bed 자기 전에)"]]);
P("best",[[/(do|did) (your|our|my) best/,"최선"]]);
P("hello",[[/speaking|^hello\?/,"여보세요(전화)"]]);
P("job",[[/good job/,"일(Good job 잘했어요)"],[/part-time job/,"일(part-time job 아르바이트)"],[/job interview/,"일자리(job interview 면접)"]]);
P("look",[[/looks? (happy|tired|delicious|good|nice|sad|sick)/,"~해 보여요"]]);
P("sign",[[/sign says|floor sign|parking sign/,"표지판"],[/sign in/,"(이름을) 적어요(sign in)"]]);
P("think",[[K(/같아/),"~인 것 같아요(I think)"]]);
P("use",[[/used to/,"익숙한(be used to)"],[/use the meter/,"써요(미터기를 켜요)"]]);
P("again",[[K(/또/),"또·다시"]]);
P("change",[[/your change/,"잔돈(거스름돈)"]]);
P("close",[[/very close|close to/,"가까운"],[/close your eyes/,"감아요·닫아요"]]);
P("closed",[[/road is closed/,"막혔어요(closed)"]]);
P("date",[[/date of birth/,"날짜(date of birth 생년월일)"]]);
P("emergency",[[/emergency (exit|contact)/,"비상"],[K(/급한/),"급한 일·응급 상황"]]);
P("go",[[/to go\?/,"(to go 포장)"]]);
P("hurry",[[/in a hurry/,"서두름(in a hurry 급해요)"],[K(/서둘러/),"서둘러요"]]);
P("hurt",[[/i hurt my|anyone hurt/,"다쳤어요"]]);
P("miss",[[/is missing/,"없어진·빠진(missing)"]]);
P("old",[[/old (man|woman|people)/,"나이 든"],[/very old/,"오래된"]]);
P("open",[[/is open/,"열려 있는"],[/open your books?/,"펴요"]]);
P("room",[[/room temperature/,"(room temperature 상온)"],[/fitting room/,"방(fitting room 탈의실)"]]);
P("fit",[[/fitting room/,"입어 보는(fitting room 탈의실)"]]);
P("seat",[[/seat belt/,"자리(seat belt 안전띠)"]]);
P("stop",[[/bus stops/,"서요"],[/stop the bleeding/,"멈춰요"],[/next stop/,"정류장"]]);
P("bus stop",[[/bus stop here/,"버스가 서요(bus + stop)"]]);
P("thank you",[[/no,? thank you/,"고마워요(No, thank you 괜찮아요)"]]);
P("toilet",[[/toilet paper/,"화장실(toilet paper 휴지)"]]);
P("try",[[/try again/,"해 봐요"],[/try (this|it|them) on/,"입어 봐요(try … on)"]]);
P("year",[[/years? old/,"~살(years old)"],[/this year/,"해(this year 올해)"]]);
P("am",[[/\bi am\b/,"~이에요(I am)"]]);
P("clean",[[/clean the cut/,"씻어요"],[/cleaned and painted/,"치웠어요·청소했어요"]]);
P("cut",[[/clean the cut/,"상처(베인 곳)"],[/cut the onions?/,"썰어요"],[/cut the power/,"끊었어요"]]);
P("enjoy",[[/enjoy your trip|enjoyed/,"즐겨요"]]);
P("excited",[[K(/신났|신나/),"신났어요"]]);
P("exchange",[[/exchange rate/,"교환(exchange rate 환율)"],[/exchange two hundred/,"바꿔요·환전해요"]]);
P("fall",[[/fell from/,"떨어졌어요"],[/fell down/,"쓰러졌어요·넘어졌어요"]]);
P("full",[[/(bus|room|hotel) (is|was) full/,"꽉 찼어요"]]);
P("happy",[[/happy birthday/,"행복한(Happy birthday 생일 축하해요)"],[K(/기분/),"기뻐요·기분 좋아요"]]);
P("ice",[[/ice cream/,"(ice cream 아이스크림)"]]);
P("leave",[[/leave your shoes/,"두어요"],[/when you leave/,"떠나요·나가요"]]);
P("name",[[/last name/,"이름(last name 성)"]]);
P("wash",[[/washing machine/,"(washing machine 세탁기)"],[/wash the dishes/,"씻어요(wash the dishes 설거지해요)"]]);
P("watch",[[/watch out/,"조심해요(Watch out)"]]);
P("who",[[/who wants|anyone who/,"누구·~하는 사람"]]);
P("without",[[K(/없이|못/),"~없이"]]);
P("behind",[[/behind schedule/,"뒤처진(behind schedule 일정보다 늦은)"]]);
P("break",[[/lunch break/,"쉬는 시간(lunch break 점심시간)"]]);
P("busy",[[/line is busy/,"바빠요(통화 중)"]]);
P("charge",[[/in charge/,"책임(in charge 책임지는)"]]);
P("copy",[[/a copy of/,"사본"]]);
P("deal",[[/good deal/,"거래(good deal 싸게 잘 산 것)"]]);
P("dry",[[/dry season/,"마른(dry season 건기)"]]);
P("fine",[[/everything is fine/,"괜찮아요"]]);
P("flood",[[/flooded/,"물에 잠긴(flooded)"]]);
P("hand",[[/give me a hand/,"손(give a hand 거들어요)"]]);
P("heavy",[[/heavy rain/,"심한(heavy rain 큰비)"]]);
P("inside",[[/green inside/,"속·안"]]);
P("korean",[[/korean won/,"한국의(Korean won 원화)"],[/speaks? korean|in korean/,"한국어"]]);
P("light",[[/traffic light/,"등(traffic light 신호등)"]]);
P("traffic",[[/traffic light/,"교통(traffic light 신호등)"]]);
P("mean",[[/didn't mean to/,"~하려고 해요"]]);
P("pass",[[/boarding pass/,"통행증(boarding pass 탑승권)"]]);
P("picture",[[/color the picture/,"그림"]]);
P("point",[[/to point/,"(손가락으로) 가리켜요"]]);
P("return",[[/return ticket/,"돌아가는(return ticket)"]]);
P("rice",[[K(/쌀/),"쌀·밥"]]);
P("sickness",[[/motion sickness/,"병(motion sickness 멀미)"]]);
P("spell",[[/spelled with/,"철자를 써요"]]);
P("town",[[K(/마을/),"마을·시내"]]);
P("school",[[/after school/,"학교(after school 수업 끝나고)"]]);
P("small",[[/small family/,"작은(식구가 적은)"]]);
P("soon",[[K(/빨리/),"곧·빨리"]]);
})();
