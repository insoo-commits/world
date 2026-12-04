/* English → Hangul reading (독음) for the SpeakWorld en pack (American English). Spaces kept as written.
   English spelling does not tell the sound, so the reading comes from the pronunciation in the CMU Pronouncing Dictionary
   (tools/en/cmu.json: only the words the pack uses; refresh with python3 tools/en/cmu.py after adding sentences), turned into Hangul:
     vowels AA 아 · AE 애 · AH 어 · AO 오 · EH 에 · ER 어 · IH IY 이 · UH UW 우 · AY 아이 · AW 아우 · EY 에이 · OW 오 · OY 오이
     y + vowel ㅑ ㅕ ㅛ ㅠ ㅖ (you 유), w + vowel ㅘ ㅝ ㅞ ㅟ (one 원), sh + vowel 샤 셔 쇼 슈 셰 시
     b ㅂ · ch ㅊ · d dh ㄷ · f p ㅍ · g ㄱ · h ㅎ · j zh z ㅈ · k ㅋ · l r ㄹ · m ㅁ · n ㄴ · s ㅅ · t ㅌ · th ㅆ · v ㅂ
     codas: m n ng l always (ㅁ ㄴ ㅇ ㄹ); p t k b g after a short vowel (ㅂ ㅅ ㄱ ㅂ ㄱ: stop 스탑, hot 핫, back 백); else 으 (스 즈 프 브 드 트 크),
     sh ch j → 시 치 지; ts → 츠, dz → 즈; l between vowels also on the block before (hello 헬로, please 플리즈);
     r after a vowel: 어 after e i u ai au ei (where 웨어, here 히어, tour 투어), nothing after a o er (car 카, for 포).
   EXC: names, abbreviations and words where the dictionary schwa reads badly; written by the same closed-syllable rules (good 굳, water 워러). */
