/* Language pack config: English (영어), American pronunciation, for travel and volunteering where English is the shared language
   (the Philippines, East Africa, South Asia, the Pacific…), SpeakWorld's own pack (all sentences written in SpeakWorld).
   The shared code (index.html loader, app.js, intro.js, sw.js, tools/cf-build.js) reads only these values for the language.
   Files of this pack: config.js (this), data.js (DATA, NDICT, BLAB, SUBPIC, MVS/FVS, 영어권 and help pages; made by tools/en/build.js from tools/en/src/),
   lang.js (English-only rules: word finder for ※ notes LWORDS and highlight LHL by word endings), audio/ (mp3 clips + index.js),
   header*.svg (title banner, tools/en/header.js). Title, search hint, banner folder and font are in langs.js.
   Pictures: img/en/ (Wikimedia Commons photos, credits in tools/en/src/pics.txt). Readings (한글 독음): tools/en/rd.js (CMU dictionary).
   Not the hotel English app (hoteleng, a separate app and repo): nothing is shared with it. */
window.LANG = {
  code: "en",                       /* address tag and folder name (lang/en/) */
  name: "영어",                     /* Korean name, used in sentences ("영어 녹음") */
  native: "English",
  title: "Learning English",                 /* header h1 */
  app: "SpeakWorld",                /* app name inside this language (core parts, stats) */
  store: "en-",                     /* storage prefix: never change, learners' progress is saved under it */
  chars: "A-Za-z",                  /* letters of the language (regex class body): search; Latin, so no foreign-text marking (wrap) */
  wrap: false,                      /* words are written apart: no letter-run wrapping */
  seg: "en",                        /* Intl.Segmenter language, speechSynthesis voice language */
  tts: "en-US",                     /* SpeechSynthesisUtterance.lang when there is no mp3 */
  rep: null,                        /* no repeat mark */
  voices: { f: "en-US-AvaNeural", m: "en-US-AndrewNeural", ko: "ko-KR-SunHiNeural" },   /* m_ clips: 예문 2 and male speakers' dialog lines */
  audio: "lang/en/audio/",          /* clips: <key>.mp3, m_<key>.mp3 (male), k_<key>.mp3 (Korean meaning) */
  color: "#005595",
  stats: "https://script.google.com/macros/s/AKfycbywZiYjaY1W-1vSO1ay8v6p0h0lARDHcmuY5zeSrdbRLEBd3qUvT3aq5X9YT8F2Twkk6A/exec",   /* anonymous stats: SpeakWorld sheet; lesson codes as en:1-01-01 */
  short: "영어",
  nostart: "",
  marks: "",
  lead: "",
  noteAlways: null,
  frontRd: true,                    /* word cards show the reading on the front too */
  swatchB: null,
  poster: "img/poster.webp?v=14",   /* SpeakWorld poster (all languages) */
  helpimg: "img/help/en/",          /* help screenshots (tools/help_shots.js en) */
  mascot: '헤드폰을 쓴 말풍선 친구가 영어 공부를 함께해요. 안녕, Hello처럼 여러 나라 말로 인사하는 SpeakWorld의 친구예요.',
  intro: {
    menus: [["P5","인사","기초회화","인사·공항·숙소·봉사활동…"],["P6","ABC","읽기쓰기","스펠링·표지판·서류 쓰기"],["P7","어순","문장규칙","어순·be동사·때·can"],["P4","짝","짝말비교","반대말·미국·영국·콩글리시"],["P3","≈","비슷한말","헷갈리는 동사 구별"],
      ["P2","가족","단어가족","help·helper·check in"],["P1","발음","발음구별","r과 l·f와 p·13과 30"],["P8","EN","영어권","필리핀·동아프리카·남아시아"],["PH","?","도움말","앱 사용법 전체"]],
    learn: 7,
    x: { hello: "Hello! 헬로!", losub: "영어, 주제별로 공부하기",
      lead: "필리핀, 동아프리카, 남아시아처럼 영어로 통하는 곳에서 해외봉사·여행할 때 바로 쓰는 영어를 공항·숙소·식당·병원·봉사활동까지 주제별 묶음으로 배워요. 미국식 여자·남자 목소리와 한글 독음, 한국어 뜻이 함께 나오고, 영어권 나라 이야기도 담았어요.",
      voiceN: "영어 → 한국어 뜻 → 영어", learn: "영어 공부", live: "영어권과 도움말",
      dlvd: "영어 + 한국어 뜻 음성, 약 28MB. 와이파이에서 받으세요.", foot: "영어를 배우는 모든 분께 무료로." },
    nat: { s1: "Settings", s2: "How to Study", inside: "What's Inside", it: "Install the App", pass: "My Study" },   /* small labels in English */
    sample: ["Hello, good morning! I'm Grace.", "헬로, 굿 모닝! 아임 그레이스.", "안녕하세요, 좋은 아침이에요! 저는 그레이스예요."],   /* 들어 보기: the first dialog line of 1-01-01 with its clip */
    pics: { phone: "img/en/jeepney.jpg", pad: "img/en/victoriafalls.jpg", pc: "img/en/navala.jpg", inst: "img/en/makola.jpg",
      gal: [["img/en/matatu.jpg", "케냐 나이로비의 미니버스 마타투"], ["img/en/sarisari.jpg", "필리핀 마닐라의 동네 가게"], ["img/en/rickshaw.jpg", "인도의 삼륜 택시"]] }
  }
};