const fs = require("fs"), path = require("path");
const CMU = JSON.parse(fs.readFileSync(path.join(__dirname, "cmu.json"), "utf8"));
const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", M = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", T = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const blk = (l, m, t) => String.fromCharCode(0xAC00 + (L.indexOf(l) * 21 + M.indexOf(m)) * 28 + (t ? T.indexOf(t) : 0));
const EXC = {shopping: "쇼핑", laptop: "랩톱", stopped: "스톱트", stop: "스톱", stops: "스톱스", "bus stop": "버스 스톱", shop: "숍", shops: "숍스", top: "톱", live: "리브", read: "리드", close: "클로즈", use: "유즈", minute: "미닡", minutes: "미닛츠", because: "비코즈", goodbye: "굳바이", "good-bye": "굳바이", was: "워즈", does: "다즈", half: "하프", excuse: "익스큐즈", out: "아웃", about: "어바웃", good: "굳", "doesn't": "다즌트", people: "피플", kilometer: "킬로미터", kilometers: "킬로미터즈", visa: "비자", on: "안",
  today: "투데이", tomorrow: "투마로", together: "투게더", tonight: "투나잇", kitchen: "키친", message: "메시지", messages: "메시지즈", dishes: "디시즈",
  coffees: "커피즈", bags: "백스", but: "벝", what: "왙", "didn't": "디든트", "isn't": "이즌트", "wasn't": "워즌트", "won't": "원트", about_: "", ugali: "우갈리", busan: "부산", clothesline: "클로우즈라인", adobo: "아도보", ochieng: "오치엥", thx: "땡스", pls: "플리즈", btw: "바이 더 웨이", tmrw: "투모로", moresby: "모어즈비",
  taglish: "태글리시", hinglish: "힝글리시", pidgin: "피진", taka: "타카", kina: "키나", cedi: "세디", kwacha: "콰차", lakh: "락", crore: "크로어", visayas: "비사야스",
  ballpen: "볼펜", viand: "바이언드", rickshaw: "릭쇼", prepone: "프리폰", aunty: "앤티", nadi: "난디", insu: "인수", ok: "오케이", okay: "오케이", wifi: "와이파이", "wi-fi": "와이파이", sorry: "쏘리", coffee: "커피", hot: "핱", not: "낱", what: "왙", got: "같",
  hello: "헬로", salamat: "살라맛", between: "비트윈", liquid: "리퀴드", liquids: "리퀴즈", every: "에브리", sweet: "스윝", slowly: "슬로울리", clothes: "클로우즈", mwangi: "음왕기", could: "쿠드", would: "우드", should: "슈드", grace: "그레이스", joseph: "조셉", priya: "프리야", amina: "아미나", daniel: "대니얼", jun: "준", minji: "민지", korea: "코리아", korean: "코리안", seoul: "서울",
  manila: "마닐라", cebu: "세부", nairobi: "나이로비", kenya: "케냐", uganda: "우간다", kampala: "캄팔라", philippines: "필리핀스", filipino: "필리피노",
  india: "인디아", fiji: "피지", ghana: "가나", tanzania: "탠저니아", zambia: "잠비아", jeepney: "지프니", tricycle: "트라이시클", matatu: "마타투", boda: "보다",
  peso: "페소", pesos: "페소스", shilling: "실링", shillings: "실링스", rupee: "루피", rupees: "루피스", usd: "유에스디", atm: "에이티엠", gps: "지피에스",
  sim: "씸", app: "앱", apps: "앱스", email: "이메일", online: "온라인", wifi_: "", id: "아이디", pm: "피엠", am: "에이엠", "a.m": "에이엠", "p.m": "피엠",
  passport: "패스포트", "o'clock": "어클락", "it's": "잇츠", "that's": "댓츠", "what's": "왓츠", "let's": "렛츠", "there's": "데어즈", "here's": "히어즈",
  cr: "씨아르", comfort: "컴퍼트", ma: "맘", "ma'am": "맴", toilet: "토일렡", hi: "하이", bye: "바이", thanks: "땡스", thank: "땡크", everyone: "에브리원", to: "투", the: "더",
  a: "어", an: "언", of: "오브", and: "앤드", or: "오어", for: "퍼", your: "유어", you: "유", "you're": "유어", are: "아", our: "아워", hour: "아워", hours: "아워즈",
  water: "워러", bottle: "바를", little: "리를", better: "베러", later: "레이러", ticket: "티켙", tickets: "티켓츠", pocket: "파켙", market: "마켙", basket: "배스켙",
  medicine: "메디슨", hospital: "하스피탈", doctor: "닥터", clinic: "클리닉", taxi: "택씨", bus: "버스", hotel: "호텔", menu: "메뉴", restaurant: "레스토랑", cafe: "카페",
  check: "첵", "check-in": "체킨", "check-out": "체카웃", "t-shirt": "티셔츠", "t-shirts": "티셔츠", "e-mail": "이메일", "re-": "리", tv: "티비", ac: "에이씨", "a/c": "에이씨",
  kpop: "케이팝", "k-pop": "케이팝", bts: "비티에스", "kimchi": "김치", bibimbap: "비빔밥", "uber": "우버", grab: "그랩", gcash: "지캐시", "m-pesa": "엠페사", mpesa: "엠페사",
  whatsapp: "왓츠앱", facebook: "페이스북", youtube: "유튜브", google: "구글", instagram: "인스타그램", "covid": "코비드", ors: "오아르에스", ngo: "엔지오", ngos: "엔지오스",
  unicef: "유니세프", sms: "에스엠에스", wi: "와이", "x-ray": "엑쓰레이", eta: "이티에이", asap: "에이샙", diy: "디아이와이", fyi: "에프와이아이", mr: "미스터", mrs: "미시즈", ms: "미즈", dr: "닥터", eat: "잍", big: "빅", bag: "백", bags: "백스", soup: "수프", bought: "봍", "aren't": "안트", accent: "액쎈트", africa: "아프리카", african: "아프리칸", ambulance: "앰뷸런스", american: "아메리칸", auto: "오토", autograph: "오토그래프", baggage: "배기지", bargaining: "바게닝", basketball: "배스킷볼", beautiful: "뷰리풀", beautifully: "뷰리풀리", blanket: "블랭킽", blankets: "블랭킷츠", bottled: "바를드", bottles: "바를즈", british: "브리티쉬", brownout: "브라운아웃", bucket: "버킽", cabbage: "캐비지", cancel: "캔쓸", canceled: "캔쓸드", cancelled: "캔쓸드", capital: "캐피를", careful: "케어풀", carefully: "케어풀리", casual: "캐주얼", caution: "코션", cement: "씨멘트", certainly: "써튼리", certificate: "써티피킽", china: "차이나", christmas: "크리스마스", clothes: "클로즈", clothesline: "클로즈라인", coconut: "코코넡", colombo: "콜롬보", comparing: "컴페어링", costs: "코스츠", cough: "코프", crayons: "크레이언즈", credit: "크레딭", cyclone: "싸이클론", damaged: "대미지드", dengue: "뎅기", dentist: "덴티스트", deposit: "디파짙", difficult: "디피컬트", drop: "드롭", chop: "촙", during: "듀링", educate: "에듀케이트", education: "에듀케이션", elevator: "엘리베이터", evacuate: "이배큐에이트", evacuated: "이배큐에이티드", evacuation: "이배큐에이션", exam: "이그잼", exit: "엑싵", extra: "엑스트라", family: "패밀리", fastened: "패쓴드", festival: "페스티벌", fighting: "파이팅", foreigner: "포리너", friday: "프라이데이", fridays: "프라이데이즈", gigabytes: "기가바이츠", gonna: "거나", happened: "해픈드", helmet: "헬멭", helpful: "헬프풀", helpless: "헬플리스", houses: "하우지즈", humid: "휴미드", ibuprofen: "아이뷰프로펜", immigration: "이미그레이션", interesting: "인터레스팅", interpreter: "인터프리터", introduce: "인트러듀스", introducing: "인트러듀씽", kindness: "카인드니스", karibu: "카리부", language: "랭귀지", lanka: "랑카", laptops: "랩톱스", listened: "리쓴드", listening: "리쓰닝", lodge: "롯지", luggage: "러기지", lusaka: "루사카", luzon: "루손", mama: "마마", manager: "매니저", mango: "망고", mangoes: "망고즈", medical: "메디컬", messenger: "메씬저", milliliters: "밀리리터즈", mindanao: "민다나오", mobile: "모바일", mombasa: "몸바사", monday: "먼데이", mosque: "모스크", mosquito: "머스키토", nationality: "내셔낼러티", nearest: "니어리스트", needful: "니드풀", notebook: "노트북", notebooks: "노트북스", occupation: "아큐페이션", occupied: "아큐파이드", onion: "어니언", onions: "어니언즈", orange: "오렌지", outlet: "아웃렡", papaya: "파파야", parents: "페어런츠", passengers: "패씬저즈", patel: "파텔", pencil: "펜쓸", philippine: "필리핀", pickpocket: "픽파킽", pickpockets: "픽파킷츠", pizza: "피자", plug: "플러그", pocket: "포켙", police: "폴리스", polite: "폴라이트", politely: "폴라이틀리", popular: "파퓰러", potato: "포테이토", prefer: "프리퍼", prescription: "프리스크립션", principal: "프린씨플", province: "프라빈스", quiet: "콰이어트", quieter: "콰이어터", quietly: "콰이엇리", raw: "로", really: "리얼리", receipt: "리씨트", reusable: "리유저블", reyes: "레예스", ribbon: "리본", robot: "로봍", safari: "싸파리", salamat: "살라맡", saturday: "쌔러데이", security: "씨큐리티", service: "써비스", signature: "씨그니처", sri: "스리", student: "스튜던트", students: "스튜던츠", suitcase: "쑤트케이스", supermarket: "슈퍼마켙", suva: "수바", tablet: "태블맅", tagalog: "타갈로그", takeaway: "테이크어웨이", tanzania: "탄자니아", temperature: "템퍼러처", terminal: "터미널", tomatoes: "터메이토즈", tonight: "투나이트", tmrw: "투마로", tuesday: "튜즈데이", tylenol: "타이레놀", umbrella: "엄브렐라", universal: "유니버설", university: "유니버써티", useful: "유스풀", useless: "유슬리스", usually: "유주얼리", vegetarian: "베지테리언", vegetarians: "베지테리언즈", victoria: "빅토리아", village: "빌리지", volunteering: "발런티어링", wallet: "월맅", wanna: "워너", wash: "워쉬", washing: "워싱", washroom: "워쉬룸", watch: "워치", watermelon: "워터멜론", wearing: "웨어링", wednesday: "웬즈데이", wheelbarrow: "윌배로", women: "위민", xerox: "제록스", yeah: "예", yourself: "유어쎌프", sunday: "썬데이", sundays: "썬데이즈", thursday: "써즈데이", outage: "아우티지", outages: "아우티지즈", festival: "페스티벌", travel: "트래블", traveling: "트래블링", local: "로컬", headache: "헤드에이크", withdraw: "위드로", withdrawal: "위드로얼", banana: "바나나", bananas: "바나나즈", avocado: "아보카도", tomato: "토마토", tomatoes: "토마토즈", potato: "포테이토", mother: "마더", brother: "브라더", brothers: "브라더즈", grandmother: "그랜드마더", other: "아더", another: "어나더", hospitals: "하스피탈즈", stop: "스탑", stops: "스탑스", stopped: "스탑트", shop: "샵", shops: "샵스", top: "탑", laptop: "랩탑", want: "원트", wants: "원츠", wanted: "원티드"};
const bad = new Set();
const VO = {AA: ["ㅏ"], AE: ["ㅐ"], AH: ["ㅓ"], AO: ["ㅗ"], EH: ["ㅔ"], ER: ["ㅓ"], IH: ["ㅣ"], IY: ["ㅣ"], UH: ["ㅜ"], UW: ["ㅜ"],
  AY: ["ㅏ", "ㅣ"], AW: ["ㅏ", "ㅜ"], EY: ["ㅔ", "ㅣ"], OW: ["ㅗ"], OY: ["ㅗ", "ㅣ"], UX: ["ㅡ"], UX2: ["ㅓ"]};
const YV = {"ㅏ": "ㅑ", "ㅓ": "ㅕ", "ㅗ": "ㅛ", "ㅜ": "ㅠ", "ㅔ": "ㅖ", "ㅐ": "ㅒ", "ㅣ": "ㅣ"};
const WV = {"ㅏ": "ㅘ", "ㅓ": "ㅝ", "ㅗ": "ㅝ", "ㅜ": "ㅜ", "ㅔ": "ㅞ", "ㅐ": "ㅙ", "ㅣ": "ㅟ"};
const ON = {B: "ㅂ", CH: "ㅊ", D: "ㄷ", DH: "ㄷ", F: "ㅍ", G: "ㄱ", HH: "ㅎ", JH: "ㅈ", K: "ㅋ", L: "ㄹ", M: "ㅁ", N: "ㄴ", NG: "ㅇ", P: "ㅍ", R: "ㄹ", S: "ㅆ", SH: "ㅅ", T: "ㅌ", TH: "ㅆ", V: "ㅂ", Z: "ㅈ", ZH: "ㅈ", Y: "ㅇ", W: "ㅇ", FL: "ㄹ"};
const ALONE = {SH: "쉬", CH: "치", JH: "지", ZH: "지", Y: "이", W: "우", TH: "스"};
const BARE = {S: "ㅅ", FL: "ㅌ"};   /* s or flap t with no vowel after it */
/* RYU 2026-12-05: the reading Koreans commonly use for the real (American) sound (v1.75.2 review of every word).
   p b k close the syllable after a plain vowel (sick 씩, sleep 슬립, cup 컵); t only after a short vowel (hot 핱; eat 잍 in EXC; meet 미트);
   never after r or ai/ei/oi/ou/aw (dark 다크, work 워크, night 나이트, make 메이크, walk 워크); g never (dog 도그, egg 에그; big bag in EXC); d always 드 (need 니드);
   s before a vowel ㅆ (sick 씩), s + p t k plain (start 스타트); sh + i = 쉬 (she 쉬, fish 피쉬); th + r = 쓰 (three 쓰리);
   weak 어 before a final n/l = 으 (taken 테이큰, apple 애플); -es -ed = 이 (classes 클래씨즈, included 인클루디드); er + vowel = 어 + ㄹ (hurry 허리);
   or at the end = 오어 (more 모어); ow + 어 = 워 (power 파워, towel 타월); flap t only after a stressed short vowel (water 워러, better 베러; meeting 미팅, party 파티). */
const DIPH = new Set(["AY", "AW", "EY", "OY", "OW"]);
const isV = p => !!(p && VO[p]);
function syl(ph0){
  /* phonemes with stress (0 1 2 on vowels) */
  let P = ph0.map(x => ({p: x.replace(/\d/g, ""), s: (x.match(/\d/) || [""])[0]}));
  /* er + vowel → 어 + r (hurry 허리) */
  for (let i = P.length - 2; i >= 0; i--) if (P[i].p === "ER" && isV(P[i + 1].p)) P.splice(i, 1, {p: "AH", s: P[i].s}, {p: "R", s: ""});
  const n = P.length, at = i => (P[i] || {}).p;
  /* American flap: t after a stressed short vowel, before an unstressed vowel (water 워러, better 베러, city 씨리) — not after r, ai/ei/ou, ee/oo (party 파티, title 타이틀, meeting 미팅) */
  for (let i = 1; i < n - 1; i++)
    if (P[i].p === "T" && ["AE", "EH", "IH", "AH", "UH", "AA", "AO"].includes(at(i - 1)) && /[12]/.test(P[i - 1].s) && isV(at(i + 1)) && P[i + 1].s === "0") P[i].p = "FL";
  for (let i = 1; i < n - 1; i++){
    const end = i + 2 === n || (i + 3 === n && ["Z", "D"].includes(at(i + 2)));
    if (!end || !(P[i].s === "0" && (P[i].p === "AH" || P[i].p === "IH"))) continue;
    /* weak 어 before a final n or l → 으 (taken 테이큰, open 오픈, apple 애플) */
    const nl = i + 2 === n || at(i + 2) === "Z";
    if (nl && P[i].p === "AH" && at(i + 1) === "N" && ["K", "G", "T", "D", "P", "B", "V", "F", "S", "Z", "TH", "DH"].includes(at(i - 1))) P[i].p = "UX";
    if (nl && P[i].p === "AH" && at(i + 1) === "L" && ["P", "B", "T", "D", "K", "G"].includes(at(i - 1))) P[i].p = "UX";
    /* -es, -ed: 이 (classes 클래씨즈, included 인클루디드) */
    if (i + 2 === n && at(i + 1) === "Z" && ["S", "Z", "SH", "ZH", "CH", "JH"].includes(at(i - 1))) P[i].p = "IY";
    if (i + 2 === n && at(i + 1) === "D" && ["T", "D"].includes(at(i - 1))) P[i].p = "IY";
  }
  /* or at the end → 오어 (more 모어, doors 도어즈) */
  for (let i = 1; i < n; i++) if (at(i) === "R" && at(i - 1) === "AO" && (i + 1 === n || (i + 2 === n && ["Z", "S", "D"].includes(at(i + 1))))) P[i].p = "UX2";
  const ph = P.map(x => x.p);
  const out = [];   /* {l, m, t, v: phoneme of the vowel} */
  const last = () => out[out.length - 1];
  let afterR = false;
  for (let i = 0; i < ph.length; ){
    const c = ph[i], n1 = ph[i + 1], n2 = ph[i + 2];
    if (isV(c)){
      const vs = VO[c]; out.push({l: "ㅇ", m: vs[0], t: "", v: c}); for (const x of vs.slice(1)) out.push({l: "ㅇ", m: x, t: "", v: c + "2"});
      afterR = c === "ER"; i++; continue;
    }
    /* r after a vowel */
    if (c === "R" && out.length && !isV(n1) && !(n1 === "Y" || n1 === "W")){
      const p = last(); if (!p.t && !["AA", "AO", "ER", "AH", "OW"].includes((p.v || "").replace("2", ""))) out.push({l: "ㅇ", m: "ㅓ", t: ""}); afterR = true; i++; continue;
    }
    if (c === "NG" && isV(n1)){ const p = last(); if (p && p.v && !p.t) p.t = "ㅇ"; out.push({l: "ㅇ", m: VO[n1][0], t: "", v: n1}); for (const x of VO[n1].slice(1)) out.push({l: "ㅇ", m: x, t: "", v: n1 + "2"}); afterR = false; i += 2; continue; }   /* singing 씽잉 */
    if (c === "TH" && n1 === "R"){ out.push({raw: "쓰"}); i++; continue; }   /* three 쓰리 */
    /* consonant (+ glide) + vowel */
    let g = null, j = i + 1;
    if ((n1 === "Y" || (n1 === "W" && (c === "K" || c === "G" || c === "HH"))) && isV(n2) && c !== "Y" && c !== "W"){ g = n1; j = i + 2; }
    if (isV(ph[j])){
      const vs = VO[ph[j]]; let m = vs[0];
      const glide = g || (c === "Y" ? "Y" : c === "W" ? "W" : (c === "SH" ? "Y" : null));
      if (glide === "Y") m = YV[m] || m; else if (glide === "W") m = WV[m] || m;
      if ((c === "SH" || c === "ZH") && m === "ㅣ") m = "ㅟ";   /* she 쉬, shrimp 쉬림프 */
      if (c === "L"){ const p = last(); if (p && !p.t && p.l !== undefined) p.t = "ㄹ"; }
      const l = ON[c];
      out.push({l, m, t: "", v: ph[j]}); for (const x of vs.slice(1)) out.push({l: "ㅇ", m: x, t: "", v: ph[j] + "2"});
      afterR = ph[j] === "ER"; i = j + 1; continue;
    }
    /* a consonant with no vowel after it */
    const p = last();
    if (c === "T" && n1 === "S" && !isV(n2)){ out.push({raw: "츠"}); afterR = false; i += 2; continue; }
    if (c === "D" && n1 === "Z"){ out.push({raw: "즈"}); afterR = false; i += 2; continue; }
    if (p && p.l !== undefined && p.v && !p.t){
      if (c === "M"){ p.t = "ㅁ"; i++; continue; }
      if (c === "N"){ p.t = "ㄴ"; i++; continue; }
      if (c === "NG"){ p.t = "ㅇ"; i++; continue; }
      if (c === "L"){ p.t = "ㄹ"; i++; continue; }
      /* stops close the syllable only after a plain vowel, never after r (dark 다크, work 워크) or ai/ei/oi/ou/aw (make 메이크, walk 워크);
         g never (dog 도그, egg 에그, signal 씨그널); a final t only after a short vowel (eat 잍 in EXC; meet 미트, street 스트리트) */
      const pv = (p.v || "").replace("2", ""), two = DIPH.has(pv) || pv === "AO";
      if (!afterR && n1 !== "L" && n1 !== "R"){
        if (c === "T" && n1 && !isV(n1)){ p.t = "ㅅ"; i++; continue; }   /* t before another consonant: football 풋볼, outside 아웃싸이드 */
        if (!two){
          if (c === "P" || c === "B"){ p.t = "ㅂ"; i++; continue; }
          if (c === "K"){ p.t = "ㄱ"; i++; continue; }
          if (c === "T" && pv !== "IY" && pv !== "UW"){ p.t = "ㅌ"; i++; continue; }
        }
      }
    }
    afterR = false;
    if (ALONE[c]){ out.push({raw: ALONE[c]}); i++; continue; }
    out.push({l: BARE[c] || ON[c] || "ㅇ", m: "ㅡ", t: ""}); i++;
  }
  /* power 파워, towel 타월, shower 샤워: the ow sound runs into a weak 어 */
  return out.map(x => x.raw !== undefined ? x.raw : blk(x.l, x.m, x.t)).join("").replace(/우어/g, "워").replace(/우얼/g, "월");
}
const cmu = w => syl(CMU[w].split(" "));
function word(w0){
  const w = w0.toLowerCase().replace(/[’]/g, "'").replace(/^'+|'+$/g, "");
  if (!w) return "";
  if (EXC[w] !== undefined) return EXC[w];
  if (/^\d/.test(w)) return w0;
  if (CMU[w]) return cmu(w);
  /* plural/possessive of a known word */
  const b = w.replace(/'s$/, "").replace(/s$/, "");
  if (b !== w && (CMU[b] || EXC[b])){ const r = EXC[b] || cmu(b); return r + (/[ㅅㅈ스즈시치지]$/.test(r) ? "이즈" : /[트크프츠]$/.test(r) || /[\uAC00-\uD7A3]$/.test(r) && [1, 17, 19, 25, 26].includes((r.charCodeAt(r.length - 1) - 0xAC00) % 28) ? "스" : "즈"); }
  bad.add(w0); return w0;
}
/* how are you → 하 와 유: a word ending in the ow sound (AW) runs into a next word that starts with a vowel */
const endsAW = w => { const k = w.toLowerCase().replace(/[’]/g, "'"); return EXC[k] === undefined && CMU[k] && /AW\d$/.test(CMU[k]); };
function link(a, b){
  const c = b.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171 || !a.endsWith("우") || a.length < 2) return null;
  const li = Math.floor(c / 588), mi = Math.floor(c % 588 / 28), ti = c % 28;
  if (L[li] !== "ㅇ" || !WV[M[mi]] || M[mi] === "ㅜ" || M[mi] === "ㅗ") return null;
  return [a.slice(0, -1), blk("ㅇ", WV[M[mi]], ti ? T[ti] : "") + b.slice(1)];
}
const RE = /[A-Za-z][A-Za-z'’]*(?:[-/.][A-Za-z]+)*/g;
const one = m => EXC[m.toLowerCase()] !== undefined ? EXC[m.toLowerCase()] : m.split(/[-/]/).map(word).join(" ");
const rd = t => {
  const s = String(t), parts = []; let k = 0;
  for (const x of s.matchAll(RE)){ parts.push(s.slice(k, x.index)); parts.push({en: x[0], r: one(x[0])}); k = x.index + x[0].length; }
  parts.push(s.slice(k));
  /* thank you 땡큐, could you 쿠쥬, meet you 미츄: a word ending in d t k runs into you / your */
  for (let i = 1; i + 2 < parts.length; i += 2){
    if (parts[i + 1] !== " " || !/^you(r|'re|'ll|'ve)?$/i.test(parts[i + 2].en.replace(/’/g, "'")) || !parts[i + 2].r.startsWith("유")) continue;
    const a = parts[i].r, z = a.slice(-1), n = z.charCodeAt(0) - 0xAC00; let base = null, y = null;
    if (z === "드" || z === "트" || z === "크"){ base = a.slice(0, -1); y = {"드": "쥬", "트": "츄", "크": "큐"}[z]; }
    else if (n >= 0 && n < 11172 && [7, 25, 19, 1].includes(n % 28)){ base = a.slice(0, -1) + String.fromCharCode(0xAC00 + n - n % 28); y = {7: "쥬", 25: "츄", 19: "츄", 1: "큐"}[n % 28]; }
    if (base === null || !base) continue;
    parts[i].r = base; parts[i + 1] = ""; parts[i + 2].r = y + parts[i + 2].r.slice(1);
  }
  for (let i = 1; i + 2 < parts.length; i += 2){
    if (parts[i + 1] !== " " || !endsAW(parts[i].en)) continue;
    const z = link(parts[i].r, parts[i + 2].r); if (z){ parts[i].r = z[0]; parts[i + 2].r = z[1]; }
  }
  return parts.map(x => typeof x === "string" ? x : x.r).join("").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();
};
module.exports = {rd, bad, EXC};
if (require.main === module){ for (const a of process.argv.slice(2)) console.log(a, "→", rd(a)); if (bad.size) console.log("unknown:", [...bad].join(" ")); }
